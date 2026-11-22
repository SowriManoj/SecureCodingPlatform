import { Link } from "react-router-dom";

function AdminExercises() {
  const exercises = [
    {
      id: 1,
      module: "SQL Injection",
      tests: 3,
      objective:
        "Fix unsafe SQL query construction.",
    },
    {
      id: 2,
      module: "Cross-Site Scripting",
      tests: 3,
      objective:
        "Handle untrusted output safely.",
    },
    {
      id: 3,
      module: "Input Validation",
      tests: 3,
      objective:
        "Validate user input before processing.",
    },
  ];

  return (
    <div className="page">
      <nav className="navbar">
        <h2>Admin - Exercises</h2>

        <Link
          to="/admin/dashboard"
          className="nav-link"
        >
          ← Dashboard
        </Link>
      </nav>

      <main className="container">
        <h1>Secure Coding Exercises</h1>

        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Module</th>
                <th>Test Cases</th>
                <th>Objective</th>
              </tr>
            </thead>

            <tbody>
              {exercises.map((exercise) => (
                <tr key={exercise.id}>
                  <td>{exercise.id}</td>
                  <td>{exercise.module}</td>
                  <td>{exercise.tests}</td>
                  <td>{exercise.objective}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default AdminExercises;