import { useAuth } from "../../contexts/AuthContext";
import { useSocket } from "../../contexts/SocketContext";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="h-14 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-500">AI Traffic Management System</span>
      </div>

      <div className="flex items-center gap-4">
        {/* Real-time connection indicator */}
        <div className="flex items-center gap-1.5 text-xs">
          <span className={`w-2 h-2 rounded-full ${connected ? "bg-emerald-400 animate-pulse" : "bg-red-500"}`} />
          <span className={connected ? "text-emerald-400" : "text-red-400"}>
            {connected ? "Live" : "Offline"}
          </span>
        </div>

        <button onClick={handleLogout} className="btn-ghost text-sm">
          Sign out
        </button>
      </div>
    </header>
  );
}
