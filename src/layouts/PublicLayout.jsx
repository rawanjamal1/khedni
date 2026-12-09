import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { PublicNavbar } from "../components/navigation/Navigation";

export default function PublicLayout() {
  return <div className="public-layout"><PublicNavbar /><Suspense fallback={<p className="trip-page" role="status">Loading Khedni…</p>}><Outlet /></Suspense></div>;
}
