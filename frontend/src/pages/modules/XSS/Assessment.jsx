import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function XSSAssessment() {
  const navigate = useNavigate();

  const questions = [
    {
      question:
        "Which situation can lead to a Cross-Site Scripting (XSS) vulnerability?",
      options: [
        "Displaying untrusted input without safe output handling",
        "Using parameterized SQL queries",
        "Using strong passwords",
        "Encrypting database records",
      ],
      answer:
        "Displaying untrusted input without safe output handling",
    },
    {
      question:
        "Which approach is safer for displaying untrusted text in a webpage?",
      options: [
        "Using innerHTML directly",
        "Using textContent",
        "Executing the input as JavaScript",
        "Removing all validation",
      ],
      answer: "Using textContent",
    },
    {
      question:
        "Why can untrusted HTML content be dangerous?",
      options: [
        "It may be interpreted as unintended web content",
        "It always improves application performance",
        "It automatically encrypts user data",
        "It prevents all security vulnerabilities",
      ],
      answer:
        "It may be interpreted as unintended web content",
    },
    {
      question:
        "Which practice can help reduce the risk of XSS?",
      options: [
        "Safe output encoding and handling",
        "Directly rendering untrusted HTML",
        "Executing user input",
        "Disabling browser security",
      ],
      answer: "Safe output encoding and handling",
    },
    {
      question:
        "Which type of data should be treated carefully when displaying it in a web application?",
      options: [
        "Untrusted user-supplied data",
        "Fixed application constants",
        "Predefined values in source code",
        "Static configuration values",
      ],
      answer: "Untrusted user-supplied data",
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
            module: "Cross-Site Scripting",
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