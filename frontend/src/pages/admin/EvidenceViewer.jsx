import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";

function EvidenceViewer() {
  const [logs, setLogs] = useState([]);
  const [chainIntegrity, setChainIntegrity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  const verifyChain = async () => {
    try {
      setVerifying(true);
      const res = await api.post("evidence/verify/", {});
      setChainIntegrity(res);
      alert(res.valid ? `Chain verified! All ${res.count} records intact.` : `Tampering detected at ID: ${res.broken_at}!`);
    } catch (err) {
      alert("Verification failed: " + err.message);
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    let active = true;

    api.get("evidence/")
      .then((data) => {
        if (!active) return;
        setLogs(data.logs || []);
        setChainIntegrity(data.chain_integrity);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load evidence log.");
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
        <h2>Admin - Immutable Evidence Audit Log</h2>
        <Link to="/admin/dashboard" className="nav-link">← Dashboard</Link>
      </nav>

      <main className="container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1>Cryptographic Evidence Log (NFR-4, AC-3)</h1>
            <p className="page-description">
              SHA-256 hash-chained immutable audit records ensuring non-repudiation and research integrity.
            </p>
          </div>
          <button className="primary-btn" onClick={verifyChain} disabled={verifying}>
            {verifying ? "Verifying SHA-256 Hashes..." : "Verify Hash Chain Integrity"}
          </button>
        </div>

        {chainIntegrity && (
          <div className="card" style={{
            marginBottom: "20px",
            borderLeft: `5px solid ${chainIntegrity.valid ? "#16a34a" : "#dc2626"}`
          }}>
            <h3>Chain Status: {chainIntegrity.valid ? "VALID & UNTAMPERED ✅" : "TAMPERING DETECTED ❌"}</h3>
            <p style={{ margin: "4px 0", fontSize: "14px" }}>
              Total Records: <strong>{chainIntegrity.count}</strong> | Tip Hash: <code>{chainIntegrity.tip_hash ? chainIntegrity.tip_hash.slice(0, 16) + "..." : "N/A"}</code>
            </p>
          </div>
        )}

        {loading ? (
          <p>Loading audit trail...</p>
        ) : error ? (
          <div className="card" style={{ color: "red" }}>{error}</div>
        ) : logs.length === 0 ? (
          <div className="card"><p>No evidence logged yet.</p></div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Event Type</th>
                  <th>Actor</th>
                  <th>Payload Summary</th>
                  <th>Previous Hash</th>
                  <th>Current SHA-256 Hash</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>#{log.id}</td>
                    <td><strong style={{ color: "#4f46e5" }}>{log.event_type}</strong></td>
                    <td>{log.actor_email}</td>
                    <td style={{ fontSize: "12px", fontFamily: "monospace" }}>
                      {JSON.stringify(log.event_data).slice(0, 40)}...
                    </td>
                    <td><code>{log.previous_hash.slice(0, 10)}...</code></td>
                    <td><code>{log.current_hash.slice(0, 12)}...</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

export default EvidenceViewer;
