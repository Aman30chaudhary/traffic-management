"""
Image storage helper — uploads violation evidence frames to Cloudinary.
Falls back to local disk when Cloudinary credentials are absent.
"""

import io
import logging
import os
import time
from pathlib import Path
from typing import Optional

import cv2
import numpy as np

logger = logging.getLogger(__name__)

_LOCAL_DIR = Path("evidence")
_LOCAL_DIR.mkdir(exist_ok=True)


def _cloudinary_available() -> bool:
    from config import config
    return all([
        config.CLOUDINARY_CLOUD_NAME,
        config.CLOUDINARY_API_KEY,
        config.CLOUDINARY_API_SECRET,
    ])


def upload_evidence(frame: np.ndarray, filename: str) -> str:
    """
    Upload a BGR frame as a JPEG and return the public URL.
    Uses Cloudinary if credentials are set, otherwise saves locally.
    """
    _, buf = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 90])
    img_bytes = buf.tobytes()

    if _cloudinary_available():
        return _upload_cloudinary(img_bytes, filename)
    return _save_local(img_bytes, filename)


def _upload_cloudinary(img_bytes: bytes, filename: str) -> str:
    import cloudinary
    import cloudinary.uploader
    from config import config

    cloudinary.config(
        cloud_name=config.CLOUDINARY_CLOUD_NAME,
        api_key=config.CLOUDINARY_API_KEY,
        api_secret=config.CLOUDINARY_API_SECRET,
        secure=True,
    )
    result = cloudinary.uploader.upload(
        img_bytes,
        public_id=f"traffic/{filename}",
        resource_type="image",
        overwrite=True,
    )
    logger.info("Uploaded evidence to Cloudinary: %s", result["secure_url"])
    return result["secure_url"]


def _save_local(img_bytes: bytes, filename: str) -> str:
    path = _LOCAL_DIR / f"{filename}.jpg"
    path.write_bytes(img_bytes)
    logger.info("Evidence saved locally: %s", path)
    return str(path)
