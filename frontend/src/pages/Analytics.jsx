import { useEffect, useState } from "react";
import api from "../api/axios";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

const COLOURS = ["#3b82f6", "#ef4444", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899"];

export default function Analytics() {
  const [overTime, setOverTime] = useState([]);
  const [byType, setByType] = useState([]);
  const [cameras, setCameras] = useState([]);
  const [period, setPeriod] = useState(30);

  useEffect(() => {
    const load = async () => {
      const [ot, bt, cam] = await Promise.all([
        api.get(`/dashboard/violations-over-time?days=${period}`),
        api.get(`/dashboard/violations-by-type?days=${period}`),
        api.get("/dashboard/camera-stats"),
      ]);
      setOverTime(ot.data);
      setByType(bt.data.map(d => ({ name: d._id.replace(/_/g, " "), count: d.count, revenue: d.revenue })));
      setCameras(cam.data.map(d => ({ name: d._id, count: d.count, revenue: d.revenue })));
    };
    load();
  }, [period]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-100">Analytics</h1>
        <select
          className="input w-36 text-sm"
          value={period}
          onChange={e => setPeriod(+e.target.value)}
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {/* Violations over time */}
      <div className="card">
        <h2 className="text-sm font-semibold text-slate-400 mb-4">Violations Over Time</h2>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={overTime} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="date" stroke="#475569" tick={{ fontSize: 11 }} />
            <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
              labelStyle={{ color: "#94a3b8" }}
            />
            <Legend />
            <Line type="monotone" dataKey="count" stroke="#3b82f6" dot={false} name="Violations" strokeWidth={2} />
            <Line type="monotone" dataKey="revenue" stroke="#10b981" dot={false} name="Revenue (₹)" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Two column charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Violations by type - bar */}
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-400 mb-4">Violations by Type</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byType} margin={{ top: 5, right: 10, left: 0, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#475569" tick={{ fontSize: 10, fill: "#64748b" }} angle={-30} textAnchor="end" />
              <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }} />
              <Bar dataKey="count" name="Count">
                {byType.map((_, i) => <Cell key={i} fill={COLOURS[i % COLOURS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Violations distribution - pie */}
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-400 mb-4">Distribution</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={byType}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ name, percent }) => `${name.split(" ")[0]} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {byType.map((_, i) => <Cell key={i} fill={COLOURS[i % COLOURS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Camera stats */}
      <div className="card">
        <h2 className="text-sm font-semibold text-slate-400 mb-4">Violations per Camera</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={cameras} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="name" stroke="#475569" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" />
            <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }} />
            <Bar dataKey="count" fill="#8b5cf6" name="Violations" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
