"""
Rule engine — stateful, modular violation detection.

Each rule class:
  - Is registered in RuleEngine.rules list.
  - Receives per-frame context and per-track state.
  - Returns a Violation or None.

Adding a new rule requires only creating a new class and appending it to the
list — no other code changes needed.
"""

import time
import logging
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Optional

import cv2
import numpy as np

from app.tracker import Track
from config import config

logger = logging.getLogger(__name__)


@dataclass
class Violation:
    track_id: int
    violation_type: str       # matches a key in config.FINE_AMOUNTS
    fine_amount: int
    description: str
    frame_snapshot: Optional[np.ndarray] = None   # BGR image evidence


# ── Per-track persistent state ───────────────────────────────────────────────

@dataclass
class TrackState:
    """Mutable state the rule engine maintains per tracked vehicle."""
    track_id: int
    crossed_line1_at: Optional[float] = None     # timestamp for speed calc
    red_light_crossing_reported: bool = False
    wrong_side_reported: bool = False
    helmet_violation_reported: bool = False
    seatbelt_violation_reported: bool = False
    speed_violation_reported: bool = False


# ── Base rule ────────────────────────────────────────────────────────────────

class BaseRule(ABC):
    @abstractmethod
    def evaluate(
        self,
        track: Track,
        state: TrackState,
        frame: np.ndarray,
        ctx: dict,
    ) -> Optional[Violation]:
        """Return a Violation if the rule is triggered, else None."""
        ...


# ── Concrete rules ───────────────────────────────────────────────────────────

class RedLightRule(BaseRule):
    """
    Fires when a vehicle centroid crosses the stop line while the traffic
    light is detected as red.
    """

    def evaluate(self, track, state, frame, ctx) -> Optional[Violation]:
        if state.red_light_crossing_reported:
            return None

        is_red = ctx.get("traffic_light_red", False)
        if not is_red:
            return None

        cx, cy = track.centroid
        # Vehicle has moved past the stop line
        if cy > config.STOP_LINE_Y and track.class_id != config.PERSON_CLASS:
            state.red_light_crossing_reported = True
            return Violation(
                track_id=track.track_id,
                violation_type="RED_LIGHT_JUMP",
                fine_amount=config.FINE_AMOUNTS["RED_LIGHT_JUMP"],
                description=f"Vehicle crossed stop line on red signal at y={cy}",
                frame_snapshot=frame.copy(),
            )
        return None


class SpeedingRule(BaseRule):
    """
    Measures time between two horizontal reference lines to estimate speed.
    Real-world distance between lines is SPEED_REAL_DIST_M.
    """

    def evaluate(self, track, state, frame, ctx) -> Optional[Violation]:
        if state.speed_violation_reported:
            return None
        if track.class_id == config.PERSON_CLASS:
            return None

        _, cy = track.centroid
        now = time.time()

        if cy >= config.SPEED_LINE_Y1 and state.crossed_line1_at is None:
            state.crossed_line1_at = now

        elif state.crossed_line1_at is not None and cy >= config.SPEED_LINE_Y2:
            elapsed = now - state.crossed_line1_at
            if elapsed <= 0:
                return None
            speed_mps = config.SPEED_REAL_DIST_M / elapsed
            speed_kmh = speed_mps * 3.6

            if speed_kmh > config.SPEED_LIMIT_KMH:
                state.speed_violation_reported = True
                return Violation(
                    track_id=track.track_id,
                    violation_type="OVERSPEEDING",
                    fine_amount=config.FINE_AMOUNTS["OVERSPEEDING"],
                    description=f"Speed {speed_kmh:.1f} km/h exceeds limit {config.SPEED_LIMIT_KMH} km/h",
                    frame_snapshot=frame.copy(),
                )
            # Reset for next crossing measurement
            state.crossed_line1_at = None
        return None


class WrongSideRule(BaseRule):
    """
    Vehicles whose centroid moves consistently upward (decreasing y) in a
    downward-flow lane are flagged.  Uses the last 10 history points.
    """

    _MIN_HISTORY = 10

    def evaluate(self, track, state, frame, ctx) -> Optional[Violation]:
        if state.wrong_side_reported:
            return None
        if track.class_id == config.PERSON_CLASS:
            return None
        if len(track.history) < self._MIN_HISTORY:
            return None

        recent = track.history[-self._MIN_HISTORY:]
        dy = recent[-1][1] - recent[0][1]   # positive → moving down

        # If vehicle moves significantly upward in a downward-flow zone
        if dy < -40:
            state.wrong_side_reported = True
            return Violation(
                track_id=track.track_id,
                violation_type="WRONG_SIDE",
                fine_amount=config.FINE_AMOUNTS["WRONG_SIDE"],
                description="Vehicle driving against traffic flow direction",
                frame_snapshot=frame.copy(),
            )
        return None


