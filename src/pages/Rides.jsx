import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { rides } from "../data/rides";
import "./Rides.css";

function Rides() {
  const [search, setSearch] = useState("");
  const [routeFilter, setRouteFilter] = useState("all");
  const gridRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let frameId = null;

    function updateScroll() {
      const grid = gridRef.current;
      if (!grid) return;

      const rect = grid.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Animation starts when cards enter the viewport
      const start = windowHeight * 0.95;
      const end = windowHeight * 0.05;

      const progress = Math.min(
        1,
        Math.max(0, (start - rect.top) / (start - end)),
      );

      setScrollProgress(progress);
    }

    function handleScroll() {
      if (frameId !== null) return;

      frameId = requestAnimationFrame(() => {
        updateScroll();
        frameId = null;
      });
    }

    updateScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
    };
  }, []);

  const filteredRides = rides.filter((ride) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      ride.driver.toLowerCase().includes(searchText) ||
      ride.from.toLowerCase().includes(searchText) ||
      ride.to.toLowerCase().includes(searchText);

    const matchesRoute =
      routeFilter === "all" || `${ride.from}-${ride.to}` === routeFilter;

    return matchesSearch && matchesRoute;
  });

  return (
    <main className="rides-page">
      <div className="rides-background-glow" />

      <section className="rides-container">
        <div className="rides-header">
          <span className="rides-eyebrow">DISCOVER YOUR NEXT JOURNEY</span>

          <h1>
            Find Your <span>Perfect Ride.</span>
          </h1>

          <p>
            Explore available rides between Danniyeh and Tripoli. Your next
            connection is waiting.
          </p>
        </div>

        <div className="rides-search-panel">
          <div className="rides-search-box">
            <span className="rides-search-icon">⌕</span>

            <input
              type="text"
              placeholder="Search driver or destination..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {search && (
              <button
                type="button"
                className="rides-clear"
                onClick={() => setSearch("")}
              >
                ✕
              </button>
            )}
          </div>

          <div className="rides-filters">
            <button
              type="button"
              className={routeFilter === "all" ? "active" : ""}
              onClick={() => setRouteFilter("all")}
            >
              All Routes
            </button>

            <button
              type="button"
              className={routeFilter === "Danniyeh-Tripoli" ? "active" : ""}
              onClick={() => setRouteFilter("Danniyeh-Tripoli")}
            >
              Danniyeh → Tripoli
            </button>

            <button
              type="button"
              className={routeFilter === "Tripoli-Danniyeh" ? "active" : ""}
              onClick={() => setRouteFilter("Tripoli-Danniyeh")}
            >
              Tripoli → Danniyeh
            </button>
          </div>
        </div>

        <div className="rides-topbar">
          <div className="rides-live">
            <span className="rides-live-dot" />
            {filteredRides.length} available rides
          </div>

          <span className="rides-demo">Live preview · Sample data</span>
        </div>

        <div className="rides-grid" ref={gridRef}>
          {filteredRides.map((ride, index) => (
            <article
              className="rides-card cinematic-card"
              key={ride.id}
              style={{
                "--deck-progress": scrollProgress,
                "--deck-position": index % 3,
              }}
            >
              <div className="rides-card-top">
                <div className="rides-driver">
                  <div className="rides-avatar">{ride.driver.charAt(0)}</div>

                  <div>
                    <strong>{ride.driver}</strong>
                    <small>Verified driver · Demo</small>
                  </div>
                </div>

                <span className="rides-seat-badge">{ride.seats} seats</span>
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

          {filteredRides.length === 0 && (
            <div className="rides-empty">
              <span>✦</span>

              <h2>No rides found</h2>

              <p>No rides match your search. Try another driver or route.</p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setRouteFilter("all");
                }}
              >
                Reset Search
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Rides;
