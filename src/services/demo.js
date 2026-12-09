import { changeBooking, requestBooking, seats } from "../domain/booking.js";

export const demoKey = "khedni-demo-v2";
export const stops = {
  Danniyeh: { location: [34.3903, 36.0292], pickup: "Sir El Danniyeh Square" },
  Tripoli: { location: [34.4367, 35.8497], pickup: "Al-Tall Square" },
};

export function initialDemo(now = Date.now()) {
  const entries = [
    ["Rami Haddad", "Toyota RAV4", "Danniyeh", 450, "corridor-suv.jpg"],
    ["Nour Mansour", "Corolla Hybrid", "Tripoli", 400],
    ["Karim El-Ali", "Mercedes sedan", "Danniyeh", 500, "corridor-sedan.jpg"],
  ];
  return {
    rides: entries.map(([captain, vehicle, from, fare, vehicleImage], index) => ({
      id: `corridor-${index + 1}`, captain, vehicle, from, to: from === "Tripoli" ? "Danniyeh" : "Tripoli",
      fare, vehicleImage, departure: new Date(now + (index + 2) * 3600_000).toISOString(), openSeats: [...seats], status: "published",
    })),
    bookings: [],
    transactions: [{ id: "demo-opening", at: now, amount: 4250, label: "Demo starting balance" }],
    support: [],
    profile: {},
    journeys: {},
  };
}

export function applyDemoAction(state, action, now = Date.now()) {
  if (action.type === "request") return requestBooking(state, action, now);
  if (["accept", "reject", "cancel", "pay"].includes(action.type)) return changeBooking(state, action, now);
  if (action.type === "publish") {
    const ride = action.ride;
    if (!Object.hasOwn(stops, ride.from) || !Object.hasOwn(stops, ride.to) || ride.from === ride.to ||
      !Number.isFinite(Date.parse(ride.departure)) || Date.parse(ride.departure) <= now ||
      !Number.isSafeInteger(ride.fare) || ride.fare <= 0 || !ride.vehicle.trim() ||
      !ride.openSeats.length || new Set(ride.openSeats).size !== ride.openSeats.length ||
      ride.openSeats.some((id) => !seats.includes(id))) {
      return { state, error: "Choose different stops, a future departure, a vehicle, a valid fare, and an open seat." };
    }
    return { state: { ...state, rides: [...state.rides, { ...ride, status: "published" }] }, id: ride.id };
  }
  if (action.type === "topup" && [1000, 2500, 5000].includes(action.amount)) {
    return { state: { ...state, transactions: [...state.transactions, { id: action.id, at: now, amount: action.amount, label: "Simulated top-up" }] } };
  }
  if (action.type === "support") return { state: { ...state, support: [...state.support, { ...action.ticket, at: now, status: "Submitted" }] } };
  if (action.type === "support_advance") {
    const replyStates = ["Submitted", "Under review", "Resolved"];
    return { state: { ...state, support: state.support.map((item) => item.id === action.id
      ? { ...item, status: replyStates[Math.min(replyStates.indexOf(item.status) + 1, 2)] } : item) } };
  }
  if (action.type === "profile") return { state: { ...state, profile: { ...state.profile, ...action.profile } } };
  if (action.type === "wallet_card" && ["4821", "9034", "7712"].includes(action.card)) {
    return { state: { ...state, walletCard: action.card } };
  }
  if (action.type === "simulate_journey" && Number.isInteger(action.stage) && action.stage >= 0 && action.stage <= 5 &&
      state.bookings.some((item) => item.rideId === action.rideId && item.status === "confirmed")) {
    return { state: { ...state, journeys: { ...state.journeys, [action.rideId]: action.stage } } };
  }
  return { state, error: "This action is unavailable." };
}
