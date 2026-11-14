
import { Link } from "react-router-dom";
import { rides } from "../data/rides";
import "./Rides.css";

function Rides() {
  return (
    <main className="rides-page">
      <div className="rides-background-glow" />

      <section className="rides-container">
        <div className="rides-header">
          <span className="rides-eyebrow">
            DISCOVER YOUR NEXT JOURNEY
          </span>

          <h1>
            Find Your <span>Perfect Ride.</span>
          </h1>

          <p>
            Explore available rides between Danniyeh and
            Tripoli. Your next connection is waiting.
          </p>
        </div>

        <div className="rides-topbar">
          <div className="rides-live">
            <span className="rides-live-dot" />
            {rides.length} available rides
          </div>

          <span className="rides-demo">
            Live preview · Sample data
          </span>
        </div>

        <div className="rides-grid">
          {rides.map((ride, index) => (
            <article
              className="rides-card"
              key={ride.id}
              style={{ animationDelay: `${index * 0.12}s` }}
            >
              <div className="rides-card-top">
                <div className="rides-driver">
                  <div className="rides-avatar">
                    {ride.driver.charAt(0)}
                  </div>

                  <div>
                    <strong>{ride.driver}</strong>
                    <small>Verified driver · Demo</small>
                  </div>
                </div>

                <span className="rides-seat-badge">
                  {ride.seats} seats
                </span>
              </div>

              <div className="rides-journey">
                <div className="rides-stop">
                  <span className="rides-stop-dot" />
                  <div>
                    <small>FROM</small>
                    <strong>{ride.from}</strong>
                  </div>
                </div>

                <div className="rides-journey-line">
                  <span className="rides-moving-dot" />
                </div>

                <div className="rides-stop">
                  <span className="rides-stop-dot destination" />
                  <div>
                    <small>TO</small>
                    <strong>{ride.to}</strong>
                  </div>
                </div>
              </div>

              <div className="rides-card-info">
                <span>◷ {ride.time}</span>
                <span>◉ Shared ride</span>
              </div>

              <div className="rides-card-footer">
                <div className="rides-price">
                  <strong>${ride.price}</strong>
                  <small>/ seat</small>
                </div>

                <Link to="/choose-role" className="rides-book">
                  View Ride <span>↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Rides;
