import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import api from "../../api/axios";

export default function TrafficChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    api.get("/dashboard/violations-over-time?days=7").then(r =>
      setData(r.data.map(d => ({
        date: d.date.slice(5),   // MM-DD
        violations: d.count,
        revenue: d.revenue,
      })))
    );
  }, []);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <defs>
          <linearGradient id="violGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey="date" stroke="#475569" tick={{ fontSize: 11 }} />
        <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
        <Tooltip
          contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
          labelStyle={{ color: "#94a3b8" }}
        />
        <Area type="monotone" dataKey="violations" stroke="#3b82f6" fill="url(#violGrad)" name="Violations" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
