import { useState } from "react";
import { Link } from "react-router-dom";
import { markModuleCheckPassed } from "../../../services/moduleProgress";

function SQLInjectionIntro() {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const questions = [
    {
      id: 1,
      question:
        "What is the core risk when an application inserts a search value directly into SQL text?",
      options: [
        "The database automatically encrypts the value",
        "The query becomes read-only",
        "The value can be interpreted as part of the SQL command",
        "The application stops accepting database results",
      ],
      correct: "The value can be interpreted as part of the SQL command",
    },
    {
      id: 2,
      question:
        "How do parameterized queries reduce this risk?",
      options: [
        "They remove the need for a database",
        "They execute every value as SQL",
        "They disable user input",
        "They keep supplied values separate from the SQL command structure",
      ],
      correct: "They keep supplied values separate from the SQL command structure",
    },
    {
      id: 3,
      question:
        "When reviewing a database-backed feature, which implementation should be preferred?",
      options: [
        "Build SQL by joining raw values into a string",
        "Pass user values through bound query parameters",
        "Trust values because they came from a form",
        "Skip the database query when input contains punctuation",
      ],
      correct: "Pass user values through bound query parameters",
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
      markModuleCheckPassed("sql-injection");
    }
    setScore(correctAnswers);
    setSubmitted(true);
  };

  return (
    <div className="page">

      <nav className="navbar">
        <h2>SQL Injection Exercise</h2>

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

          <h1>SQL Injection Exercise</h1>

          <p>
            This exercise helps you understand how SQL injection
            vulnerabilities occur and how they can be prevented
            using secure coding practices.
          </p>

          <div className="exercise-section">
            <h3>Objective</h3>

            <p>
              Identify unsafe SQL query construction and understand
              how parameterized queries can protect applications
              from SQL injection.
            </p>
          </div>

          <div className="exercise-section">
            <h3>What You Will Learn</h3>

            <ul>
              <li>Identify unsafe SQL query construction.</li>
              <li>Understand the risk of direct user input.</li>
              <li>Understand parameterized queries.</li>
              <li>Apply secure SQL query practices.</li>
            </ul>
          </div>

          <div className="exercise-section">
            <h3>SQL Injection Questions</h3>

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
                  Review the SQL Injection concepts before
                  starting the coding exercise.
                </p>
              )}

            </div>
          )}

          {submitted && score >= Math.ceil(questions.length * 0.6) && (
            <div className="exercise-section">

              <h3>Next Step</h3>

              <p>
                Now apply what you learned by fixing a vulnerable
                SQL query.
              </p>

              <Link
                to="/sql-injection"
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

export default SQLInjectionIntro;