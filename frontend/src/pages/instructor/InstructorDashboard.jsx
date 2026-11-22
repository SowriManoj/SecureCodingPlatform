import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { api } from "../../services/api";

function InstructorDashboard() {
  const [cohorts, setCohorts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCohorts = async () => {
      try {
        const data = await api.get("cohorts/");
        setCohorts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCohorts();
  }, []);

  return (
    <div className="page">
      <Navbar dashboard />
      <main className="container">
        <h1>Instructor & Researcher Portal</h1>
        <p className="page-description">
          Monitor cohort learning pathways, schedule delayed reassessments (O3), and review longitudinal retention data.
        </p>

        <div className="cards">
          <div className="card">
            <h3>Active Developer Cohorts</h3>
            <p>Track learner progress from initial exploit-and-fix labs to delayed retention assessments.</p>
            <Link to="/admin/cohorts" className="card-btn">Manage Cohorts</Link>
          </div>

          <div className="card">
            <h3>Retention Analysis</h3>
            <p>Evaluate immediate vs delayed competency curves and cognitive durability metrics.</p>
            <Link to="/admin/retention-dashboard" className="card-btn">View Durability Engine</Link>
          </div>

          <div className="card">
            <h3>KPI Compliance</h3>
            <p>Review real-time statistical pass/fail contracts against O2 reference baselines.</p>
            <Link to="/admin/kpi" className="card-btn">KPI Dashboard</Link>
          </div>
        </div>

        <h2 style={{ marginTop: "30px" }}>Assigned Cohort Longitudinal Tracking</h2>
        {loading ? (
          <p>Loading cohorts...</p>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Cohort</th>
                  <th>Version</th>
                  <th>Enrolled Developers</th>
                  <th>Type</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {cohorts.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.version}</td>
                    <td>{c.member_count} learners</td>
                    <td>{c.is_synthetic ? "Synthetic Benchmark" : "Observed"}</td>
                    <td>
                      <Link to={`/admin/retention?cohort=${c.id}`} style={{ color: "#4f46e5", fontWeight: "bold" }}>
                        View Retention Curves →
                      </Link>
                    </td>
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

export default InstructorDashboard;
