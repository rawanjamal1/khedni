import { useState } from "react";
import DatePicker from "react-datepicker";
import { MapContainer, TileLayer, ZoomControl } from "react-leaflet";

import "react-datepicker/dist/react-datepicker.css";
import "leaflet/dist/leaflet.css";
import "./Passenger.css";

// Demo coordinates — we can refine them later
const locations = {
  danniyeh: {
    name: "Danniyeh",
    position: [34.39, 36.02],
  },
  tripoli: {
    name: "Tripoli",
    position: [34.4367, 35.8497],
  },
};

function Passenger() {
  const [showBooking, setShowBooking] = useState(false);
  const [direction, setDirection] = useState("danniyeh");

  const [departureDate, setDepartureDate] = useState(null);

  const destination = direction === "danniyeh" ? "tripoli" : "danniyeh";

  const startLocation = locations[direction];
  const endLocation = locations[destination];

  function swapDirection() {
    setDirection(destination);
  }

  return (
    <main className="passenger-page">
      <MapContainer
        center={[34.41, 35.94]}
        zoom={11}
        zoomControl={false}
        className="passenger-map"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ZoomControl position="bottomright" />
      </MapContainer>
      <div className="passenger-map-heading">
        <span>KHEDNI / PASSENGER</span>
        <h1>Where to next?</h1>
        <p>Find your location. Schedule your journey.</p>
      </div>

      <div className="passenger-route-controls">
        <div className="passenger-route-label">
          <span>{startLocation.name}</span>
          <span className="passenger-route-arrow">→</span>
          <span>{endLocation.name}</span>
        </div>

        <button
          type="button"
          className="passenger-swap-btn"
          onClick={swapDirection}
        >
          ⇄ Swap Direction
        </button>
      </div>

      <button
        type="button"
        className="passenger-booking-trigger"
        onClick={() => setShowBooking(true)}
      >
        <span>✦</span> Schedule a Ride
      </button>
      {showBooking && (
        <div className="passenger-booking-overlay">
          <div
            className="passenger-booking-backdrop"
            onClick={() => setShowBooking(false)}
          ></div>

          <section className="passenger-booking-sheet">
            <div className="passenger-sheet-handle"></div>

            <div className="passenger-sheet-header">
              <div>
                <span>KHEDNI / BOOKING</span>
                <h2>Schedule your ride</h2>
              </div>

              <button
                type="button"
                className="passenger-sheet-close"
                onClick={() => setShowBooking(false)}
                aria-label="Close booking"
              >
                ✕
              </button>
            </div>

            <p className="passenger-sheet-description">
              Choose your departure date and time.
            </p>
            <div className="passenger-schedule-fields">
              <DatePicker
                selected={departureDate}
                onChange={(date) => setDepartureDate(date)}
                showTimeSelect
                timeIntervals={5}
                timeCaption="Departure Time"
                dateFormat="MMMM d, yyyy h:mm aa"
                minDate={new Date()}
                inline
              />
            </div>

            <button
              type="button"
              className="passenger-sheet-confirm"
              onClick={() => {
                if (!departureDate) {
                  alert("Please select your departure date and time.");
                  return;
                }

                if (departureDate <= new Date()) {
                  alert("Please select a future departure time.");
                  return;
                }

                alert(`Selected departure: ${departureDate.toLocaleString()}`);

                setShowBooking(false);
              }}
            >
              Continue →
            </button>
          </section>
        </div>
      )}
    </main>
  );
}

export default Passenger;
