import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";

function KPIDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadKPIs = async () => {
    try {
      setLoading(true);
      const res = await api.get("kpi/report/");
      setData(res);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load KPI metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    api.get("kpi/report/")
      .then((res) => {
        if (!active) return;
        setData(res);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load KPI metrics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page">
      <nav className="navbar">
        <h2>Admin - KPI Verification Dashboard</h2>
        <Link to="/admin/dashboard" className="nav-link">← Dashboard</Link>
      </nav>

      <main className="container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1>Key Performance Indicators (KPI-1..KPI-6)</h1>
            <p className="page-description">
              Verification contracts from spec against the frozen O2 reference envelope (NFR-1, AC-4).
            </p>
          </div>
          <button className="primary-btn" onClick={loadKPIs}>Re-evaluate KPIs</button>
        </div>

        {loading ? (
          <p>Evaluating KPI contracts...</p>
        ) : error ? (
          <div className="card" style={{ color: "red" }}>{error}</div>
        ) : !data ? null : (
          <div>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "15px",
              marginBottom: "25px"
            }}>
              {data.kpis.map((kpi) => (
                <div key={kpi.kpi_id} className="card" style={{
                  borderLeft: `5px solid ${kpi.passed ? "#16a34a" : "#dc2626"}`,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontWeight: "bold", color: "#4f46e5" }}>{kpi.kpi_id}</span>
                    <span style={{
                      fontWeight: "bold",
                      padding: "2px 8px",
                      borderRadius: "4px",
                      fontSize: "12px",
                      background: kpi.passed ? "#dcfce7" : "#fee2e2",
                      color: kpi.passed ? "#15803d" : "#b91c1c",
                    }}>
                      {kpi.passed ? "PASS" : "FAIL"}
                    </span>
                  </div>
                  <h3 style={{ margin: "8px 0 4px" }}>{kpi.name}</h3>
                  <div style={{ fontSize: "14px", color: "#555" }}>
                    <p style={{ margin: "3px 0" }}>Baseline (O2): <strong>{kpi.baseline}</strong></p>
                    <p style={{ margin: "3px 0" }}>Target: <strong>{kpi.target}</strong></p>
                    <p style={{ margin: "3px 0", fontSize: "16px" }}>Achieved: <strong style={{ color: kpi.passed ? "#16a34a" : "#dc2626" }}>
                      {kpi.achieved || kpi.achieved_p95}
                    </strong></p>
                  </div>
                  <p style={{ fontSize: "11px", color: "#888", marginTop: "8px" }}>Guardrail: {kpi.guardrail}</p>
                </div>
              ))}
            </div>

            <div className="card">
              <h3>Overall Gate Status: {data.all_passed ? "PASS ✅" : "HOLD ⚠️"}</h3>
              <p style={{ fontSize: "13px", color: "#666" }}>
                {data.data_note} Evaluated with independent allow/deny oracles and monotonic execution clocks.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default KPIDashboard;
