"""
DeepSORT tracker wrapper.
Converts raw YOLO detections into persistent, ID-stable tracks.
"""

import logging
from dataclasses import dataclass, field

import numpy as np
from deep_sort_realtime.deepsort_tracker import DeepSort

from app.detector import Detection
from config import config

logger = logging.getLogger(__name__)


@dataclass
class Track:
    track_id: int
    bbox: tuple[int, int, int, int]   # x1, y1, x2, y2
    class_id: int
    class_name: str
    confidence: float
    # Historical centroid positions used for speed & direction analysis
    history: list[tuple[int, int]] = field(default_factory=list)

    @property
    def centroid(self) -> tuple[int, int]:
        x1, y1, x2, y2 = self.bbox
        return ((x1 + x2) // 2, (y1 + y2) // 2)

    @property
    def width(self) -> int:
        return self.bbox[2] - self.bbox[0]

    @property
    def height(self) -> int:
        return self.bbox[3] - self.bbox[1]


class VehicleTracker:
    def __init__(self) -> None:
        self._tracker = DeepSort(
            max_age=config.MAX_AGE,
            n_init=config.N_INIT,
            max_cosine_distance=config.MAX_COSINE_DIST,
            nn_budget=None,
            override_track_class=None,
            embedder="mobilenet",
            half=True,
            bgr=True,
        )
        # {track_id: Track}  — kept between frames for history accumulation
        self._active: dict[int, Track] = {}
        logger.info("DeepSORT tracker initialised.")

    def update(self, frame: np.ndarray, detections: list[Detection]) -> list[Track]:
        """
        Feed a new frame + YOLO detections into DeepSORT.
        Returns the list of active, confirmed tracks with updated bounding boxes.
        """
        # DeepSORT expects: list of ([x,y,w,h], confidence, class_name)
        raw = []
        det_map: dict[int, Detection] = {}

        for i, det in enumerate(detections):
            x1, y1, x2, y2 = det.bbox
            w, h = x2 - x1, y2 - y1
            raw.append(([x1, y1, w, h], det.confidence, det.class_name))
            det_map[i] = det

        ds_tracks = self._tracker.update_tracks(raw, frame=frame)

        current_ids: set[int] = set()
        result: list[Track] = []

        for ds_track in ds_tracks:
            if not ds_track.is_confirmed():
                continue

            tid = ds_track.track_id
            ltrb = ds_track.to_ltrb()
            x1, y1, x2, y2 = int(ltrb[0]), int(ltrb[1]), int(ltrb[2]), int(ltrb[3])

            # Resolve class info from the matched detection
            cls_name = ds_track.det_class or "vehicle"
            cls_id = self._name_to_id(cls_name)
            conf = ds_track.det_conf or 0.0

            if tid not in self._active:
                self._active[tid] = Track(
                    track_id=tid,
                    bbox=(x1, y1, x2, y2),
                    class_id=cls_id,
                    class_name=cls_name,
                    confidence=conf,
                )
            else:
                self._active[tid].bbox = (x1, y1, x2, y2)
                self._active[tid].confidence = conf

            cx = (x1 + x2) // 2
            cy = (y1 + y2) // 2
            self._active[tid].history.append((cx, cy))
            # Keep only last 60 positions (~2 s at 30 fps)
            self._active[tid].history = self._active[tid].history[-60:]

            current_ids.add(tid)
            result.append(self._active[tid])

        # Prune tracks that disappeared
        gone = set(self._active) - current_ids
        for tid in gone:
            del self._active[tid]

        return result

    @staticmethod
    def _name_to_id(name: str) -> int:
        mapping = {"car": 2, "motorcycle": 3, "bus": 5, "truck": 7, "person": 0}
        return mapping.get(name.lower(), -1)
