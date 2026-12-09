import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDemo } from "../context/demo";
import { bookingStatus, funds, walletBalance } from "../domain/booking";
import { stops } from "../services/demo";
import { Button, SegmentedControl } from "../components/ui/Controls";
import { Badge, StatusBadge } from "../components/ui/Surfaces";
import { MapPanel, RouteLine } from "../components/ride/TripUI";
import { displayDate, displayTime, statusLabels } from "../components/ride/tripFormat";
import { BookingSummary } from "./PassengerV2";

function useCurrentBooking() {
  const { bookingId } = useParams();
  const { state, now, dispatch } = useDemo();
  const booking = state.bookings.find((item) => item.id === bookingId);
  const ride = state.rides.find((item) => item.id === booking?.rideId);
  return { booking, ride, state, now, dispatch, status: booking && bookingStatus(booking, now) };
}

function BookingUnavailable({ text = "This booking could not be found." }) {
  return <main className="trip-page"><h1>Booking unavailable</h1><p>{text}</p><Link to="/passenger/bookings">Back to my bookings</Link></main>;
}

export function MyBookings() {
  const { state, now } = useDemo();
  const [filter, setFilter] = useState("All");
  const list = [...state.bookings].reverse().filter((item) => {
    const status = bookingStatus(item, now);
    return filter === "All" || (filter === "Open" ? ["pending", "awaiting_payment", "confirmed"].includes(status) : ["rejected", "cancelled", "expired"].includes(status));
  });
  return <main className="trip-page"><div className="trip-heading"><h1>My bookings</h1><SegmentedControl label="Booking history filter" options={["All", "Open", "Closed"]} value={filter} onChange={setFilter} /></div>
    <div className="trip-columns"><div className="trip-stack">{list.map((booking) => {
      const ride = state.rides.find((item) => item.id === booking.rideId);
      return <article key={booking.id} className="trip-card"><BookingSummary booking={booking} ride={ride} now={now} /><div><Link to={`/passenger/bookings/${booking.id}`}>View booking →</Link></div></article>;
    })}{!list.length && <section className="trip-card"><h2>No bookings in this view</h2><Link to="/passenger">Explore departures</Link></section>}</div>
    <section className="trip-card journey-board"><h2>Your corridor timeline</h2>
      <ol className="trip-timeline"><li><strong>Request a seat</strong><span>Your selected seats are held.</span></li><li><strong>Wait for captain approval</strong><span>Review the decision in your booking.</span></li><li><strong>Choose payment</strong><span>Open your boarding pass after confirmation.</span></li></ol>
    </section></div>
  </main>;
}

export function BookingDetail() {
  const { booking, ride, now, status, dispatch } = useCurrentBooking();
  const [notice, setNotice] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  if (!ride) return <BookingUnavailable />;
  const canCancel = ["pending", "awaiting_payment", "confirmed"].includes(status) && Date.parse(ride.departure) > now;
  async function cancel() {
    const result = await dispatch({ type: "cancel", id: booking.id });
    setNotice(result.error || "Booking cancelled. Cabin inventory released.");
    setConfirmCancel(false);
  }
  return <main className="trip-page"><Link className="trip-back" to="/passenger/bookings">← My bookings</Link><h1>Booking status</h1>
    <div className="trip-columns"><article className="trip-card trip-stack">
      <BookingSummary booking={booking} ride={ride} now={now} />
      {status === "pending" && <p>Held until {displayTime(booking.expiresAt)}. Checkout opens after the captain accepts.</p>}
      {status === "awaiting_payment" && <Link className="ui-button ui-button--primary" to="checkout">Choose payment →</Link>}
      {status === "confirmed" && <div className="trip-actions"><Link className="ui-button ui-button--primary" to="ticket">Open ticket</Link><Link className="ui-button" to="tracking">Track ride</Link></div>}
      {canCancel && (confirmCancel ? <div className="trip-actions"><Button onClick={cancel}>Confirm cancellation</Button><Button onClick={() => setConfirmCancel(false)}>Keep booking</Button></div> : <Button onClick={() => setConfirmCancel(true)}>Cancel booking</Button>)}
      {notice && <p role="status">{notice}</p>}
    </article><section className="trip-card"><h2>Journey progress</h2><ol className="trip-timeline"><li>Request sent</li><li>{statusLabels[status]}</li>{status === "confirmed" && <li>Boarding pass issued</li>}</ol></section></div></main>;
}

