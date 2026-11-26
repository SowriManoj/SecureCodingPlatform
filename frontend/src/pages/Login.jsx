import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || data.message || "Invalid email or password.");
        return;
      }

      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userName", data.name || email.split("@")[0]);
      localStorage.setItem("userEmail", data.email || email);
      localStorage.setItem("userRole", data.role || "Developer");

      navigate("/dashboard");
    } catch {
      setError("Unable to connect to the backend API. Please ensure Django is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = () => {
    setEmail("aarav.sharma@synthetic-cohort.test");
    setPassword("DemoPass123!");
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div style={{
            width: "52px",
            height: "52px",
            background: "linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)",
            borderRadius: "12px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "24px",
            boxShadow: "0 4px 12px rgba(79, 70, 229, 0.3)",
            marginBottom: "12px"
          }}>
            🛡️
          </div>
          <h1 style={{ margin: "0 0 4px", fontSize: "22px" }}>CYBER-108 Platform</h1>
          <p className="subtitle" style={{ margin: 0, fontSize: "13px" }}>
            Hands-On Secure Coding Training Measured on Retained Capability
          </p>
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <label>Developer Email Address</label>
          <input
            type="email"
            placeholder="developer@university.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? "Authenticating..." : "Sign In to Developer Portal"}
          </button>
        </form>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "16px",
          fontSize: "13px"
        }}>
          <Link to="/forgot-password" style={{ color: "#64748b" }}>Forgot password?</Link>
          <Link to="/register" style={{ fontWeight: 600 }}>Create an account →</Link>
        </div>

        <div style={{
          marginTop: "24px",
          padding: "12px",
          background: "#f8fafc",
          border: "1px dashed #cbd5e1",
          borderRadius: "8px",
          fontSize: "12px",
          textAlign: "center"
        }}>
          <p style={{ margin: "0 0 6px", color: "#64748b" }}>Want to explore pre-seeded data?</p>
          <button
            type="button"
            onClick={handleQuickDemo}
            style={{
              background: "white",
              border: "1px solid #cbd5e1",
              borderRadius: "4px",
              padding: "4px 10px",
              fontSize: "11px",
              fontWeight: 600,
              cursor: "pointer",
              color: "#4f46e5"
            }}
          >
            Auto-fill Seeded Cohort Account
          </button>
        </div>

        <div style={{ textAlign: "center", marginTop: "20px", fontSize: "13px" }}>
          <span style={{ color: "#64748b" }}>Instructor / Researcher? </span>
          <Link to="/admin/login" style={{ fontWeight: 600, color: "#4f46e5" }}>
            Admin Portal →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
