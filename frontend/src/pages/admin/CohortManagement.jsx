import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";

function CohortManagement() {
  const [cohorts, setCohorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showIngest, setShowIngest] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [version, setVersion] = useState("v1.0");
  const [ingestJson, setIngestJson] = useState("");
  const [ingestMsg, setIngestMsg] = useState("");

  const fetchCohorts = async () => {
    try {
      setLoading(true);
      const data = await api.get("cohorts/");
      setCohorts(data);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load cohorts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    api.get("cohorts/")
      .then((data) => {
        if (!active) return;
        setCohorts(data);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load cohorts.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("cohorts/create/", { name, description, version });
      setName("");
      setDescription("");
      setShowCreate(false);
      fetchCohorts();
    } catch (err) {
      alert("Error creating cohort: " + err.message);
    }
  };

  const handleIngest = async (e) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(ingestJson);
      const res = await api.post("cohorts/ingest/", parsed);
      setIngestMsg(`Success! Ingested ${res.records_ingested} records into ${res.cohort_name}.`);
      setIngestJson("");
      fetchCohorts();
    } catch (err) {
      alert("Ingestion error: " + err.message);
    }
  };

  return (
    <div className="page">
      <nav className="navbar">
        <h2>Admin - Developer Cohorts</h2>
        <Link to="/admin/dashboard" className="nav-link">← Dashboard</Link>
      </nav>

      <main className="container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1>Developer Cohorts</h1>
            <p className="page-description">
              Manage longitudinal study cohorts, ingest versioned participant datasets, and review quality gates (FR-1, FR-6).
            </p>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button className="primary-btn" onClick={() => setShowCreate(!showCreate)}>
              {showCreate ? "Cancel" : "+ New Cohort"}
            </button>
            <button className="secondary-btn" onClick={() => setShowIngest(!showIngest)}>
              {showIngest ? "Cancel" : "Bulk Ingest JSON"}
            </button>
          </div>
        </div>

        {showCreate && (
          <div className="card" style={{ marginBottom: "20px" }}>
            <h3>Create Developer Cohort</h3>
            <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <input
                type="text"
                placeholder="Cohort Name (e.g. 2026-Batch-CyberSec)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{ padding: "8px" }}
              />
              <textarea
                placeholder="Cohort Description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ padding: "8px" }}
              />
              <input
                type="text"
                placeholder="Version Tag (e.g. v1.0)"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                style={{ padding: "8px" }}
              />
              <button type="submit" className="primary-btn">Save Cohort</button>
            </form>
          </div>
        )}

        {showIngest && (
          <div className="card" style={{ marginBottom: "20px" }}>
            <h3>Ingest Versioned Cohort Data (FR-1 Quality Gate)</h3>
            <p style={{ fontSize: "13px", color: "#666" }}>
              Must include: version, provenance_source, provenance_date, schema_version, cohort_name, members[].
            </p>
            {ingestMsg && <p style={{ color: "green", fontWeight: "bold" }}>{ingestMsg}</p>}
            <form onSubmit={handleIngest} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <textarea
                rows={6}
                placeholder='Paste JSON with version, provenance_source, cohort_name, and members array...'
                value={ingestJson}
                onChange={(e) => setIngestJson(e.target.value)}
                required
                style={{ fontFamily: "monospace", padding: "8px" }}
              />
              <button type="submit" className="primary-btn">Validate & Ingest</button>
            </form>
          </div>
        )}

        {loading ? (
          <p>Loading cohorts...</p>
        ) : error ? (
          <div className="card" style={{ color: "red" }}>{error}</div>
        ) : cohorts.length === 0 ? (
          <div className="card">
            <p>No cohorts enrolled yet. Click "+ New Cohort" or run `seed_synthetic`.</p>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Cohort Name</th>
                  <th>Version</th>
                  <th>Members</th>
                  <th>Type</th>
                  <th>Created</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {cohorts.map((c) => (
                  <tr key={c.id}>
                    <td>#{c.id}</td>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.version}</td>
                    <td>{c.member_count} developers</td>
                    <td>
                      <span style={{
                        padding: "3px 8px",
                        borderRadius: "4px",
                        fontSize: "12px",
                        background: c.is_synthetic ? "#eef2ff" : "#f0fdf4",
                        color: c.is_synthetic ? "#4338ca" : "#15803d"
                      }}>
                        {c.is_synthetic ? "Synthetic" : "Observed"}
                      </span>
                    </td>
                    <td>{c.created_at}</td>
                    <td>{c.is_active ? "Active" : "Archived"}</td>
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

export default CohortManagement;