const cards = [
  { name: "Cedar Reserve", suffix: "4821", color: "#1e4867" },
  { name: "Byblos Horizon", suffix: "9034", color: "#246a60" },
  { name: "Tripoli Gold", suffix: "7712", color: "#76511a" },
];

function DemoCard({ card, draggable = false, flipped = false }) {
  return <div className="demo-card" data-flipped={flipped} style={{ "--card-color": card.color }} draggable={draggable}
    onDragStart={draggable ? (event) => event.dataTransfer.setData("application/x-khedni-demo-card", card.suffix) : undefined}>
    <div className="demo-card-face demo-card-front" aria-hidden={flipped}>
      <div className="trip-between"><strong>{card.name}</strong><span className="demo-card-logo" aria-hidden="true">KH</span></div>
      <span className="demo-card-chip" aria-hidden="true" />
      <div className="trip-between"><small>•••• {card.suffix}</small><small>DEMO</small></div>
    </div>
    <div className="demo-card-face demo-card-back" aria-hidden={!flipped}>
      <span className="demo-card-stripe" aria-hidden="true" />
      <strong>{card.name}</strong><small>Fictional card · no bank details</small>
    </div>
  </div>;
}

export function Checkout() {
  const { booking, ride, state, now, dispatch, status } = useCurrentBooking();
  const navigate = useNavigate();
  const [card, setCard] = useState(() => Math.max(0, cards.findIndex((item) => item.suffix === state.walletCard)));
  const [stage, setStage] = useState("Ready to tap");
  const [error, setError] = useState("");
  const [fail, setFail] = useState(false);
  const [cash, setCash] = useState(false);
  const [busy, setBusy] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!ride || status !== "awaiting_payment") return <BookingUnavailable text="Checkout is available after captain approval and before the hold expires." />;
  async function complete(method) {
    const result = await dispatch({ type: "pay", id: booking.id, method, fail });
    setBusy(false);
    if (result.error) { setStage("Declined"); setError(result.error); setFail(false); return; }
    navigate(`/passenger/bookings/${booking.id}/ticket`);
  }
  function pay(method) {
    if (busy) return;
    setBusy(true);
    setError("");
    if (method === "cash") { complete(method); return; }
    setStage("Reading demo card…");
    timer.current = setTimeout(() => {
      setStage("Processing simulation…");
      timer.current = setTimeout(() => complete(method), 500);
    }, 350);
  }
  return <main className="trip-page checkout-page"><Link className="trip-back" to={`/passenger/bookings/${booking.id}`}>← Booking status</Link><div className="trip-heading"><h1>Contactless checkout</h1><Badge tone="info">Simulation</Badge></div><p>Fictional cards and demo funds. No real payment is processed.</p>
    <div className="trip-columns">
      <section className="trip-card checkout-stage"><div className="trip-stack"><h2>Fictional card stack</h2><div className="demo-card-stack"><DemoCard card={cards[card]} draggable={!busy} /></div>
        <div className="trip-actions"><Button onClick={() => setCard((card + cards.length - 1) % cards.length)}>Previous card</Button><Button onClick={() => setCard((card + 1) % cards.length)}>Next card</Button></div>
        <label><input type="checkbox" checked={fail} onChange={(event) => setFail(event.target.checked)} /> Simulate a declined tap</label></div>
        <div className="pos-terminal" onDragOver={(event) => event.preventDefault()} onDrop={(event) => {
          event.preventDefault();
          if (event.dataTransfer.getData("application/x-khedni-demo-card") === cards[card].suffix) pay("demo");
        }} data-busy={busy}><small>KHEDNI · CORRIDOR POS</small><div className="pos-screen" role="status"><span>{stage}</span><strong>{funds(booking.fare)}</strong></div><span className="pos-nfc" aria-hidden="true">)))</span><Button variant="primary" disabled={busy} onClick={() => pay("demo")}>Tap to pay</Button></div>
      </section>
      <section className="trip-card trip-stack"><h2>Ride summary</h2><BookingSummary booking={booking} ride={ride} now={now} /><p>Demo balance {funds(walletBalance(state))}</p>
        {error && <p role="alert" className="trip-error">{error}</p>}
        {cash ? <><p>Fare remains due to the captain on the ride.</p><Button disabled={busy} onClick={() => pay("cash")}>Confirm cash due on ride</Button></> : <Button disabled={busy} onClick={() => setCash(true)}>Pay cash on ride instead</Button>}
      </section>
    </div>
  </main>;
}

