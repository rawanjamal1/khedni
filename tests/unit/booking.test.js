import test from "node:test";
import assert from "node:assert/strict";
import { bookingStatus, cabinInventory, seats, validateBooking, walletBalance } from "../../src/domain/booking.js";
import { applyDemoAction, initialDemo } from "../../src/services/demo.js";

const now = Date.UTC(2026, 11, 9);
const rideId = "corridor-1";
const request = (id, selection, fullCar = false) => ({ type: "request", rideId, id, passenger: "Demo rider", selection, fullCar });
const act = (state, action, at = now) => applyDemoAction(state, action, at);
const apply = (state, action, at = now) => {
  const result = act(state, action, at);
  assert.equal(result.error, undefined);
  return result.state;
};

test("every partial or complete rear configuration must match a complete allowed row", () => {
  const ride = initialDemo(now).rides[0];
  for (const a of ["", "M", "F"]) for (const b of ["", "M", "F"]) for (const c of ["", "M", "F"]) {
    const pattern = [a, b, c];
    const selection = { F1: "M", ...Object.fromEntries(pattern.flatMap((gender, index) => gender ? [[`R${index + 1}`, gender]] : [])) };
    const expected = ["MMM", "FFF", "MFF", "FFM"].some((allowed) => pattern.every((gender, index) => !gender || gender === allowed[index]));
    assert.equal(!validateBooking(ride, [], { selection }, now), expected, pattern.join("/") );
  }
});

test("front combinations, explicit gender, canonical seats and duplicates across active holds", () => {
  const empty = initialDemo(now);
  for (const a of ["F", "M"]) for (const b of ["F", "M"]) {
    const first = apply(empty, request("first", { F1: a }));
    assert.equal(!act(first, request("second", { F2: b })).error, a === b);
    assert.match(act(first, request("duplicate", { F1: a })).error, /unavailable/);
  }
  assert.match(act(empty, request("first", { R1: "" })).error, /gender/);
  assert.match(act(empty, request("first", { DRIVER: "M" })).error, /unavailable/);
  const held = apply(empty, request("first", { R2: "M" }));
  assert.match(act(held, request("second", { R3: "F" })).error, /rear/);
  assert.equal(held.bookings[0].selection.R2, "M");
});

test("full car reserves five seats, quotes three fares, and releases inventory on rejection or expiry", () => {
  const empty = initialDemo(now);
  const hold = apply(empty, request("fullcar", {}, true));
  assert.equal(hold.bookings[0].fare, hold.rides[0].fare * 3);
  assert.deepEqual(Object.keys(cabinInventory(hold.rides[0], hold.bookings, now)), seats);
  assert.match(act(hold, request("second", { R3: "F" })).error, /unavailable/);
  assert.match(act(hold, request("second", {}, true)).error, /entirely/);
  assert.deepEqual(cabinInventory(hold.rides[0], apply(hold, { type: "reject", id: "fullcar" }).bookings, now), {});
  const expiredAt = hold.bookings[0].expiresAt;
  assert.equal(bookingStatus(hold.bookings[0], expiredAt), "expired");
  assert.deepEqual(cabinInventory(hold.rides[0], hold.bookings, expiredAt), {});
  assert.match(act(hold, { type: "accept", id: "fullcar" }, expiredAt).error, /expired/);
});

test("acceptance precedes payment, failed simulation keeps hold, cash issues a cash-due ticket", () => {
  const pending = apply(initialDemo(now), request("first", { F1: "M" }));
  assert.equal(pending.bookings[0].ticket, undefined);
  assert.ok(act(pending, { type: "pay", id: "first", method: "cash" }).error);
  const accepted = apply(pending, { type: "accept", id: "first" });
  const failed = act(accepted, { type: "pay", id: "first", method: "demo", fail: true });
  assert.match(failed.error, /declined/);
  assert.equal(failed.state, accepted);
  const confirmed = apply(accepted, { type: "pay", id: "first", method: "cash" });
  assert.equal(confirmed.bookings[0].payment, "cash_due");
  assert.equal(confirmed.bookings[0].ticket, "KH-FIRST");
  assert.equal(walletBalance(confirmed), walletBalance(accepted));
});

test("simulated payments debit once and cancellation returns the fare and seat", () => {
  let state = apply(initialDemo(now), request("first", { F1: "M" }));
  state = apply(state, { type: "accept", id: "first" });
  state = apply(state, { type: "pay", id: "first", method: "demo" });
  assert.equal(walletBalance(state), 3800);
  assert.ok(act(state, { type: "pay", id: "first", method: "demo" }).error);
  state = apply(state, { type: "cancel", id: "first" });
  assert.equal(walletBalance(state), 4250);
  assert.deepEqual(cabinInventory(state.rides[0], state.bookings, now), {});
});

test("publishing validates dates, stop direction and open inventory", () => {
  const state = initialDemo(now);
  const ride = { ...state.rides[0], id: "new" };
  assert.equal(apply(state, { type: "publish", ride }).rides.at(-1).id, "new");
  for (const invalid of [{ departure: "" }, { departure: new Date(now).toISOString() }, { to: ride.from }, { fare: -1 }, { openSeats: [] }]) {
    assert.ok(act(state, { type: "publish", ride: { ...ride, ...invalid } }).error);
  }
});
