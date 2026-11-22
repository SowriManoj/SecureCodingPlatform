import { useState } from "react";
import { Link } from "react-router-dom";

function InputValidationIntro() {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const questions = [
    {
      id: 1,
      question:
        "What is the main purpose of input validation?",
      options: [
        "To accept every type of input",
        "To check whether input meets expected requirements",
        "To disable security controls",
        "To increase the amount of stored data",
      ],
      correct:
        "To check whether input meets expected requirements",
    },
    {
      id: 2,
      question:
        "When should user-supplied data generally be validated?",
      options: [
        "Before it is processed",
        "Only after an error occurs",
        "After it is permanently stored",
        "Never",
      ],
      correct: "Before it is processed",
    },
    {
      id: 3,
      question:
        "Which example represents proper input validation?",
      options: [
        "Accepting any value without checking",
        "Checking that an age contains an expected numeric value",
        "Trusting data because it came from a user",
        "Skipping validation for unexpected input",
      ],
      correct:
        "Checking that an age contains an expected numeric value",
    },
  ];

  const handleAnswer = (questionId, answer) => {
    setAnswers({
      ...answers,
      [questionId]: answer,
    });
  };

  const handleSubmit = () => {
    if (Object.keys(answers).length !== questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }

    let correctAnswers = 0;

    questions.forEach((question) => {
      if (answers[question.id] === question.correct) {
        correctAnswers++;
      }
    });

    setScore(correctAnswers);
    setSubmitted(true);
  };

  return (
    <div className="page">

      <nav className="navbar">
        <h2>Input Validation Exercise</h2>

        <div>
          <Link to="/training" className="nav-link">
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

          <h1>Input Validation Exercise</h1>

          <p>
            This exercise helps you understand why user-supplied
            data should be validated before it is processed,
            stored, or displayed.
          </p>

          <div className="exercise-section">
            <h3>Objective</h3>

            <p>
              Identify situations where user input is accepted
              without proper validation and apply appropriate
              validation techniques.
            </p>
          </div>

          <div className="exercise-section">
            <h3>What You Will Learn</h3>

            <ul>
              <li>Understand the purpose of input validation.</li>
              <li>Identify unvalidated user input.</li>
              <li>Check whether input follows expected requirements.</li>
              <li>Apply validation before processing input.</li>
            </ul>
          </div>

          <div className="exercise-section">
            <h3>Input Validation Questions</h3>

            <p>
              Answer the following questions before starting
              the coding exercise.
            </p>

            {questions.map((question) => (
              <div className="question-box" key={question.id}>

                <h3>
                  {question.id}. {question.question}
                </h3>

                {question.options.map((option) => (
                  <label key={option}>
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option}
                      checked={
                        answers[question.id] === option
                      }
                      onChange={() =>
                        handleAnswer(
                          question.id,
                          option
                        )
                      }
                    />

                    {option}
                  </label>
                ))}

              </div>
            ))}

            <button
              className="primary-btn"
              onClick={handleSubmit}
            >
              Submit Questions
            </button>

          </div>

          {submitted && (
            <div className="test-result">

              <h3>Module Question Result</h3>

              <p>
                You scored{" "}
                <strong>
                  {score} / {questions.length}
                </strong>
              </p>

              {score === questions.length ? (
                <p>
                  All questions answered correctly.
                  You can now start the coding exercise.
                </p>
              ) : (
                <p>
                  Review the Input Validation concepts before
                  starting the coding exercise.
                </p>
              )}

            </div>
          )}

          {submitted && (
            <div className="exercise-section">

              <h3>Next Step</h3>

              <p>
                Now apply what you learned by adding validation
                to the provided code.
              </p>

              <Link
                to="/input-validation"
                className="primary-btn"
              >
                Start Coding Exercise
              </Link>

            </div>
          )}

        </div>

      </main>
    </div>
  );
}

export default InputValidationIntro;