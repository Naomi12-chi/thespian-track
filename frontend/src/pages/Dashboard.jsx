import StatCard from "../components/StatCard";
import FeaturedProduction from "../components/FeaturedProduction";
import WelcomeHeader from "../components/WelcomeHeader";
import UpcomingRehearsals from "../components/UpcomingRehearsals";
import RecentAnnouncements from "../components/RecentAnnoucements";
import RecentActivities from "../components/RecentActivities";
import Sidebar from "../components/Sidebar";
import ProductionImage from "../assets/Theatrical.png";

import { useState, useEffect } from "react";
import { getMyProductions } from "../services/productionService";
import { getMyRehearsalCount, getMyUpcomingRehearsalsCount, getMyAttendanceRate } from "../services/rehearsalService";
import { getMyAnnouncements } from "../services/announcementService";
import { getProductionRehearsals } from "../services/rehearsalService";

const navItems = [
  {
    name: "Overview",
    icon: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
    path: "/dashboard"
  },
  {
    name: "Productions",
    icon: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5"/><path d="M5 12h14"/><circle cx="12" cy="12" r="10"/></svg>,
    path: "/productions"
  },
  {
    name: "Rehearsals",
    icon: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    path: "/rehearsals"
  },
  {
    name: "Attendance",
    icon: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
    path: "/attendance"
  },
  {
    name: "Announcements",
    icon: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>,
    path: "/announcements"
  }
];

export default function Dashboard() {
  const [productions, setProductions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [rehearsalCount, setRehearsalCount] = useState(0);
  const [rehearsalLoading, setRehearsalLoading] = useState(true);

  const [upcomingRehearsalsCount, setUpcomingRehearsalsCount] = useState(0);
  const [upcomingCountLoading, setUpcomingCountLoading] = useState(true);

  const [attendanceRate, setAttendanceRate] = useState("--");
  const [attendanceRateLoading, setAttendanceRateLoading] = useState(true);

  const [announcements, setAnnouncements] = useState([]);
  const [announcementLoading, setAnnouncementLoading] = useState(true);

  const [upcomingRehearsals, setUpcomingRehearsals] = useState([]);
  const [rehearsalsLoading, setRehearsalsLoading] = useState(true);

  useEffect(() => {
    const fetchProductions = async () => {
      try {
        const data = await getMyProductions();
        setProductions(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProductions();
  }, []);

  useEffect(() => {
    const fetchRehearsalCount = async () => {
      try {
        const data = await getMyRehearsalCount();
        setRehearsalCount(data.totalRehearsals || 0);
      } catch (error) {
        console.error(error.message);
      } finally {
        setRehearsalLoading(false);
      }
    };

    fetchRehearsalCount();
  }, []);

  useEffect(() => {
    const fetchUpcomingCount = async () => {
      try {
        const data = await getMyUpcomingRehearsalsCount();
        setUpcomingRehearsalsCount(data.upcomingRehearsals || 0);
      } catch (error) {
        console.error(error.message);
      } finally {
        setUpcomingCountLoading(false);
      }
    };

    fetchUpcomingCount();
  }, []);

  useEffect(() => {
    const fetchAttendanceRate = async () => {
      try {
        const data = await getMyAttendanceRate();
        setAttendanceRate(data.attendanceRate || "0%");
      } catch (error) {
        console.error(error.message);
      } finally {
        setAttendanceRateLoading(false);
      }
    };

    fetchAttendanceRate();
  }, []);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const data = await getMyAnnouncements();
        setAnnouncements(
          data.announcements.map((announcement) => ({
            id: announcement._id,
            title: announcement.title,
            message: announcement.message,
            author: announcement.createdBy?.name || "Unknown",
            date: new Date(announcement.createdAt).toLocaleString(),
            priority: announcement.pinned ? "Pinned" : "Normal"
          }))
        );
      } catch (error) {
        console.error(error.message);
      } finally {
        setAnnouncementLoading(false);
      }
    };

    fetchAnnouncements();
  }, []);

  useEffect(() => {
    const fetchUpcomingRehearsals = async () => {
      if (productions.length === 0) {
        setRehearsalsLoading(false);
        return;
      }
      try {
        // Fetch rehearsals for the first production (or all productions)
        // For now, fetch from the first production
        const firstProduction = productions[0];
        const data = await getProductionRehearsals(firstProduction._id);
        const now = new Date();
        const upcoming = (data.rehearsals || [])
          .filter((r) => new Date(r.startTime) >= now && r.status === "scheduled")
          .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
          .slice(0, 5);
        setUpcomingRehearsals(
          upcoming.map((r) => ({
            id: r._id,
            title: r.title,
            production: firstProduction.title,
            date: new Date(r.startTime).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
            time: new Date(r.startTime).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }),
            venue: r.venue,
          }))
        );
      } catch (error) {
        console.error(error.message);
      } finally {
        setRehearsalsLoading(false);
      }
    };

    fetchUpcomingRehearsals();
  }, [productions]);

  const activities = [
    {
      id: 1,
      title: "Welcome to Thespian Track",
      description: "Your theatre production workspace is ready.",
      user: "System",
      time: "Just now",
      type: "info",
    },
  ];

  const featuredProduction = productions[0];

  return (
    <div className="dashboard">
      <Sidebar navItems={navItems} />

      <main className="dashboard-main">
        <WelcomeHeader />

        <section className="stats-container">
          <StatCard
            number={
              loading
                ? "..."
                : productions.length.toString().padStart(2, "0")
            }
            status="Associated"
            title="My Productions"
            description="Productions you belong to"
          />

          <StatCard
            number={
              upcomingCountLoading
                ? "..."
                : upcomingRehearsalsCount.toString().padStart(2, "0")
            }
            status="Scheduled"
            title="Upcoming Rehearsals"
            description="Rehearsal sessions scheduled ahead"
          />

          <StatCard
            number={
              announcementLoading
                ? "..."
                : announcements.length.toString().padStart(2, "0")
            }
            status="Across Productions"
            title="Announcements"
            description="Total announcements from your productions"
          />

          <StatCard
            number={
              attendanceRateLoading
                ? "..."
                : attendanceRate
            }
            status="Overall"
            title="Attendance Rate"
            description="Your attendance across all rehearsals"
          />
        </section>

        {loading ? (
          <p>Loading productions...</p>
        ) : error ? (
          <p>{error}</p>
        ) : featuredProduction ? (
          <FeaturedProduction
            status={featuredProduction.status || "planning"}
            playTitle={featuredProduction.title}
            playDescription={featuredProduction.description || "No description available."}
            studentDirectorName="Not assigned"
            totalNumber="0"
            productionImage={ProductionImage}
            progress={0}
          />
        ) : (
          <p>No production is associated with this account.</p>
        )}

        <section className="dashboard-bottom">
          <UpcomingRehearsals rehearsals={upcomingRehearsals} />

          {announcementLoading ? (
            <p>Loading announcements...</p>
          ) : (
            <RecentAnnouncements announcements={announcements} />
          )}
        </section>

        <RecentActivities activities={activities} />
      </main>
    </div>
  );
}