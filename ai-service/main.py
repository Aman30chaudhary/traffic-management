"""
AI Traffic Management Service — FastAPI entry point.

Endpoints:
  GET  /health               — liveness probe
  GET  /stream               — MJPEG live annotated stream
  WS   /ws                   — WebSocket JSON event stream
  POST /camera/config        — update camera source at runtime
  GET  /stats                — current stats snapshot

The main processing loop runs in a background asyncio task.
"""

import asyncio
import base64
import logging
import time
from contextlib import asynccontextmanager
from typing import AsyncGenerator

import cv2
import numpy as np
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.camera import CameraService
from app.detector import DetectionEngine
from app.tracker import VehicleTracker
from app.anpr import ANPREngine
from app.rule_engine import RuleEngine, Violation
from app.storage import upload_evidence
from app.challan_client import submit_challan
from app.utils import annotate_frame, frame_to_jpeg_bytes, blur_faces
from config import config

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger(__name__)

# ── Global service instances ─────────────────────────────────────────────────

camera = CameraService(
    source=config.RTSP_URL or config.WEBCAM_INDEX,
    width=config.FRAME_WIDTH,
    height=config.FRAME_HEIGHT,
    fps=config.CAPTURE_FPS,
)
detector = DetectionEngine()
tracker = VehicleTracker()
anpr = ANPREngine()
rule_engine = RuleEngine()

# Latest annotated frame shared between the processing task and HTTP handlers
_latest_frame: bytes = b""
_stats: dict = {"fps": 0, "vehicles": 0, "violations_today": 0, "traffic_light": "unknown"}
_ws_clients: list[WebSocket] = []

# ANPR cache: track_id → plate string (to avoid re-running OCR every frame)
_plate_cache: dict[int, str] = {}


# ── Lifespan ──────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator:
    camera.start()
    task = asyncio.create_task(processing_loop())
    logger.info("Traffic AI service started.")
    yield
    task.cancel()
    camera.stop()
    logger.info("Traffic AI service stopped.")


