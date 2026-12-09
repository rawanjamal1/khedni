import { useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { demoName, useDemo } from "../context/demo";
import { bookingStatus, cabinInventory, funds, quoteFare, validateBooking, walletBalance } from "../domain/booking";
import { stops } from "../services/demo";
import { Button, SegmentedControl } from "../components/ui/Controls";
import Dialog from "../components/ui/Dialog";
import { StatusBadge } from "../components/ui/Surfaces";
import CorridorArt from "../components/CorridorArt";
import { Cabin, CabinLegend, MapPanel, RideCard, RouteLine, VehicleImage } from "../components/ride/TripUI";
import { displayDate, displayTime, statusLabels } from "../components/ride/tripFormat";

export function PassengerDashboard() {
  const { state, now } = useDemo();
  const publicDiscovery = useLocation().pathname === "/rides";
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const reverse = params.get("direction") === "reverse";
  const [from, to] = reverse ? ["Tripoli", "Danniyeh"] : ["Danniyeh", "Tripoli"];
  const rides = state.rides.filter((ride) => ride.from === from && ride.status === "published" &&
    Date.parse(ride.departure) > now && (!date || localDate(ride.departure) === date) &&
    `${ride.captain} ${ride.vehicle}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => Date.parse(a.departure) - Date.parse(b.departure));
  const ticket = state.bookings.find((booking) => bookingStatus(booking, now) === "confirmed" && Date.parse(state.rides.find((ride) => ride.id === booking.rideId)?.departure) > now);
  const latest = state.bookings.at(-1);
  const next = rides[0];
  return <main className="trip-page passenger-dashboard">
    <div className="trip-heading"><div>{publicDiscovery ? <p className="trip-kicker">Danniyeh ↔ Tripoli</p> : <p lang="ar" dir="rtl">صباح الخير</p>}
      <h1>{publicDiscovery ? "Explore corridor rides" : `Welcome, ${demoName("Passenger").split(" ")[0]}`}</h1></div>
      <Link to={publicDiscovery ? "/choose-role?role=passenger" : "/passenger/wallet"} className="ui-button">{publicDiscovery ? "Passenger workspace" : `Wallet · ${funds(walletBalance(state))}`}</Link></div>
    <div className="trip-columns">
      <div className="trip-stack">
        <section className="trip-hero"><div><small>North Lebanon corridor</small><h2>{from} to {to}</h2><p>{next ? `From ${funds(next.fare)} · Next departure ${displayTime(next.departure)}` : "Search departures from a local captain."}</p></div>{next?.vehicleImage ? <VehicleImage className="trip-hero-car" ride={next} /> : <CorridorArt captain={reverse} />}</section>
        <section className="trip-card trip-filters" aria-label="Find a ride">
          <div className="trip-between"><RouteLine ride={{ from, to }} /><Button aria-label="Swap direction" onClick={() => setParams(reverse ? {} : { direction: "reverse" })}>⇄</Button></div>
          <div className="trip-fields"><label>Search rides<input className="ui-input" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Captain or vehicle" /></label><label>Date<input className="ui-input" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label></div>
        </section>
        <section className="trip-stack"><div className="trip-between"><h2>Available captains</h2><small>{rides.length} rides</small></div>
          {rides.length ? rides.map((ride) => <RideCard key={ride.id} ride={ride} bookings={state.bookings} now={now} />) : <p className="trip-card">No rides match this route and date.</p>}
        </section>
      </div>
      <aside className="trip-stack"><MapPanel from={from} to={to} locate />
        {latest && <section className="trip-card trip-between"><div><h2>Booking update</h2><StatusBadge status={bookingStatus(latest, now)}>{statusLabels[bookingStatus(latest, now)]}</StatusBadge></div><Link to={`/passenger/bookings/${latest.id}`}>Open booking →</Link></section>}
        <section className="trip-card upcoming-pass"><h2>Upcoming ticket</h2>{ticket ? <Link to={`/passenger/bookings/${ticket.id}/ticket`}>{ticket.ticket} · Open boarding pass</Link> : <p>Your confirmed ride will appear here.</p>}<Link to="/passenger/bookings">My bookings →</Link></section>
        <Link className="trip-card clean-link trip-between wallet-summary" to="/passenger/wallet"><div><h2>Digital wallet</h2><p>Simulated balance</p></div><strong className="trip-mono">{funds(walletBalance(state))}</strong></Link>
      </aside>
    </div>
  </main>;
}

function localDate(value) {
  const date = new Date(value);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export function RideDetail() {
  const { rideId } = useParams();
  const { state, now } = useDemo();
  const ride = state.rides.find((item) => item.id === rideId);
  if (!ride) return <main className="trip-page"><h1>Ride unavailable</h1><Link to="/passenger">Find a ride</Link></main>;
  const occupied = cabinInventory(ride, state.bookings, now);
  const available = ride.openSeats.filter((id) => !occupied[id]).length;
  return <main className="trip-page">
    <Link className="trip-back" to="/passenger">← Available rides</Link><h1>{ride.from} → {ride.to}</h1>
    <div className="trip-columns">
      <div className="trip-stack">
        <section className="trip-hero"><div><small>Captain & vehicle</small><h2>{ride.captain}</h2><p>{ride.vehicle} · {displayTime(ride.departure)}</p></div>{ride.vehicleImage ? <VehicleImage className="trip-hero-car" ride={ride} /> : <CorridorArt stop={0} />}</section>
        <section className="trip-card"><h2>Route stops</h2><ol className="trip-timeline"><li><strong>{stops[ride.from].pickup}</strong><span>Pickup · {displayTime(ride.departure)}</span></li><li><strong>{stops[ride.to].pickup}</strong><span>Drop-off</span></li></ol></section>
      </div>
      <aside className="trip-stack"><MapPanel from={ride.from} to={ride.to} /><section className="trip-card"><h2>Reserve your seat</h2><p>{available} available · {displayDate(ride.departure)}</p><strong className="trip-mono">{funds(ride.fare)} / seat</strong>
        <div className="trip-actions">{available > 0 && Date.parse(ride.departure) > now ? <Link className="ui-button ui-button--primary" to="seats">Choose seats →</Link> : <p>This departure is unavailable.</p>}</div>
      </section></aside>
    </div>
  </main>;
}

export function SeatSelection() {
  const { rideId } = useParams();
  const { state, now, dispatch } = useDemo();
  const navigate = useNavigate();
  const [selection, setSelection] = useState({});
  const [mode, setMode] = useState("Individual seats");
  const [review, setReview] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const ride = state.rides.find((item) => item.id === rideId);
  if (!ride) return <main className="trip-page"><h1>Ride unavailable</h1><Link to="/passenger">Find a ride</Link></main>;
  const fullCar = mode === "Entire car";
  const request = { selection, fullCar };
  const occupied = cabinInventory(ride, state.bookings, now);
  const issue = validateBooking(ride, state.bookings, request, now);
  function toggle(id) {
    const next = { ...selection };
    if (Object.hasOwn(next, id)) delete next[id];
    else next[id] = "";
    setSelection(next);
    setError("");
  }
  async function submit() {
    setSubmitting(true);
    const result = await dispatch({ type: "request", rideId, id: crypto.randomUUID(), passenger: demoName("Passenger"), ...request });
    setSubmitting(false);
    if (result.error) { setError(result.error); return; }
    navigate(`/passenger/bookings/${result.id}`);
  }
  return <main className="trip-page">
    <Link className="trip-back" to={`/passenger/rides/${rideId}`}>← Ride detail</Link><div className="trip-heading"><h1>Choose your cabin seat</h1><span className="trip-step"><span>Route</span><b aria-current="step">Seats</b><span>Review</span></span></div>
    <div className="trip-columns">
      <section className="trip-card cabin-panel"><div className="trip-between"><div><h2>{ride.vehicle}</h2><p>{ride.captain} · {displayTime(ride.departure)}</p></div>{fullCar && <span className="cabin-mode">Entire cabin</span>}</div><Cabin selected={fullCar ? {} : selection} occupied={occupied} openSeats={ride.openSeats} onSelect={toggle} disabled={fullCar} fullCar={fullCar} /><CabinLegend /></section>
      <section className="trip-card trip-stack"><h2>Reservation</h2><SegmentedControl label="Reservation type" options={["Individual seats", "Entire car"]} value={mode} onChange={(value) => { setMode(value); setError(""); }} />
        {fullCar ? <p>Entire cabin · fare equivalent to three seats. Gender selection is bypassed.</p> : Object.entries(selection).map(([id, gender]) => <div key={id} className="trip-between"><strong>{id}</strong><SegmentedControl label={`Gender for ${id}`} options={["Female", "Male"]} value={gender === "F" ? "Female" : gender === "M" ? "Male" : ""} onChange={(value) => { setSelection({ ...selection, [id]: value === "F" ? "F" : "M" }); setError(""); }} /></div>)}
        {(error || (Object.keys(selection).length > 0 && issue)) && <p role="status" className="trip-error">{error || issue}</p>}
        <div className="trip-between"><strong>Total fare</strong><strong className="trip-mono">{funds(quoteFare(ride, request))}</strong></div>
        <Button variant="primary" onClick={() => { if (issue) setError(issue); else setReview(true); }}>Review booking →</Button>
      </section>
    </div>
    {review && <Dialog title="Review your booking" sheet onClose={() => { setReview(false); setError(""); }}>
      <div className="booking-review-route"><RouteLine ride={ride} /><p>{displayDate(ride.departure)} · {displayTime(ride.departure)} · {ride.captain}</p></div>
      <dl className="booking-review-facts"><div><dt>Reservation</dt><dd>{fullCar ? "Entire car" : Object.entries(selection).map(([id, gender]) => `${id} · ${gender === "F" ? "Female" : "Male"}`).join(", ")}</dd></div><div><dt>Total fare</dt><dd className="trip-mono">{funds(quoteFare(ride, request))}</dd></div></dl>
      <p className="booking-review-note">Payment opens after captain approval.</p>
      {error && <p role="alert" className="trip-error">{error}</p>}
      <Button variant="primary" onClick={submit} disabled={submitting}>{submitting ? "Requesting…" : "Request booking"}</Button>
    </Dialog>}
  </main>;
}

export function BookingSummary({ booking, ride, now }) {
  return <><RouteLine ride={ride} /><p>{displayDate(ride.departure)} · {displayTime(ride.departure)} · {ride.captain}</p>
    <p>{booking.fullCar ? "Entire cabin" : Object.keys(booking.selection).join(", ")} · {funds(booking.fare)}</p>
    <StatusBadge status={bookingStatus(booking, now)}>{statusLabels[bookingStatus(booking, now)]}</StatusBadge></>;
}
