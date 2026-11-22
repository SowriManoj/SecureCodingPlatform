import { Link, useLocation } from "react-router-dom";

function InputValidationAssessmentResult() {
  const location = useLocation();

  const score = location.state?.score ?? 0;
  const correctAnswers = location.state?.correctAnswers ?? 0;
  const totalQuestions = location.state?.totalQuestions ?? 5;

  return (
    <div className="page">
      <nav className="navbar">
        <h2>Input Validation Assessment Result</h2>

        <Link to="/dashboard" className="nav-link">
          Dashboard
        </Link>
      </nav>

      <main className="container">
        <div className="result-box">
          <h1>Input Validation Module Completed</h1>

          <div className="score">{score}%</div>

          <p className="result-message">
            Your Input Validation assessment has been completed.
          </p>

          <div className="result-details">
            <p>
              <strong>Module:</strong> Input Validation
            </p>

            <p>
              <strong>Correct Answers:</strong>{" "}
              {correctAnswers} / {totalQuestions}
            </p>

            <p>
              <strong>Assessment Score:</strong> {score}%
            </p>

            <p>
              <strong>Status:</strong> Completed
            </p>
          </div>

          <div className="exercise-section">
            <h3>Training Completed</h3>

            <p>
              You have completed all three secure coding
              training modules and their immediate assessments.
            </p>

            <Link
              to="/dashboard"
              className="primary-btn"
            >
              Back to Dashboard
            </Link>
          </div>

          <br />

          <Link
            to="/training"
            className="card-btn"
          >
            Back to Training
          </Link>
        </div>
      </main>
    </div>
  );
}

export default InputValidationAssessmentResult;