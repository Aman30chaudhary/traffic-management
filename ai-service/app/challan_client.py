"""
HTTP client that posts challan creation requests to the Node.js backend API.
Runs in a background thread pool so it never blocks the frame-processing loop.
"""

import logging
import time
from concurrent.futures import ThreadPoolExecutor

import httpx

from config import config

logger = logging.getLogger(__name__)

_executor = ThreadPoolExecutor(max_workers=4, thread_name_prefix="challan")


def submit_challan(payload: dict) -> None:
    """
    Fire-and-forget challan submission.
    payload keys: vehicle_number, violation_type, fine_amount,
                  description, image_url, camera_id, location, confidence
    """
    _executor.submit(_post, payload)


def _post(payload: dict) -> None:
    url = f"{config.BACKEND_URL}/api/challans/internal"
    headers = {"x-ai-service-secret": config.AI_SERVICE_SECRET}
    retries = 3

    for attempt in range(1, retries + 1):
        try:
            with httpx.Client(timeout=10) as client:
                r = client.post(url, json=payload, headers=headers)
                r.raise_for_status()
                logger.info("Challan submitted: %s", r.json().get("_id"))
                return
        except Exception as exc:
            logger.warning("Challan POST attempt %d failed: %s", attempt, exc)
            if attempt < retries:
                time.sleep(2 ** attempt)   # exponential back-off

    logger.error("Failed to submit challan after %d attempts: %s", retries, payload)