app = FastAPI(title="Traffic AI Service", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Core processing loop ─────────────────────────────────────────────────────

async def processing_loop() -> None:
    global _latest_frame, _stats

    frame_times: list[float] = []
    violations_today = 0

    while True:
        frame = camera.frame
        if frame is None:
            await asyncio.sleep(0.033)
            continue

        t0 = time.perf_counter()

        # ── Detection ─────────────────────────────────────────────────────
        detections = await asyncio.get_event_loop().run_in_executor(
            None, detector.detect, frame
        )

        # ── Tracking ──────────────────────────────────────────────────────
        tracks = await asyncio.get_event_loop().run_in_executor(
            None, tracker.update, frame, detections
        )

        # ── Traffic light state ───────────────────────────────────────────
        tl_state = RuleEngine.detect_traffic_light(frame)

        # ── Build per-frame context for rules ─────────────────────────────
        vehicle_tracks = [t for t in tracks if t.class_id != config.PERSON_CLASS]
        person_tracks = [t for t in tracks if t.class_id == config.PERSON_CLASS]

        # Associate persons with nearby bikes / cars
        persons_near_bikes: dict[int, list] = {}
        persons_in_cars: dict[int, list] = {}
        for vt in vehicle_tracks:
            vcx, vcy = vt.centroid
            nearby = [
                pt.bbox for pt in person_tracks
                if abs(pt.centroid[0] - vcx) < 80 and abs(pt.centroid[1] - vcy) < 120
            ]
            if vt.class_name == "motorcycle":
                persons_near_bikes[vt.track_id] = nearby
            elif vt.class_name == "car":
                persons_in_cars[vt.track_id] = nearby

        ctx = {
            "traffic_light_red": tl_state == "red",
            "persons_near_bikes": persons_near_bikes,
            "persons_in_cars": persons_in_cars,
        }

        # ── Rule evaluation ───────────────────────────────────────────────
        violations: list[Violation] = await asyncio.get_event_loop().run_in_executor(
            None, rule_engine.evaluate, vehicle_tracks, frame, ctx
        )

        # ── ANPR on violated vehicles ─────────────────────────────────────
        for v in violations:
            matched_track = next((t for t in vehicle_tracks if t.track_id == v.track_id), None)
            if not matched_track:
                continue

            plate = _plate_cache.get(v.track_id)
            if not plate:
                result = await asyncio.get_event_loop().run_in_executor(
                    None, anpr.read_plate, frame, matched_track.bbox
                )
                if result:
                    plate = result["plate"]
                    _plate_cache[v.track_id] = plate

            if not plate:
                plate = "UNKNOWN"

            # Upload evidence & submit challan
            img_url = ""
            if v.frame_snapshot is not None:
                fname = f"{plate}_{v.violation_type}_{int(time.time())}"
                img_url = await asyncio.get_event_loop().run_in_executor(
                    None, upload_evidence, v.frame_snapshot, fname
                )

            submit_challan({
                "vehicle_number": plate,
                "violation_type": v.violation_type,
                "fine_amount": v.fine_amount,
                "description": v.description,
                "image_url": img_url,
                "camera_id": config.CAMERA_ID,
                "location": config.CAMERA_LOCATION,
                "track_id": v.track_id,
            })

            violations_today += 1

            # Push alert to all WebSocket clients
            event = {
                "type": "violation",
                "vehicle_number": plate,
                "violation_type": v.violation_type,
                "fine_amount": v.fine_amount,
                "description": v.description,
                "image_url": img_url,
                "camera_id": config.CAMERA_ID,
                "location": config.CAMERA_LOCATION,
                "timestamp": time.time(),
            }
            await _broadcast(event)

        # ── Annotate & encode frame ───────────────────────────────────────
        dt = time.perf_counter() - t0
        frame_times.append(dt)
        frame_times = frame_times[-30:]
        fps = 1.0 / (sum(frame_times) / len(frame_times))

        annotated = annotate_frame(frame, tracks, violations, tl_state, fps)
        # Uncomment for GDPR compliance:
        # annotated = blur_faces(annotated)

        _latest_frame = frame_to_jpeg_bytes(annotated, quality=70)
        _stats = {
            "fps": round(fps, 1),
            "vehicles": len(vehicle_tracks),
            "violations_today": violations_today,
            "traffic_light": tl_state,
        }

        await asyncio.sleep(0)   # yield to event loop


async def _broadcast(event: dict) -> None:
    dead = []
    for ws in _ws_clients:
        try:
            await ws.send_json(event)
        except Exception:
            dead.append(ws)
    for ws in dead:
        _ws_clients.remove(ws)


# ── HTTP routes ───────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "ok", "camera_connected": camera.connected}


@app.get("/stats")
async def stats():
    return _stats


@app.get("/stream")
async def mjpeg_stream():
    """MJPEG stream — open in <img src="..."> or VLC."""
    async def gen():
        while True:
            if _latest_frame:
                yield (
                    b"--frame\r\n"
                    b"Content-Type: image/jpeg\r\n\r\n"
                    + _latest_frame
                    + b"\r\n"
                )
            await asyncio.sleep(0.033)

    return StreamingResponse(
        gen(),
        media_type="multipart/x-mixed-replace;boundary=frame",
    )


@app.websocket("/ws")
async def ws_endpoint(websocket: WebSocket):
    await websocket.accept()
    _ws_clients.append(websocket)
    try:
        while True:
            # Keep connection alive; server pushes events via _broadcast
            await websocket.receive_text()
    except WebSocketDisconnect:
        _ws_clients.remove(websocket)


class CameraConfig(BaseModel):
    source: str   # RTSP URL or "0" for webcam


@app.post("/camera/config")
async def update_camera(body: CameraConfig):
    camera.stop()
    camera.source = int(body.source) if body.source.isdigit() else body.source
    camera.start()
    return {"message": "Camera source updated", "source": body.source}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=config.HOST, port=config.PORT, reload=False)
