import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../components/Navbar";

function AuthenticationIntermediateAssessment() {
  const navigate = useNavigate();

  const questions = [
    {
      question:
        "A user successfully logs in. What should happen next before accessing an admin resource?",
      options: [
        "Give the user administrator access",
        "Check whether the user is authorized for the resource",
        "Disable authentication",
        "Store the password in plain text",
      ],
      answer: 1,
    },
    {
      question:
        "Which principle limits a user's permissions to what is necessary?",
      options: [
        "Least privilege",
        "Open access",
        "Full trust",
        "Default administrator access",
      ],
      answer: 0,
    },
    {
      question: "Which situation is an authorization failure?",
      options: [
        "A user enters an incorrect password",
        "A user cannot log in",
        "A normal user accesses an administrator-only resource",
        "A user changes their password",
      ],
      answer: 2,
    },
    {
      question:
        "What should an application do when a user is not authorized to access a resource?",
      options: [
        "Grant access anyway",
        "Deny access",
        "Give administrator privileges",
        "Ignore the request",
      ],
      answer: 1,
    },
    {
      question: "Which practice helps protect user accounts?",
      options: [
        "Store passwords as plain text",
        "Use secure password hashing",
        "Share passwords between users",
        "Use the same password for every account",
      ],
      answer: 1,
    },
  ];

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleAnswer = (questionIndex, optionIndex) => {
    setSelectedAnswers((previous) => ({
      ...previous,
      [questionIndex]: optionIndex,
    }));
  };

  const handleSubmit = async () => {
    if (Object.keys(selectedAnswers).length !== questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }

    const correctAnswers = questions.reduce(
      (score, question, index) =>
        score +
        (selectedAnswers[index] === question.answer ? 1 : 0),
      0
    );

    const percentage = Math.round(
      (correctAnswers / questions.length) * 100
    );

    const email = localStorage.getItem("userEmail");

    if (!email) {
      alert("User information not found. Please login again.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/save-assessment/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email,
            module: "authentication-authorization",
            assessment_type: "intermediate",
            score: percentage,
            total_questions: questions.length,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
  console.log("Django error:", data);

  alert(
    data.error ||
      data.message ||
      JSON.stringify(data)
  );

  setSubmitting(false);
  return;
}

      navigate("/authentication-assessment-result", {
        state: {
          score: percentage,
          correct: correctAnswers,
          total: questions.length,
        },
      });
    } catch (error) {
      console.error("Assessment save error:", error);

      alert(
        "Unable to connect to the Django server. Make sure the backend is running."
      );

      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <Navbar />

      <main className="container">
        <div className="module-header">
          <h1>Authentication & Authorization Assessment</h1>

          <p className="page-description">
            Evaluate your ability to apply secure authentication
            and authorization practices.
          </p>
        </div>

        <div className="assessment-info">
          <strong>Intermediate Assessment</strong>

          <span>
            Answer all {questions.length} questions.
          </span>
        </div>

        <div className="assessment-questions">
          {questions.map((question, questionIndex) => (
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
                        selectedAnswers[questionIndex] ===
                        optionIndex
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
          ))}
        </div>

        <div className="module-actions">
          <button
            className="primary-btn"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting
              ? "Saving Result..."
              : "Submit Assessment"}
          </button>
        </div>
      </main>
    </div>
  );
}

export default AuthenticationIntermediateAssessment;