class NoHelmetRule(BaseRule):
    """
    For motorcycles: checks whether the rider bounding box (detected as a
    person close to the bike) contains a helmet-coloured region on the top
    third.  This is a heuristic; production deployments should use a dedicated
    helmet classifier.
    """

    def evaluate(self, track, state, frame, ctx) -> Optional[Violation]:
        if state.helmet_violation_reported:
            return None
        if track.class_name != "motorcycle":
            return None

        persons_near = ctx.get("persons_near_bikes", {}).get(track.track_id, [])
        for person_bbox in persons_near:
            if not self._has_helmet(frame, person_bbox):
                state.helmet_violation_reported = True
                return Violation(
                    track_id=track.track_id,
                    violation_type="NO_HELMET",
                    fine_amount=config.FINE_AMOUNTS["NO_HELMET"],
                    description="Motorcycle rider detected without helmet",
                    frame_snapshot=frame.copy(),
                )
        return None

    @staticmethod
    def _has_helmet(frame: np.ndarray, bbox: tuple) -> bool:
        """
        Heuristic: inspect the top-third of the person crop for helmet-like
        colours (dark, highly saturated, or structured regions).
        Returns True if a helmet is likely present.
        """
        x1, y1, x2, y2 = bbox
        h, w = frame.shape[:2]
        x1, y1 = max(0, x1), max(0, y1)
        x2, y2 = min(w, x2), min(h, y2)
        if x2 <= x1 or y2 <= y1:
            return True   # can't determine → assume compliant

        roi = frame[y1:y1 + (y2 - y1) // 3, x1:x2]
        if roi.size == 0:
            return True

        hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
        # Low-value (dark) pixels suggest a helmet in the head region
        dark_mask = cv2.inRange(hsv, (0, 0, 0), (180, 255, 80))
        dark_ratio = np.count_nonzero(dark_mask) / dark_mask.size
        return dark_ratio > 0.25


class NoSeatbeltRule(BaseRule):
    """
    Detects absence of seatbelt in cars using a shoulder-diagonal heuristic.
    Production use requires a dedicated classifier.
    """

    def evaluate(self, track, state, frame, ctx) -> Optional[Violation]:
        if state.seatbelt_violation_reported:
            return None
        if track.class_name not in ("car",):
            return None

        persons_in_car = ctx.get("persons_in_cars", {}).get(track.track_id, [])
        for person_bbox in persons_in_car:
            if not self._has_seatbelt(frame, person_bbox):
                state.seatbelt_violation_reported = True
                return Violation(
                    track_id=track.track_id,
                    violation_type="NO_SEATBELT",
                    fine_amount=config.FINE_AMOUNTS["NO_SEATBELT"],
                    description="Car driver/passenger detected without seatbelt",
                    frame_snapshot=frame.copy(),
                )
        return None

    @staticmethod
    def _has_seatbelt(frame: np.ndarray, bbox: tuple) -> bool:
        """
        Look for a diagonal dark band (seatbelt) crossing the torso region.
        """
        x1, y1, x2, y2 = bbox
        h, w = frame.shape[:2]
        x1, y1 = max(0, x1), max(0, y1)
        x2, y2 = min(w, x2), min(h, y2)
        if x2 <= x1 or y2 <= y1:
            return True

        torso_top = y1 + (y2 - y1) // 4
        torso_bot = y1 + 3 * (y2 - y1) // 4
        torso = frame[torso_top:torso_bot, x1:x2]
        if torso.size == 0:
            return True

        gray = cv2.cvtColor(torso, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 50, 150)
        lines = cv2.HoughLinesP(edges, 1, np.pi / 180, 30, minLineLength=20, maxLineGap=5)
        if lines is None:
            return False

        # Check for diagonal lines (45°± 30°)
        for line in lines:
            x_1, y_1, x_2, y_2 = line[0]
            dx, dy = x_2 - x_1, y_2 - y_1
            if dx == 0:
                continue
            angle = abs(np.degrees(np.arctan(dy / dx)))
            if 15 < angle < 75:
                return True
        return False


# ── Engine ───────────────────────────────────────────────────────────────────

class RuleEngine:
    rules: list[BaseRule] = [
        RedLightRule(),
        SpeedingRule(),
        WrongSideRule(),
        NoHelmetRule(),
        NoSeatbeltRule(),
    ]

    def __init__(self) -> None:
        self._states: dict[int, TrackState] = {}

    def evaluate(
        self,
        tracks: list[Track],
        frame: np.ndarray,
        ctx: dict,
    ) -> list[Violation]:
        """
        Run all rules against every active track.
        ctx carries per-frame derived data (traffic light state, etc.).
        """
        violations: list[Violation] = []

        for track in tracks:
            tid = track.track_id
            if tid not in self._states:
                self._states[tid] = TrackState(track_id=tid)
            state = self._states[tid]

            for rule in self.rules:
                try:
                    v = rule.evaluate(track, state, frame, ctx)
                    if v:
                        violations.append(v)
                except Exception:
                    logger.exception("Rule %s failed for track %d", type(rule).__name__, tid)

        # Evict states for gone tracks
        active_ids = {t.track_id for t in tracks}
        for tid in list(self._states.keys()):
            if tid not in active_ids:
                del self._states[tid]

        return violations

    @staticmethod
    def detect_traffic_light(frame: np.ndarray) -> str:
        """
        Classify the traffic light state as 'red', 'green', 'yellow', or 'unknown'
        by inspecting the configured ROI for dominant hue.
        """
        x1, y1, x2, y2 = config.TRAFFIC_LIGHT_ROI
        h, w = frame.shape[:2]
        roi = frame[max(0, y1):min(h, y2), max(0, x1):min(w, x2)]
        if roi.size == 0:
            return "unknown"

        hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)

        red_lo = cv2.inRange(hsv, (0, 100, 100), (10, 255, 255))
        red_hi = cv2.inRange(hsv, (160, 100, 100), (180, 255, 255))
        red_pct = (np.count_nonzero(red_lo | red_hi)) / roi.size

        green_mask = cv2.inRange(hsv, (40, 50, 50), (90, 255, 255))
        green_pct = np.count_nonzero(green_mask) / roi.size

        yellow_mask = cv2.inRange(hsv, (15, 100, 100), (35, 255, 255))
        yellow_pct = np.count_nonzero(yellow_mask) / roi.size

        dominant = max(
            [("red", red_pct), ("green", green_pct), ("yellow", yellow_pct)],
            key=lambda x: x[1],
        )
        return dominant[0] if dominant[1] > 0.05 else "unknown"
