
import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Clapperboard,
  CalendarDays,
  Users,
  ClipboardCheck,
  Megaphone
} from "lucide-react";


export default function Layout() {
 const navItems = [
  {
    name: "Overview",
    icon: LayoutDashboard,
    path: "/"
  },
  {
    name: "Productions",
    icon: Clapperboard,
    path: "/productions"
  },
  {
    name: "Rehearsals",
    icon: CalendarDays,
    path: "/rehearsals"
  },
 
];
  return (
    <div className="dashboard">
      <Sidebar navItems={navItems} />

      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
}
