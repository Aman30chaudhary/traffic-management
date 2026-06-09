import { useEffect, useState } from "react";
import api from "../api/axios";
import LiveFeed from "../components/Camera/LiveFeed";
import { useSocket } from "../contexts/SocketContext";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

const AI_BASE = import.meta.env.VITE_AI_URL || "http://localhost:8000";

export default function Cameras() {
  const [cameras, setCameras] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ camera_id: "", name: "", location: "", rtsp_url: "", stream_url: "" });
  const { joinCamera, leaveCamera } = useSocket();
  const { isAdmin } = useAuth();

  useEffect(() => {
    api.get("/cameras").then(r => {
      setCameras(r.data);
      if (r.data.length > 0) setSelected(r.data[0]);
    });
  }, []);

  useEffect(() => {
    if (selected) joinCamera(selected.camera_id);
    return () => { if (selected) leaveCamera(selected.camera_id); };
  }, [selected]);

  const addCamera = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/cameras", form);
      setCameras(c => [...c, data]);
      setShowAdd(false);
      setForm({ camera_id: "", name: "", location: "", rtsp_url: "", stream_url: "" });
      toast.success("Camera added");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to add camera");
    }
  };

  const removeCamera = async (id) => {
    if (!confirm("Remove this camera?")) return;
    await api.delete(`/cameras/${id}`);
    setCameras(c => c.filter(cam => cam._id !== id));
    if (selected?._id === id) setSelected(null);
    toast.success("Camera removed");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-100">Live Cameras</h1>
        {isAdmin && (
          <button className="btn-primary text-sm" onClick={() => setShowAdd(true)}>
            + Add Camera
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Camera list */}
        <div className="card lg:col-span-1 space-y-2 max-h-[600px] overflow-y-auto">
          {cameras.map(cam => (
            <button
              key={cam._id}
              onClick={() => setSelected(cam)}
              className={`w-full text-left px-3 py-3 rounded-lg transition-colors border ${
                selected?._id === cam._id
                  ? "bg-blue-600/20 border-blue-600/40 text-blue-300"
                  : "border-slate-800 hover:bg-slate-800 text-slate-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${cam.is_active ? "bg-emerald-400" : "bg-red-500"}`} />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{cam.name}</p>
                  <p className="text-xs text-slate-500 truncate">{cam.location}</p>
                  <p className="text-xs text-slate-600 font-mono">{cam.camera_id}</p>
                </div>
              </div>
              {isAdmin && (
                <button
                  onClick={e => { e.stopPropagation(); removeCamera(cam._id); }}
                  className="mt-2 text-xs text-red-400 hover:text-red-300"
                >
                  Remove
                </button>
              )}
            </button>
          ))}
          {cameras.length === 0 && (
            <p className="text-slate-600 text-sm text-center py-8">No cameras configured</p>
          )}
        </div>

        {/* Live feed */}
        <div className="card lg:col-span-3">
          {selected ? (
            <LiveFeed
              camera={selected}
              streamUrl={selected.stream_url || `${AI_BASE}/stream`}
            />
          ) : (
            <div className="flex items-center justify-center h-72 text-slate-600">
              Select a camera to view live feed
            </div>
          )}
        </div>
      </div>

      {/* Add camera modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Add Camera</h2>
            <form onSubmit={addCamera} className="space-y-3">
              {[
                { key: "camera_id", label: "Camera ID", placeholder: "CAM-001" },
                { key: "name", label: "Name", placeholder: "Main Junction North" },
                { key: "location", label: "Location", placeholder: "MG Road, Bangalore" },
                { key: "rtsp_url", label: "RTSP URL", placeholder: "rtsp://..." },
                { key: "stream_url", label: "AI Stream URL", placeholder: "http://..." },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs text-slate-400 mb-1">{label}</label>
                  <input
                    className="input"
                    placeholder={placeholder}
                    value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    required={["camera_id", "name", "location"].includes(key)}
                  />
                </div>
              ))}
              <div className="flex gap-3 mt-4">
                <button type="submit" className="btn-primary flex-1">Add</button>
                <button type="button" className="btn-ghost flex-1" onClick={() => setShowAdd(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
