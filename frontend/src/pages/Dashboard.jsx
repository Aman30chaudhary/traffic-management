import { useEffect, useState } from "react";
import api from "../api/axios";
import { useSocket } from "../contexts/SocketContext";
import ViolationChart from "../components/Charts/ViolationChart";
import TrafficChart from "../components/Charts/TrafficChart";
import ViolationAlert from "../components/Alerts/ViolationAlert";
import { formatDistanceToNow } from "date-fns";

const StatCard = ({ icon, label, value, sub, colour }) => (
  <div className="stat-card">
    <div className={`stat-icon ${colour}`}>{icon}</div>
    <div>
      <p className="text-2xl font-bold text-slate-100">{value ?? "—"}</p>
      <p className="text-sm text-slate-400">{label}</p>
      {sub && <p className="text-xs text-slate-600 mt-0.5">{sub}</p>}
    </div>
  </div>
);

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [topOffenders, setTopOffenders] = useState([]);
  const { recentViolations } = useSocket();

  useEffect(() => {
    const load = async () => {
      const [s, t] = await Promise.all([
        api.get("/dashboard/summary"),
        api.get("/dashboard/top-offenders"),
      ]);
      setSummary(s.data);
      setTopOffenders(t.data);
    };
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-100">Dashboard</h1>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="📋" label="Total Challans" value={summary?.totalChallans?.toLocaleString()} colour="bg-blue-500/10" />
        <StatCard icon="🚨" label="Today's Violations" value={summary?.todayChallans} sub="past 24 h" colour="bg-red-500/10" />
        <StatCard icon="💰" label="Total Revenue" value={summary ? `₹${summary.totalRevenue.toLocaleString()}` : null} colour="bg-emerald-500/10" />
        <StatCard icon="📷" label="Active Cameras" value={summary?.activeCameras} colour="bg-purple-500/10" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-400 mb-4">Violations by Type (30 days)</h2>
          <ViolationChart />
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-400 mb-4">Daily Violations (7 days)</h2>
          <TrafficChart />
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Live alerts */}
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-400 mb-4">Live Violation Feed</h2>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {recentViolations.length === 0 ? (
              <p className="text-slate-600 text-sm py-8 text-center">No violations yet...</p>
            ) : (
              recentViolations.map((v, i) => (
                <ViolationAlert key={i} violation={v} />
              ))
            )}
          </div>
        </div>

        {/* Top offenders */}
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-400 mb-4">Top Offenders</h2>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {topOffenders.map((v, i) => (
              <div key={v._id} className="flex items-center gap-3 py-2 border-b border-slate-800 last:border-0">
                <span className="text-slate-600 text-sm w-5 text-right">{i + 1}.</span>
                <div className="flex-1 min-w-0">
                  <p className="font-mono font-medium text-slate-200 text-sm">{v.vehicle_number}</p>
                  <p className="text-xs text-slate-500">{v.owner_name || "Unknown owner"}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-red-400">{v.total_violations} violations</p>
                  <p className="text-xs text-slate-500">₹{v.total_fines?.toLocaleString()}</p>
                </div>
                {v.is_blacklisted && <span className="badge-red">BL</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
