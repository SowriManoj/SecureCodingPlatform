import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../components/Navbar";

function AuthenticationIntermediateAssessment() {
  const navigate = useNavigate();

  const questions = [
    {
      question:
        "An application receives a token after a user signs in. What should the application use the token for?",
      options: [
        "Replace the user's identity provider",
        "Read and validate the authentication information intended for that application",
        "Store the user's password in plain text",
        "Assume every token is meant for every application",
      ],
      answer: 1,
    },
    {
      question:
        "A token includes an audience claim. What should the receiving application check?",
      options: [
        "That the claim contains the user's password",
        "That the user has disabled authentication",
        "That the token can be used by every service",
        "That the token is intended for this receiving application",
      ],
      answer: 3,
    },
    {
      question: "What is federation used for in identity systems?",
      options: [
        "Combining all users into one shared account",
        "Storing application passwords in browser code",
        "Allowing an application to rely on authentication performed by a trusted identity provider",
        "Removing the need to verify identity",
      ],
      answer: 2,
    },
    {
      question:
        "Which statement best describes an identity provider's role?",
      options: [
        "It writes the application's database queries",
        "It selects the user's display settings",
        "It executes code in the user's browser",
        "It authenticates a user and can issue a token or assertion for a relying application",
      ],
      answer: 3,
    },
    {
      question: "Which pair contains authentication methods named in the linked video?",
      options: [
        "SQL parameter and database index",
        "Smart card and authenticator app",
        "Cookie banner and CSS stylesheet",
        "File upload and server log",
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