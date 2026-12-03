import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  getProductionRehearsals,
  createRehearsal,
  updateRehearsal,
  deleteRehearsal,
} from "../services/rehearsalService";
import { getProductionById } from "../services/productionService";
import "../Rehearsals.css";

const MANAGER_ROLES = ["admin", "director", "stageManager"];

function formatDate(dateStr) {
  if (!dateStr) return "Date not set";
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(dateStr) {
  if (!dateStr) return "Time not set";
  return new Date(dateStr).toLocaleTimeString("en-GB", {
    hour: "numeric",
    minute: "2-digit",
  });
}

const statusOrder = { scheduled: 0, cancelled: 1, completed: 2 };

export default function Rehearsals() {
  const { productionId } = useParams();
  const navigate = useNavigate();
  const [production, setProduction] = useState(null);
  const [myRole, setMyRole] = useState("");
  const [rehearsals, setRehearsals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const canManage = MANAGER_ROLES.includes(myRole);

  useEffect(() => {
    async function loadPage() {
      try {
        setLoading(true);
        if (productionId) {
          const productionData = await getProductionById(productionId);
          setProduction(productionData.production);
          setMyRole(productionData.myRole || "");
          const data = await getProductionRehearsals(productionId);
          setRehearsals(data.rehearsals || []);
        } else {
          // Global rehearsals view - fetch user's productions and their rehearsals
          // For now, redirect to first production or show message
          navigate("/productions");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadPage();
  }, [productionId, navigate]);

  const filteredRehearsals = rehearsals
    .filter((rehearsal) => {
      const searchValue = searchTerm.toLowerCase();
      const matchesSearch =
        rehearsal.title?.toLowerCase().includes(searchValue) ||
        rehearsal.venue?.toLowerCase().includes(searchValue) ||
        production?.title?.toLowerCase().includes(searchValue);

      const matchesFilter =
        activeFilter === "all" || rehearsal.status === activeFilter;

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      const statusDiff = statusOrder[a.status] - statusOrder[b.status];
      if (statusDiff !== 0) return statusDiff;
      return new Date(a.startTime) - new Date(b.startTime);
    });

  const handleDelete = async (rehearsalId) => {
    if (!window.confirm("Are you sure you want to delete this rehearsal?")) return;
    try {
      setError("");
      await deleteRehearsal(productionId, rehearsalId);
      setMessage("Rehearsal deleted successfully.");
      setRehearsals((prev) => prev.filter((r) => r._id !== rehearsalId));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <main className="rehearsals-page"><p>Loading rehearsals...</p></main>;
  if (error && !production) return <main className="rehearsals-page"><p className="rehearsals-error">{error}</p></main>;

  if (!productionId) {
    return (
      <main className="rehearsals-page">
        <div className="rehearsals-empty">
          <h3>Select a production to view rehearsals</h3>
          <p>Rehearsals are managed within individual productions.</p>
          <Link to="/productions" className="view-productions-btn">
            View Productions
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="rehearsals-page">
      <section className="rehearsals-header">
        <div>
          <Link to={`/productions/${productionId}`} className="back-link">
            ← Back to {production.title}
          </Link>
          <span className="page-eyebrow">THESPIAN TRACK / {production.title.toUpperCase()}</span>
          <h1>Rehearsals</h1>
          <p>Plan, manage and track rehearsal sessions for this production.</p>
        </div>

        {canManage && (
          <Link to={`/productions/${productionId}/rehearsals/create`} className="create-rehearsal-btn">
            <span>+</span> Schedule Rehearsal
          </Link>
        )}
      </section>

      <section className="rehearsal-summary">
        <div className="rehearsal-summary-card">
          <span>Total Rehearsals</span>
          <h2>{rehearsals.length}</h2>
        </div>

        <div className="rehearsal-summary-card">
          <span>Scheduled</span>
          <h2>
            {rehearsals.filter((rehearsal) => rehearsal.status === "scheduled").length}
          </h2>
        </div>

        <div className="rehearsal-summary-card">
          <span>Completed</span>
          <h2>
            {rehearsals.filter((rehearsal) => rehearsal.status === "completed").length}
          </h2>
        </div>

        <div className="rehearsal-summary-card">
          <span>Cancelled</span>
          <h2>
            {rehearsals.filter((rehearsal) => rehearsal.status === "cancelled").length}
          </h2>
        </div>
      </section>

      {error && <p className="rehearsals-alert error">{error}</p>}
      {message && <p className="rehearsals-alert success">{message}</p>}

      <section className="rehearsal-list-section">
        <div className="rehearsal-section-heading">
          <div>
            <h2>All Rehearsals</h2>
            <p>Keep track of your production's rehearsal activities.</p>
          </div>
        </div>

        <div className="rehearsal-toolbar">
          <div className="rehearsal-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search rehearsals..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="rehearsal-filters">
            {["all", "scheduled", "completed", "cancelled"].map((filter) => (
              <button
                key={filter}
                type="button"
                className={activeFilter === filter ? "active" : ""}
                onClick={() => setActiveFilter(filter)}
              >
                {filter === "all" ? "All" : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="rehearsal-grid">
          {filteredRehearsals.length > 0 ? (
            filteredRehearsals.map((rehearsal) => (
              <article className="rehearsal-card" key={rehearsal._id}>
                <div className="rehearsal-card-top">
                  <span className="rehearsal-category">REHEARSAL SESSION</span>
                  <span className={`rehearsal-status ${rehearsal.status}`}>
                    {rehearsal.status}
                  </span>
                </div>

                <h3>{rehearsal.title}</h3>

                <p className="rehearsal-production">{production.title}</p>

                <p className="rehearsal-description">{rehearsal.description || "No description"}</p>

                <div className="rehearsal-details">
                  <div>
                    <span>Date</span>
                    <strong>{formatDate(rehearsal.startTime)}</strong>
                  </div>
                  <div>
                    <span>Time</span>
                    <strong>{formatTime(rehearsal.startTime)} - {formatTime(rehearsal.endTime)}</strong>
                  </div>
                  <div>
                    <span>Venue</span>
                    <strong>{rehearsal.venue}</strong>
                  </div>
                </div>

                <div className="rehearsal-card-actions">
                  <Link to={`/productions/${productionId}/rehearsals/${rehearsal._id}`} className="view-rehearsal-btn">
                    View Details <span>→</span>
                  </Link>
                  {canManage && (
                    <>
                      <Link to={`/productions/${productionId}/rehearsals/${rehearsal._id}/edit`} className="edit-rehearsal-btn">
                        Edit
                      </Link>
                      <button type="button" className="delete-rehearsal-btn" onClick={() => handleDelete(rehearsal._id)}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))
          ) : (
            <div className="rehearsal-empty-state">
              <h3>No rehearsals found</h3>
              <p>
                {rehearsals.length === 0
                  ? "No rehearsals have been scheduled for this production yet."
                  : "Try another search term or select a different status filter."}
              </p>
              {canManage && rehearsals.length === 0 && (
                <Link to={`/productions/${productionId}/rehearsals/create`} className="create-first-rehearsal-btn">
                  Schedule First Rehearsal
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
