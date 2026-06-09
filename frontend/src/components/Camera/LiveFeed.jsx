import { useState, useEffect } from "react";

export default function LiveFeed({ camera, streamUrl }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(false);

  // Poll AI service stats
  useEffect(() => {
    const AI_BASE = import.meta.env.VITE_AI_URL || "http://localhost:8000";
    const poll = async () => {
      try {
        const res = await fetch(`${AI_BASE}/stats`);
        if (res.ok) setStats(await res.json());
      } catch { /* AI service unreachable */ }
    };
    poll();
    const t = setInterval(poll, 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-200">{camera.name}</h3>
          <p className="text-xs text-slate-500">{camera.location} · {camera.camera_id}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${camera.is_active ? "bg-emerald-400 animate-pulse" : "bg-red-500"}`} />
          <span className="text-xs text-slate-500">{camera.is_active ? "Live" : "Offline"}</span>
        </div>
      </div>

      {/* MJPEG stream */}
      <div className="relative bg-black rounded-xl overflow-hidden aspect-video">
        {!error ? (
          <img
            src={streamUrl}
            alt="Live camera feed"
            className="w-full h-full object-contain"
            onError={() => setError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
            <span className="text-4xl mb-2">📷</span>
            <p className="text-sm">Stream unavailable</p>
            <p className="text-xs mt-1">{streamUrl}</p>
            <button
              className="mt-3 btn-ghost text-xs"
              onClick={() => setError(false)}
            >
              Retry
            </button>
          </div>
        )}

        {/* Overlay stats */}
        {stats && !error && (
          <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
            <span className="bg-black/70 text-xs px-2 py-1 rounded text-slate-300">
              {stats.fps} FPS
            </span>
            <span className="bg-black/70 text-xs px-2 py-1 rounded text-slate-300">
              {stats.vehicles} vehicles
            </span>
            <span className={`text-xs px-2 py-1 rounded font-semibold ${
              stats.traffic_light === "red" ? "bg-red-600/80 text-white" :
              stats.traffic_light === "green" ? "bg-emerald-600/80 text-white" :
              stats.traffic_light === "yellow" ? "bg-amber-500/80 text-white" :
              "bg-black/70 text-slate-400"
            }`}>
              {stats.traffic_light?.toUpperCase()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
