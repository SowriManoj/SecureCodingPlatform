import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function AdminLogin() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    if (username === "admin" && password === "admin123") {
      localStorage.setItem("isAdminLoggedIn", "true");
      localStorage.setItem("adminName", "Administrator");
      navigate("/admin/dashboard");
    } else {
      setError("Invalid administrative credentials.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div style={{
            width: "52px",
            height: "52px",
            background: "linear-gradient(135deg, #0f172a 0%, #334155 100%)",
            borderRadius: "12px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "24px",
            boxShadow: "0 4px 12px rgba(15, 23, 42, 0.25)",
            marginBottom: "12px"
          }}>
            ⚙️
          </div>
          <h1 style={{ margin: "0 0 4px", fontSize: "22px" }}>Administrator & Evaluator</h1>
          <p className="subtitle" style={{ margin: 0, fontSize: "13px" }}>
            CYBER-108 Capstone Control & Verification Portal
          </p>
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <label>Admin Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin"
            required
          />

          <label>Admin Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          <button
            type="submit"
            className="primary-btn"
            style={{ background: "#0f172a" }}
          >
            Access Admin & Researcher Portal
          </button>
        </form>

        <div style={{
          marginTop: "20px",
          padding: "10px",
          background: "#f1f5f9",
          borderRadius: "6px",
          fontSize: "12px",
          textAlign: "center",
          color: "#475569"
        }}>
          Evaluation Credentials: <code>admin</code> / <code>admin123</code>
        </div>

        <div className="form-link">
          <Link to="/">
            ← Back to Developer Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
