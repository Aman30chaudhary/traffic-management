"""
Global configuration loaded from environment variables.
All tunable parameters live here so nothing is hard-coded elsewhere.
"""

import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    # ── Camera ────────────────────────────────────────────────────────────────
    RTSP_URL: str = os.getenv("RTSP_URL", "")            # empty → use webcam
    WEBCAM_INDEX: int = int(os.getenv("WEBCAM_INDEX", "0"))
    FRAME_WIDTH: int = int(os.getenv("FRAME_WIDTH", "1280"))
    FRAME_HEIGHT: int = int(os.getenv("FRAME_HEIGHT", "720"))
    CAPTURE_FPS: int = int(os.getenv("CAPTURE_FPS", "30"))

    # ── YOLOv8 ───────────────────────────────────────────────────────────────
    YOLO_MODEL: str = os.getenv("YOLO_MODEL", "yolov8n.pt")
    YOLO_CONF: float = float(os.getenv("YOLO_CONF", "0.50"))
    YOLO_IOU: float = float(os.getenv("YOLO_IOU", "0.45"))
    # COCO class IDs we care about: car=2, motorbike=3, bus=5, truck=7
    VEHICLE_CLASSES: list[int] = [2, 3, 5, 7]
    PERSON_CLASS: int = 0

    # ── DeepSORT ─────────────────────────────────────────────────────────────
    MAX_AGE: int = int(os.getenv("MAX_AGE", "30"))          # frames before track deletion
    N_INIT: int = int(os.getenv("N_INIT", "3"))             # frames to confirm a track
    MAX_COSINE_DIST: float = float(os.getenv("MAX_COSINE_DIST", "0.4"))

    # ── Speed detection ──────────────────────────────────────────────────────
    SPEED_LIMIT_KMH: float = float(os.getenv("SPEED_LIMIT_KMH", "60.0"))
    # Reference lines (y-pixel values) used for speed measurement.
    # Must be calibrated per camera installation.
    SPEED_LINE_Y1: int = int(os.getenv("SPEED_LINE_Y1", "300"))
    SPEED_LINE_Y2: int = int(os.getenv("SPEED_LINE_Y2", "500"))
    # Real-world distance between the two lines in metres
    SPEED_REAL_DIST_M: float = float(os.getenv("SPEED_REAL_DIST_M", "10.0"))

    # ── Traffic light stop-line ───────────────────────────────────────────────
    # Pixel y-coordinate of the stop line; vehicles below this line during
    # a red phase are flagged.
    STOP_LINE_Y: int = int(os.getenv("STOP_LINE_Y", "400"))
    # Bounding box (x1,y1,x2,y2) of the traffic light ROI in the frame
    TRAFFIC_LIGHT_ROI: tuple[int, int, int, int] = (
        int(os.getenv("TL_X1", "10")),
        int(os.getenv("TL_Y1", "10")),
        int(os.getenv("TL_X2", "60")),
        int(os.getenv("TL_Y2", "120")),
    )

    # ── ANPR ─────────────────────────────────────────────────────────────────
    ANPR_CONFIDENCE: float = float(os.getenv("ANPR_CONFIDENCE", "0.6"))
    ANPR_GPU: bool = os.getenv("ANPR_GPU", "false").lower() == "true"
    PLATE_ENHANCE: bool = os.getenv("PLATE_ENHANCE", "true").lower() == "true"

    # ── Backend API ───────────────────────────────────────────────────────────
    BACKEND_URL: str = os.getenv("BACKEND_URL", "http://localhost:5000")
    AI_SERVICE_SECRET: str = os.getenv("AI_SERVICE_SECRET", "change-me-secret")

    # ── Cloudinary ───────────────────────────────────────────────────────────
    CLOUDINARY_CLOUD_NAME: str = os.getenv("CLOUDINARY_CLOUD_NAME", "")
    CLOUDINARY_API_KEY: str = os.getenv("CLOUDINARY_API_KEY", "")
    CLOUDINARY_API_SECRET: str = os.getenv("CLOUDINARY_API_SECRET", "")

    # ── FastAPI server ────────────────────────────────────────────────────────
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))

    # ── Fine amounts (INR) ────────────────────────────────────────────────────
    FINE_AMOUNTS: dict[str, int] = {
        "RED_LIGHT_JUMP": 1000,
        "OVERSPEEDING": 2000,
        "WRONG_SIDE": 5000,
        "NO_HELMET": 1000,
        "NO_SEATBELT": 1000,
    }

    # Camera ID sent with every event (set per deployment)
    CAMERA_ID: str = os.getenv("CAMERA_ID", "CAM-001")
    CAMERA_LOCATION: str = os.getenv("CAMERA_LOCATION", "Main Junction")


config = Config()
