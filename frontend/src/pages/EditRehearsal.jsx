import { Link, useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { getRehearsal, updateRehearsal } from "../services/rehearsalService";
import { getProductionById } from "../services/productionService";
import "../createRehearsal.css";

export default function EditRehearsal() {
  const { productionId, rehearsalId } = useParams();
  const navigate = useNavigate();

  const [production, setProduction] = useState(null);
  const [rehearsal, setRehearsal] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    venue: "",
    startTime: "",
    endTime: "",
    status: "scheduled",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [prodData, rehearsalData] = await Promise.all([
          getProductionById(productionId),
          getRehearsal(productionId, rehearsalId),
        ]);
        setProduction(prodData.production);
        setRehearsal(rehearsalData.rehearsal);
        const r = rehearsalData.rehearsal;
        setFormData({
          title: r.title,
          description: r.description || "",
          venue: r.venue,
          startTime: r.startTime ? new Date(r.startTime).toISOString().slice(0, 16) : "",
          endTime: r.endTime ? new Date(r.endTime).toISOString().slice(0, 16) : "",
          status: r.status,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setInitialLoading(false);
      }
    }
    loadData();
  }, [productionId, rehearsalId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const start = new Date(formData.startTime);
    const end = new Date(formData.endTime);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
      setError("Please provide valid start and end times; end time must be after start time.");
      return;
    }

    try {
      setLoading(true);
      await updateRehearsal(productionId, rehearsalId, formData);
      navigate(`/productions/${productionId}/rehearsals`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <main className="create-rehearsal-page"><p>Loading rehearsal...</p></main>;
  }

  if (error && !rehearsal) {
    return <main className="create-rehearsal-page"><p className="form-error">{error}</p></main>;
  }

  return (
    <main className="create-rehearsal-page">
      <header className="create-rehearsal-header">
        <Link to={`/productions/${productionId}/rehearsals`} className="back-link">
          ← Back to Rehearsals
        </Link>
        <span className="page-eyebrow">THESPIAN TRACK / {production?.title?.toUpperCase()}</span>
        <h1>Edit Rehearsal</h1>
        <p>Update details for <strong>{rehearsal?.title}</strong>.</p>
      </header>

      <section className="create-rehearsal-container">
        <form onSubmit={handleSubmit} className="create-rehearsal-form">
          <div className="form-group">
            <label htmlFor="title">Rehearsal Title <span>*</span></label>
            <input
              type="text"
              id="title"
              name="title"
              placeholder="e.g. Act One — Scene One"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Rehearsal Description</label>
            <textarea
              id="description"
              name="description"
              placeholder="Describe the rehearsal activities, focus areas, or notes..."
              rows="4"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="venue">Venue <span>*</span></label>
            <input
              type="text"
              id="venue"
              name="venue"
              placeholder="e.g. Main Theatre Building, Dance Studio"
              value={formData.venue}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startTime">Start Date & Time <span>*</span></label>
              <input
                type="datetime-local"
                id="startTime"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="endTime">End Date & Time <span>*</span></label>
              <input
                type="datetime-local"
                id="endTime"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" value={formData.status} onChange={handleChange}>
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="form-actions">
            <Link to={`/productions/${productionId}/rehearsals`} className="cancel-rehearsal-btn">
              Cancel
            </Link>
            <button type="submit" className="submit-rehearsal-btn" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
