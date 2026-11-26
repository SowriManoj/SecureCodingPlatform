import { useState } from "react";
import { Link } from "react-router-dom";
import { markModuleCheckPassed } from "../../../services/moduleProgress";

function InputValidationIntro() {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const questions = [
    {
      id: 1,
      question:
        "What is input validation intended to check?",
      options: [
        "Whether every supplied value can be stored unchanged",
        "Whether supplied data matches the requirements expected by the program",
        "Whether security checks can be disabled",
        "Whether the application can skip handling user data",
      ],
      correct:
        "Whether supplied data matches the requirements expected by the program",
    },
    {
      id: 2,
      question:
        "When should an application validate input before using it?",
      options: [
        "Only after it has caused an error",
        "Only after it is permanently stored",
        "Only when the user submits a second time",
        "Before it enters processing that relies on its expected properties",
      ],
      correct: "Before it enters processing that relies on its expected properties",
    },
    {
      id: 3,
      question:
        "Which check is an example of validating input against an expected requirement?",
      options: [
        "Accepting any value without examining it",
        "Checking that a value expected to be numeric contains a valid number",
        "Trusting values because they came from a browser",
        "Passing malformed input to the next operation",
      ],
      correct:
        "Checking that a value expected to be numeric contains a valid number",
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
      markModuleCheckPassed("input-validation");
    }
    setScore(correctAnswers);
    setSubmitted(true);
  };

  return (
    <div className="page">

      <nav className="navbar">
        <h2>Input Validation Exercise</h2>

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

          <h1>Input Validation Exercise</h1>

          <p>
            This exercise helps you understand why user-supplied
            data should be validated before it is processed,
            stored, or displayed.
          </p>

          <div className="exercise-section">
            <h3>Objective</h3>

            <p>
              Identify situations where user input is accepted
              without proper validation and apply appropriate
              validation techniques.
            </p>
          </div>

          <div className="exercise-section">
            <h3>What You Will Learn</h3>

            <ul>
              <li>Understand the purpose of input validation.</li>
              <li>Identify unvalidated user input.</li>
              <li>Check whether input follows expected requirements.</li>
              <li>Apply validation before processing input.</li>
            </ul>
          </div>

          <div className="exercise-section">
            <h3>Input Validation Questions</h3>

            <p>
              Answer the following questions before starting
              the coding exercise.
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
                  Review the Input Validation concepts before
                  starting the coding exercise.
                </p>
              )}

            </div>
          )}

          {submitted && score >= Math.ceil(questions.length * 0.6) && (
            <div className="exercise-section">

              <h3>Next Step</h3>

              <p>
                Now apply what you learned by adding validation
                to the provided code.
              </p>

              <Link
                to="/input-validation"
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

export default InputValidationIntro;