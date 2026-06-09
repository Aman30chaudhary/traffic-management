import { formatDistanceToNow } from "date-fns";

const violationColour = {
  RED_LIGHT_JUMP: "border-red-600/40 bg-red-950/30",
  OVERSPEEDING: "border-orange-600/40 bg-orange-950/30",
  WRONG_SIDE: "border-yellow-600/40 bg-yellow-950/30",
  NO_HELMET: "border-purple-600/40 bg-purple-950/30",
  NO_SEATBELT: "border-blue-600/40 bg-blue-950/30",
  BLACKLISTED_VEHICLE: "border-red-700/50 bg-red-950/50",
};

const violationIcon = {
  RED_LIGHT_JUMP: "🔴",
  OVERSPEEDING: "⚡",
  WRONG_SIDE: "↩️",
  NO_HELMET: "⛑️",
  NO_SEATBELT: "🚗",
  BLACKLISTED_VEHICLE: "🚫",
};

export default function ViolationAlert({ violation: v }) {
  const colour = violationColour[v.violation_type] || "border-slate-700 bg-slate-800/30";
  const icon = violationIcon[v.violation_type] || "⚠️";
  const ts = v.timestamp ? new Date(v.timestamp * 1000) : (v.challan?.createdAt ? new Date(v.challan.createdAt) : new Date());

  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg border ${colour} animate-slide-in`}>
      <span className="text-lg flex-shrink-0 mt-0.5">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono font-semibold text-slate-200 text-sm">{v.vehicle_number}</span>
          <span className="text-xs text-slate-500 flex-shrink-0">
            {formatDistanceToNow(ts, { addSuffix: true })}
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">{v.violation_type?.replace(/_/g, " ")}</p>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-red-400 font-medium">₹{v.fine_amount?.toLocaleString()}</span>
          {v.location && <span className="text-xs text-slate-600 truncate">{v.location}</span>}
        </div>
      </div>
    </div>
  );
}
