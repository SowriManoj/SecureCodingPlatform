import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function InputValidationAssessment() {
  const navigate = useNavigate();

  const questions = [
    {
      question:
        "What is the main purpose of input validation?",
      options: [
        "To increase application speed",
        "To check whether input meets expected requirements",
        "To remove the database",
        "To disable user input",
      ],
      answer:
        "To check whether input meets expected requirements",
    },
    {
      question:
        "When should user input generally be validated?",
      options: [
        "After the application crashes",
        "Only after storing it in the database",
        "Before the input is processed",
        "Only during application shutdown",
      ],
      answer: "Before the input is processed",
    },
    {
      question:
        "Which is an example of proper input validation?",
      options: [
        "Accepting any value without checking",
        "Checking that an age contains a valid numeric value",
        "Executing user input directly",
        "Ignoring invalid input",
      ],
      answer:
        "Checking that an age contains a valid numeric value",
    },
    {
      question:
        "What should an application do when input does not meet the expected format?",
      options: [
        "Process it anyway",
        "Accept it without checking",
        "Reject or safely handle the invalid input",
        "Execute it as code",
      ],
      answer:
        "Reject or safely handle the invalid input",
    },
    {
      question:
        "Which type of input should be treated as untrusted?",
      options: [
        "User-supplied input",
        "A fixed value defined by the application",
        "A constant value in the source code",
        "A predefined configuration value",
      ],
      answer: "User-supplied input",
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
            module: "Input Validation",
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

      navigate(
        "/input-validation-assessment-result",
        {
          state: {
            score,
            correctAnswers,
            totalQuestions,
          },
        }
      );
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
        <h2>Input Validation Assessment</h2>

        <div>
          <Link
            to="/input-validation"
            className="nav-link"
          >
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
          <h1>Input Validation Assessment</h1>

          <p className="page-description">
            Answer the following questions to assess your
            understanding of secure input validation.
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

export default InputValidationAssessment;