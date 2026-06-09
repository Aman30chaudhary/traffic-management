"""
Automatic Number Plate Recognition (ANPR).

Pipeline:
  1. Crop the vehicle ROI from the frame.
  2. Pre-process (grayscale, CLAHE, denoise, threshold).
  3. Run EasyOCR to extract text.
  4. Post-process with a regex for Indian number-plate format.
"""

import re
import logging
from typing import Optional

import cv2
import numpy as np
import easyocr

from config import config

logger = logging.getLogger(__name__)

# Indian number-plate pattern: MH12AB1234 / MH 12 AB 1234
_PLATE_RE = re.compile(r"[A-Z]{2}\s?\d{2}\s?[A-Z]{1,3}\s?\d{4}", re.IGNORECASE)


class ANPREngine:
    def __init__(self) -> None:
        # gpu=True requires CUDA; fall back to CPU if unavailable
        self._reader = easyocr.Reader(
            ["en"],
            gpu=config.ANPR_GPU,
            verbose=False,
        )
        logger.info("EasyOCR reader initialised (GPU=%s).", config.ANPR_GPU)

    def read_plate(
        self, frame: np.ndarray, bbox: tuple[int, int, int, int]
    ) -> Optional[dict]:
        """
        Crop the vehicle bounding box, attempt to read the number plate.

        Returns:
            {"plate": "MH12AB1234", "confidence": 0.92} or None
        """
        x1, y1, x2, y2 = bbox
        # Guard against out-of-frame bounding boxes
        h, w = frame.shape[:2]
        x1, y1 = max(0, x1), max(0, y1)
        x2, y2 = min(w, x2), min(h, y2)

        if x2 <= x1 or y2 <= y1:
            return None

        roi = frame[y1:y2, x1:x2]
        if roi.size == 0:
            return None

        preprocessed = self._preprocess(roi)

        results = self._reader.readtext(preprocessed, detail=1, paragraph=False)

        best_plate: Optional[str] = None
        best_conf: float = 0.0

        for (_bbox, text, conf) in results:
            cleaned = text.replace(" ", "").upper()
            if _PLATE_RE.match(cleaned) and conf > config.ANPR_CONFIDENCE:
                if conf > best_conf:
                    best_plate = cleaned
                    best_conf = conf

        if best_plate:
            return {"plate": best_plate, "confidence": round(best_conf, 4)}
        return None

    # ── Image pre-processing ────────────────────────────────────────────────

    @staticmethod
    def _preprocess(img: np.ndarray) -> np.ndarray:
        """
        Enhance a cropped vehicle patch to maximise OCR accuracy.
        Works reasonably under low-light and moderate blur.
        """
        # Upscale small crops so OCR has enough pixels
        h, w = img.shape[:2]
        if w < 200:
            scale = 200 / w
            img = cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        # CLAHE — equalises contrast without blowing out bright areas
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        gray = clahe.apply(gray)

        # Bilateral filter — preserves edges while smoothing noise
        gray = cv2.bilateralFilter(gray, 9, 75, 75)

        # Adaptive threshold — handles uneven illumination
        thresh = cv2.adaptiveThreshold(
            gray, 255,
            cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY, 15, 2,
        )

        # Morphological opening — removes small noise specks
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
        thresh = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel)

        return thresh
