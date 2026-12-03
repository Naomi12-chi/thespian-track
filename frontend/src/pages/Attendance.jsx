import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getMyAttendance,
  getProductionRehearsals,
  getRehearsalAttendance,
  saveAttendance,
} from "../services/attendanceService";
import { getProductionById } from "../services/productionService";
import "../Attendance.css";

const MANAGER_ROLES = ["admin", "director", "stageManager"];

function formatDate(value) {
  if (!value) return "Date not set";
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export default function Attendance() {
  const { productionId } = useParams();
  const [production, setProduction] = useState(null);
  const [myRole, setMyRole] = useState("");
  const [rehearsals, setRehearsals] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [members, setMembers] = useState([]);
  const [records, setRecords] = useState([]);
  const [myRecords, setMyRecords] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const canManage = MANAGER_ROLES.includes(myRole);
  const selectedRehearsal = useMemo(
    () => rehearsals.find((item) => item._id === selectedId),
    [rehearsals, selectedId],
  );
  const opensAt = selectedRehearsal ? new Date(selectedRehearsal.startTime) : null;
  const closesAt = opensAt ? new Date(opensAt.getTime() + 20 * 60 * 1000) : null;
  const isWindowOpen = opensAt && closesAt && Date.now() >= opensAt.getTime() && Date.now() <= closesAt.getTime();

  useEffect(() => {
    async function loadPage() {
      try {
        setLoading(true);
        const productionData = await getProductionById(productionId);
        setProduction(productionData.production);
        setMyRole(productionData.myRole || "");
        if (MANAGER_ROLES.includes(productionData.myRole || "")) {
          const data = await getProductionRehearsals(productionId);
          setRehearsals(data.rehearsals || []);
          if (data.rehearsals?.length) setSelectedId(data.rehearsals[0]._id);
        } else {
          const data = await getMyAttendance(productionId);
          setMyRecords(data.records || []);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadPage();
  }, [productionId]);

  useEffect(() => {
    if (!canManage || !selectedId) return;
    let active = true;
    async function loadAttendance() {
      try {
        setError("");
        const data = await getRehearsalAttendance(productionId, selectedId);
        if (!active) return;
        setMembers(data.members || []);
        setRecords(data.records || []);
        const nextStatuses = {};
        (data.members || []).forEach((member) => {
          const existing = (data.records || []).find((record) => record.user?._id === member.user?._id);
          nextStatuses[member.user?._id] = existing?.status || "";
        });
        setStatuses(nextStatuses);
      } catch (err) {
        if (active) setError(err.message);
      }
    }
    loadAttendance();
    return () => { active = false; };
  }, [canManage, productionId, selectedId]);

  async function handleSave() {
    try {
      setSaving(true);
      setError("");
      setMessage("");
      const payload = members.map((member) => ({
        userId: member.user?._id,
        status: statuses[member.user?._id] || "present",
      }));
      await saveAttendance(productionId, selectedId, payload);
      setMessage("Attendance has been saved.");
      const refreshed = await getRehearsalAttendance(productionId, selectedId);
      setRecords(refreshed.records || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="attendance-page"><p>Loading attendance...</p></main>;
  if (error && !production) return <main className="attendance-page"><p className="attendance-error">{error}</p></main>;

  return (
    <main className="attendance-page">
      <div className="attendance-breadcrumb"><Link to={`/productions/${productionId}`}> {production?.title || "Production"} </Link><span>/</span><span>Attendance</span></div>
      <header className="attendance-heading">
        <div><span className="attendance-eyebrow">THESPIAN TRACK / PRODUCTION WORKSPACE</span><h1>Attendance</h1><p>Keep an accurate record of participation in each rehearsal.</p></div>
        <span className="attendance-role">{myRole || "Production member"}</span>
      </header>

      {error && <p className="attendance-alert error">{error}</p>}
      {message && <p className="attendance-alert success">{message}</p>}

      {canManage ? (
        <section className="attendance-panel">
          <div className="attendance-panel-heading"><div><h2>Mark rehearsal attendance</h2><p>Choose a rehearsal to view its attendance register.</p></div></div>
          {rehearsals.length === 0 ? <div className="attendance-empty"><h3>No rehearsals yet</h3><p>Create a rehearsal before taking attendance.</p><Link to={`/productions/${productionId}/rehearsals`}>Go to rehearsals</Link></div> : <>
            <label className="attendance-select-label" htmlFor="attendance-rehearsal">Rehearsal</label>
            <select id="attendance-rehearsal" className="attendance-select" value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setMessage(""); }}>
              {rehearsals.map((rehearsal) => <option key={rehearsal._id} value={rehearsal._id}>{rehearsal.title} — {formatDate(rehearsal.startTime)}</option>)}
            </select>
            {selectedRehearsal && <div className="attendance-window-note">Attendance window: {formatDate(opensAt)} – {closesAt.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" })} (20 minutes from the scheduled start).</div>}
            <div className="attendance-table-wrap"><table className="attendance-table"><thead><tr><th>Cast / Crew Member</th><th>Email</th><th>Attendance</th><th>Record</th></tr></thead><tbody>
              {members.map((member) => {
                const userId = member.user?._id;
                const existing = records.find((record) => record.user?._id === userId);
                return <tr key={member._id}><td>{member.user?.name || "Unknown member"}</td><td>{member.user?.email || "—"}</td><td><select aria-label={`Attendance for ${member.user?.name || "member"}`} value={statuses[userId] || ""} onChange={(event) => setStatuses((current) => ({ ...current, [userId]: event.target.value }))} disabled={!isWindowOpen}><option value="" disabled>Select status</option><option value="present">Present</option><option value="absent">Absent</option></select></td><td>{existing?.autoMarked ? "System recorded" : existing ? "Marked" : "Not marked"}</td></tr>;
              })}
              {members.length === 0 && <tr><td colSpan="4">No members have been added to this production.</td></tr>}
            </tbody></table></div>
            <div className="attendance-actions"><span>{isWindowOpen ? "The attendance window is open." : "The attendance window is closed. Unmarked members are automatically recorded as absent when the register is opened."}</span><button type="button" onClick={handleSave} disabled={!isWindowOpen || saving || members.length === 0 || members.some((member) => !statuses[member.user?._id])}>{saving ? "Saving..." : "Save attendance"}</button></div>
          </>}
        </section>
      ) : (
        <section className="attendance-panel"><div className="attendance-panel-heading"><div><h2>My attendance record</h2><p>Your attendance history for this production.</p></div></div>
          {myRecords.length ? <div className="attendance-table-wrap"><table className="attendance-table"><thead><tr><th>Rehearsal</th><th>Date</th><th>Venue</th><th>Status</th></tr></thead><tbody>{myRecords.map((record) => <tr key={record._id}><td>{record.rehearsal?.title || "Rehearsal"}</td><td>{formatDate(record.rehearsal?.startTime)}</td><td>{record.rehearsal?.venue || "—"}</td><td><span className={`attendance-status ${record.status}`}>{record.status}</span></td></tr>)}</tbody></table></div> : <div className="attendance-empty"><h3>No attendance records yet</h3><p>Your attendance will appear here after a production manager records it.</p></div>}
        </section>
      )}
    </main>
  );
}
