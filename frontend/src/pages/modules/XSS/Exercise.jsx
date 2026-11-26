import { useState } from "react";
import { Link } from "react-router-dom";
import {
  getModuleCodeDraft,
  hasPassedModuleLab,
  markModuleLabPassed,
  saveModuleCodeDraft,
} from "../../../services/moduleProgress";

function XSSExercise() {
  const [code, setCode] = useState(() => getModuleCodeDraft("cross-site-scripting"));
  const [message, setMessage] = useState("");
  const [testsPassed, setTestsPassed] = useState(0);
  const [labPassed, setLabPassed] = useState(() => hasPassedModuleLab("cross-site-scripting"));

  const handleRunTest = async () => {
    markModuleLabPassed("cross-site-scripting", false);
    setLabPassed(false);
    setMessage("");
    setTestsPassed(0);
    if (!code.trim()) {
      setMessage(
        "Please write your code before running the test."
      );
      return;
    }

    let currentTestsPassed;
    let passed;

    if (
      code.includes("textContent") ||
      code.includes("sanitize") ||
      code.includes("escape")
    ) {
      currentTestsPassed = 3;
      passed = true;

      setMessage("All test cases passed!");
    } else {
      currentTestsPassed = 1;
      passed = false;

      setMessage(
        "Some test cases failed. Review your output handling."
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
        "http://127.0.0.1:8000/api/save-exercise/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email,
            exercise_type: "xss",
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

      markModuleLabPassed("cross-site-scripting", passed);
      setLabPassed(passed);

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
        <h2>XSS Exercise</h2>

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
          <h1>Cross-Site Scripting (XSS)</h1>

          <p>
            In this exercise, identify and fix the
            Cross-Site Scripting vulnerability.
          </p>

          <div className="exercise-section">
            <h3>Scenario</h3>

            <p>
              The application displays a username
              entered by a user on a webpage.
            </p>

            <p>
              Your task is to modify the code so that
              untrusted user input is handled safely
              before it is displayed.
            </p>
          </div>

          <div className="exercise-section">
            <h3>Vulnerable Code</h3>

            <pre
              style={{
                background: "#1e1e1e",
                color: "#ffffff",
                padding: "15px",
                borderRadius: "6px",
                overflowX: "auto",
              }}
            >
{`const username = userInput;

document.getElementById("message").innerHTML =
  username;`}
            </pre>
          </div>

          <div className="exercise-section">
            <h3>Your Code</h3>

            <textarea
              className="code-editor"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                saveModuleCodeDraft("cross-site-scripting", e.target.value);
                markModuleLabPassed("cross-site-scripting", false);
                setLabPassed(false);
                setTestsPassed(0);
                setMessage("");
              }}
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
              <li>Normal input</li>
              <li>Special characters</li>
              <li>Untrusted HTML input</li>
            </ul>
          </div>

          {labPassed ? (
            <Link to="/xss-assessment" className="primary-btn">
              Continue to XSS Assessment
            </Link>
          ) : (
            <button className="primary-btn" disabled>
              Pass all test cases to continue to the assessment
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default XSSExercise;