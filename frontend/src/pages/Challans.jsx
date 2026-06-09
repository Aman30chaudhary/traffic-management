import { useEffect, useState, useCallback } from "react";
import api from "../api/axios";
import ChallanTable from "../components/Challan/ChallanTable";
import ChallanModal from "../components/Challan/ChallanModal";
import toast from "react-hot-toast";
import { useSocket } from "../contexts/SocketContext";

const VIOLATION_TYPES = [
  "", "RED_LIGHT_JUMP", "OVERSPEEDING", "WRONG_SIDE", "NO_HELMET", "NO_SEATBELT", "BLACKLISTED_VEHICLE",
];
const STATUSES = ["", "pending", "paid", "disputed", "cancelled"];

export default function Challans() {
  const [challans, setChallans] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({ vehicle_number: "", status: "", violation_type: "" });
  const { recentViolations } = useSocket();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20, ...filters });
      // Remove empty filters
      for (const [k, v] of [...params]) { if (!v) params.delete(k); }
      const { data } = await api.get(`/challans?${params}`);
      setChallans(data.challans);
      setTotal(data.total);
      setPages(data.pages);
    } catch { toast.error("Failed to load challans"); }
    finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { load(); }, [load]);

  // Prepend new real-time challans to the list
  useEffect(() => {
    if (recentViolations.length > 0 && page === 1) {
      const newest = recentViolations[0];
      if (newest?.challan) {
        setChallans(prev => {
          const exists = prev.some(c => c._id === newest.challan._id);
          return exists ? prev : [newest.challan, ...prev];
        });
      }
    }
  }, [recentViolations, page]);

  const updateStatus = async (id, status) => {
    await api.patch(`/challans/${id}/status`, { status });
    setChallans(prev => prev.map(c => c._id === id ? { ...c, status } : c));
    toast.success(`Challan marked as ${status}`);
  };

  const handleFilter = (key, val) => {
    setFilters(f => ({ ...f, [key]: val }));
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-bold text-slate-100">
          Challans <span className="text-slate-500 text-base font-normal">({total.toLocaleString()} total)</span>
        </h1>
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap gap-3">
        <input
          className="input w-44"
          placeholder="Vehicle number..."
          value={filters.vehicle_number}
          onChange={e => handleFilter("vehicle_number", e.target.value)}
        />
        <select
          className="input w-44"
          value={filters.status}
          onChange={e => handleFilter("status", e.target.value)}
        >
          {STATUSES.map(s => <option key={s} value={s}>{s || "All statuses"}</option>)}
        </select>
        <select
          className="input w-52"
          value={filters.violation_type}
          onChange={e => handleFilter("violation_type", e.target.value)}
        >
          {VIOLATION_TYPES.map(v => (
            <option key={v} value={v}>{v ? v.replace(/_/g, " ") : "All violations"}</option>
          ))}
        </select>
        <button className="btn-ghost text-sm" onClick={() => { setFilters({ vehicle_number: "", status: "", violation_type: "" }); setPage(1); }}>
          Clear
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="card text-center text-slate-500 py-12">Loading...</div>
      ) : (
        <>
          <ChallanTable
            challans={challans}
            onView={setSelected}
            onStatusChange={updateStatus}
          />
          {/* Pagination */}
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>Page {page} of {pages}</span>
            <div className="flex gap-2">
              <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Prev</button>
              <button className="btn-ghost" disabled={page >= pages} onClick={() => setPage(p => p + 1)}>Next</button>
            </div>
          </div>
        </>
      )}

      {selected && <ChallanModal challan={selected} onClose={() => setSelected(null)} onStatusChange={updateStatus} />}
    </div>
  );
}
