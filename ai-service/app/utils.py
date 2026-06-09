"""
Drawing and frame-annotation utilities.
"""

import cv2
import numpy as np

from app.tracker import Track
from app.rule_engine import Violation

# Colour palette per class name (BGR)
_COLOURS = {
    "car": (0, 255, 0),
    "motorcycle": (255, 165, 0),
    "bus": (0, 165, 255),
    "truck": (255, 0, 255),
    "person": (200, 200, 200),
}
_DEFAULT_COLOUR = (0, 255, 255)
_VIOLATION_COLOUR = (0, 0, 255)


def annotate_frame(
    frame: np.ndarray,
    tracks: list[Track],
    violations: list[Violation],
    traffic_light: str,
    fps: float,
) -> np.ndarray:
    """
    Draw bounding boxes, track IDs, traffic light indicator, FPS, and
    violation banners onto a copy of the frame.
    """
    out = frame.copy()
    h, w = out.shape[:2]

    violation_ids = {v.track_id for v in violations}

    # ── Track boxes ──────────────────────────────────────────────────────────
    for track in tracks:
        x1, y1, x2, y2 = track.bbox
        colour = _VIOLATION_COLOUR if track.track_id in violation_ids else _COLOURS.get(
            track.class_name, _DEFAULT_COLOUR
        )
        cv2.rectangle(out, (x1, y1), (x2, y2), colour, 2)
        label = f"ID:{track.track_id} {track.class_name} {track.confidence:.2f}"
        cv2.putText(out, label, (x1, y1 - 6), cv2.FONT_HERSHEY_SIMPLEX, 0.55, colour, 2)

    # ── Violation banners ────────────────────────────────────────────────────
    for i, v in enumerate(violations):
        txt = f"VIOLATION: {v.violation_type} | Track {v.track_id}"
        y = 30 + i * 28
        cv2.rectangle(out, (0, y - 22), (w, y + 6), (0, 0, 200), -1)
        cv2.putText(out, txt, (8, y), cv2.FONT_HERSHEY_SIMPLEX, 0.65, (255, 255, 255), 2)

    # ── Traffic light indicator ──────────────────────────────────────────────
    tl_colours = {"red": (0, 0, 255), "green": (0, 200, 0), "yellow": (0, 200, 255)}
    tl_colour = tl_colours.get(traffic_light, (100, 100, 100))
    cv2.circle(out, (w - 40, 40), 20, tl_colour, -1)
    cv2.putText(out, traffic_light.upper(), (w - 110, 50), cv2.FONT_HERSHEY_SIMPLEX, 0.5, tl_colour, 2)

    # ── FPS ──────────────────────────────────────────────────────────────────
    cv2.putText(out, f"FPS: {fps:.1f}", (10, h - 12), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 0), 2)

    # ── Stop line ────────────────────────────────────────────────────────────
    from config import config
    cv2.line(out, (0, config.STOP_LINE_Y), (w, config.STOP_LINE_Y), (0, 0, 255), 2)
    cv2.line(out, (0, config.SPEED_LINE_Y1), (w, config.SPEED_LINE_Y1), (255, 255, 0), 1)
    cv2.line(out, (0, config.SPEED_LINE_Y2), (w, config.SPEED_LINE_Y2), (255, 255, 0), 1)

    return out


def frame_to_jpeg_bytes(frame: np.ndarray, quality: int = 75) -> bytes:
    _, buf = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, quality])
    return buf.tobytes()


def blur_faces(frame: np.ndarray, face_cascade_path: str | None = None) -> np.ndarray:
    """
    Blur detected faces for privacy compliance (GDPR / Indian PDPB).
    Uses OpenCV Haar cascade; replace with a DNN detector for better accuracy.
    """
    path = face_cascade_path or cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    cascade = cv2.CascadeClassifier(path)
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = cascade.detectMultiScale(gray, 1.1, 4, minSize=(30, 30))
    for x, y, w, h in faces:
        frame[y:y+h, x:x+w] = cv2.GaussianBlur(frame[y:y+h, x:x+w], (51, 51), 0)
    return frame
