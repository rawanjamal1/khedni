import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { cabinInventory, funds, seats } from "../../domain/booking";
import { displayTime } from "./tripFormat";

const RideMap = lazy(() => import("./RideMap"));

export function MapPanel(props) {
  return <Suspense fallback={<div className="map-placeholder" role="status">Loading corridor map…</div>}><RideMap {...props} /></Suspense>;
}

export function RouteLine({ ride }) {
  return <div className="trip-route"><span>{ride.from}</span><i aria-hidden="true" /><span>{ride.to}</span></div>;
}

export function VehicleImage({ ride, className = "" }) {
  const allowed = ["corridor-suv.jpg", "corridor-sedan.jpg"];
  if (!allowed.includes(ride.vehicleImage)) return null;
  return <img className={className} src={`/images/${ride.vehicleImage}`} alt={ride.vehicle} width="720" height="538" loading="lazy" />;
}

export function RideCard({ ride, bookings, now }) {
  const occupied = cabinInventory(ride, bookings, now);
  const available = ride.openSeats.filter((id) => !occupied[id]).length;
  return <article className="trip-card ride-list-card">
    <div className="ride-person"><VehicleImage className="ride-thumbnail" ride={ride} />
      {!ride.vehicleImage && <span className="trip-avatar" aria-hidden="true">{ride.captain.charAt(0)}</span>}
      <div><strong>{ride.captain}</strong><small>{ride.vehicle}</small></div></div>
    <RouteLine ride={ride} />
    <div className="ride-facts"><time dateTime={ride.departure}>{displayTime(ride.departure)}</time><span>{available} open</span><strong className="trip-mono">{funds(ride.fare)} <small>/ seat</small></strong></div>
    <Link to={`/passenger/rides/${ride.id}`} className="ui-button ui-button--secondary">View ride →</Link>
  </article>;
}

export function Cabin({ selected = {}, occupied = {}, openSeats = seats, onSelect, disabled = false, fullCar = false }) {
  function renderSeat(id) {
    const state = occupied[id]?.status || (!openSeats.includes(id) ? "unavailable" : "available");
    const chosen = state === "available" && Object.hasOwn(selected, id);
    const gender = chosen ? selected[id] : occupied[id]?.gender;
    const assignment = gender === "F" ? "Female" : gender === "M" ? "Male" : "";
    const content = <><span>{id}</span><small>{chosen ? assignment || "Selected" : state}</small></>;
    return onSelect ? <button type="button" className="cabin-seat" key={id} data-state={chosen ? "selected" : state}
      aria-label={`Seat ${id}, ${chosen ? "selected" : state}${assignment ? `, ${assignment}` : ""}`} aria-pressed={chosen}
      disabled={disabled || state !== "available"} onClick={() => onSelect(id)}>{content}</button>
      : <div key={id} className="cabin-seat" data-state={state}>{content}</div>;
  }
  return <div className="cabin-art" data-full-car={fullCar} aria-label="Five-seat cabin map">
    <div className="cabin-glass" aria-hidden="true" />
    <div className="cabin-row"><div className="cabin-seat" data-state="unavailable">Driver</div>{seats.slice(0, 2).map(renderSeat)}</div>
    <div className="cabin-row">{seats.slice(2).map(renderSeat)}</div>
    <div className="cabin-glass rear-glass" aria-hidden="true" />
  </div>;
}

export function CabinLegend() {
  return <div className="cabin-legend" aria-label="Seat legend">
    {["Available", "Selected", "Held", "Reserved", "Unavailable"].map((label) => (
      <span key={label} data-seat-state={label.toLowerCase()}>{label}</span>
    ))}
  </div>;
}
