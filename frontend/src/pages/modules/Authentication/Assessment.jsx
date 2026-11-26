import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../components/Navbar";
import { markModuleCheckPassed } from "../../../services/moduleProgress";

function AuthenticationAssessment() {
  const navigate = useNavigate();

  const questions = [
    {
      question:
        "What is the purpose of authentication?",
      options: [
        "Deciding how a database stores every record",
        "Verifying a claimed identity",
        "Encrypting all application data",
        "Deleting inactive accounts",
      ],
      answer: 1,
    },

    {
      question:
        "In a federated sign-in flow, what role does a trusted identity provider play?",
      options: [
        "It stores every application's source code",
        "It replaces the user's device",
        "It helps authenticate the user and provides an identity assertion to the application",
        "It disables the need for an application",
      ],
      answer: 2,
    },

    {
      question:
        "What is a security token used for in an authentication flow?",
      options: [
        "To carry information about an authenticated identity between systems",
        "To store the application's HTML source",
        "To replace all network communication",
        "To make every user an administrator",
      ],
      answer: 0,
    },

    {
      question:
        "What does an audience claim in a token identify?",
      options: [
        "The user's password",
        "The source-code language of the application",
        "The user's preferred display theme",
        "The intended recipient of the token",
      ],
      answer: 3,
    },

    {
      question:
        "Which are examples of authentication methods discussed in the linked fundamentals video?",
      options: [
        "A CSS theme or a database index",
        "A smart card or an authenticator app",
        "A file extension or a server log",
        "A page title or an image format",
      ],
      answer: 1,
    },
  ];

  const [selectedAnswers, setSelectedAnswers] =
    useState({});
  const [result, setResult] = useState(null);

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

    const passed = percentage >= 60;
    if (passed) {
      markModuleCheckPassed("authentication-authorization");
    }
    setResult({ score: percentage, correct: correctAnswers, total: questions.length, passed });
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

        {result && (
          <div className="card" role="status">
            <h2>{result.passed ? "Learning Check Passed" : "Learning Check Not Passed"}</h2>
            <p>
              Score: <strong>{result.score}%</strong> ({result.correct} / {result.total} correct).
              {result.passed
                ? " You may continue to the coding exercise."
                : " You need at least 60%. Review your answers and try again."}
            </p>
            {result.passed && (
              <button className="primary-btn" onClick={() => navigate("/authentication-exercise")}>
                Continue to Coding Exercise
              </button>
            )}
          </div>
        )}

      </main>

    </div>
  );
}

export default AuthenticationAssessment;  