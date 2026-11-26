import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../../components/Navbar";

function AuthenticationResult() {
  const navigate = useNavigate();
  const location = useLocation();

  const score = location.state?.score ?? 0;
  const correct = location.state?.correct ?? 0;
  const total = location.state?.total ?? 5;

  const passed = score >= 60;

  return (
    <div className="page">
      <Navbar />

      <main className="container">
        <div className="module-header">
          <h1>
            {passed
              ? "Assessment Completed"
              : "Assessment Not Passed"}
          </h1>

          <p className="page-description">
            Authentication & Authorization
          </p>
        </div>

        <div className="assessment-result card">

          <h2>Intermediate Assessment Result</h2>

          <div className="score-display" style={{ display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap" }}>
            <div>
              <span className="score-number" style={{ display: "block" }}>
                {score}%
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
              <h3>Assessment Passed</h3>

              <p>
                You have successfully completed the
                Authentication & Authorization intermediate
                assessment.
              </p>

              <p>
                Your delayed assessment unlocks after the next course is completed.
              </p>

              <div className="module-actions">
                <button
                  className="secondary-btn"
                  onClick={() =>
                    navigate("/delayed-assessment?module=authentication-authorization")
                  }
                >
                  Delayed Assessment
                </button>
                <button className="primary-btn" onClick={() => navigate("/training")}>
                  Continue to Next Module
                </button>
              </div>
            </>
          ) : (
            <>
              <h3>Assessment Not Passed</h3>

              <p>
                You need at least 60% to complete this
                assessment.
              </p>

              <div className="module-actions">
                <button
                  className="primary-btn"
                  onClick={() =>
                    navigate("/authentication-assessment")
                  }
                >
                  Try Again
                </button>
              </div>
            </>
          )}

        </div>
      </main>
    </div>
  );
}

export default AuthenticationResult;