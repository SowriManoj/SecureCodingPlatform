import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function InputValidationAssessment() {
  const navigate = useNavigate();

  const questions = [
    {
      question:
        "Why is input validation important when writing secure code in languages such as C or PHP?",
      options: [
        "It makes every input safe without any further handling",
        "It replaces the need to understand the data being processed",
        "It checks supplied data against expectations before the program uses it",
        "It automatically encrypts every database field",
      ],
      answer:
        "It checks supplied data against expectations before the program uses it",
    },
    {
      question:
        "At what point should an application validate external input?",
      options: [
        "Only after a failure occurs",
        "Before the application uses it in relevant processing",
        "Only after storing it permanently",
        "Only when the application shuts down",
      ],
      answer: "Before the application uses it in relevant processing",
    },
    {
      question:
        "Which input check compares a value with an expected property?",
      options: [
        "Checking that an age field contains a valid number",
        "Accepting every value without inspection",
        "Executing the supplied value",
        "Ignoring the value's expected type",
      ],
      answer: "Checking that an age field contains a valid number",
    },
    {
      question:
        "How should an application respond when input does not meet its expected format?",
      options: [
        "Process it as if it were valid",
        "Accept it without checking",
        "Execute it as code",
        "Reject it or handle it safely instead of processing it as valid",
      ],
      answer:
        "Reject it or handle it safely instead of processing it as valid",
    },
    {
      question:
        "Where should validation be enforced for data sent to a web application?",
      options: [
        "On the server before the data is used",
        "Only in client-side form controls",
        "Only after the data is written to storage",
        "Only in the browser's page styling",
      ],
      answer: "On the server before the data is used",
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
            module: "input-validation",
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