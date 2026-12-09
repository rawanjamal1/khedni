export const seats = ["F1", "F2", "R1", "R2", "R3"];
const front = ["F1", "F2"];
const rear = ["R1", "R2", "R3"];
const active = ["pending", "awaiting_payment", "confirmed"];
const pendingHoldMs = 10 * 60_000;
const paymentHoldMs = 5 * 60_000;
export const funds = (cents) => `$${(cents / 100).toFixed(2)}`;

export function bookingStatus(booking, now = Date.now()) {
  return ["pending", "awaiting_payment"].includes(booking.status) && booking.expiresAt <= now
    ? "expired" : booking.status;
}

export function cabinInventory(ride, bookings, now = Date.now()) {
  const occupancy = {};
  for (const booking of bookings) {
    if (booking.rideId !== ride.id || !active.includes(bookingStatus(booking, now))) continue;
    const ids = booking.fullCar ? seats : Object.keys(booking.selection);
    for (const id of ids) {
      occupancy[id] = { gender: booking.selection[id], status: booking.status === "confirmed" ? "reserved" : "held" };
    }
  }
  return occupancy;
}

function canComplete(row, patterns, positions) {
  return patterns.some((pattern) => row.every((id, index) => !positions[id] || positions[id] === pattern[index]));
}

export function validateBooking(ride, bookings, request, now = Date.now()) {
  if (!ride || ride.status !== "published" || Date.parse(ride.departure) <= now) return "This ride is no longer accepting bookings.";
  const occupancy = cabinInventory(ride, bookings, now);
  if (request.fullCar) {
    return Object.keys(occupancy).length || seats.some((id) => !ride.openSeats.includes(id))
      ? "The full car requires an entirely available cabin." : "";
  }
  const entries = Object.entries(request.selection);
  if (!entries.length) return "Choose at least one seat.";
  for (const [id, gender] of entries) {
    if (!seats.includes(id) || !ride.openSeats.includes(id) || occupancy[id]) return `Seat ${id} is unavailable.`;
    if (!["M", "F"].includes(gender)) return `Choose a gender for seat ${id}.`;
  }
  const positions = { ...Object.fromEntries(Object.entries(occupancy).map(([id, item]) => [id, item.gender])), ...request.selection };
  if (!canComplete(front, ["MM", "FF"], positions)) return "Occupied front seats must have matching genders.";
  if (!canComplete(rear, ["MMM", "FFF", "MFF", "FFM"], positions)) return "These rear seats cannot complete an eligible row arrangement.";
  return "";
}

export function quoteFare(ride, request) {
  return ride.fare * (request.fullCar ? 3 : Object.keys(request.selection).length);
}

export function requestBooking(state, action, now) {
  const ride = state.rides.find(({ id }) => id === action.rideId);
  const selection = action.fullCar ? {} : { ...action.selection };
  const request = { selection, fullCar: Boolean(action.fullCar) };
  const error = validateBooking(ride, state.bookings, request, now);
  if (error) return { state, error };
  const booking = {
    ...request, id: action.id, rideId: ride.id, passenger: action.passenger,
    fare: quoteFare(ride, request), status: "pending", createdAt: now,
    expiresAt: Math.min(Date.parse(ride.departure), now + pendingHoldMs),
  };
  return { state: { ...state, bookings: [...state.bookings, booking] }, id: booking.id };
}

export function changeBooking(state, action, now) {
  const booking = state.bookings.find(({ id }) => id === action.id);
  if (!booking) return { state, error: "Booking could not be found." };
  const status = bookingStatus(booking, now);
  const ride = state.rides.find(({ id }) => id === booking.rideId);
  if (!ride || Date.parse(ride.departure) <= now || status === "expired") return { state, error: "This booking has expired." };
  let updated;
  let transaction;
  if (action.type === "accept" && status === "pending") {
    updated = { ...booking, status: "awaiting_payment", expiresAt: Math.min(Date.parse(ride.departure), now + paymentHoldMs) };
  } else if (action.type === "reject" && status === "pending") {
    updated = { ...booking, status: "rejected" };
  } else if (action.type === "cancel" && active.includes(status)) {
    updated = { ...booking, status: "cancelled" };
    if (booking.payment === "simulated_paid") transaction = { id: `refund-${booking.id}`, amount: booking.fare, label: "Simulated refund", at: now };
  } else if (action.type === "pay" && status === "awaiting_payment") {
    if (!["cash", "demo"].includes(action.method)) return { state, error: "Choose a valid payment method." };
    if (action.method === "demo") {
      if (action.fail || walletBalance(state) < booking.fare) return { state, error: "Simulated payment declined. Try again, top up, or choose cash." };
      transaction = { id: `pay-${booking.id}`, amount: -booking.fare, label: "Simulated fare", at: now };
    }
    updated = {
      ...booking, status: "confirmed", payment: action.method === "cash" ? "cash_due" : "simulated_paid",
      ticket: `KH-${booking.id.slice(0, 8).toUpperCase()}`,
    };
  } else {
    return { state, error: "This booking no longer accepts that action." };
  }
  return {
    state: {
      ...state,
      bookings: state.bookings.map((item) => item.id === updated.id ? updated : item),
      transactions: transaction ? [...state.transactions, transaction] : state.transactions,
    },
    id: updated.id,
  };
}

export function walletBalance(state) {
  return state.transactions.reduce((balance, entry) => balance + entry.amount, 0);
}
