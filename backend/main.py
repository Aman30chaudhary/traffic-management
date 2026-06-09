from fastapi import FastAPI, WebSocket, HTTPException
from fastapi.responses import StreamingResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn
import asyncio
from detection.model import TrafficDetector
import threading
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

detector = TrafficDetector()

# Serve static screenshots
if not os.path.exists('violations_screenshots'):
    os.makedirs('violations_screenshots')
app.mount("/screenshots", StaticFiles(directory="violations_screenshots"), name="screenshots")

@app.on_event("startup")
async def startup_event():
    # Start detection in a separate thread
    # source=0 for webcam, or path to video file
    thread = threading.Thread(target=detector.process_video, args=(0,))
    thread.daemon = True
    thread.start()

@app.get("/video-feed")
async def video_feed():
    def generate():
        while True:
            frame = detector.get_frame()
            if frame:
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
            import time
            time.sleep(0.05) # ~20 FPS

    return StreamingResponse(generate(), media_type="multipart/x-mixed-replace; boundary=frame")

@app.get("/get-data")
async def get_data():
    return detector.get_data()

@app.get("/violations")
async def get_violations():
    data = detector.get_data()
    return data.get("violations_history", [])

@app.get("/analytics")
async def get_analytics():
    data = detector.get_data()
    return {
        "counts": data.get("counts"),
        "traffic_level": data.get("traffic_level"),
        "prediction": data.get("prediction"),
        "optimization_logs": data.get("optimization_logs")
    }

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            data = detector.get_data()
            await websocket.send_json(data)
            await asyncio.sleep(2) # Update every 2 seconds
    except Exception as e:
        print(f"Websocket error: {e}")
    finally:
        await websocket.close()

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
