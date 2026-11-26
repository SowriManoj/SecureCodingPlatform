import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function BasicsResult() {
  const navigate = useNavigate();
  const location = useLocation();
  const [savedResult, setSavedResult] = useState(null);
  const [loading, setLoading] = useState(
    location.state?.percentage === undefined && Boolean(localStorage.getItem("userEmail"))
  );
  const [error, setError] = useState(() => (
    localStorage.getItem("userEmail")
      ? ""
      : "Sign in again to view your saved foundation result."
  ));

  useEffect(() => {
    if (location.state?.percentage !== undefined) return;

    let active = true;
    const email = localStorage.getItem("userEmail");
    if (!email) return () => {
      active = false;
    };

    fetch(`http://127.0.0.1:8000/api/course-progress/?email=${encodeURIComponent(email)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || data.message || "Unable to load your saved result.");
        const result = data.find((course) => course.course_type === "foundation" && course.learning_check_attempted);
        if (!result) throw new Error("No saved foundation attempt was found.");
        if (active) setSavedResult(result);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [location.state]);

  const percentage = location.state?.percentage ?? savedResult?.learning_check_score ?? 0;
  const total = location.state?.total ?? 5;
  const correct = location.state?.correct ?? Math.round((percentage / 100) * total);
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

          {loading ? (
            <p>Loading saved foundation result...</p>
          ) : error ? (
            <div role="alert">
              <p>{error}</p>
              <button className="primary-btn" onClick={() => navigate("/foundation/assessment")}>
                Take Foundation Test
              </button>
            </div>
          ) : (
          <>
          <div className="score-display" style={{ display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap" }}>
            <div>
              <span className="score-number" style={{ display: "block" }}>
                {percentage}%
              </span>
              <span>Overall score</span>
            </div>
            <div>
              <strong style={{ display: "block", fontSize: "24px" }}>
                {correct} / {total}
              </strong>
              <span>Correct answers</span>
            </div>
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
          </>
          )}

        </div>

      </main>
    </div>
  );
}

export default BasicsResult;