export function DigitalTicket() {
  const { booking, ride, status } = useCurrentBooking();
  const [copied, setCopied] = useState("");
  if (!ride || status !== "confirmed" || !booking.ticket) return <BookingUnavailable text="A boarding pass is issued after booking confirmation." />;
  return <main className="trip-page ticket-stage"><Link className="trip-back" to={`/passenger/bookings/${booking.id}`}>← Booking</Link><div className="trip-heading"><h1>Digital boarding pass</h1><StatusBadge status="confirmed">Confirmed</StatusBadge></div>
    <article className="digital-ticket">
      <section><div className="trip-between"><strong>Khedni <span lang="ar">معك</span></strong><span className="trip-mono">{booking.ticket}</span></div>
        <div className="ticket-route"><RouteLine ride={ride} /><small>North Lebanon corridor</small></div><dl><div><dt>Passenger</dt><dd>{booking.passenger}</dd></div><div><dt>Departure</dt><dd>{displayDate(ride.departure)} · {displayTime(ride.departure)}</dd></div><div><dt>Seat</dt><dd>{booking.fullCar ? "Entire cabin" : Object.keys(booking.selection).join(", ")}</dd></div><div><dt>Payment</dt><dd>{booking.payment === "cash_due" ? "Cash due on ride" : "Simulated paid"}</dd></div></dl>
      </section>
      <aside><small>BOARDING STUB</small><strong className="trip-mono">{booking.ticket}</strong><div className="ticket-bars" aria-hidden="true" /><p>Demo boarding reference</p></aside>
    </article>
    <div className="trip-actions"><Link className="ui-button" to={`/passenger/bookings/${booking.id}/tracking`}>Track ride</Link><Button onClick={() => window.print()}>Print ticket</Button><Button onClick={async () => { try { await navigator.clipboard.writeText(booking.ticket); setCopied("Reference copied."); } catch { setCopied("Copy the reference shown on the ticket."); } }}>Copy reference</Button></div>
    {copied && <p role="status">{copied}</p>}
  </main>;
}

const stages = ["On way", "Arriving", "At pickup", "In transit", "Near destination", "Completed"];

