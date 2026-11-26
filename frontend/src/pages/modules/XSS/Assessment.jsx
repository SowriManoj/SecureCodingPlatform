import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function XSSAssessment() {
  const navigate = useNavigate();

  const questions = [
    {
      question:
        "Which description best matches Cross-Site Scripting?",
      options: [
        "A database query uses bound parameters",
        "Untrusted content is interpreted by a browser as active web content",
        "A user authenticates with an identity provider",
        "A server checks a file's cryptographic signature",
      ],
      answer:
        "Untrusted content is interpreted by a browser as active web content",
    },
    {
      question:
        "What can an attacker potentially gain from an XSS flaw in an enterprise application?",
      options: [
        "A cryptographic signature for a software update",
        "A parameterized database connection",
        "A change to the server's hardware",
        "Access to application functions or sensitive data through the victim's browser context",
      ],
      answer: "Access to application functions or sensitive data through the victim's browser context",
    },
    {
      question:
        "Which development activity can help find XSS issues in custom SAP code?",
      options: [
        "Analyze the code with a security code-profiling tool",
        "Disable all database queries",
        "Store all user input without review",
        "Remove the identity provider",
      ],
      answer:
        "Analyze the code with a security code-profiling tool",
    },
    {
      question:
        "Why is rendering attacker-controlled content without safe handling dangerous?",
      options: [
        "The browser may treat the content as active rather than ordinary text",
        "It changes a prepared statement into an encrypted one",
        "It prevents the page from receiving any data",
        "It automatically revokes all user sessions",
      ],
      answer: "The browser may treat the content as active rather than ordinary text",
    },
    {
      question:
        "Which code should receive careful security review for XSS?",
      options: [
        "Only code that contains no user-facing output",
        "Only database backup scripts",
        "Custom code that handles or displays untrusted content",
        "Only configuration files unrelated to rendering",
      ],
      answer: "Custom code that handles or displays untrusted content",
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
            module: "cross-site-scripting",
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

      navigate("/xss-assessment-result", {
        state: {
          score,
          correctAnswers,
          totalQuestions,
        },
      });
    } catch (error) {
      console.error(
        "Error saving assessment:",
        error
      );

      alert(
        "Unable to connect to the backend. Make sure Django server is running."
      );
    }
  };

  return (
    <div className="page">
      <nav className="navbar">
        <h2>XSS Assessment</h2>

        <div>
          <Link to="/xss" className="nav-link">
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
          <h1>Cross-Site Scripting Assessment</h1>

          <p className="page-description">
            Answer the following questions to assess your
            understanding of Cross-Site Scripting and
            secure output handling.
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

export default XSSAssessment;