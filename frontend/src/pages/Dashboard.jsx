import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function Dashboard() {
  const userName = localStorage.getItem("userName") || "Developer";

  return (
    <div className="page">
      <Navbar dashboard />

      <main className="container">
        {/* Hero Banner */}
        <div style={{
          background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)",
          color: "white",
          padding: "36px 32px",
          borderRadius: "16px",
          marginBottom: "35px",
          boxShadow: "0 10px 25px -5px rgba(49, 46, 129, 0.4)",
          position: "relative",
          overflow: "hidden"
        }}>
          <div style={{ maxWidth: "680px" }}>
            <span style={{
              display: "inline-block",
              background: "rgba(255, 255, 255, 0.15)",
              backdropFilter: "blur(4px)",
              padding: "4px 12px",
              borderRadius: "9999px",
              fontSize: "12px",
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              marginBottom: "12px"
            }}>
              CYBER-108 Longitudinal Research Platform
            </span>
            <h1 style={{ color: "white", fontSize: "32px", margin: "0 0 10px", fontWeight: 800 }}>
              Welcome back, {userName}
            </h1>
            <p style={{ color: "#e0e7ff", fontSize: "15px", margin: "0 0 20px", lineHeight: "1.6" }}>
              Practice defensive coding against realistic software vulnerabilities. Your capability is evaluated
              immediately post-training and reassessed months later to ensure durable, long-term retention under deadlines.
            </p>
            <div style={{ display: "flex", gap: "12px" }}>
              <Link to="/training" className="primary-btn" style={{ background: "white", color: "#312e81", fontWeight: 700 }}>
                Open Training Labs →
              </Link>
              <Link to="/retention" className="secondary-btn" style={{ background: "rgba(255, 255, 255, 0.1)", color: "white", borderColor: "rgba(255, 255, 255, 0.2)" }}>
                View Retained Capability
              </Link>
            </div>
          </div>
        </div>

        {/* Pathway Grid */}
        <div className="cards">
          <div className="card">
            <div style={{ fontSize: "28px", marginBottom: "8px" }}>📚</div>
            <h3>Foundation Track</h3>
            <p>
              Master core security hygiene, untrusted input boundaries, and the CIA triad principles before entering hands-on perturbation labs.
            </p>
            <Link to="/foundation" className="card-btn">
              Start Foundation Track →
            </Link>
          </div>

          <div className="card">
            <div style={{ fontSize: "28px", marginBottom: "8px" }}>💻</div>
            <h3>Hands-On Exploit & Fix Labs</h3>
            <p>
              Exploit-then-patch training across OWASP classes: SQL Injection, Cross-Site Scripting, and Input Validation with automated test grading.
            </p>
            <Link to="/training" className="card-btn">
              Launch Interactive Labs →
            </Link>
          </div>

          <div className="card">
            <div style={{ fontSize: "28px", marginBottom: "8px" }}>⏳</div>
            <h3>Delayed Retention Assessment (O3)</h3>
            <p>
              Assess how much defensive skill has survived multi-month retention decay. Compares directly against your O2 reference score.
            </p>
            <Link to="/delayed-assessment" className="card-btn">
              Take Delayed Assessment →
            </Link>
          </div>

          <div className="card">
            <div style={{ fontSize: "28px", marginBottom: "8px" }}>📜</div>
            <h3>Accreditation & Progress</h3>
            <p>
              Review your longitudinal capability score, skill decay curves, and generate cryptographically verifiable completion certificates.
            </p>
            <Link to="/results" className="card-btn">
              View Personal Retention Analytics →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
