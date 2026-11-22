import { Link, useNavigate } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();

  const adminName =
    localStorage.getItem("adminName") ||
    "Administrator";

  const handleLogout = () => {
    localStorage.removeItem("isAdminLoggedIn");
    localStorage.removeItem("adminName");

    navigate("/admin/login");
  };

  return (
    <div className="page">
      <nav className="navbar">
        <h2>Admin Portal</h2>

        <div>
          <span
            style={{
              marginRight: "20px",
              fontWeight: "bold",
            }}
          >
            {adminName}
          </span>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="container">
        <h1>Admin Dashboard</h1>

        <p className="page-description">
          Manage secure coding training, users,
          exercises, assessments, and retention results.
        </p>

        <div className="cards">

          <div className="card">
            <h3>Users</h3>

            <p>
              View registered users and their training
              activity.
            </p>

            <Link
              to="/admin/users"
              className="card-btn"
            >
              Manage Users
            </Link>
          </div>

          <div className="card">
            <h3>Training Modules</h3>

            <p>
              View the secure coding modules available
              to learners.
            </p>

            <Link
              to="/admin/modules"
              className="card-btn"
            >
              View Modules
            </Link>
          </div>

          <div className="card">
            <h3>Exercises</h3>

            <p>
              Review hands-on secure coding exercises
              and test cases.
            </p>

            <Link
              to="/admin/exercises"
              className="card-btn"
            >
              View Exercises
            </Link>
          </div>

          <div className="card">
            <h3>Assessments</h3>

            <p>
              Review immediate and delayed assessment
              performance.
            </p>

            <Link
              to="/admin/assessments"
              className="card-btn"
            >
              View Assessments
            </Link>
          </div>

          <div className="card">
            <h3>Retention Analysis</h3>

            <p>
              Compare immediate and delayed performance
              by module.
            </p>

            <Link
              to="/admin/retention"
              className="card-btn"
            >
              View Retention
            </Link>
          </div>

          <div className="card">
            <h3>Reports</h3>

            <p>
              View a summary of training and assessment
              activity.
            </p>

            <Link
              to="/admin/reports"
              className="card-btn"
            >
              View Reports
            </Link>
          </div>

          <div className="card">
            <h3>Developer Cohorts (FR-1)</h3>
            <p>
              Manage longitudinal developer cohorts and ingest versioned datasets.
            </p>
            <Link to="/admin/cohorts" className="card-btn">
              Manage Cohorts
            </Link>
          </div>

          <div className="card">
            <h3>KPI Metrics (KPI-1..6)</h3>
            <p>
              Verify retention, capability, safety, and detection rates against O2 baseline.
            </p>
            <Link to="/admin/kpi" className="card-btn">
              View KPI Metrics
            </Link>
          </div>

          <div className="card">
            <h3>Durability Engine (FR-4)</h3>
            <p>
              Correlate exercise design attributes with retained capability.
            </p>
            <Link to="/admin/retention-dashboard" className="card-btn">
              Durability Engine
            </Link>
          </div>

          <div className="card">
            <h3>Audit Evidence (NFR-4)</h3>
            <p>
              Review immutable SHA-256 hash-chained audit trails.
            </p>
            <Link to="/admin/evidence" className="card-btn">
              Evidence Log
            </Link>
          </div>

          <div className="card">
            <h3>Acceptance Gate (O5)</h3>
            <p>
              Review AC-1..AC-4 and negative tests NT-1..NT-5 pass/hold status.
            </p>
            <Link to="/admin/acceptance" className="card-btn">
              Acceptance Review
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;