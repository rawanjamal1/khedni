import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import ThemePicker from "./ThemePicker";
import "./Navbar.css";

const navItems = [
  { name: "Home", path: "/", icon: "home" },
  { name: "Rides", path: "/rides", icon: "car" },
  { name: "About", path: "/about", icon: "about" },
  { name: "Contact", path: "/contact", icon: "contact" },
];

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleRoadClick(event) {
    const road = event.currentTarget;
    const rect = road.getBoundingClientRect();

    const clickX = event.clientX - rect.left;
    const sectionWidth = rect.width / navItems.length;

    const clickedIndex = Math.min(
      navItems.length - 1,
      Math.max(0, Math.floor(clickX / sectionWidth)),
    );

    navigate(navItems[clickedIndex].path);
  }

  const activeIndex = navItems.findIndex(
    (item) => item.path === location.pathname,
  );

  const carIndex = activeIndex === -1 ? 0 : activeIndex;
  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <span className="brand-name">Khedni</span>
        <span className="brand-arabic">معك</span>
      </Link>
      <button
        type="button"
        className="mobile-menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation"
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <div
        id="mobile-navigation"
        className={`mobile-navigation ${menuOpen ? "open" : ""}`}
      >
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path === "/"}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `mobile-nav-link ${isActive ? "active" : ""}`
            }
          >
            {item.name}
          </NavLink>
        ))}

        <Link
          to="/choose-role"
          className="mobile-nav-cta"
          onClick={() => setMenuOpen(false)}
        >
          Get Started →
        </Link>

        <div className="mobile-theme-picker">
          <ThemePicker />
        </div>
      </div>
      <div className="navbar-right">
        <div className="driving-navigation" dir="ltr">
          <div className="driving-links">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `driving-link ${isActive ? "active" : ""}`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </div>

          <div
            className="driving-road"
            onClick={handleRoadClick}
            aria-label="Road navigation"
          >
            <div className="driving-lane-line" />

            <div
              className="driving-car-position"
              style={{
                left: `${(carIndex + 0.5) * 25}%`,
              }}
            >
              <svg
                viewBox="0 0 48 30"
                className="driving-car"
                aria-hidden="true"
              >
                <rect
                  x="3"
                  y="4"
                  width="42"
                  height="22"
                  rx="8"
                  fill="var(--accent-color, #39F5C5)"
                  stroke="#07121D"
                  strokeWidth="2"
                />

                <rect
                  x="17"
                  y="7"
                  width="14"
                  height="16"
                  rx="4"
                  fill="#0D1728"
                />

                <rect x="39" y="7" width="4" height="5" rx="1" fill="#FFF2B8" />
                <rect
                  x="39"
                  y="18"
                  width="4"
                  height="5"
                  rx="1"
                  fill="#FFF2B8"
                />

                <rect x="5" y="7" width="4" height="5" rx="1" fill="#FF7A7A" />
                <rect x="5" y="18" width="4" height="5" rx="1" fill="#FF7A7A" />
              </svg>
            </div>
          </div>
        </div>

        <ThemePicker />

        <Link to="/choose-role" className="navbar-cta">
          Get Started
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
