import { Link } from "react-router-dom";

function AdminAssessments() {
  const assessments = [
    {
      user: "Demo User",
      module: "SQL Injection",
      type: "Immediate",
      score: 80,
    },
    {
      user: "Demo User",
      module: "Cross-Site Scripting",
      type: "Immediate",
      score: 60,
    },
    {
      user: "Demo User",
      module: "Input Validation",
      type: "Immediate",
      score: 100,
    },
    {
      user: "Demo User",
      module: "SQL Injection",
      type: "Delayed",
      score: 70,
    },
    {
      user: "Demo User",
      module: "Cross-Site Scripting",
      type: "Delayed",
      score: 50,
    },
    {
      user: "Demo User",
      module: "Input Validation",
      type: "Delayed",
      score: 80,
    },
  ];

  return (
    <div className="page">
      <nav className="navbar">
        <h2>Admin - Assessments</h2>

        <Link
          to="/admin/dashboard"
          className="nav-link"
        >
          ← Dashboard
        </Link>
      </nav>

      <main className="container">
        <h1>Assessment Results</h1>

        <p className="page-description">
          Review immediate and delayed assessment
          results.
        </p>

        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Module</th>
                <th>Assessment Type</th>
                <th>Score</th>
              </tr>
            </thead>

            <tbody>
              {assessments.map(
                (assessment, index) => (
                  <tr key={index}>
                    <td>{assessment.user}</td>
                    <td>{assessment.module}</td>
                    <td>{assessment.type}</td>
                    <td>
                      {assessment.score}%
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default AdminAssessments;