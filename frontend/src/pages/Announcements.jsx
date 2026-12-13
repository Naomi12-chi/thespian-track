import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  getProductionAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getAnnouncementById,
} from "../services/announcementService";
import { getProductionById } from "../services/productionService";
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

export default function Announcements() {
  const { productionId } = useParams();
  const navigate = useNavigate();
  const [production, setProduction] = useState(null);
  const [myRole, setMyRole] = useState("");
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [formData, setFormData] = useState({ title: "", message: "", pinned: false });

  const [canManage, setCanManage] = useState(false);

  useEffect(() => {
    async function loadPage() {
      try {
        setLoading(true);
        const productionData = await getProductionById(productionId);
        setProduction(productionData.production);
        setMyRole(productionData.myRole || "");
        setCanManage(MANAGER_ROLES.includes(productionData.myRole || ""));
        const data = await getProductionAnnouncements(productionId);
        setAnnouncements(data.announcements || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadPage();
  }, [productionId]);

  const resetForm = () => {
    setFormData({ title: "", message: "", pinned: false });
    setEditingAnnouncement(null);
    setShowForm(false);
  };

  const handleEdit = (announcement) => {
    setEditingAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      message: announcement.message,
      pinned: announcement.pinned,
    });
    setShowForm(true);
  };

  const handleDelete = async (announcementId) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      setError("");
      await deleteAnnouncement(productionId, announcementId);
      setMessage("Announcement deleted successfully.");
      setAnnouncements((prev) => prev.filter((a) => a._id !== announcementId));
    } catch (err) {
      setError(err.message);
    }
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
      if (editingAnnouncement) {
        await updateAnnouncement(productionId, editingAnnouncement._id, formData);
        setMessage("Announcement updated successfully.");
        setAnnouncements((prev) =>
          prev.map((a) =>
            a._id === editingAnnouncement._id ? { ...a, ...formData } : a
          )
        );
      } else {
        const data = await createAnnouncement(productionId, formData);
        setMessage("Announcement created successfully.");
        setAnnouncements((prev) => [data.announcement, ...prev]);
      }
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const viewAnnouncement = (announcementId) => {
    navigate(`/productions/${productionId}/announcements/${announcementId}`);
  };

  if (loading) return <main className="announcements-page"><p>Loading announcements...</p></main>;
  if (error && !production) return <main className="announcements-page"><p className="announcements-error">{error}</p></main>;

  return (
    <main className="announcements-page">
      <div className="announcements-breadcrumb">
        <Link to={`/productions/${productionId}`}> {production?.title || "Production"} </Link>
        <span>/</span>
        <span>Announcements</span>
      </div>
      <header className="announcements-heading">
        <div>
          <span className="announcements-eyebrow">THESPIAN TRACK / PRODUCTION WORKSPACE</span>
          <h1>Announcements</h1>
          <p>Stay updated with important production information.</p>
        </div>
        <span className="announcements-role">{myRole || "Production member"}</span>
      </header>

      {error && <p className="announcements-alert error">{error}</p>}
      {message && <p className="announcements-alert success">{message}</p>}

      {canManage && (
        <div className="announcements-actions">
          <button type="button" className="create-announcement-btn" onClick={() => { resetForm(); setShowForm(true); }} disabled={submitting}>
            + Create Announcement
          </button>
        </div>
      )}

      {showForm && (
        <section className="announcement-form-section">
          <form onSubmit={handleSubmit} className="announcement-form">
            <h3>{editingAnnouncement ? "Edit Announcement" : "Create Announcement"}</h3>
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
              <button type="button" className="cancel-btn" onClick={resetForm} disabled={submitting}>
                Cancel
              </button>
              <button type="submit" className="submit-btn" disabled={submitting}>
                {submitting ? "Saving..." : (editingAnnouncement ? "Update" : "Create")} Announcement
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="announcements-list">
        {announcements.length === 0 ? (
          <div className="announcements-empty">
            <h3>No announcements yet</h3>
            <p>{canManage ? "Create your first announcement to keep the team informed." : "Announcements from production managers will appear here."}</p>
          </div>
        ) : (
          announcements.map((announcement) => (
            <article
              key={announcement._id}
              className={`announcement-card ${announcement.pinned ? "pinned" : ""}`}
              onClick={() => viewAnnouncement(announcement._id)}
              style={{ cursor: "pointer" }}
            >
              <div className="announcement-card-header">
                <h3>{announcement.title}</h3>
                {announcement.pinned && <span className="pinned-badge">Pinned</span>}
              </div>
              <p className="announcement-message">{announcement.message}</p>
              <div className="announcement-meta">
                <span>By {announcement.createdBy?.name || "Unknown"}</span>
                <span>{formatDate(announcement.createdAt)}</span>
              </div>
              {canManage && (
                <div className="announcement-card-actions">
                  <button type="button" className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(announcement); }}>Edit</button>
                  <button type="button" className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(announcement._id); }}>Delete</button>
                </div>
              )}
            </article>
          ))
        )}
      </section>
    </main>
  );
}