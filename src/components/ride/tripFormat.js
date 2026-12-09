export const displayTime = (value) => new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
export const displayDate = (value) => new Date(value).toLocaleDateString([], { month: "short", day: "numeric" });
export const statusLabels = {
  pending: "Pending Captain Approval", awaiting_payment: "Accepted · payment due", confirmed: "Confirmed",
  rejected: "Rejected", cancelled: "Cancelled", expired: "Expired",
};
