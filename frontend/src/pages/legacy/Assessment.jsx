import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Assessment() {
  const navigate = useNavigate();

  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");

  const questions = [
    {
      id: 1,
      question:
        "A web application creates a database query using user-supplied data. Which approach keeps the data separate from the SQL command?",
      options: [
        { value: "a", text: "String concatenation" },
        { value: "b", text: "Parameterized queries" },
        { value: "c", text: "Disabling database validation" },
        { value: "d", text: "Accepting all input without checking" },
      ],
      correct: "b",
    },

    {
      id: 2,
      question:
        "An application displays information entered by a user on a webpage. Which practice reduces the risk of XSS?",
      options: [
        { value: "a", text: "Insert the input directly as HTML" },
        { value: "b", text: "Use safe output handling for untrusted data" },
        { value: "c", text: "Trust all browser input" },
        { value: "d", text: "Disable the database" },
      ],
      correct: "b",
    },

    {
      id: 3,
      question:
        "A registration form expects an age between 18 and 100. What should the application do before processing the value?",
      options: [
        { value: "a", text: "Accept every value" },
        { value: "b", text: "Validate that the value meets the expected requirements" },
        { value: "c", text: "Store the value without checking" },
        { value: "d", text: "Ignore the input" },
      ],
      correct: "b",
    },

    {
      id: 4,
      question:
        "Which situation represents unsafe SQL query construction?",
      options: [
        {
          value: "a",
          text: "Using a parameterized database query",
        },
        {
          value: "b",
          text: "Separating user data from the SQL statement",
        },
        {
          value: "c",
          text: "Directly combining user input with an SQL query string",
        },
        {
          value: "d",
          text: "Validating expected input",
        },
      ],
      correct: "c",
    },

    {
      id: 5,
      question:
        "Why should untrusted data be handled carefully before being displayed in a web page?",
      options: [
        {
          value: "a",
          text: "It can be interpreted as unintended web content",
        },
        {
          value: "b",
          text: "It always improves application performance",
        },
        {
          value: "c",
          text: "It automatically encrypts the webpage",
        },
        {
          value: "d",
          text: "It prevents users from accessing the page",
        },
      ],
      correct: "a",
    },

    {
      id: 6,
      question:
        "Which is an example of validating input according to an expected format?",
      options: [
        {
          value: "a",
          text: "Accepting any value without checking",
        },
        {
          value: "b",
          text: "Checking that an email follows an expected format",
        },
        {
          value: "c",
          text: "Processing unexpected input immediately",
        },
        {
          value: "d",
          text: "Removing all security checks",
        },
      ],
      correct: "b",
    },
  ];

  const handleAnswer = (questionId, value) => {
    setAnswers({
      ...answers,
      [questionId]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    setError("");

    if (Object.keys(answers).length !== questions.length) {
      setError("Please answer all questions before submitting.");
      return;
    }

    let correctAnswers = 0;

    questions.forEach((question) => {
      if (answers[question.id] === question.correct) {
        correctAnswers++;
      }
    });

    const score = Math.round(
      (correctAnswers / questions.length) * 100
    );

    navigate("/results", {
      state: {
        score: score,
        assessment: "Immediate Assessment",
      },
    });
  };

  return (
    <div className="page">

      <nav className="navbar">
        <h2>Immediate Assessment</h2>

        <div>
          <button
            className="logout-btn"
            onClick={() => navigate("/dashboard")}
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>

      <main className="container">

        <div className="assessment-box">

          <h1>Immediate Assessment</h1>

          <p>
            Answer the following questions based on the secure
            coding concepts covered in the training modules.
          </p>

          <p>
            This assessment contains new questions designed to
            measure your understanding after completing the
            hands-on training.
          </p>

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit}>

            {questions.map((question) => (
              <div
                className="question-box"
                key={question.id}
              >

                <h3>
                  {question.id}. {question.question}
                </h3>

                {question.options.map((option) => (
                  <label key={option.value}>

                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option.value}
                      checked={
                        answers[question.id] === option.value
                      }
                      onChange={(e) =>
                        handleAnswer(
                          question.id,
                          e.target.value
                        )
                      }
                    />

                    {option.text}

                  </label>
                ))}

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

export default Assessment;