import { Suspense, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import BrandLogo from "../components/navigation/BrandLogo";
import { DashboardSidebar, MobileNavigation } from "../components/navigation/Navigation";
import ThemeSwitcher from "../components/navigation/ThemeSwitcher";
import { IconButton } from "../components/ui/Controls";
import Icon from "../components/ui/Icon";
import Dialog from "../components/ui/Dialog";
import { Badge } from "../components/ui/Surfaces";

const home = { to: "/", label: "Home", mark: "home" };

const workspaces = {
  passenger: {
    title: "Passenger",
    items: [
      { to: "/passenger", label: "Passenger", mark: "route" },
      { to: "/passenger/bookings", label: "My bookings", mark: "ticket" },
      { to: "/passenger/wallet", label: "Wallet", mark: "wallet" },
      { to: "/passenger/settings", label: "Settings", mark: "settings" },
      { to: "/passenger/support", label: "Support", mark: "support" },
      home,
    ],
  },
  captain: {
    title: "Captain Hub",
    items: [
      { to: "/driver", label: "Captain Hub", mark: "route" },
      { to: "/passenger", label: "Passenger view", mark: "ticket" },
      { to: "/driver/rides/new", label: "Publish ride", mark: "add" },
      { to: "/driver/requests", label: "Booking requests", mark: "requests" },
      { to: "/driver/earnings", label: "Earnings", mark: "earnings" },
      { to: "/driver/settings", label: "Settings", mark: "settings" },
      { to: "/driver/support", label: "Support", mark: "support" },
      home,
    ],
  },
};

export default function WorkspaceLayout({ role }) {
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileTrigger = useRef(null);
  const { pathname } = useLocation();
  const { items, title } = workspaces[role];

  return (
    <div className="workspace" data-workspace={role} data-collapsed={collapsed}>
      <DashboardSidebar items={items} title={title} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <div className="workspace-content">
        <header className="workspace-header">
          <div className="workspace-mobile-brand"><BrandLogo compact /></div>
          <div className="workspace-heading">
            <strong>{title}</strong>
            <Badge>DNK ↔ TRP</Badge>
          </div>
          <div className="workspace-actions">
            <ThemeSwitcher />
            <IconButton ref={profileTrigger} label="Workspace profile" aria-haspopup="dialog" onClick={() => setProfileOpen(true)}><Icon name="profile" /></IconButton>
            <MobileNavigation key={pathname} items={items} />
          </div>
        </header>
        <div className="workspace-page"><Suspense fallback={<p className="trip-page" role="status">Loading workspace…</p>}><Outlet /></Suspense></div>
      </div>
      {profileOpen && (
        <Dialog title="Workspace profile" returnFocus={profileTrigger} onClose={() => setProfileOpen(false)}>
          <p>Current workspace: <strong>{title}</strong></p>
          <Link className="ui-button" to={role === "captain" ? "/driver/settings" : "/passenger/settings"} onClick={() => setProfileOpen(false)}>Profile settings</Link>
          <Link className="ui-button ui-button--primary" to="/choose-role">Choose workspace</Link>
        </Dialog>
      )}
    </div>
  );
}
