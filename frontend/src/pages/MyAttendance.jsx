import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMyProductions } from "../services/productionService";
import { getMyAttendance } from "../services/attendanceService";
import "../Productions.css";

export default function MyAttendance() {
  const navigate = useNavigate();
  const [productions, setProductions] = useState([]);
  const [attendanceData, setAttendanceData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const prods = await getMyProductions();
        setProductions(prods);
        
        // Fetch attendance for each production
        for (const prod of prods) {
          try {
            const data = await getMyAttendance(prod._id);
            setAttendanceData(prev => ({ ...prev, [prod._id]: data.records || [] }));
          } catch (err) {
            console.error(`Failed to load attendance for ${prod.title}:`, err);
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  function formatDate(value) {
    if (!value) return "Date not set";
    return new Date(value).toLocaleString("en-GB", {
      day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
    });
  }

  if (loading) return <main className="attendance-page"><p>Loading attendance...</p></main>;

  return (
    <main className="attendance-page">
      <header className="attendance-heading">
        <div>
          <span className="attendance-eyebrow">THESPIAN TRACK</span>
          <h1>My Attendance</h1>
          <p>Your attendance history across all productions.</p>
        </div>
      </header>

      {error && <p className="attendance-alert error">{error}</p>}

      {productions.length === 0 ? (
        <div className="attendance-empty">
          <h3>No productions found</h3>
          <p>You are not currently associated with any production.</p>
          <Link to="/productions" className="view-productions-btn">View Productions</Link>
        </div>
      ) : (
        <section className="attendance-panel">
          {productions.map((production) => {
            const records = attendanceData[production._id] || [];
            return (
              <div key={production._id} className="production-attendance-section">
                <h3>{production.title}</h3>
                {records.length === 0 ? (
                  <p className="no-records">No attendance records for this production.</p>
                ) : (
                  <div className="attendance-table-wrap">
                    <table className="attendance-table">
                      <thead>
                        <tr>
                          <th>Rehearsal</th>
                          <th>Date</th>
                          <th>Venue</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {records.map((record) => (
                          <tr key={record._id}>
                            <td>{record.rehearsal?.title || "Rehearsal"}</td>
                            <td>{formatDate(record.rehearsal?.startTime)}</td>
                            <td>{record.rehearsal?.venue || "—"}</td>
                            <td>
                              <span className={`attendance-status ${record.status}`}>
                                {record.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
}