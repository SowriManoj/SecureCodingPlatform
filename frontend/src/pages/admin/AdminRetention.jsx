import { Link } from "react-router-dom";

function AdminRetention() {
  const retentionData = [
    {
      module: "SQL Injection",
      immediate: 80,
      delayed: 70,
      change: -10,
      retained: 88,
    },
    {
      module: "Cross-Site Scripting",
      immediate: 60,
      delayed: 50,
      change: -10,
      retained: 83,
    },
    {
      module: "Input Validation",
      immediate: 100,
      delayed: 80,
      change: -20,
      retained: 80,
    },
  ];

  return (
    <div className="page">
      <nav className="navbar">
        <h2>Admin - Retention Analysis</h2>

        <Link
          to="/admin/dashboard"
          className="nav-link"
        >
          ← Dashboard
        </Link>
      </nav>

      <main className="container">
        <h1>Retention Analysis</h1>

        <p className="page-description">
          Module-wise comparison of immediate and delayed
          assessment performance.
        </p>

        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Module</th>
                <th>Immediate</th>
                <th>Delayed</th>
                <th>Performance Change</th>
                <th>Retained Capability</th>
              </tr>
            </thead>

            <tbody>
              {retentionData.map(
                (result, index) => (
                  <tr key={index}>
                    <td>{result.module}</td>

                    <td>
                      {result.immediate}%
                    </td>

                    <td>
                      {result.delayed}%
                    </td>

                    <td>
                      {result.change > 0
                        ? `+${result.change}`
                        : result.change}{" "}
                      points
                    </td>

                    <td>
                      {result.retained}%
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

export default AdminRetention;