export function Tracking() {
  const { booking, ride, status, state, dispatch } = useCurrentBooking();
  const [playing, setPlaying] = useState(false);
  const rideId = ride?.id;
  const stage = state.journeys?.[rideId] ?? 0;
  const completed = stage === stages.length - 1;
  useEffect(() => {
    if (!playing || completed || status !== "confirmed") return;
    const timer = setTimeout(() => dispatch({ type: "simulate_journey", rideId, stage: stage + 1 }), 3500);
    return () => clearTimeout(timer);
  }, [playing, completed, status, dispatch, stage, rideId]);
  if (!ride || status !== "confirmed") return <BookingUnavailable text="Tracking opens when the ride is confirmed." />;
  const [start, end] = [stops[ride.from].location, stops[ride.to].location];
  const fraction = stage / (stages.length - 1);
  const vehicle = start.map((position, index) => position + (end[index] - position) * fraction);
  return <main className="trip-page tracking-page"><div className="trip-heading"><h1>Live corridor tracking</h1><Badge tone="info">Simulation</Badge></div><p>Simulated vehicle position and journey progress.</p>
    <div className="trip-columns"><div className="trip-stack"><MapPanel from={ride.from} to={ride.to} vehicle={vehicle} /><section className="trip-card"><h2>Journey stages</h2>
      <div className="tracking-steps">{stages.map((name, index) => <Button key={name} variant={stage === index ? "primary" : "secondary"} aria-pressed={stage === index} onClick={() => dispatch({ type: "simulate_journey", rideId, stage: index })}><span aria-hidden="true">0{index + 1}</span>{name}</Button>)}</div></section></div>
      <aside className="trip-card trip-stack"><h2>{ride.captain}</h2><RouteLine ride={ride} /><p>{ride.vehicle} · {stages[stage]}</p><progress max={5} value={stage} aria-label="Simulated journey progress" />
        <div className="trip-between"><small>Demo minutes remaining</small><strong className="trip-mono">{Math.round((1 - fraction) * 34)} min</strong></div>
        <Button onClick={() => {
          if (completed) { dispatch({ type: "simulate_journey", rideId, stage: 0 }); setPlaying(true); }
          else setPlaying(!playing);
        }}>{completed ? "Replay simulation" : playing ? "Pause simulation" : "Play simulation"}</Button><Link to={`/passenger/bookings/${booking.id}/ticket`}>Open boarding pass</Link>
      </aside></div>
  </main>;
}

export function Wallet() {
  const { state, dispatch } = useDemo();
  const [selected, setSelected] = useState(() => Math.max(0, cards.findIndex((item) => item.suffix === state.walletCard)));
  const [flipped, setFlipped] = useState(false);
  const [filter, setFilter] = useState("All");
  const [notice, setNotice] = useState("");
  const list = [...state.transactions].reverse().filter((item) => filter === "All" || (filter === "Credits") === (item.amount > 0));
  return <main className="trip-page wallet-page"><div className="trip-heading"><h1>Mobility wallet</h1><Badge tone="info">Demo funds</Badge></div>
    <div className="trip-columns"><div className="trip-stack"><section className="trip-card wallet-balance"><small>Available demo balance</small><h2 className="trip-mono">{funds(walletBalance(state))}</h2><p>Fictional cards and a local simulated balance.</p></section>
      <section className="trip-card trip-stack"><h2>Fictional cards</h2><div className="demo-card-stack"><DemoCard card={cards[selected]} flipped={flipped} /></div>
        <div className="trip-actions">{cards.map((card, index) => <Button key={card.suffix} aria-pressed={selected === index} onClick={() => { setSelected(index); setFlipped(false); }}>{card.name}</Button>)}</div>
        <div className="trip-actions"><Button aria-pressed={flipped} onClick={() => setFlipped(!flipped)}>Flip card</Button><Button onClick={async () => { await dispatch({ type: "wallet_card", card: cards[selected].suffix }); setNotice(`${cards[selected].name} is your default demo card.`); }}>Set as default</Button></div>
      </section>
      <section className="trip-card"><h2>Simulated top-up</h2><div className="trip-actions">{[1000, 2500, 5000].map((amount) => <Button key={amount} onClick={async () => { await dispatch({ type: "topup", id: crypto.randomUUID(), amount }); setNotice(`Added ${funds(amount)} in demo funds.`); }}>+{funds(amount)}</Button>)}</div>{notice && <p role="status">{notice}</p>}</section>
    </div><section className="trip-card"><h2>Corridor ledger</h2><SegmentedControl label="Wallet filter" options={["All", "Credits", "Debits"]} value={filter} onChange={setFilter} />
      <ul className="wallet-ledger">{list.map((item) => <li key={item.id}><div><strong>{item.label}</strong><small>{displayDate(item.at)}</small></div><b className="trip-mono" data-credit={item.amount >= 0}>{item.amount >= 0 ? "+" : "−"}{funds(Math.abs(item.amount))}</b></li>)}</ul>{!list.length && <p>No matching transactions.</p>}</section></div>
  </main>;
}
