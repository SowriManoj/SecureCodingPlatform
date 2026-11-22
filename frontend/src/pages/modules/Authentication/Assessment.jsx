import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../components/Navbar";

function AuthenticationAssessment() {
  const navigate = useNavigate();

  const questions = [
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
        "Which practice helps protect user passwords?",
      options: [
        "Store passwords as plain text",
        "Use secure password hashing",
        "Share passwords between users",
        "Use the same password for every account",
      ],
      answer: 1,
    },

    {
      question:
        "Which principle gives users only the permissions they need?",
      options: [
        "Full access",
        "Open access",
        "Least privilege",
        "Default administrator access",
      ],
      answer: 2,
    },

    {
      question:
        "Which situation requires an authorization check?",
      options: [
        "Checking whether a password is correct",
        "Checking whether a user can access an admin page",
        "Creating a new username",
        "Changing the application theme",
      ],
      answer: 1,
    },
  ];

  const [selectedAnswers, setSelectedAnswers] =
    useState({});

  const handleAnswer = (
    questionIndex,
    optionIndex
  ) => {
    setSelectedAnswers((previous) => ({
      ...previous,
      [questionIndex]: optionIndex,
    }));
  };

  const handleSubmit = () => {
    // Make sure every question has an answer
    if (
      Object.keys(selectedAnswers).length !==
      questions.length
    ) {
      alert(
        "Please answer all questions before submitting."
      );
      return;
    }

    // Calculate correct answers
    let correctAnswers = 0;

    questions.forEach((question, index) => {
      const selectedAnswer =
        Number(selectedAnswers[index]);

      const correctAnswer =
        Number(question.answer);

      if (selectedAnswer === correctAnswer) {
        correctAnswers++;
      }
    });

    // Calculate percentage
    const percentage = Math.round(
      (correctAnswers / questions.length) * 100
    );

    console.log("Selected Answers:", selectedAnswers);
    console.log("Correct Answers:", correctAnswers);
    console.log("Total Questions:", questions.length);
    console.log("Percentage:", percentage);

    // Navigate to result page
    navigate(
      "/authentication-assessment-result",
      {
        state: {
          score: percentage,
          correct: correctAnswers,
          total: questions.length,
        },
      }
    );
  };

  return (
    <div className="page">

      <Navbar />

      <main className="container">

        <div className="module-header">

          <h1>
            Authentication & Authorization
            Learning Check
          </h1>

          <p className="page-description">
            Test your understanding of secure
            authentication and authorization
            concepts.
          </p>

        </div>

        <div className="assessment-info">

          <strong>
            Learning Check
          </strong>

          <span>
            Answer all {questions.length} questions.
          </span>

        </div>

        <div className="assessment-questions">

          {questions.map(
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
                          Number(
                            selectedAnswers[
                              questionIndex
                            ]
                          ) === optionIndex
                            ? "selected"
                            : ""
                        }`}
                        key={optionIndex}
                      >

                        <input
                          type="radio"
                          name={`question-${questionIndex}`}
                          checked={
                            Number(
                              selectedAnswers[
                                questionIndex
                              ]
                            ) === optionIndex
                          }
                          onChange={() =>
                            handleAnswer(
                              questionIndex,
                              optionIndex
                            )
                          }
                        />

                        <span>
                          {option}
                        </span>

                      </label>

                    )
                  )}

                </div>

              </div>

            )
          )}

        </div>

        <div className="module-actions">

          <button
            className="primary-btn"
            onClick={handleSubmit}
          >
            Submit Learning Check
          </button>

        </div>

      </main>

    </div>
  );
}

export default AuthenticationAssessment;  