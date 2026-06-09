"""
Camera service — wraps OpenCV capture for both RTSP streams and local webcams.
Runs the capture loop in a daemon thread and exposes the latest frame via a
thread-safe property.  Automatically reconnects on stream failure.
"""

import cv2
import threading
import time
import logging
from typing import Optional

logger = logging.getLogger(__name__)


class CameraService:
    def __init__(
        self,
        source: str | int,
        width: int = 1280,
        height: int = 720,
        fps: int = 30,
        reconnect_delay: float = 3.0,
    ) -> None:
        self.source = source
        self.width = width
        self.height = height
        self.fps = fps
        self.reconnect_delay = reconnect_delay

        self._cap: Optional[cv2.VideoCapture] = None
        self._frame = None
        self._lock = threading.Lock()
        self._running = False
        self._thread: Optional[threading.Thread] = None
        self.connected = False

    # ── Public API ──────────────────────────────────────────────────────────

    def start(self) -> None:
        """Start the background capture thread."""
        self._running = True
        self._thread = threading.Thread(target=self._capture_loop, daemon=True)
        self._thread.start()
        logger.info("Camera service started for source: %s", self.source)

    def stop(self) -> None:
        """Signal the capture thread to stop and release the device."""
        self._running = False
        if self._thread:
            self._thread.join(timeout=5)
        self._release()
        logger.info("Camera service stopped.")

    @property
    def frame(self):
        """Return the latest captured frame (BGR numpy array) or None."""
        with self._lock:
            return self._frame.copy() if self._frame is not None else None

    # ── Internal ────────────────────────────────────────────────────────────

    def _open(self) -> bool:
        self._release()
        src = self.source if isinstance(self.source, int) else str(self.source)
        cap = cv2.VideoCapture(src)

        if isinstance(self.source, str) and self.source.startswith("rtsp"):
            # Use FFMPEG backend for RTSP; disable buffering for low latency
            cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)

        cap.set(cv2.CAP_PROP_FRAME_WIDTH, self.width)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, self.height)
        cap.set(cv2.CAP_PROP_FPS, self.fps)

        if cap.isOpened():
            self._cap = cap
            self.connected = True
            logger.info("Camera opened successfully: %s", self.source)
            return True

        logger.warning("Failed to open camera: %s", self.source)
        cap.release()
        return False

    def _release(self) -> None:
        if self._cap and self._cap.isOpened():
            self._cap.release()
        self._cap = None
        self.connected = False

    def _capture_loop(self) -> None:
        """Continuously reads frames; reconnects if the stream drops."""
        while self._running:
            if not self.connected:
                if not self._open():
                    time.sleep(self.reconnect_delay)
                    continue

            ret, frame = self._cap.read()
            if not ret:
                logger.warning("Frame read failed — reconnecting in %.1fs", self.reconnect_delay)
                self.connected = False
                time.sleep(self.reconnect_delay)
                continue

            with self._lock:
                self._frame = frame
