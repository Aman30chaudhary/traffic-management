import cv2
import numpy as np
from ultralytics import YOLO
import threading
import time
import os
import uuid
from datetime import datetime

class TrafficDetector:
    def __init__(self, model_path='yolov8n.pt'):
        try:
            self.model = YOLO(model_path)
        except Exception:
            self.model = None
            print("YOLO model not found, running in simulation mode.")
        
        self.classes = {2: 'car', 3: 'motorcycle', 5: 'bus', 7: 'truck'}
        self.current_frame = None
        self.processed_frame = None
        self.vehicle_count = 0
        self.counts = {'car': 0, 'motorcycle': 0, 'bus': 0, 'truck': 0}
        self.traffic_level = "LOW"
        self.signal_status = "GREEN"
        self.timer = 20
        self.wrong_side_detected = False
        self.is_running = False
        self.lock = threading.Lock()
        self.optimization_logs = []
        self.violations_history = []
        self.prediction = "LOW"
        
        # Tracking for wrong side detection (simplified)
        self.prev_positions = {} # id -> (x, y)
        
        # Screenshot directory
        self.screenshot_dir = 'violations_screenshots'
        if not os.path.exists(self.screenshot_dir):
            os.makedirs(self.screenshot_dir)

    def process_video(self, source=0):
        self.is_running = True
        cap = cv2.VideoCapture(source)
        
        while self.is_running:
            ret, frame = cap.read()
            if not ret:
                # Simulation fallback if no camera
                frame = np.zeros((480, 640, 3), dtype=np.uint8)
                cv2.putText(frame, "SIMULATION MODE", (200, 240), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
                time.sleep(0.1)
                
                # Mock detection results
                mock_count = np.random.randint(5, 30)
                mock_counts = {
                    'car': int(mock_count * 0.6),
                    'motorcycle': int(mock_count * 0.2),
                    'bus': int(mock_count * 0.1),
                    'truck': int(mock_count * 0.1)
                }
                
                with self.lock:
                    self.vehicle_count = mock_count
                    self.counts = mock_counts
                    self._update_traffic_logic(mock_count)
                    
                    # Simulated processed frame
                    self.processed_frame = frame.copy()
                    for i in range(mock_count):
                        x, y = np.random.randint(50, 590), np.random.randint(50, 430)
                        cv2.rectangle(self.processed_frame, (x, y), (x+50, y+30), (0, 0, 255), 2)
                continue

            # Real AI Inference if model is loaded
            if self.model:
                results = self.model(frame, classes=list(self.classes.keys()), verbose=False)
                annotated_frame = results[0].plot()
                
                new_counts = {'car': 0, 'motorcycle': 0, 'bus': 0, 'truck': 0}
                boxes = results[0].boxes
                for box in boxes:
                    cls_id = int(box.cls[0])
                    label = self.classes.get(cls_id, 'unknown')
                    if label in new_counts:
                        new_counts[label] += 1
                
                count = len(boxes)
                
                with self.lock:
                    self.vehicle_count = count
                    self.counts = new_counts
                    self._update_traffic_logic(count)
                    self.processed_frame = annotated_frame
                    
                    # Auto Screenshot for violations
                    if self.wrong_side_detected:
                        self._capture_violation(annotated_frame)
            else:
                # Basic simulated frame processing
                time.sleep(0.05)
                
        cap.release()

    def _update_traffic_logic(self, count):
        # Traffic level
        if count > 20:
            new_level = "HIGH"
            self.timer = 60
        elif count > 10:
            new_level = "MEDIUM"
            self.timer = 40
        else:
            new_level = "LOW"
            self.timer = 20
            
        if new_level != self.traffic_level:
            log = {
                "time": datetime.now().strftime("%H:%M:%S"),
                "event": f"{new_level} traffic detected -> Signal timer set to {self.timer}s"
            }
            self.optimization_logs.append(log)
            if len(self.optimization_logs) > 10:
                self.optimization_logs.pop(0)
        
        self.traffic_level = new_level
        
        # Mock prediction (based on trend)
        self.prediction = "HIGH" if count > 15 else "MEDIUM" if count > 8 else "LOW"
        
        # Mock violation detection
        if count > 18 and time.time() % 15 < 1:
            if not self.wrong_side_detected:
                self.wrong_side_detected = True
                self._capture_violation(self.processed_frame)
        else:
            self.wrong_side_detected = False

    def _capture_violation(self, frame):
        if frame is None: return
        filename = f"violation_{uuid.uuid4().hex[:8]}.jpg"
        filepath = os.path.join(self.screenshot_dir, filename)
        cv2.imwrite(filepath, frame)
        
        violation = {
            "id": f"VIO-{uuid.uuid4().hex[:6].upper()}",
            "type": "Wrong Side",
            "vehicle_no": f"DL-{np.random.randint(1,99)}-{chr(65+np.random.randint(0,26))}{chr(65+np.random.randint(0,26))}-{np.random.randint(1000,9999)}",
            "location": "Sector 4 Main Junction",
            "time": datetime.now().strftime("%H:%M:%S"),
            "screenshot": filename,
            "fine": 500
        }
        self.violations_history.append(violation)
        if len(self.violations_history) > 20:
            self.violations_history.pop(0)

    def get_frame(self):
        with self.lock:
            if self.processed_frame is None:
                return None
            ret, buffer = cv2.imencode('.jpg', self.processed_frame)
            return buffer.tobytes()

    def get_data(self):
        with self.lock:
            return {
                "vehicle_count": self.vehicle_count,
                "counts": self.counts,
                "traffic_level": self.traffic_level,
                "signal_status": self.signal_status,
                "timer": self.timer,
                "wrong_side_detected": self.wrong_side_detected,
                "prediction": self.prediction,
                "optimization_logs": self.optimization_logs,
                "violations_history": self.violations_history,
                "timestamp": time.time()
            }

    def stop(self):
        self.is_running = False
