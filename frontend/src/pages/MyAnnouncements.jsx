import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMyAnnouncements } from "../services/announcementService";
import "../Announcements.css";

export default function MyAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    async function loadAnnouncements() {
      try {
        setLoading(true);
        const data = await getMyAnnouncements();
        setAnnouncements(data.announcements || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadAnnouncements();
  }, []);

  function formatDate(value) {
    if (!value) return "Date not set";
    return new Date(value).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  if (loading) return <main className="announcements-page"><p>Loading announcements...</p></main>;

  return (
    <main className="announcements-page">
      <header className="announcements-heading">
        <div>
          <span className="announcements-eyebrow">THESPIAN TRACK</span>
          <h1>My Announcements</h1>
          <p>All announcements from your productions.</p>
        </div>
      </header>

      {error && <p className="announcements-alert error">{error}</p>}

      {announcements.length === 0 ? (
        <div className="announcements-empty">
          <h3>No announcements yet</h3>
          <p>Announcements from your productions will appear here.</p>
        </div>
      ) : (
        <section className="announcements-list">
          {announcements.map((announcement) => (
            <article
              key={announcement._id}
              className={`announcement-card ${announcement.pinned ? "pinned" : ""}`}
              onClick={() => navigate(`/productions/${announcement.production?._id || announcement.production}/announcements/${announcement._id}`)}
              style={{ cursor: "pointer" }}
            >
              <div className="announcement-card-header">
                <h3>{announcement.title}</h3>
                {announcement.pinned && <span className="pinned-badge">Pinned</span>}
              </div>
              <p className="announcement-message">{announcement.message}</p>
              <div className="announcement-meta">
                <span>From: {announcement.production?.title || "Unknown Production"}</span>
                <span>By {announcement.createdBy?.name || "Unknown"}</span>
                <span>{formatDate(announcement.createdAt)}</span>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}