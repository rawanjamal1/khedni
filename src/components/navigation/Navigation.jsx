import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { IconButton } from "../ui/Controls";
import Icon from "../ui/Icon";
import ThemeSwitcher from "./ThemeSwitcher";
import BrandLogo from "./BrandLogo";

const publicLinks = [
  { to: "/", label: "Home" },
  { to: "/rides", label: "Rides" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

function NavLinks({ items, onNavigate }) {
  return items.map(({ to, label, mark }) => (
    <NavLink key={to} to={to} end onClick={onNavigate} aria-label={label}>
      {mark && <span className="nav-mark"><Icon name={mark} /></span>}
      <span className="nav-label">{label}</span>
    </NavLink>
  ));
}

export function MobileNavigation({ items, publicMenu = false }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const region = useRef(null);
  const button = useRef(null);
  const panel = useRef(null);
  const openedWithKeyboard = useRef(false);

  useEffect(() => {
    if (!open) return;
    if (openedWithKeyboard.current) panel.current?.querySelector("a")?.focus();
    function dismissOnOutside(event) {
      if (!region.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismissOnOutside);
    return () => document.removeEventListener("pointerdown", dismissOnOutside);
  }, [open]);

  return (
    <div className="nav-mobile" ref={region} onKeyDown={(event) => {
      if (event.key === "Escape" && open && !event.defaultPrevented && !event.target.closest("dialog")) {
        setOpen(false);
        button.current.focus();
      }
    }}>
      <IconButton ref={button} label="Toggle navigation menu" aria-controls={panelId}
        aria-expanded={open} onClick={(event) => {
          openedWithKeyboard.current = event.detail === 0;
          setOpen(!open);
        }}><Icon name={open ? "close" : "menu"} /></IconButton>
      <nav ref={panel} id={panelId} aria-label="Mobile navigation" className="nav-mobile-panel" hidden={!open}>
        <NavLinks items={items} onNavigate={() => setOpen(false)} />
        {publicMenu && (
          <div className="nav-mobile-actions">
            <Link className="ui-button ui-button--primary" to="/choose-role" onClick={() => setOpen(false)}>Get Started <span aria-hidden="true">↗</span></Link>
          </div>
        )}
      </nav>
    </div>
  );
}

function RoadNavigation() {
  const { pathname } = useLocation();
  const index = publicLinks.findIndex(({ to }) => to === pathname);

  return (
    <nav className="road-navigation" aria-label="Primary navigation" style={{ "--road-stop": Math.max(index, 0) }}>
      <NavLinks items={publicLinks} />
      <span className="nav-road" aria-hidden="true">
        <span className="nav-car">
          <svg viewBox="0 0 36 20">
            <rect width="34" height="18" x="1" y="1" rx="7" />
            <path d="M14 4h9v12h-9z" />
            <path d="M30 5v2m0 6v2" />
          </svg>
        </span>
      </span>
    </nav>
  );
}

export function PublicNavbar() {
  const { pathname } = useLocation();
  return (
    <header className="public-header">
      <BrandLogo />
      <RoadNavigation />
      <div className="nav-public-actions">
        <ThemeSwitcher />
        <Link to="/choose-role" className="ui-button ui-button--primary nav-desktop-cta">Get Started <span aria-hidden="true">↗</span></Link>
        <MobileNavigation key={pathname} items={publicLinks} publicMenu />
      </div>
    </header>
  );
}

export function DashboardSidebar({ items, title, collapsed, onToggle }) {
  return (
    <aside className="workspace-rail">
      <BrandLogo compact={collapsed} />
      {!collapsed && <p className="workspace-rail-title">{title}</p>}
      <nav aria-label={`${title} navigation`} id="workspace-links" className="workspace-links">
        <NavLinks items={items} />
      </nav>
      <IconButton label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-controls="workspace-links"
        aria-expanded={!collapsed} onClick={onToggle}>{collapsed ? "»" : "«"}</IconButton>
      <p className="workspace-corridor" aria-label="Danniyeh to Tripoli corridor">DNK <span>↔</span> TRP</p>
    </aside>
  );
}
