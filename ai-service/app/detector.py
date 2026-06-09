"""
YOLOv8 detection wrapper.
Loads the model once, exposes a detect() method that returns structured results.
"""

import logging
from dataclasses import dataclass

import numpy as np
from ultralytics import YOLO

from config import config

logger = logging.getLogger(__name__)


@dataclass
class Detection:
    bbox: tuple[int, int, int, int]   # x1, y1, x2, y2  (pixel coords)
    class_id: int
    class_name: str
    confidence: float


class DetectionEngine:
    # Map COCO class IDs to readable names for vehicle classes we track
    CLASS_NAMES = {
        0: "person",
        2: "car",
        3: "motorcycle",
        5: "bus",
        7: "truck",
    }

    def __init__(self) -> None:
        logger.info("Loading YOLO model: %s", config.YOLO_MODEL)
        self.model = YOLO(config.YOLO_MODEL)
        # Warm-up pass so the first real frame doesn't pay JIT cost
        dummy = np.zeros((config.FRAME_HEIGHT, config.FRAME_WIDTH, 3), dtype=np.uint8)
        self.model(dummy, verbose=False)
        logger.info("YOLO model ready.")

    def detect(self, frame: np.ndarray) -> list[Detection]:
        """
        Run inference on a single BGR frame.
        Returns only vehicle and person detections above the confidence threshold.
        """
        results = self.model(
            frame,
            conf=config.YOLO_CONF,
            iou=config.YOLO_IOU,
            classes=config.VEHICLE_CLASSES + [config.PERSON_CLASS],
            verbose=False,
        )

        detections: list[Detection] = []
        for r in results:
            boxes = r.boxes
            for box in boxes:
                cls_id = int(box.cls[0])
                conf = float(box.conf[0])
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                detections.append(
                    Detection(
                        bbox=(x1, y1, x2, y2),
                        class_id=cls_id,
                        class_name=self.CLASS_NAMES.get(cls_id, "unknown"),
                        confidence=conf,
                    )
                )
        return detections

    def detect_plates(self, frame: np.ndarray) -> list[Detection]:
        """
        If a dedicated plate-detection model is loaded (configured via
        YOLO_MODEL pointing to a custom weights file), this returns plate
        bounding boxes.  Falls back to returning an empty list when using the
        stock COCO model — ANPR then crops the vehicle ROI instead.
        """
        # Placeholder: swap self.model for a plate-specific model here
        return []
