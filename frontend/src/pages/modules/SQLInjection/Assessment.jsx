import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function SQLAssessment() {
  const navigate = useNavigate();

  const questions = [
    {
      question:
        "Which technique keeps user data separate from the SQL command?",
      options: [
        "String concatenation",
        "Parameterized queries",
        "Direct SQL execution",
        "Disabling validation",
      ],
      answer: "Parameterized queries",
    },
    {
      question:
        "What vulnerability can occur when user input is directly combined with a SQL query?",
      options: [
        "Cross-Site Scripting",
        "SQL Injection",
        "Buffer Overflow",
        "Denial of Service",
      ],
      answer: "SQL Injection",
    },
    {
      question:
        "Which approach is safer when handling user data in database operations?",
      options: [
        "Parameterized database operations",
        "Direct string concatenation",
        "Executing raw user input",
        "Removing all input checks",
      ],
      answer: "Parameterized database operations",
    },
    {
      question:
        "What is the main benefit of a parameterized query?",
      options: [
        "It makes user input part of the SQL command",
        "It separates user data from the SQL statement",
        "It removes the database",
        "It disables SQL queries",
      ],
      answer: "It separates user data from the SQL statement",
    },
    {
      question:
        "Which practice should be avoided when constructing a SQL query with a username?",
      options: [
        "Using parameterized queries",
        "Using prepared statements",
        "Directly concatenating the username into the SQL statement",
        "Validating input",
      ],
      answer:
        "Directly concatenating the username into the SQL statement",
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
            module: "sql-injectionp",
            assessment_type: "immediate",
            score: score,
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