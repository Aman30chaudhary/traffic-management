import { format } from "date-fns";
import { useAuth } from "../../contexts/AuthContext";

const statusBadge = {
  pending: "badge-yellow",
  paid: "badge-green",
  disputed: "badge-blue",
  cancelled: "badge-gray",
};

const violationIcon = {
  RED_LIGHT_JUMP: "🔴",
  OVERSPEEDING: "⚡",
  WRONG_SIDE: "↩️",
  NO_HELMET: "⛑️",
  NO_SEATBELT: "🚗",
  BLACKLISTED_VEHICLE: "🚫",
};

export default function ChallanTable({ challans, onView, onStatusChange }) {
  const { isAdmin } = useAuth();

  return (
    <div className="card p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 bg-slate-900/80 border-b border-slate-800">
              {["Challan No.", "Vehicle", "Violation", "Fine", "Location", "Date", "Status", "Actions"].map(h => (
                <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {challans.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center text-slate-600 py-12">No challans found</td>
              </tr>
            )}
            {challans.map(c => (
              <tr key={c._id} className="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors">
                <td className="px-4 py-3 font-mono text-blue-400 whitespace-nowrap">{c.challanNumber}</td>
                <td className="px-4 py-3 font-mono font-medium text-slate-200 whitespace-nowrap">{c.vehicle_number}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className="flex items-center gap-1.5">
                    {violationIcon[c.violation_type] || "⚠️"}
                    {c.violation_type.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="px-4 py-3 text-red-400 font-semibold whitespace-nowrap">₹{c.fine_amount.toLocaleString()}</td>
                <td className="px-4 py-3 text-slate-500 whitespace-nowrap max-w-[140px] truncate">{c.location || "—"}</td>
                <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{format(new Date(c.createdAt), "dd MMM yy, HH:mm")}</td>
                <td className="px-4 py-3">
                  <span className={statusBadge[c.status] || "badge-gray"}>{c.status}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => onView(c)} className="text-xs text-blue-400 hover:text-blue-300">View</button>
                    {isAdmin && c.status === "pending" && (
                      <button onClick={() => onStatusChange(c._id, "paid")} className="text-xs text-emerald-400 hover:text-emerald-300">
                        Mark Paid
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
