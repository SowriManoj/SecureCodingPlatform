import { Link } from "react-router-dom";

function AdminUsers() {
  const users = [
    {
      id: 1,
      name: "Demo User",
      email: "demo@example.com",
      status: "Active",
    },
    {
      id: 2,
      name: "Student User",
      email: "student@example.com",
      status: "Active",
    },
  ];

  return (
    <div className="page">
      <nav className="navbar">
        <h2>Admin - Users</h2>

        <Link
          to="/admin/dashboard"
          className="nav-link"
        >
          ← Dashboard
        </Link>
      </nav>

      <main className="container">
        <h1>Registered Users</h1>

        <p className="page-description">
          View users participating in the secure coding
          training platform.
        </p>

        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default AdminUsers;