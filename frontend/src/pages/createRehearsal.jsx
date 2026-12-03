import { Link, useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { createRehearsal } from "../services/rehearsalService";
import { getProductionById } from "../services/productionService";
import "../createRehearsal.css";

export default function CreateRehearsal() {
  const { productionId } = useParams();
  const navigate = useNavigate();

  const [production, setProduction] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    venue: "",
    startTime: "",
    endTime: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [productionLoading, setProductionLoading] = useState(true);

  useEffect(() => {
    async function loadProduction() {
      try {
        const data = await getProductionById(productionId);
        setProduction(data.production);
      } catch (err) {
        setError(err.message);
      } finally {
        setProductionLoading(false);
      }
    }
    loadProduction();
  }, [productionId]);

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
      await createRehearsal(productionId, formData);
      navigate(`/productions/${productionId}/rehearsals`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (productionLoading) {
    return <main className="create-rehearsal-page"><p>Loading production...</p></main>;
  }

  if (error && !production) {
    return <main className="create-rehearsal-page"><p className="form-error">{error}</p></main>;
  }

  return (
    <main className="create-rehearsal-page">
      <header className="create-rehearsal-header">
        <Link to={`/productions/${productionId}/rehearsals`} className="back-link">
          ← Back to Rehearsals
        </Link>
        <span className="page-eyebrow">THESPIAN TRACK / {production?.title?.toUpperCase()}</span>
        <h1>Schedule Rehearsal</h1>
        <p>Set up a new rehearsal session for <strong>{production?.title}</strong>.</p>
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

          {error && <p className="form-error">{error}</p>}

          <div className="form-actions">
            <Link to={`/productions/${productionId}/rehearsals`} className="cancel-rehearsal-btn">
              Cancel
            </Link>
            <button type="submit" className="submit-rehearsal-btn" disabled={loading}>
              {loading ? "Scheduling..." : "Schedule Rehearsal"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
