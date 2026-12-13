import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
} from "../services/announcementService";
import "../Announcements.css";

const MANAGER_ROLES = ["admin", "director", "stageManager"];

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

export default function AnnouncementDetail() {
  const { productionId, announcementId } = useParams();
  const navigate = useNavigate();
  const [announcement, setAnnouncement] = useState(null);
  const [production, setProduction] = useState(null);
  const [myRole, setMyRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ title: "", message: "", pinned: false });

  const [canManage, setCanManage] = useState(false);

  useEffect(() => {
    async function loadPage() {
      try {
        setLoading(true);
        const data = await getAnnouncementById(productionId, announcementId);
        setAnnouncement(data.announcement);
        setProduction(data.announcement.production || null);
        setMyRole(data.myRole || "");
        setCanManage(MANAGER_ROLES.includes(data.myRole || ""));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadPage();
  }, [productionId, announcementId]);

  const handleEdit = () => {
    if (!announcement) return;
    setFormData({
      title: announcement.title,
      message: announcement.message,
      pinned: announcement.pinned,
    });
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.message.trim()) {
      setError("Title and message are required.");
      return;
    }
    setSubmitting(true);
    try {
      setError("");
      setMessage("");
      await updateAnnouncement(productionId, announcementId, formData);
      setMessage("Announcement updated successfully.");
      setAnnouncement((prev) => (prev ? { ...prev, ...formData } : prev));
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      setError("");
      setMessage("");
      await deleteAnnouncement(productionId, announcementId);
      setMessage("Announcement deleted successfully.");
      navigate(`/productions/${productionId}/announcements`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  if (loading) return <main className="announcements-page"><p>Loading announcement...</p></main>;
  if (error && !announcement) return <main className="announcements-page"><p className="announcements-error">{error}</p></main>;
  if (!announcement) return <main className="announcements-page"><p>Announcement not found.</p></main>;

  return (
    <main className="announcements-page">
      <div className="announcements-breadcrumb">
        <Link to={`/productions/${productionId}`}>{production?.title || "Production"}</Link>
        <span>/</span>
        <Link to={`/productions/${productionId}/announcements`}>Announcements</Link>
        <span>/</span>
        <span>{announcement.title}</span>
      </div>

      <header className="announcements-heading">
        <div>
          <span className="announcements-eyebrow">THESPIAN TRACK / ANNOUNCEMENT DETAIL</span>
          <h1>{announcement.title}</h1>
          <p>{announcement.pinned ? "Pinned announcement" : "Standard announcement"}</p>
        </div>
        <span className="announcements-role">{myRole || "Production member"}</span>
      </header>

      {error && <p className="announcements-alert error">{error}</p>}
      {message && <p className="announcements-alert success">{message}</p>}

      {editing && (
        <section className="announcement-form-section">
          <form onSubmit={handleSubmit} className="announcement-form">
            <h3>Edit Announcement</h3>
            <div className="form-group">
              <label htmlFor="title">Title <span>*</span></label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>
            <div className="form-group">
              <label htmlFor="message">Message <span>*</span></label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="5"
                required
                disabled={submitting}
              />
            </div>
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="pinned"
                  checked={formData.pinned}
                  onChange={handleChange}
                  disabled={submitting}
                />
                Pin this announcement
              </label>
            </div>
            {error && <p className="form-error">{error}</p>}
            {message && <p className="form-success">{message}</p>}
            <div className="form-actions">
              <button type="button" className="cancel-btn" onClick={handleCancel} disabled={submitting}>
                Cancel
              </button>
              <button type="submit" className="submit-btn" disabled={submitting}>
                {submitting ? "Saving..." : "Update Announcement"}
              </button>
            </div>
          </form>
        </section>
      )}

      {!editing && (
        <section className="announcement-detail-card">
          <div className="announcement-card-header">
            <h3>{announcement.title}</h3>
            {announcement.pinned && <span className="pinned-badge">Pinned</span>}
          </div>
          <p className="announcement-message">{announcement.message}</p>
          <div className="announcement-meta">
            <span>By {announcement.createdBy?.name || "Unknown"}</span>
            <span>{formatDate(announcement.createdAt)}</span>
          </div>
        </section>
      )}

      <div className="announcements-actions">
        {!editing && canManage && (
          <>
            <button type="button" className="edit-btn" onClick={handleEdit} disabled={submitting}>
              Edit
            </button>
            <button type="button" className="delete-btn" onClick={handleDelete} disabled={submitting}>
              Delete
            </button>
            <button type="button" className="cancel-btn" onClick={() => navigate(`/productions/${productionId}/announcements`)} disabled={submitting}>
              Back to Announcements
            </button>
          </>
        )}
        {!canManage && (
          <button type="button" className="cancel-btn" onClick={() => navigate(`/productions/${productionId}/announcements`)} disabled={submitting}>
            Back to Announcements
          </button>
        )}
      </div>
    </main>
  );
}