export const VIOLATION_TYPES = {
  RED_LIGHT_JUMP: { label: "Red Light Jump", icon: "🔴", fine: 1000 },
  OVERSPEEDING: { label: "Overspeeding", icon: "⚡", fine: 2000 },
  WRONG_SIDE: { label: "Wrong Side Driving", icon: "↩️", fine: 5000 },
  NO_HELMET: { label: "No Helmet", icon: "⛑️", fine: 1000 },
  NO_SEATBELT: { label: "No Seatbelt", icon: "🚗", fine: 1000 },
  BLACKLISTED_VEHICLE: { label: "Blacklisted Vehicle", icon: "🚫", fine: 0 },
};

export const CHALLAN_STATUSES = ["pending", "paid", "disputed", "cancelled"];
