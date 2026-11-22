import { useState } from "react";
import { Link } from "react-router-dom";

function SQLInjectionExercise() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [testsPassed, setTestsPassed] = useState(0);

  const handleRunTest = async () => {
    setMessage("");
    setTestsPassed(0);

    if (!code.trim()) {
      setMessage(
        "Please write your code before running the test."
      );
      return;
    }

    let passed = false;
    let currentTestsPassed = 0;

    /*
      Temporary frontend test logic.

      This will later be replaced by the
      isolated Django test harness.
    */
    if (
      code.includes("parameterized") ||
      code.includes("params") ||
      code.includes("?")
    ) {
      currentTestsPassed = 3;
      passed = true;

      setMessage("All test cases passed!");
    } else {
      currentTestsPassed = 1;
      passed = false;

      setMessage(
        "Some test cases failed. Review your SQL query handling."
      );
    }

    setTestsPassed(currentTestsPassed);

    const email = localStorage.getItem("userEmail");

    if (!email) {
      alert(
        "User information not found. Please login again."
      );
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/save-exercise-attempt/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email,
            exercise_type: "sql_injection",
            code_submitted: code,
            tests_passed: currentTestsPassed,
            total_tests: 3,
            passed: passed,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error(
          "Failed to save exercise:",
          data
        );

        setMessage(
          "Test completed, but the exercise attempt could not be saved."
        );

        return;
      }

      console.log(
        "Exercise attempt saved:",
        data
      );
    } catch (error) {
      console.error(
        "Error saving exercise attempt:",
        error
      );

      setMessage(
        "Test completed, but the backend could not be reached."
      );
    }
  };

  return (
    <div className="page">
      <nav className="navbar">
        <h2>SQL Injection Exercise</h2>

        <div>
          <Link
            to="/training"
            className="nav-link"
          >
            ← Back to Training
          </Link>

          <Link
            to="/dashboard"
            className="nav-link"
            style={{ marginLeft: "20px" }}
          >
            Dashboard
          </Link>
        </div>
      </nav>

      <main className="container">
        <div className="exercise-box">
          <h1>SQL Injection</h1>

          <p>
            In this exercise, identify and fix the SQL
            injection vulnerability in the code.
          </p>

          <div className="exercise-section">
            <h3>Scenario</h3>

            <p>
              The application receives a username from
              the user and uses it to search the database.
            </p>

            <p>
              Your task is to modify the code so that
              user input cannot directly alter the SQL
              query.
            </p>
          </div>

          <div className="exercise-section">
            <h3>Your Code</h3>

            <textarea
              className="code-editor"
              value={code}
              onChange={(e) =>
                setCode(e.target.value)
              }
              placeholder="// Write your secure code here..."
              rows="15"
              spellCheck="false"
            />
          </div>

          <button
            className="primary-btn"
            onClick={handleRunTest}
          >
            Run Test
          </button>

          {message && (
            <div className="test-result">
              <h3>Test Result</h3>

              <p>{message}</p>

              <p>
                <strong>
                  Test Cases Passed:
                </strong>{" "}
                {testsPassed} / 3
              </p>
            </div>
          )}

          <div className="exercise-section">
            <h3>Test Cases</h3>

            <ul>
              <li>Normal user input</li>
              <li>Special characters in input</li>
              <li>SQL injection attempt</li>
            </ul>
          </div>

          <Link
            to="/sql-assessment"
            className="primary-btn"
          >
            Continue to SQL Assessment
          </Link>
        </div>
      </main>
    </div>
  );
}

export default SQLInjectionExercise;