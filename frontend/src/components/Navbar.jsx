import { useState } from "react";
import { useNavigate } from "react-router-dom";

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
      <h2>Secure Coding Training</h2>

      {dashboard ? (
        <div className="profile-container">
          <button
            className="profile-circle"
            onClick={() => setShowProfile(!showProfile)}
          >
            {firstLetter}
          </button>

          {showProfile && (
            <div className="profile-dropdown">
              <div className="profile-avatar-large">
                {firstLetter}
              </div>

              <h3>{userName}</h3>

              <p>{userEmail}</p>

              <p className="profile-role">
                Role: {userRole}
              </p>

              <div className="profile-divider"></div>

              <button
                className="logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      ) : (
        <button
          className="back-dashboard-btn"
          onClick={() => navigate("/dashboard")}
        >
          Back to Dashboard
        </button>
      )}
    </nav>
  );
}

export default Navbar;