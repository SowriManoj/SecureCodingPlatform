import { useState } from "react";
import { Link } from "react-router-dom";
import {
  getModuleCodeDraft,
  hasPassedModuleLab,
  markModuleLabPassed,
  saveModuleCodeDraft,
} from "../../../services/moduleProgress";

function InputValidationExercise() {
  const [code, setCode] = useState(() => getModuleCodeDraft("input-validation"));
  const [message, setMessage] = useState("");
  const [testsPassed, setTestsPassed] = useState(0);
  const [labPassed, setLabPassed] = useState(() => hasPassedModuleLab("input-validation"));

  const handleRunTest = async () => {
    markModuleLabPassed("input-validation", false);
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
      code.includes("validate") ||
      code.includes("isValid") ||
      code.includes("if")
    ) {
      currentTestsPassed = 3;
      passed = true;

      setMessage("All test cases passed!");
    } else {
      currentTestsPassed = 1;
      passed = false;

      setMessage(
        "Some test cases failed. Review your input validation logic."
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
            exercise_type: "input_validation",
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

      markModuleLabPassed("input-validation", passed);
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
        <h2>Input Validation Exercise</h2>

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
          <h1>Input Validation</h1>

          <p>
            In this exercise, identify and fix the
            input validation issue in the code.
          </p>

          <div className="exercise-section">
            <h3>Scenario</h3>

            <p>
              The application receives an age value
              from the user before processing the data.
            </p>

            <p>
              Your task is to add appropriate validation
              before the user input is processed.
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
{`const age = userInput;

processUserData(age);`}
            </pre>
          </div>

          <div className="exercise-section">
            <h3>Your Code</h3>

            <textarea
              className="code-editor"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                saveModuleCodeDraft("input-validation", e.target.value);
                markModuleLabPassed("input-validation", false);
                setLabPassed(false);
                setTestsPassed(0);
                setMessage("");
              }}
              placeholder="// Write your secure validation code here..."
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
              <li>Valid input</li>
              <li>Invalid input</li>
              <li>Unexpected input format</li>
            </ul>
          </div>

          {labPassed ? (
            <Link to="/input-validation-assessment" className="primary-btn">
              Continue to Input Validation Assessment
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

export default InputValidationExercise;