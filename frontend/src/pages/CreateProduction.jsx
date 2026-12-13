
import { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createProduction } from "../services/productionService";
import "../CreateProduction.css";

export default function CreateProduction() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    level: "",
    academicSession: "",
    startDate: "",
    endDate: "",
    coverImage: null,
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, coverImage: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, coverImage: null }));
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      formData.startDate &&
      formData.endDate &&
      new Date(formData.endDate) < new Date(formData.startDate)
    ) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    try {
      setLoading(true);

      await createProduction(formData);

      navigate("/productions");
    } catch (error) {
      setError(error.message || "Failed to create production.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="create-production-page">
      <div className="create-production-header">
        <Link to="/productions" className="back-link">
          ← Back to Productions
        </Link>

        <span className="page-eyebrow">THESPIAN TRACK</span>

        <h1>Create a New Production</h1>

        <p>
          Bring your theatrical vision to life. Set up your production
          workspace.
        </p>
      </div>

      <section className="create-production-container">
        <div className="form-section-heading">
          <h2>Production Information</h2>
          <p>
            Enter the basic details of the theatre production you want to
            create.
          </p>
        </div>

        <form className="create-production-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">
              Production Title <span>*</span>
            </label>

            <input
              type="text"
              id="title"
              name="title"
              placeholder="e.g. The Lion and the Jewel"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Production Description</label>

            <textarea
              id="description"
              name="description"
              placeholder="Tell us about this production..."
              rows="5"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="coverImage">Production Cover Image</label>
            <div className="image-upload">
              <input
                type="file"
                id="coverImage"
                name="coverImage"
                accept="image/*"
                onChange={handleImageChange}
              />
              {imagePreview && (
                <div className="image-preview">
                  <img src={imagePreview} alt="Preview" />
                  <button type="button" className="remove-image" onClick={removeImage}>
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="form-section-heading subsection-heading">
            <h2>Academic Details</h2>
            <p>
              Specify the academic level and session associated with this
              production.
            </p>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="level">
                Academic Level <span>*</span>
              </label>

              <input
                type="text"
                id="level"
                name="level"
                placeholder="e.g. 300 Level"
                value={formData.level}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="academicSession">Academic Session</label>

              <input
                type="text"
                id="academicSession"
                name="academicSession"
                placeholder="e.g. 2026/2027"
                value={formData.academicSession}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-section-heading subsection-heading">
            <h2>Production Timeline</h2>
            <p>
              Set the expected beginning and ending dates for this production.
            </p>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startDate">Start Date</label>

              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="endDate">End Date</label>

              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
              />
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="form-actions">
            <Link to="/productions" className="cancel-production-btn">
              Cancel
            </Link>

            <button
              type="submit"
              className="submit-production-btn"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Production"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
