import { Link } from "react-router-dom";

function AdminReports() {
  return (
    <div className="page">
      <nav className="navbar">
        <h2>Admin - Reports</h2>

        <Link
          to="/admin/dashboard"
          className="nav-link"
        >
          ← Dashboard
        </Link>
      </nav>

      <main className="container">
        <h1>Training Reports</h1>

        <p className="page-description">
          Summary of secure coding training activity.
        </p>

        <div className="cards">

          <div className="card">
            <h3>Total Users</h3>
            <p className="admin-stat">
              2
            </p>
          </div>

          <div className="card">
            <h3>Training Modules</h3>
            <p className="admin-stat">
              3
            </p>
          </div>

          <div className="card">
            <h3>Immediate Assessments</h3>
            <p className="admin-stat">
              3
            </p>
          </div>

          <div className="card">
            <h3>Delayed Assessments</h3>
            <p className="admin-stat">
              3
            </p>
          </div>

          <div className="card">
            <h3>Coding Exercises</h3>
            <p className="admin-stat">
              3
            </p>
          </div>

          <div className="card">
            <h3>Retention Analysis</h3>
            <p>
              Available for all three secure coding
              modules.
            </p>

            <Link
              to="/admin/retention"
              className="card-btn"
            >
              View Analysis
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
}

export default AdminReports;