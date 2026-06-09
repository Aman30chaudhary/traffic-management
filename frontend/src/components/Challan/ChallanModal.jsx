import { format } from "date-fns";
import { useAuth } from "../../contexts/AuthContext";

const STATUSES = ["pending", "paid", "disputed", "cancelled"];

export default function ChallanModal({ challan: c, onClose, onStatusChange }) {
  const { isAdmin } = useAuth();

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="card w-full max-w-lg animate-slide-in">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100">{c.challanNumber}</h2>
            <p className="text-sm text-slate-500">{format(new Date(c.createdAt), "dd MMMM yyyy, HH:mm")}</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 text-xl leading-none">&times;</button>
        </div>

        {/* Evidence image */}
        {c.image_url && (
          <div className="mb-4 rounded-lg overflow-hidden bg-black">
            <img src={c.image_url} alt="Violation evidence" className="w-full max-h-60 object-contain" />
          </div>
        )}

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          {[
            ["Vehicle No.", c.vehicle_number],
            ["Violation", c.violation_type?.replace(/_/g, " ")],
            ["Fine Amount", `₹${c.fine_amount?.toLocaleString()}`],
            ["Camera", c.camera_id],
            ["Location", c.location || "—"],
            ["Status", c.status],
            ["SMS Sent", c.sms_sent ? "Yes" : "No"],
            ["Email Sent", c.email_sent ? "Yes" : "No"],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="text-xs text-slate-500">{k}</p>
              <p className="text-slate-200 font-medium">{v}</p>
            </div>
          ))}
        </div>

        {c.description && (
          <p className="text-xs text-slate-500 bg-slate-800 rounded p-2 mb-4">{c.description}</p>
        )}

        {/* Status update */}
        {isAdmin && (
          <div className="flex gap-2 flex-wrap">
            {STATUSES.filter(s => s !== c.status).map(s => (
              <button
                key={s}
                onClick={() => { onStatusChange(c._id, s); onClose(); }}
                className="btn-ghost text-sm capitalize border border-slate-700"
              >
                Mark {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
