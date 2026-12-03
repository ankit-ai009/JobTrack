export const STATUSES = [["wishlist", "Wishlist"], ["applied", "Applied"], ["interview", "Interview"],
  ["offer", "Offer"], ["rejected", "Rejected"], ["withdrawn", "Withdrawn"]];
export const COLOR = { wishlist: "#64748b", applied: "#2563eb", interview: "#d97706",
  offer: "#16a34a", rejected: "#dc2626", withdrawn: "#78716c" };
export const labelOf = (s) => STATUSES.find((x) => x[0] === s)?.[1] || s;
