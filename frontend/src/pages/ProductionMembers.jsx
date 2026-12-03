import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getProductionMembers,
  addProductionMember,
  updateMemberRole,
  removeProductionMember,
} from "../services/productionService";
import { getProductionById } from "../services/productionService";
import "../productionDetails.css";

const MANAGER_ROLES = ["admin", "director", "stageManager"];

export default function ProductionMembers() {
  const { productionId } = useParams();
  const [production, setProduction] = useState(null);
  const [myRole, setMyRole] = useState("");
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [formData, setFormData] = useState({ email: "", role: "student" });

  const canManage = MANAGER_ROLES.includes(myRole);

  useEffect(() => {
    async function loadPage() {
      try {
        setLoading(true);
        const productionData = await getProductionById(productionId);
        setProduction(productionData.production);
        setMyRole(productionData.myRole || "");
        const data = await getProductionMembers(productionId);
        setMembers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadPage();
  }, [productionId]);

  const resetForm = () => {
    setFormData({ email: "", role: "student" });
    setEditingMember(null);
    setShowForm(false);
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!formData.email.trim()) {
      setError("Email is required.");
      return;
    }
    try {
      setError("");
      setMessage("");
      await addProductionMember(productionId, formData);
      setMessage("Member added successfully.");
      const data = await getProductionMembers(productionId);
      setMembers(data);
      resetForm();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateRole = async (memberId, newRole) => {
    try {
      setError("");
      setMessage("");
      await updateMemberRole(productionId, memberId, newRole);
      setMessage("Member role updated.");
      const data = await getProductionMembers(productionId);
      setMembers(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm("Are you sure you want to remove this member?")) return;
    try {
      setError("");
      await removeProductionMember(productionId, memberId);
      setMessage("Member removed successfully.");
      setMembers((prev) => prev.filter((m) => m._id !== memberId));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRoleChange = (member, newRole) => {
    if (newRole !== member.role) {
      handleUpdateRole(member._id, newRole);
    }
  };

  if (loading) return <main className="members-page"><p>Loading members...</p></main>;
  if (error && !production) return <main className="members-page"><p className="members-error">{error}</p></main>;

  return (
    <main className="members-page">
      <div className="members-breadcrumb">
        <Link to={`/productions/${productionId}`}> {production?.title || "Production"} </Link>
        <span>/</span>
        <span>Cast & Crew</span>
      </div>
      <header className="members-heading">
        <div>
          <span className="members-eyebrow">THESPIAN TRACK / PRODUCTION WORKSPACE</span>
          <h1>Cast & Crew</h1>
          <p>View and manage production members and their roles.</p>
        </div>
        <span className="members-role">{myRole || "Production member"}</span>
      </header>

      {error && <p className="members-alert error">{error}</p>}
      {message && <p className="members-alert success">{message}</p>}

      {canManage && (
        <div className="members-actions">
          <button type="button" className="add-member-btn" onClick={() => { resetForm(); setShowForm(true); }}>
            + Add Member
          </button>
        </div>
      )}

      {showForm && (
        <section className="member-form-section">
          <form onSubmit={handleAddMember} className="member-form">
            <h3>Add Production Member</h3>
            <div className="form-group">
              <label htmlFor="email">Email Address <span>*</span></label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="role">Role</label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <option value="student">Student</option>
                <option value="stageManager">Stage Manager</option>
                <option value="director">Director</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {error && <p className="form-error">{error}</p>}
            {message && <p className="form-success">{message}</p>}
            <div className="form-actions">
              <button type="button" className="cancel-btn" onClick={resetForm}>
                Cancel
              </button>
              <button type="submit" className="submit-btn">
                Add Member
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="members-list">
        {members.length === 0 ? (
          <div className="members-empty">
            <h3>No members yet</h3>
            <p>{canManage ? "Add your first member to build your production team." : "Members will appear here once added by a production manager."}</p>
          </div>
        ) : (
          <div className="members-grid">
            {members.map((member) => (
              <article key={member._id} className="member-card">
                <div className="member-info">
                  <div className="member-avatar">
                    {member.user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div className="member-details">
                    <h3>{member.user?.name || "Unknown"}</h3>
                    <p>{member.user?.email || "—"}</p>
                    <span className="member-system-role">{member.user?.systemRole || "student"}</span>
                  </div>
                </div>
                <div className="member-role-section">
                  <label>
                    <span>Production Role</span>
                    <select
                      value={member.role}
                      onChange={(e) => handleRoleChange(member, e.target.value)}
                      disabled={!canManage}
                    >
                      <option value="student">Student</option>
                      <option value="stageManager">Stage Manager</option>
                      <option value="director">Director</option>
                      <option value="admin">Admin</option>
                    </select>
                  </label>
                  {canManage && (
                    <button
                      type="button"
                      className="remove-member-btn"
                      onClick={() => handleRemoveMember(member._id)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
