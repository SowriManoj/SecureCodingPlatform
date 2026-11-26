import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../components/Navbar";
import {
  getModuleCodeDraft,
  markModuleLabPassed,
  saveModuleCodeDraft,
} from "../../../services/moduleProgress";

function AuthenticationExercise() {
  const navigate = useNavigate();

  const [code, setCode] = useState(() => getModuleCodeDraft("authentication-authorization", `function accessResource(user) {
  if (user.role === "admin" && user.authorized === true) {
    return "Access granted";
  }

  return "Access denied";
}`));

  const [testResult, setTestResult] = useState(null);
  const [saving, setSaving] = useState(false);

  const runExercise = async () => {
    let testsPassed = 0;
    const totalTests = 3;

    /*
      Test 1:
      User with admin role and permission
    */
    if (
      code.includes("role") &&
      code.includes("authorized")
    ) {
      testsPassed++;
    }

    /*
      Test 2:
      Authorization is checked
    */
    if (
      code.includes("authorized") ||
      code.includes("permission") ||
      code.includes("access")
    ) {
      testsPassed++;
    }

    /*
      Test 3:
      Access is denied when condition is not satisfied
    */
    if (
      code.includes("Access denied")
    ) {
      testsPassed++;
    }

    const passed =
      testsPassed === totalTests;

    if (!passed) {
      markModuleLabPassed("authentication-authorization", false);
    }

    setTestResult({
      testsPassed,
      totalTests,
      passed,
    });

    return {
      testsPassed,
      totalTests,
      passed,
    };
  };

  const handleContinue = async () => {
    markModuleLabPassed("authentication-authorization", false);
    const result = await runExercise();

    if (!result.passed) {
      alert(
        "Please fix the exercise so that all tests pass before continuing."
      );
      return;
    }

    const email = localStorage.getItem("userEmail");

    if (!email) {
      alert(
        "User information not found. Please login again."
      );
      return;
    }

    setSaving(true);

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
            module: "authentication-authorization",
            exercise_type: "authentication",
            code_submitted: code,
            tests_passed: result.testsPassed,
            total_tests: result.totalTests,
            passed: result.passed,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error("Django exercise error:", data);

        alert(
          data.error ||
            data.message ||
            JSON.stringify(data)
        );

        setSaving(false);
        return;
      }

      /*
        Exercise successfully saved in Django.
      */

      markModuleLabPassed("authentication-authorization", true);
      navigate("/authentication-assessment");

    } catch (error) {
      console.error(
        "Exercise save error:",
        error
      );

      alert(
        "Unable to connect to the Django server. Make sure the backend is running."
      );

      setSaving(false);
    }
  };

  return (
    <div className="page">

      <Navbar />

      <main className="container">

        <div className="module-header">

          <h1>
            Authentication & Authorization
            Exercise
          </h1>

          <p className="page-description">
            Modify the code so that access is granted
            only when the user has the required role
            and authorization.
          </p>

        </div>

        <div className="card">

          <h2>
            Hands-on Exercise
          </h2>

          <p>
            Implement proper authorization checks
            before allowing access to a protected
            resource.
          </p>

          <textarea
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              saveModuleCodeDraft("authentication-authorization", e.target.value);
              setTestResult(null);
              markModuleLabPassed("authentication-authorization", false);
            }}
            rows={12}
            style={{
              width: "100%",
              padding: "15px",
              fontFamily: "monospace",
              fontSize: "14px",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              resize: "vertical",
              boxSizing: "border-box",
            }}
          />

          <div className="module-actions">

            <button
              className="secondary-btn"
              onClick={runExercise}
            >
              Run Tests
            </button>

            <button
              className="primary-btn"
              onClick={handleContinue}
              disabled={saving || !testResult?.passed}
            >
              {saving
                ? "Saving Exercise..."
                : testResult?.passed
                  ? "Continue to Assessment →"
                  : "Pass all tests to continue"}
            </button>

          </div>

          {testResult && (
            <div
              className="card"
              style={{
                marginTop: "20px",
                background: testResult.passed
                  ? "#f0fdf4"
                  : "#fef2f2",
              }}
            >

              <h3>
                Exercise Result
              </h3>

              <p>
                Tests Passed:{" "}
                <strong>
                  {testResult.testsPassed}
                  {" / "}
                  {testResult.totalTests}
                </strong>
              </p>

              <p>
                Status:{" "}
                <strong>
                  {testResult.passed
                    ? "Passed"
                    : "Not Passed"}
                </strong>
              </p>

            </div>
          )}

        </div>

      </main>

    </div>
  );
}

export default AuthenticationExercise;