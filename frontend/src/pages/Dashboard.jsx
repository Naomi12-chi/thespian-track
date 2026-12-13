
import StatCard from "../components/StatCard";
import FeaturedProduction from "../components/FeaturedProduction";
import WelcomeHeader from "../components/WelcomeHeader";
import UpcomingRehearsals from "../components/UpcomingRehearsals";
import RecentAnnouncements from "../components/RecentAnnoucements";
import RecentActivities from "../components/RecentActivities";
import ProductionImage from "../assets/Theatrical.png";

import { useState, useEffect } from "react";

import { getMyProductions } from "../services/productionService";

import {
  getMyRehearsalCount,
  getMyUpcomingRehearsalsCount,
  getMyAttendanceRate,
  getProductionRehearsals
} from "../services/rehearsalService";

import { getMyAnnouncements } from "../services/announcementService";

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

  // FETCH PRODUCTIONS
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

  // FETCH TOTAL REHEARSAL COUNT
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

  // FETCH UPCOMING REHEARSAL COUNT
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

  // FETCH ATTENDANCE RATE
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

  // FETCH ANNOUNCEMENTS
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

  // FETCH UPCOMING REHEARSALS
  useEffect(() => {
    const fetchUpcomingRehearsals = async () => {
      if (productions.length === 0) {
        setRehearsalsLoading(false);
        return;
      }

      try {
        const firstProduction = productions[0];

        const data = await getProductionRehearsals(firstProduction._id);

        const now = new Date();

        const upcoming = (data.rehearsals || [])
          .filter(
            (r) =>
              new Date(r.startTime) >= now &&
              r.status === "scheduled"
          )
          .sort(
            (a, b) =>
              new Date(a.startTime) - new Date(b.startTime)
          )
          .slice(0, 5);

        setUpcomingRehearsals(
          upcoming.map((r) => ({
            id: r._id,
            title: r.title,
            production: firstProduction.title,
            date: new Date(r.startTime).toLocaleDateString(
              "en-GB",
              {
                day: "numeric",
                month: "short"
              }
            ),
            time: new Date(r.startTime).toLocaleTimeString(
              "en-GB",
              {
                hour: "numeric",
                minute: "2-digit"
              }
            ),
            venue: r.venue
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

  // RECENT ACTIVITIES
  const activities = [
    {
      id: 1,
      title: "Welcome to Thespian Track",
      description: "Your theatre production workspace is ready.",
      user: "System",
      time: "Just now",
      type: "info"
    }
  ];

  const featuredProduction = productions[0];

  return (
    <div className="dashboard-content">

      {/* WELCOME HEADER */}
      <WelcomeHeader />

      {/* STATISTICS CARDS */}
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

      {/* MAIN DASHBOARD CONTENT GRID */}
      <section className="dashboard-overview-grid">

        {/* FEATURED PRODUCTION */}
        <div className="dashboard-featured">

          {loading ? (
            <p>Loading productions...</p>
          ) : error ? (
            <p>{error}</p>
          ) : featuredProduction ? (
            <FeaturedProduction
              status={featuredProduction.status || "planning"}
              playTitle={featuredProduction.title}
              playDescription={
                featuredProduction.description ||
                "No description available."
              }
              studentDirectorName="Not assigned"
              totalNumber="0"
              productionImage={ProductionImage}
              progress={0}
            />
          ) : (
            <p>No production is associated with this account.</p>
          )}

        </div>

        {/* RIGHT DASHBOARD COLUMN */}
        <div className="dashboard-right-column">

          {/* UPCOMING REHEARSALS AND ANNOUNCEMENTS */}
          <div className="dashboard-bottom">

            <UpcomingRehearsals
              rehearsals={upcomingRehearsals}
            />

            {announcementLoading ? (
              <p>Loading announcements...</p>
            ) : (
              <RecentAnnouncements
                announcements={announcements}
              />
            )}

          </div>

          {/* RECENT ACTIVITIES */}
          <RecentActivities
            activities={activities}
          />

        </div>

      </section>

    </div>
  );
}
