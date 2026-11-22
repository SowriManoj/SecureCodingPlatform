import { Link } from "react-router-dom";

function AdminModules() {
  const modules = [
    {
      id: 1,
      name: "SQL Injection",
      description:
        "Training on SQL Injection vulnerabilities and parameterized queries.",
      status: "Available",
    },
    {
      id: 2,
      name: "Cross-Site Scripting",
      description:
        "Training on XSS and safe handling of untrusted output.",
      status: "Available",
    },
    {
      id: 3,
      name: "Input Validation",
      description:
        "Training on validating user-supplied data before processing.",
      status: "Available",
    },
  ];

  return (
    <div className="page">
      <nav className="navbar">
        <h2>Admin - Training Modules</h2>

        <Link
          to="/admin/dashboard"
          className="nav-link"
        >
          ← Dashboard
        </Link>
      </nav>

      <main className="container">
        <h1>Training Modules</h1>

        <div className="module-list">
          {modules.map((module) => (
            <div
              className="module"
              key={module.id}
            >
              <h3>{module.name}</h3>

              <p>{module.description}</p>

              <span className="status">
                {module.status}
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default AdminModules;