import { useState } from "react";
import { Link } from "react-router-dom";

function XSSIntro() {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const questions = [
    {
      id: 1,
      question:
        "Which situation can lead to a Cross-Site Scripting (XSS) vulnerability?",
      options: [
        "Using parameterized database queries",
        "Displaying untrusted input without safe output handling",
        "Validating numeric input",
        "Using strong passwords",
      ],
      correct:
        "Displaying untrusted input without safe output handling",
    },
    {
      id: 2,
      question:
        "Which approach helps safely display untrusted text on a webpage?",
      options: [
        "Insert it directly as HTML",
        "Use safe output handling such as textContent",
        "Disable database access",
        "Concatenate it into a script",
      ],
      correct:
        "Use safe output handling such as textContent",
    },
    {
      id: 3,
      question:
        "What is the main security concern when untrusted input is inserted into HTML?",
      options: [
        "The page may become slower",
        "The input may be interpreted as executable web content",
        "The database may become larger",
        "The browser may lose its network connection",
      ],
      correct:
        "The input may be interpreted as executable web content",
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

              {score === questions.length ? (
                <p>
                  All questions answered correctly.
                  You can now start the coding exercise.
                </p>
              ) : (
                <p>
                  Review the XSS concepts before starting
                  the coding exercise.
                </p>
              )}

            </div>
          )}

          {submitted && (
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