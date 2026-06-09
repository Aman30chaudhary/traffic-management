import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import { format } from "date-fns";

const statusBadge = {
  pending: "badge-yellow",
  paid: "badge-green",
  disputed: "badge-blue",
  cancelled: "badge-gray",
};

export default function VehicleSearch() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { isAdmin } = useAuth();

  const search = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/challans/vehicle/${query.trim()}`);
      setResult(data);
    } catch (err) {
      toast.error(err.response?.data?.error || "Vehicle not found");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const toggleBlacklist = async () => {
    const vn = result.vehicle?.vehicle_number || query.trim();
    if (result.vehicle?.is_blacklisted) {
      await api.delete(`/vehicles/${vn}/blacklist`);
      toast.success("Removed from blacklist");
    } else {
      const reason = prompt("Blacklist reason:");
      if (!reason) return;
      await api.post(`/vehicles/${vn}/blacklist`, { reason });
      toast.success("Vehicle blacklisted");
    }
    search({ preventDefault: () => {} });
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-slate-100">Vehicle Search</h1>

      {/* Search bar */}
      <div className="card">
        <form onSubmit={search} className="flex gap-3">
          <input
            className="input flex-1 font-mono uppercase"
            placeholder="Enter vehicle number (e.g. MH12AB1234)"
            value={query}
            onChange={e => setQuery(e.target.value.toUpperCase())}
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
      </div>

      {result && (
        <div className="space-y-4">
          {/* Vehicle info */}
          <div className="card">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-mono font-bold text-slate-100">
                    {result.vehicle?.vehicle_number || query}
                  </h2>
                  {result.vehicle?.is_blacklisted && (
                    <span className="badge-red">BLACKLISTED</span>
                  )}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
                  {[
                    ["Owner", result.vehicle?.owner_name],
                    ["Phone", result.vehicle?.owner_phone],
                    ["Email", result.vehicle?.owner_email],
                    ["Type", result.vehicle?.vehicle_type],
                    ["Make / Model", `${result.vehicle?.make || ""} ${result.vehicle?.model || ""}`.trim()],
                    ["Total Violations", result.vehicle?.total_violations],
                    ["Total Fines", result.vehicle ? `₹${result.vehicle.total_fines?.toLocaleString()}` : null],
                  ].map(([k, v]) => v ? (
                    <div key={k}>
                      <span className="text-slate-500">{k}: </span>
                      <span className="text-slate-300">{v}</span>
                    </div>
                  ) : null)}
                </div>
                {result.vehicle?.blacklist_reason && (
                  <p className="mt-2 text-xs text-red-400">Reason: {result.vehicle.blacklist_reason}</p>
                )}
              </div>
              {isAdmin && (
                <button
                  onClick={toggleBlacklist}
                  className={result.vehicle?.is_blacklisted ? "btn-ghost text-sm" : "btn-danger text-sm"}
                >
                  {result.vehicle?.is_blacklisted ? "Remove Blacklist" : "Blacklist Vehicle"}
                </button>
              )}
            </div>
          </div>

          {/* Challan history */}
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-400 mb-3">
              Challan History ({result.challans?.length || 0})
            </h3>
            {result.challans?.length === 0 ? (
              <p className="text-slate-600 text-sm py-4 text-center">No challans found</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-slate-500 border-b border-slate-800">
                      <th className="pb-2 pr-4">Challan No.</th>
                      <th className="pb-2 pr-4">Violation</th>
                      <th className="pb-2 pr-4">Fine</th>
                      <th className="pb-2 pr-4">Location</th>
                      <th className="pb-2 pr-4">Date</th>
                      <th className="pb-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.challans.map(c => (
                      <tr key={c._id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                        <td className="py-2 pr-4 font-mono text-blue-400">{c.challanNumber}</td>
                        <td className="py-2 pr-4 text-slate-300">{c.violation_type.replace(/_/g, " ")}</td>
                        <td className="py-2 pr-4 text-red-400 font-medium">₹{c.fine_amount.toLocaleString()}</td>
                        <td className="py-2 pr-4 text-slate-500">{c.location || "—"}</td>
                        <td className="py-2 pr-4 text-slate-500">{format(new Date(c.createdAt), "dd MMM yy")}</td>
                        <td className="py-2">
                          <span className={statusBadge[c.status] || "badge-gray"}>{c.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
