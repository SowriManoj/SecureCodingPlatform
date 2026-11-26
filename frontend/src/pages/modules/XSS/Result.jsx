import { Link, useLocation } from "react-router-dom";

function XSSAssessmentResult() {
  const location = useLocation();

  const score = location.state?.score ?? 0;
  const correctAnswers = location.state?.correctAnswers ?? 0;
  const totalQuestions = location.state?.totalQuestions ?? 5;
  const passed = score >= 60;

  return (
    <div className="page">

      <nav className="navbar">
        <h2>XSS Assessment Result</h2>

        <Link to="/dashboard" className="nav-link">
          Dashboard
        </Link>
      </nav>

      <main className="container">

        <div className="result-box">

          <h1>{passed ? "XSS Module Completed" : "Assessment Not Passed"}</h1>

          <div className="score">
            {score}%
          </div>

          <p className="result-message">
            {passed
              ? "You passed the Cross-Site Scripting assessment."
              : "You need at least 60% to complete this module. Retake the assessment."}
          </p>

          <div className="result-details">

            <p>
              <strong>Module:</strong> Cross-Site Scripting (XSS)
            </p>

            <p>
              <strong>Correct Answers:</strong>{" "}
              {correctAnswers} / {totalQuestions}
            </p>

            <p>
              <strong>Assessment Score:</strong>{" "}
              {score}%
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {passed ? "Passed" : "Retake required"}
            </p>

          </div>

          <div className="exercise-section">
            {passed ? (
              <>
                <h3>Next Step</h3>
                <p>Your delayed assessment unlocks after the next course is completed.</p>
                <Link to="/delayed-assessment?module=cross-site-scripting" className="secondary-btn">
                  Delayed Assessment
                </Link>
                <Link to="/training" className="primary-btn">
                  Continue to Next Module
                </Link>
              </>
            ) : (
              <>
                <h3>Retake Required</h3>
                <p>Review the lesson and lab, then try the assessment again.</p>
                <Link to="/xss-assessment" className="primary-btn">
                  Retake XSS Assessment
                </Link>
              </>
            )}
          </div>

          <br />

          <Link
            to="/dashboard"
            className="card-btn"
          >
            Back to Dashboard
          </Link>

        </div>

      </main>

    </div>
  );
}

export default XSSAssessmentResult;