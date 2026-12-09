import { Outlet } from "react-router-dom";
import { PublicNavbar } from "../components/navigation/Navigation";

export default function PublicLayout() {
  return <div className="public-layout"><PublicNavbar /><Outlet /></div>;
}
