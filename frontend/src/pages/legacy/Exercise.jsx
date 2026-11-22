import { Link } from "react-router-dom";

function Exercise() {
  return (
    <div className="page">

      <nav className="navbar">
        <h2>Secure Coding Exercise</h2>

        <Link to="/dashboard" className="nav-link">
          Dashboard
        </Link>
      </nav>

      <main className="container">

        <div className="exercise-box">

          <h1>Exercise: Input Validation</h1>

          <p>
            Identify the security issue in the following
            application scenario and determine how it can be fixed.
          </p>

          <div className="question-box">
            <h3>Scenario</h3>

            <p>
              A web application accepts user input and processes it
              without properly validating the supplied data.
            </p>

            <p>
              Your task is to identify the possible security risk
              and select an appropriate secure coding approach.
            </p>
          </div>

          <div className="options">

            <label>
              <input type="radio" name="exercise" />
              Validate and sanitize user input
            </label>

            <label>
              <input type="radio" name="exercise" />
              Accept all input directly
            </label>

            <label>
              <input type="radio" name="exercise" />
              Disable input validation
            </label>

          </div>

          <Link to="/assessment" className="primary-btn">
            Submit Exercise
          </Link>

        </div>

      </main>
    </div>
  );
}

export default Exercise;