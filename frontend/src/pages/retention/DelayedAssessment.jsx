import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";

function DelayedAssessment() {
  const navigate = useNavigate();
  const location = useLocation();

  // Get module slug from URL
  const params = new URLSearchParams(location.search);

  const moduleSlug =
    params.get("module") || "authentication-authorization";

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // --------------------------------------------------
  // MODULE DATA
  // --------------------------------------------------

  const moduleData = {
    "authentication-authorization": {
      title: "Authentication & Authorization",

      questions: [
        {
          question:
            "What is the primary purpose of authentication?",

          options: [
            "Checking what resources a user can access",
            "Verifying the identity of a user",
            "Encrypting all application data",
            "Deleting inactive accounts",
          ],

          answer: 1,
        },

        {
          question:
            "What is the main purpose of authorization?",

          options: [
            "Verifying a user's identity",
            "Checking whether a user has permission to access a resource",
            "Creating a password",
            "Registering a new user",
          ],

          answer: 1,
        },

        {
          question:
            "Which principle limits users to only the permissions they need?",

          options: [
            "Full access",
            "Open access",
            "Least privilege",
            "Default administrator",
          ],

          answer: 2,
        },

        {
          question:
            "What should happen when a normal user tries to access an administrator-only resource?",

          options: [
            "Grant access",
            "Deny access",
            "Give temporary administrator privileges",
            "Ignore the request",
          ],

          answer: 1,
        },

        {
          question:
            "Which practice helps protect stored user passwords?",

          options: [
            "Store passwords as plain text",
            "Use secure password hashing",
            "Use the same password for every user",
            "Store passwords in the browser",
          ],

          answer: 1,
        },
      ],
    },
  };

  // --------------------------------------------------
  // CURRENT MODULE
  // --------------------------------------------------

  const currentModule =
    moduleData[moduleSlug] ||
    moduleData["authentication-authorization"];

  // --------------------------------------------------
  // HANDLE ANSWER
  // --------------------------------------------------

  const handleAnswer = (questionIndex, optionIndex) => {
    setSelectedAnswers((previous) => ({
      ...previous,
      [questionIndex]: optionIndex,
    }));
  };

  // --------------------------------------------------
  // SUBMIT ASSESSMENT
  // --------------------------------------------------

  const handleSubmit = async () => {
    // Check whether all questions are answered
    if (
      Object.keys(selectedAnswers).length !==
      currentModule.questions.length
    ) {
      alert("Please answer all questions before submitting.");
      return;
    }

    // Calculate score
    let correctAnswers = 0;

    currentModule.questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.answer) {
        correctAnswers++;
      }
    });

    const percentage = Math.round(
      (correctAnswers / currentModule.questions.length) * 100
    );

    // Get logged-in user's email
    const email = localStorage.getItem("userEmail");

    if (!email) {
      alert("User information not found. Please login again.");
      return;
    }

    setSubmitting(true);

    try {
      // Save delayed assessment to Django
      const response = await fetch(
        "http://127.0.0.1:8000/api/save-assessment/",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: email,
            module: moduleSlug,
            assessment_type: "delayed",
            score: percentage,
            total_questions: currentModule.questions.length,
          }),
        }
      );

      const data = await response.json();

      // Handle backend error
      if (!response.ok) {
        console.error("Django error:", data);

        alert(
          data.error ||
            data.message ||
            JSON.stringify(data)
        );

        setSubmitting(false);
        return;
      }

      // --------------------------------------------------
      // IMPORTANT:
      // Use BACKTICKS so moduleSlug is actually inserted
      // into the URL.
      // --------------------------------------------------

      navigate(
        `/retention?module=${encodeURIComponent(moduleSlug)}`,
        {
          state: {
            module: moduleSlug,
            delayedScore: percentage,
            correct: correctAnswers,
            total: currentModule.questions.length,
          },
        }
      );
    } catch (error) {
      console.error(
        "Delayed assessment error:",
        error
      );

      alert(
        "Unable to connect to the Django server. Make sure the backend is running."
      );

      setSubmitting(false);
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="page">
      <Navbar />

      <main className="container">

        {/* PAGE HEADER */}

        <div className="module-header">

          <h1>Delayed Assessment</h1>

          <p className="page-description">
            Evaluate how much secure-coding knowledge has
            been retained after the training period.
          </p>

          <p className="page-description">
            Module:{" "}
            <strong>{currentModule.title}</strong>
          </p>

        </div>

        {/* ASSESSMENT INFORMATION */}

        <div className="assessment-info">

          <strong>Delayed Assessment</strong>

          <span>
            Answer all{" "}
            {currentModule.questions.length} questions.
          </span>

        </div>

        {/* QUESTIONS */}

        <div className="assessment-questions">

          {currentModule.questions.map(
            (question, questionIndex) => (

              <div
                className="question-card"
                key={questionIndex}
              >

                <h3>
                  {questionIndex + 1}.{" "}
                  {question.question}
                </h3>

                <div className="question-options">

                  {question.options.map(
                    (option, optionIndex) => (

                      <label
                        className={`option ${
                          selectedAnswers[
                            questionIndex
                          ] === optionIndex
                            ? "selected"
                            : ""
                        }`}
                        key={optionIndex}
                      >

                        <input
                          type="radio"
                          name={`question-${questionIndex}`}
                          checked={
                            selectedAnswers[
                              questionIndex
                            ] === optionIndex
                          }
                          onChange={() =>
                            handleAnswer(
                              questionIndex,
                              optionIndex
                            )
                          }
                        />

                        <span>{option}</span>

                      </label>

                    )
                  )}

                </div>

              </div>

            )
          )}

        </div>

        {/* SUBMIT */}

        <div className="module-actions">

          <button
            className="primary-btn"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting
              ? "Saving Result..."
              : "Submit Delayed Assessment"}
          </button>

        </div>

      </main>
    </div>
  );
}

export default DelayedAssessment;