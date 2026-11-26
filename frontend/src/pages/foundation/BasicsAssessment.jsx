import { useState } from "react";
import { useNavigate } from "react-router-dom";

function BasicsAssessment() {
  const navigate = useNavigate();

  const questions = [
    {
      question: "What does the CIA Triad represent?",
      options: [
        "Confidentiality, Integrity and Availability",
        "Control, Internet and Access",
        "Confidentiality, Internet and Authentication",
        "Control, Integrity and Authentication",
      ],
      answer: 0,
    },
    {
      question:
        "Which type of data should be treated carefully in secure coding?",
      options: [
        "Only administrator data",
        "Untrusted user input",
        "Only database data",
        "Only system-generated data",
      ],
      answer: 1,
    },
    {
      question: "What is authentication?",
      options: [
        "Determining what a user can access",
        "Verifying the identity of a user",
        "Encrypting a database",
        "Validating source code",
      ],
      answer: 1,
    },
    {
      question: "What is authorization?",
      options: [
        "Verifying user identity",
        "Checking whether a user has permission to access a resource",
        "Creating a password",
        "Encrypting user input",
      ],
      answer: 1,
    },
    {
      question: "Which is an important secure coding principle?",
      options: [
        "Trust all user input",
        "Ignore security errors",
        "Validate and safely handle untrusted input",
        "Store passwords as plain text",
      ],
      answer: 2,
    },
  ];

  const [selectedAnswers, setSelectedAnswers] = useState({});

  const handleAnswer = (questionIndex, optionIndex) => {
    setSelectedAnswers((previous) => ({
      ...previous,
      [questionIndex]: optionIndex,
    }));
  };

  const calculateScore = () => {
    return questions.reduce((score, question, index) => {
      return (
        score +
        (selectedAnswers[index] === question.answer ? 1 : 0)
      );
    }, 0);
  };

  const handleSubmit = async () => {
    // Make sure every question is answered
    if (Object.keys(selectedAnswers).length !== questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }

    // Calculate the actual score
    const correctAnswers = calculateScore();
    const percentage = Math.round((correctAnswers / questions.length) * 100);

    // Send score to the result page
    const email = localStorage.getItem("userEmail");
    if (!email) {
      alert("User information not found. Please login again.");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/api/save-assessment/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          module: "foundation",
          assessment_type: "learning_check",
          score: percentage,
          total_questions: questions.length,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data.error || data.message || "Unable to save learning check.");
        return;
      }

      navigate("/foundation/result", {
        state: {
          percentage,
          correct: correctAnswers,
          total: questions.length,
        },
      });
    } catch {
      alert("Unable to connect to the backend. Make sure Django is running.");
    }
  };

  return (
    <div className="page">

      {/* =========================
          Navigation Bar
      ========================= */}
      <nav className="navbar">
        <h2>Secure Coding Training</h2>

        <button
          className="profile-btn"
          onClick={() => navigate("/profile")}
        >
          Profile
        </button>
      </nav>


      {/* =========================
          Assessment Content
      ========================= */}
      <main className="container">

        {/* Header */}
        <div className="module-header">
          <h1>Foundation Learning Check</h1>

          <p className="page-description">
            Test your understanding of cybersecurity and
            secure coding fundamentals.
          </p>
        </div>


        {/* Assessment Information */}
        <div className="assessment-info">
          <strong>Pass Requirement: 60%</strong>

          <span>
            Answer all {questions.length} questions.
          </span>
        </div>


        {/* =========================
            Questions
        ========================= */}
        <div className="assessment-questions">

          {questions.map((question, questionIndex) => (
            <div
              className="question-card"
              key={questionIndex}
            >

              <h3>
                {questionIndex + 1}. {question.question}
              </h3>


              <div className="question-options">

                {question.options.map(
                  (option, optionIndex) => (
                    <label
                      className={`option ${
                        selectedAnswers[questionIndex] ===
                        optionIndex
                          ? "selected"
                          : ""
                      }`}
                      key={optionIndex}
                    >

                      <input
                        type="radio"
                        name={`question-${questionIndex}`}
                        checked={
                          selectedAnswers[questionIndex] ===
                          optionIndex
                        }
                        onChange={() =>
                          handleAnswer(
                            questionIndex,
                            optionIndex
                          )
                        }
                      />

                      <span>{option}</span>

                    </label>
                  )
                )}

              </div>

            </div>
          ))}

        </div>


        {/* =========================
            Submit
        ========================= */}
        <div className="module-actions">

          <button
            className="primary-btn"
            onClick={handleSubmit}
          >
            Submit Learning Check
          </button>

        </div>

      </main>
    </div>
  );
}

export default BasicsAssessment;