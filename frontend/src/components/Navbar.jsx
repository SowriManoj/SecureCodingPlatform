import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar({ dashboard = false }) {
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);

  const userName = localStorage.getItem("userName") || "User";
  const userEmail = localStorage.getItem("userEmail") || "Not available";
  const userRole = localStorage.getItem("userRole") || "Developer";

  const firstLetter = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");

    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="brand-wrapper">
        <div className="brand-icon">🛡️</div>
        <Link to={dashboard ? "/dashboard" : "/dashboard"} style={{ color: "inherit", textDecoration: "none" }}>
          <h2>
            Secure Coding Training
            <span className="tag">CYBER-108</span>
          </h2>
        </Link>
      </div>

      <div className="nav-links">
        <Link to="/training" className="nav-link">Training Labs</Link>
        <Link to="/retention" className="nav-link">Retention Engine</Link>
        <Link to="/admin/dashboard" className="nav-link" style={{ color: "#4f46e5" }}>Admin Portal</Link>

        {dashboard ? (
          <div className="profile-container">
            <button
              className="profile-circle"
              onClick={() => setShowProfile(!showProfile)}
              title={`${userName} (${userRole})`}
            >
              {firstLetter}
            </button>

            {showProfile && (
              <div className="profile-dropdown">
                <div className="profile-avatar-large">
                  {firstLetter}
                </div>

                <h3 style={{ margin: "4px 0", fontSize: "16px" }}>{userName}</h3>
                <p style={{ margin: "2px 0 8px", fontSize: "12px", color: "#64748b" }}>{userEmail}</p>

                <div style={{
                  display: "inline-block",
                  padding: "2px 10px",
                  borderRadius: "9999px",
                  background: "#eef2ff",
                  color: "#4f46e5",
                  fontSize: "12px",
                  fontWeight: 600,
                  marginBottom: "14px"
                }}>
                  {userRole}
                </div>

                <div style={{ height: "1px", background: "#e2e8f0", margin: "10px 0 14px" }} />

                <button className="logout-btn" onClick={handleLogout}>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            className="back-dashboard-btn"
            onClick={() => navigate("/dashboard")}
          >
            ← Dashboard
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
