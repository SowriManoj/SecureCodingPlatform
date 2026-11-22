import { Link, useLocation } from "react-router-dom";

function SQLAssessmentResult() {
  const location = useLocation();

  const score = location.state?.score ?? 0;
  const correctAnswers = location.state?.correctAnswers ?? 0;
  const totalQuestions = location.state?.totalQuestions ?? 5;

  return (
    <div className="page">

      <nav className="navbar">
        <h2>SQL Injection Assessment Result</h2>

        <Link to="/dashboard" className="nav-link">
          Dashboard
        </Link>
      </nav>

      <main className="container">

        <div className="result-box">

          <h1>SQL Injection Module Completed</h1>

          <div className="score">
            {score}%
          </div>

          <p className="result-message">
            Your SQL Injection assessment has been completed.
          </p>

          <div className="result-details">

            <p>
              <strong>Module:</strong> SQL Injection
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
              <strong>Status:</strong> Completed
            </p>

          </div>

          <div className="exercise-section">

            <h3>Next Module</h3>

            <p>
              You have completed the SQL Injection module.
              Continue to the Cross-Site Scripting module.
            </p>

            <Link
              to="/training"
              className="primary-btn"
            >
              Continue to Module 2
            </Link>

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

export default SQLAssessmentResult;