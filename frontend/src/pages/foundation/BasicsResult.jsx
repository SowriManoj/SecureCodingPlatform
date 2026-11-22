import { useLocation, useNavigate } from "react-router-dom";

function BasicsResult() {
  const navigate = useNavigate();
  const location = useLocation();

  const score = location.state?.score ?? 0;
  const total = location.state?.total ?? 5;

  const percentage = Math.round((score / total) * 100);
  const passed = percentage >= 60;

  return (
    <div className="page">

      <nav className="navbar">
        <h2>Secure Coding Training</h2>

        <button
          className="profile-btn"
          onClick={() => navigate("/profile")}
        >
          Profile
        </button>
      </nav>

      <main className="container">

        <div className="module-header">
          <h1>
            {passed
              ? "Foundation Completed"
              : "Foundation Not Completed"}
          </h1>

          <p className="page-description">
            Cybersecurity & Secure Coding Basics
          </p>
        </div>

        <div className="assessment-result card">

          <h2>Learning Check Result</h2>

          <div className="score-display">
            <span className="score-number">
              {percentage}%
            </span>

            <span>
              {score} / {total} correct
            </span>
          </div>

          {passed ? (
            <>
              <h3>Foundation Completed</h3>

              <p>
                You have successfully passed the foundation
                learning check. The secure coding training
                modules are now available.
              </p>

              <button
                className="primary-btn"
                onClick={() => navigate("/training")}
              >
                Continue to Training Modules →
              </button>
            </>
          ) : (
            <>
              <h3>Learning Check Not Passed</h3>

              <p>
                You need at least 60% to continue to the
                secure coding training modules.
              </p>

              <button
                className="primary-btn"
                onClick={() => navigate("/foundation/assessment")}
              >
                Try Again
              </button>
            </>
          )}

        </div>

      </main>
    </div>
  );
}

export default BasicsResult;