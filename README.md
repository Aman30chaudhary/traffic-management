# AI Traffic Management System

Production-ready, microservices-based intelligent traffic system.

## Architecture

```
React Dashboard (5173) → Node.js Backend (5000) → MongoDB
                                     ↑
                          AI Service (8000)
                          YOLOv8 + DeepSORT + EasyOCR
                                     ↑
                             Camera (RTSP/USB)
```

See full documentation in the project files.
