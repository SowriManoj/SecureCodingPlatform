import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminLogin() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    setError("");

    /*
      Prototype admin credentials.

      These are only for the frontend prototype.
      Later, admin authentication should be handled
      by Django using a proper admin/staff account.
    */
    if (
      username === "admin" &&
      password === "admin123"
    ) {
      localStorage.setItem("isAdminLoggedIn", "true");
      localStorage.setItem("adminName", "Administrator");

      navigate("/admin/dashboard");
    } else {
      setError("Invalid admin username or password.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <h1>Admin Portal</h1>

        <p className="subtitle">
          Secure Coding Training Administration
        </p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <label>Admin Username</label>

          <input
            type="text"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value)
            }
            placeholder="Enter admin username"
          />

          <label>Admin Password</label>

          <input
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            placeholder="Enter admin password"
          />

          <button
            type="submit"
            className="primary-btn"
          >
            Admin Login
          </button>
        </form>

        <div className="form-link">
          <a href="/">
            Back to User Login
          </a>
        </div>

        <p className="demo-text">
          Prototype: admin / admin123
        </p>
      </div>
    </div>
  );
}

export default AdminLogin;