import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";

function RetentionDashboard() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDurability = async () => {
      try {
        setLoading(true);
        const data = await api.get("durability/report/");
        setReport(data);
        setError("");
      } catch (err) {
        setError(err.message || "Failed to load durability analysis.");
      } finally {
        setLoading(false);
      }
    };
    fetchDurability();
  }, []);

  return (
    <div className="page">
      <nav className="navbar">
        <h2>Admin - Longitudinal Retention Analysis</h2>
        <Link to="/admin/dashboard" className="nav-link">← Dashboard</Link>
      </nav>

      <main className="container">
        <h1>Exercise Design Durability Engine (FR-4, O4)</h1>
        <p className="page-description">
          Correlates hands-on vulnerability exercise designs with retained capability months later.
        </p>

        {loading ? (
          <p>Computing exercise retention rankings and uncertainty intervals...</p>
        ) : error ? (
          <div className="card" style={{ color: "red" }}>{error}</div>
        ) : !report ? null : (
          <div>
            <div className="card" style={{ marginBottom: "20px", background: "#f8fafc", borderLeft: "5px solid #4f46e5" }}>
              <h3>Top Performing Design: {report.top_performing_design.title}</h3>
              <p><strong>Recommendation:</strong> {report.recommendation}</p>
              <p style={{ fontSize: "12px", color: "#666" }}>{report.methodology}</p>
            </div>

            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Vulnerability Class</th>
                    <th>Exercise Module</th>
                    <th>Pedagogy Approach</th>
                    <th>Grading Protocol</th>
                    <th>Durable Retention</th>
                    <th>Uncertainty</th>
                    <th>Tier</th>
                  </tr>
                </thead>
                <tbody>
                  {report.rankings.map((r, idx) => (
                    <tr key={r.exercise_type}>
                      <td><strong>#{idx + 1}</strong></td>
                      <td>{r.vulnerability_class}</td>
                      <td><strong>{r.title}</strong></td>
                      <td><code>{r.pedagogy_design}</code></td>
                      <td><code>{r.grading_method}</code></td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div style={{
                            width: "70px",
                            height: "8px",
                            background: "#e2e8f0",
                            borderRadius: "4px",
                            overflow: "hidden"
                          }}>
                            <div style={{
                              width: `${r.retention_index}%`,
                              height: "100%",
                              background: r.retention_index >= 85 ? "#16a34a" : "#4f46e5"
                            }} />
                          </div>
                          <strong>{r.retention_index}%</strong>
                        </div>
                      </td>
                      <td style={{ fontSize: "12px", color: "#666" }}>{r.confidence_interval}</td>
                      <td>
                        <span style={{
                          padding: "2px 8px",
                          borderRadius: "4px",
                          fontSize: "12px",
                          background: "#dcfce7",
                          color: "#15803d"
                        }}>
                          {r.retention_tier}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default RetentionDashboard;
