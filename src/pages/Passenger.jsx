import { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import { ErrorState, LoadingState } from "../components/ui/Surfaces";
import {
  MapContainer,
  TileLayer,
  ZoomControl,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";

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
function FlyToLocation({ userLocation }) {
  const map = useMap();

  useEffect(() => {
    if (userLocation) {
      map.flyTo([userLocation.latitude, userLocation.longitude], 15, {
        duration: 1.5,
      });
    }
  }, [userLocation, map]);

  return null;
}
function Passenger() {
  const [showBooking, setShowBooking] = useState(false);
  const [direction, setDirection] = useState("danniyeh");

  const [departureDate, setDepartureDate] = useState(null);
  const [bookingStep, setBookingStep] = useState(1);

  const [fullCar, setFullCar] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seatGenders, setSeatGenders] = useState({});
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const destination = direction === "danniyeh" ? "tripoli" : "danniyeh";

  const startLocation = locations[direction];
  const endLocation = locations[destination];

  function swapDirection() {
    setDirection(destination);
  }
  function getMyLocation() {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported.");
      return;
    }

    setLocationLoading(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setUserLocation({ latitude, longitude });
        setLocationLoading(false);
      },
      (error) => {
        setLocationLoading(false);

        if (error.code === 1) {
          setLocationError("Location permission denied.");
        } else {
          setLocationError("Unable to get your location. Please try again.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  }

  function toggleSeat(seat) {
    if (fullCar) return;

    if (selectedSeats.includes(seat)) {
      setSelectedSeats((current) => current.filter((item) => item !== seat));

      setSeatGenders((current) => {
        const updated = { ...current };
        delete updated[seat];
        return updated;
      });
    } else {
      setSelectedSeats((current) => [...current, seat]);
    }
  }

  function selectSeatGender(seat, gender) {
    setSeatGenders((current) => ({
      ...current,
      [seat]: gender,
    }));
  }

  function validateSeating() {
    if (fullCar) return true;

    const frontSeats = ["F1", "F2"];
    const rearSeats = ["R1", "R2", "R3"];

    // Check front seats when both are selected
    if (frontSeats.every((seat) => selectedSeats.includes(seat))) {
      if (seatGenders.F1 !== seatGenders.F2) {
        alert("Front seats must have the same gender.");
        return false;
      }
    }

    // Check rear seats when all three are selected
    if (rearSeats.every((seat) => selectedSeats.includes(seat))) {
      const rearCombination = rearSeats
        .map((seat) => seatGenders[seat])
        .join("-");

      const allowedCombinations = [
        "male-male-male",
        "female-female-female",
        "male-female-female",
        "female-female-male",
      ];

      if (!allowedCombinations.includes(rearCombination)) {
        alert("This rear seating combination is not allowed.");
        return false;
      }
    }

    return true;
  }

  function closeBooking() {
    setShowBooking(false);
    setBookingStep(1);
    setDepartureDate(null);
    setSelectedSeats([]);
    setSeatGenders({});
    setFullCar(false);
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
        <FlyToLocation userLocation={userLocation} />

        {userLocation && (
          <CircleMarker
            center={[userLocation.latitude, userLocation.longitude]}
            radius={9}
            pathOptions={{
              color: "#ffffff",
              fillColor: "#39f5c5",
              fillOpacity: 1,
              weight: 3,
            }}
          >
            <Popup>Your current location</Popup>
          </CircleMarker>
        )}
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
      <div className="passenger-location-control">
        <button
          type="button"
          className="passenger-location-btn"
          onClick={getMyLocation}
          disabled={locationLoading}
        >
          {locationLoading ? <LoadingState>Locating...</LoadingState> : "◎ Use My Location"}
        </button>

        {userLocation && (
          <p className="passenger-location-success">
            Location found ✓
            <small>
              {userLocation.latitude.toFixed(5)},{" "}
              {userLocation.longitude.toFixed(5)}
            </small>
          </p>
        )}

        {locationError && (
          <ErrorState className="passenger-location-error">{locationError}</ErrorState>
        )}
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
            onClick={closeBooking}
          ></div>

          <section className="passenger-booking-sheet">
            <div className="passenger-sheet-handle"></div>

            <div className="passenger-sheet-header">
              <div>
                <span>KHEDNI / BOOKING</span>
                <h2>
                  {bookingStep === 1
                    ? "Schedule your ride"
                    : bookingStep === 2
                      ? "Choose your seats"
                      : "Review your ride"}
                </h2>
              </div>

              <button
                type="button"
                className="passenger-sheet-close"
                onClick={closeBooking}
                aria-label="Close booking"
              >
                ✕
              </button>
            </div>
            {bookingStep === 1 ? (
              <>
                <p className="passenger-sheet-description">
                  Choose your departure date and time.
                </p>

                <div className="passenger-schedule-fields">
                  <div className="passenger-desktop-calendar">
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

                  <div className="passenger-mobile-datetime">
                    <label htmlFor="mobile-departure">
                      Departure date & time
                    </label>

                    <input
                      id="mobile-departure"
                      type="datetime-local"
                      step="300"
                      value={
                        departureDate
                          ? `${departureDate.getFullYear()}-${String(departureDate.getMonth() + 1).padStart(2, "0")}-${String(departureDate.getDate()).padStart(2, "0")}T${String(departureDate.getHours()).padStart(2, "0")}:${String(departureDate.getMinutes()).padStart(2, "0")}`
                          : ""
                      }
                      min={(() => {
                        const now = new Date();
                        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}T${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
                      })()}
                      onChange={(e) =>
                        setDepartureDate(
                          e.target.value ? new Date(e.target.value) : null,
                        )
                      }
                    />
                  </div>
                </div>
              </>
            ) : bookingStep === 2 ? (
              <div className="passenger-seats-section">
                <p className="passenger-sheet-description">
                  Select your seats or book the entire car.
                </p>

                <div className="passenger-car-layout">
                  <div className="passenger-car-front">
                    <button
                      type="button"
                      disabled
                      className="passenger-car-seat driver"
                    >
                      🚘
                      <div>Driver</div>
                    </button>

                    {["F1", "F2"].map((seat) => (
                      <button
                        key={seat}
                        type="button"
                        disabled={fullCar}
                        className={`passenger-car-seat ${
                          selectedSeats.includes(seat) || fullCar
                            ? "selected"
                            : ""
                        }`}
                        onClick={() => toggleSeat(seat)}
                      >
                        💺
                        <div>{seat}</div>
                      </button>
                    ))}
                  </div>

                  <div className="passenger-car-rear">
                    {["R1", "R2", "R3"].map((seat) => (
                      <button
                        key={seat}
                        type="button"
                        disabled={fullCar}
                        className={`passenger-car-seat ${
                          selectedSeats.includes(seat) || fullCar
                            ? "selected"
                            : ""
                        }`}
                        onClick={() => toggleSeat(seat)}
                      >
                        💺
                        <div>{seat}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <label className="passenger-full-car">
                  <input
                    type="checkbox"
                    checked={fullCar}
                    onChange={(e) => {
                      setFullCar(e.target.checked);
                      setSelectedSeats([]);
                      setSeatGenders({});
                    }}
                  />
                  Book the entire car
                </label>

                {!fullCar && selectedSeats.length > 0 && (
                  <div className="passenger-gender-section">
                    <p>Choose gender for each selected seat</p>

                    {selectedSeats.map((seat) => (
                      <div className="passenger-gender-row" key={seat}>
                        <span>{seat}</span>

                        <div className="passenger-gender-options">
                          <button
                            type="button"
                            className={
                              seatGenders[seat] === "male" ? "active" : ""
                            }
                            onClick={() => selectSeatGender(seat, "male")}
                          >
                            Male
                          </button>

                          <button
                            type="button"
                            className={
                              seatGenders[seat] === "female" ? "active" : ""
                            }
                            onClick={() => selectSeatGender(seat, "female")}
                          >
                            Female
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="passenger-ride-summary">
                <div className="passenger-summary-row">
                  <span>Route</span>
                  <strong>
                    {startLocation.name} → {endLocation.name}
                  </strong>
                </div>

                <div className="passenger-summary-row">
                  <span>Departure</span>
                  <strong>
                    {departureDate?.toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </strong>
                </div>

                <div className="passenger-summary-row">
                  <span>Booking</span>
                  <strong>
                    {fullCar
                      ? "Entire car"
                      : `${selectedSeats.length} seats (${selectedSeats.join(", ")})`}
                  </strong>
                </div>

                {!fullCar && (
                  <div className="passenger-summary-row">
                    <span>Passengers</span>
                    <strong>
                      {selectedSeats
                        .map((seat) => {
                          const gender = seatGenders[seat];
                          return `${seat}: ${gender === "male" ? "Male" : "Female"}`;
                        })
                        .join(", ")}
                    </strong>
                  </div>
                )}

                <div className="passenger-summary-row">
                  <span>Fare</span>
                  <strong>
                    {fullCar ? "Equivalent to 3 seats" : "Calculated later"}
                  </strong>
                </div>

                <p className="passenger-summary-note">
                  This is a booking preview. No driver has been assigned yet.
                </p>
              </div>
            )}
            <div className="passenger-booking-actions">
              {bookingStep > 1 && (
                <button
                  type="button"
                  className="passenger-sheet-back"
                  onClick={() => setBookingStep(bookingStep - 1)}
                >
                  ← Back
                </button>
              )}

              <button
                type="button"
                className="passenger-sheet-confirm"
                onClick={() => {
                  if (bookingStep === 1) {
                    if (!departureDate || departureDate <= new Date()) {
                      alert("Please select a future date and time.");
                      return;
                    }

                    setBookingStep(2);
                  } else if (bookingStep === 2) {
                    if (!fullCar && selectedSeats.length === 0) {
                      alert("Please select at least one seat.");
                      return;
                    }

                    if (
                      !fullCar &&
                      selectedSeats.some((seat) => !seatGenders[seat])
                    ) {
                      alert("Please select a gender for each seat.");
                      return;
                    }
                    if (!validateSeating()) {
                      return;
                    }

                    setBookingStep(3);
                  } else {
                    closeBooking();
                  }
                }}
              >
                {bookingStep === 1
                  ? "Continue →"
                  : bookingStep === 2
                    ? "Review Ride →"
                    : "Finish Preview ✓"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default Passenger;
