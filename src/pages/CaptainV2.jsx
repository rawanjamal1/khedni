import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { demoName, useDemo } from "../context/demo";
import { bookingStatus, cabinInventory, funds, seats } from "../domain/booking";
import { Button, SegmentedControl } from "../components/ui/Controls";
import { Cabin, CabinLegend, MapPanel, RouteLine, VehicleImage } from "../components/ride/TripUI";
import { displayDate, displayTime, statusLabels } from "../components/ride/tripFormat";
import { BookingSummary } from "./PassengerV2";

export function CaptainDashboard() {
  const { state, now } = useDemo();
  const { state: navigationState } = useLocation();
  const [selected, setSelected] = useState("");
  const pending = state.bookings.filter((item) => bookingStatus(item, now) === "pending");
  const departures = state.rides.filter((ride) => Date.parse(ride.departure) > now)
    .sort((a, b) => Date.parse(a.departure) - Date.parse(b.departure));
  const nextRide = departures.find((ride) => ride.id === selected) ?? departures[0];
  const nextConfirmed = state.bookings.filter((item) => item.rideId === nextRide?.id && item.status === "confirmed");
  const earnings = state.bookings.filter((item) => item.status === "confirmed" && item.payment === "simulated_paid").reduce((sum, item) => sum + item.fare, 0);
  return <main className="trip-page captain-dashboard">
    <div className="trip-heading"><div><p className="trip-kicker">Captain operations <span lang="ar">· صباح الخير</span></p><h1>Captain {demoName("Captain")}</h1></div><Link className="ui-button ui-button--primary" to="/driver/rides/new">Create new ride +</Link></div>
    {navigationState?.published && <p role="status">Ride published to passenger discovery.</p>}
    <div className="trip-columns">
      <div className="trip-stack">
        <section className="trip-card operations-summary"><div><small>Simulated earnings</small><strong className="trip-mono">{funds(earnings)}</strong></div><div><small>Upcoming departures</small><strong className="trip-mono">{departures.length}</strong></div><Link to="/driver/earnings">Earnings and history →</Link></section>
        <section className="trip-card trip-between"><div><h2>Incoming requests</h2><p>{pending.length} pending captain approval</p></div><Link to="/driver/requests" className="ui-button">Review requests →</Link></section>
        <section className="trip-card"><h2>Scheduled departures</h2><ul className="trip-timeline">{departures.map((ride) => <li key={ride.id}><strong>{ride.from} → {ride.to}</strong><span>{displayTime(ride.departure)} · {ride.vehicle}</span></li>)}</ul>{!departures.length && <p>No upcoming departures.</p>}</section>
      </div>
      <aside className="trip-stack">{nextRide && <><MapPanel from={nextRide.from} to={nextRide.to} /><section className="trip-card cabin-panel"><h2>Vehicle &amp; cabin</h2>
        <label className="captain-departure">Manifest departure<select className="ui-input" value={nextRide.id} onChange={(event) => setSelected(event.target.value)}>{departures.map((ride) => <option key={ride.id} value={ride.id}>{displayTime(ride.departure)} · {ride.from === "Danniyeh" ? "DNK → TRP" : "TRP → DNK"}</option>)}</select></label>
        <p>{nextRide.vehicle}</p>
        <VehicleImage ride={nextRide} className="captain-vehicle" /><Cabin occupied={cabinInventory(nextRide, state.bookings, now)} openSeats={nextRide.openSeats} /></section>
        <section className="trip-card manifest-panel"><h2>Pickup manifest</h2>{nextConfirmed.length ? nextConfirmed.map((item) => <p key={item.id}>{item.passenger} · {item.fullCar ? "Entire cabin" : Object.keys(item.selection).join(", ")} · {item.payment === "cash_due" ? "Cash due on ride" : "Simulated paid"}</p>) : <p>No confirmed passengers on this departure.</p>}</section></>}</aside>
    </div>
  </main>;
}

