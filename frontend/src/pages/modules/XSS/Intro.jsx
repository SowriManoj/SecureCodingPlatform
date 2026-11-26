import { useState } from "react";
import { Link } from "react-router-dom";
import { markModuleCheckPassed } from "../../../services/moduleProgress";

function XSSIntro() {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const questions = [
    {
      id: 1,
      question:
        "What happens in a Cross-Site Scripting (XSS) vulnerability?",
      options: [
        "A database converts every value into a parameter",
        "A user is prompted to update a password",
        "Untrusted content is handled so that the browser interprets it as active web content",
        "A server validates an input's numeric range",
      ],
      correct:
        "Untrusted content is handled so that the browser interprets it as active web content",
    },
    {
      id: 2,
      question:
        "Why can XSS put an enterprise application and its data at risk?",
      options: [
        "It forces every database query to use encryption",
        "Malicious browser-executed content may act in the context of the affected application",
        "It removes the application's source code",
        "It disables all user accounts",
      ],
      correct:
        "Malicious browser-executed content may act in the context of the affected application",
    },
    {
      id: 3,
      question:
        "In the linked video, what is the purpose of a code-profiling tool such as CodeProfiler?",
      options: [
        "Automatically approve untrusted HTML",
        "Encrypt every database backup",
        "Replace the application's identity provider",
        "Help identify and correct XSS weaknesses in custom application code",
      ],
      correct:
        "Help identify and correct XSS weaknesses in custom application code",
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

    if (correctAnswers >= Math.ceil(questions.length * 0.6)) {
      markModuleCheckPassed("cross-site-scripting");
    }
    setScore(correctAnswers);
    setSubmitted(true);
  };

  return (
    <div className="page">

      <nav className="navbar">
        <h2>Cross-Site Scripting Exercise</h2>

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

          <h1>Cross-Site Scripting (XSS) Exercise</h1>

          <p>
            This exercise helps you understand how improper handling
            of user input can lead to Cross-Site Scripting
            vulnerabilities.
          </p>

          <div className="exercise-section">
            <h3>Objective</h3>

            <p>
              Identify unsafe handling of user-supplied content and
              understand how safe output handling can reduce XSS risk.
            </p>
          </div>

          <div className="exercise-section">
            <h3>What You Will Learn</h3>

            <ul>
              <li>Identify unsafe handling of user input.</li>
              <li>Understand how XSS vulnerabilities can occur.</li>
              <li>Recognize unsafe HTML output handling.</li>
              <li>Apply safer output handling techniques.</li>
            </ul>
          </div>

          <div className="exercise-section">
            <h3>XSS Questions</h3>

            <p>
              Answer the following questions before starting the
              coding exercise.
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

              {score >= Math.ceil(questions.length * 0.6) ? (
                <p>
                  You met the 60% pass requirement. You can now start the coding exercise.
                </p>
              ) : (
                <p>
                  Review the XSS concepts before starting
                  the coding exercise.
                </p>
              )}

            </div>
          )}

          {submitted && score >= Math.ceil(questions.length * 0.6) && (
            <div className="exercise-section">

              <h3>Next Step</h3>

              <p>
                Now apply what you learned by fixing an unsafe
                output-handling implementation.
              </p>

              <Link
                to="/xss"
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

export default XSSIntro;