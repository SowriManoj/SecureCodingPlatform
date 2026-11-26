import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function SQLAssessment() {
  const navigate = useNavigate();

  const questions = [
    {
      question:
        "What condition can allow SQL injection?",
      options: [
        "SQL values are bound as parameters",
        "User-controlled data is incorporated into SQL as command syntax",
        "A query uses a fixed statement",
        "A database returns a result set",
      ],
      answer: "User-controlled data is incorporated into SQL as command syntax",
    },
    {
      question:
        "What is the safer alternative to concatenating a user-supplied search value into SQL?",
      options: [
        "Place it inside a SQL comment",
        "Execute it in a second query",
        "Trust the browser to validate it",
        "Bind it as a query parameter",
      ],
      answer: "Bind it as a query parameter",
    },
    {
      question:
        "What security property do parameterized queries provide?",
      options: [
        "They separate values from the SQL statement's structure",
        "They encrypt every database record",
        "They prevent all database errors",
        "They replace authentication",
      ],
      answer: "They separate values from the SQL statement's structure",
    },
    {
      question:
        "Which construction should be avoided when creating a query from a username?",
      options: [
        "Binding the username as a value",
        "Using a prepared statement",
        "Concatenating the username into SQL text",
        "Keeping the query structure fixed",
      ],
      answer: "Concatenating the username into SQL text",
    },
    {
      question:
        "When testing for SQL injection, what should a developer verify?",
      options: [
        "Whether every query contains a hard-coded password",
        "Whether database results are displayed as HTML",
        "Whether all user input is removed",
        "Whether untrusted values can change the intended query structure",
      ],
      answer: "Whether untrusted values can change the intended query structure",
    },
  ];

  const [answers, setAnswers] = useState({});

  const handleChange = (questionIndex, answer) => {
    setAnswers({
      ...answers,
      [questionIndex]: answer,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let correctAnswers = 0;

    questions.forEach((question, index) => {
      if (answers[index] === question.answer) {
        correctAnswers++;
      }
    });

    const totalQuestions = questions.length;

    const score = Math.round(
      (correctAnswers / totalQuestions) * 100
    );

    const email = localStorage.getItem("userEmail");

    if (!email) {
      alert("User information not found. Please login again.");
      return;
    }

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
            module: "sql-injection",
            assessment_type: "immediate",
            score: score,
            total_questions: totalQuestions,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.message ||
            "Failed to save assessment."
        );
        return;
      }

      navigate("/sql-assessment-result", {
        state: {
          score,
          correctAnswers,
          totalQuestions,
        },
      });
    } catch (error) {
      console.error("Error saving assessment:", error);

      alert(
        "Unable to connect to the backend. Make sure Django server is running."
      );
    }
  };

  return (
    <div className="page">
      <nav className="navbar">
        <h2>SQL Injection Assessment</h2>

        <div>
          <Link to="/sql-injection" className="nav-link">
            ← Back to Exercise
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
        <div className="assessment-box">
          <h1>SQL Injection Assessment</h1>

          <p className="page-description">
            Answer the following questions to assess your
            understanding of SQL injection prevention.
          </p>

          <form onSubmit={handleSubmit}>
            {questions.map((question, index) => (
              <div
                className="question-box"
                key={index}
              >
                <h3>
                  {index + 1}. {question.question}
                </h3>

                {question.options.map(
                  (option, optionIndex) => (
                    <label key={optionIndex}>
                      <input
                        type="radio"
                        name={`question-${index}`}
                        value={option}
                        checked={
                          answers[index] === option
                        }
                        onChange={() =>
                          handleChange(
                            index,
                            option
                          )
                        }
                      />

                      {option}
                    </label>
                  )
                )}
              </div>
            ))}

            <button
              type="submit"
              className="primary-btn"
            >
              Submit Assessment
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default SQLAssessment;