export function CreateRide() {
  const { dispatch } = useDemo();
  const navigate = useNavigate();
  const [from, setFrom] = useState("Danniyeh");
  const [departure, setDeparture] = useState("");
  const [vehicle, setVehicle] = useState("Hyundai Tucson");
  const [fare, setFare] = useState("4.50");
  const [openSeats, setOpenSeats] = useState(seats);
  const [error, setError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const to = from === "Danniyeh" ? "Tripoli" : "Danniyeh";
  async function publish(event) {
    event.preventDefault();
    setPublishing(true);
    const date = new Date(departure);
    const result = await dispatch({ type: "publish", ride: { id: crypto.randomUUID(), from, to, departure: Number.isFinite(date.getTime()) ? date.toISOString() : "", fare: Math.round(Number(fare) * 100), vehicle, openSeats, captain: demoName("Captain") } });
    setPublishing(false);
    if (result.error) setError(result.error);
    else navigate("/driver", { state: { published: result.id } });
  }
  return <main className="trip-page">
    <Link className="trip-back" to="/driver">← Captain Hub</Link><h1>Create &amp; publish ride</h1>
    <div className="trip-columns">
      <form className="trip-card trip-form" onSubmit={publish}>
        <h2>Corridor departure</h2><div className="trip-between"><RouteLine ride={{ from, to }} /><Button aria-label="Swap route direction" onClick={() => setFrom(to)}>⇄</Button></div>
        <label>Departure<input className="ui-input" type="datetime-local" value={departure} onChange={(event) => setDeparture(event.target.value)} required /></label>
        <div className="trip-fields"><label>Vehicle<input className="ui-input" value={vehicle} onChange={(event) => setVehicle(event.target.value)} maxLength={65} required /></label>
          <label>Fare per seat (USD)<input type="number" className="ui-input" min=".01" step=".01" value={fare} onChange={(event) => setFare(event.target.value)} required /></label></div>
        <fieldset className="trip-seat-options"><legend>Open cabin seats</legend>{seats.map((id) => <label key={id}><input type="checkbox" checked={openSeats.includes(id)} onChange={() => setOpenSeats((current) => current.includes(id) ? current.filter((seat) => seat !== id) : [...current, id])} />{id}</label>)}</fieldset>
        {error && <p className="trip-error" role="alert">{error}</p>}<Button type="submit" variant="primary" disabled={publishing}>Publish ride</Button>
      </form>
      <aside className="trip-stack"><MapPanel from={from} to={to} /><section className="trip-card cabin-panel"><h2>Passenger preview</h2><p>{vehicle} · {openSeats.length} open · {funds(Math.round(Number(fare) * 100))} per seat</p><Cabin openSeats={openSeats} /><CabinLegend /></section></aside>
    </div>
  </main>;
}

export function CaptainRequests() {
  const { bookingId } = useParams();
  const { state, now, dispatch } = useDemo();
  const [filter, setFilter] = useState("Pending");
  const [notice, setNotice] = useState("");
  const selected = state.bookings.find((item) => item.id === bookingId);
  const ride = state.rides.find((item) => item.id === selected?.rideId) ?? state.rides[0];
  const list = state.bookings.filter((item) => filter === "All" || bookingStatus(item, now) === "pending");
  async function decide(type, id) {
    const result = await dispatch({ type, id });
    setNotice(result.error || (type === "accept" ? "Request accepted. Passenger can now choose payment." : "Request rejected. Held seats released."));
  }
  return <main className="trip-page">
    <div className="trip-heading"><h1>Cabin booking requests</h1><SegmentedControl label="Filter requests" options={["Pending", "All"]} value={filter} onChange={setFilter} /></div>
    {notice && <p role="status">{notice}</p>}
    <div className="trip-columns">
      <section className="trip-card cabin-panel"><div className="trip-between"><h2>{ride.vehicle}</h2><span className="cabin-mode">{displayTime(ride.departure)}</span></div><RouteLine ride={ride} /><Cabin occupied={cabinInventory(ride, state.bookings, now)} openSeats={ride.openSeats} /><CabinLegend /></section>
      <section className="trip-stack">{list.length ? list.map((item) => {
        const trip = state.rides.find((entry) => entry.id === item.rideId);
        const status = bookingStatus(item, now);
        return <article className="trip-card" key={item.id}><h2>{item.passenger}</h2><BookingSummary booking={item} ride={trip} now={now} />
          <div className="trip-between"><Link to={`/driver/requests/${item.id}`}>View cabin</Link>{status === "pending" && <div className="trip-actions"><Button onClick={() => decide("reject", item.id)}>Reject</Button><Button variant="primary" onClick={() => decide("accept", item.id)}>Accept</Button></div>}</div>
        </article>;
      }) : <div className="trip-card queue-empty"><h2>No {filter === "Pending" ? "pending " : ""}requests yet</h2><p>Submitted requests appear here with seat selections and approval actions.</p><Link to="/driver">Go to scheduled departures →</Link></div>}</section>
    </div>
  </main>;
}

export function CaptainEarnings() {
  const { state, now } = useDemo();
  const [filter, setFilter] = useState("All");
  const manifest = state.bookings.filter((item) => item.status === "confirmed");
  const digital = manifest.filter((item) => item.payment === "simulated_paid").reduce((sum, item) => sum + item.fare, 0);
  const cash = manifest.filter((item) => item.payment === "cash_due").reduce((sum, item) => sum + item.fare, 0);
  const amounts = state.rides.map((ride) => ({
    ride,
    amount: manifest.filter((booking) => booking.rideId === ride.id).reduce((sum, booking) => sum + booking.fare, 0),
  })).filter((item) => item.amount > 0);
  const scale = Math.max(1, ...amounts.map((item) => item.amount));
  return <main className="trip-page"><h1>Captain earnings &amp; history</h1>
    <div className="trip-columns"><section className="trip-card operations-summary"><div><small>Simulated digital fares</small><strong className="trip-mono">{funds(digital)}</strong></div><div><small>Cash due on ride</small><strong className="trip-mono">{funds(cash)}</strong></div></section>
      <section className="trip-card"><h2>Payment split</h2><p>{funds(digital)} simulated digital</p><meter aria-label="Simulated digital share" min="0" max={Math.max(digital + cash, 1)} value={digital} /><p>{funds(cash)} cash due</p></section></div>
    <section className="trip-card trip-section"><h2>Confirmed fares by departure</h2>
      {amounts.length ? <ul className="fare-chart">{amounts.map(({ ride, amount }) => <li key={ride.id}><span>{displayDate(ride.departure)} · {displayTime(ride.departure)}</span><meter aria-label={`${ride.from} to ${ride.to} confirmed fare`} min="0" max={scale} value={amount} /><strong className="trip-mono">{funds(amount)}</strong></li>)}</ul> : <p>The chart will populate after a passenger confirms payment.</p>}
    </section>
    <section className="trip-stack trip-section"><div className="trip-between"><h2>Ride ledger</h2><SegmentedControl label="Ledger filter" options={["All", "Digital", "Cash"]} value={filter} onChange={setFilter} /></div>
      {manifest.filter((item) => filter === "All" || (filter === "Cash") === (item.payment === "cash_due")).map((item) => {
        const ride = state.rides.find((entry) => entry.id === item.rideId);
        return <article key={item.id} className="trip-card"><RouteLine ride={ride} /><p>{displayDate(ride.departure)} · {item.passenger} · {statusLabels[bookingStatus(item, now)]}</p><strong>{funds(item.fare)} · {item.payment === "cash_due" ? "Cash due" : "Simulated paid"}</strong></article>;
      })}{!manifest.length && <p>No confirmed fares yet.</p>}
    </section>
  </main>;
}
