import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";

function DelayedAssessment() {
  const navigate = useNavigate();
  const location = useLocation();

  // Get module slug from URL
  const params = new URLSearchParams(location.search);

  const moduleSlug = params.get("module");

  const [answerState, setAnswerState] = useState({ moduleSlug: null, answers: {} });
  const selectedAnswers = answerState.moduleSlug === moduleSlug
    ? answerState.answers
    : {};
  const [submitting, setSubmitting] = useState(false);
  const [accessState, setAccessState] = useState({ moduleSlug: null, status: "loading" });
  const access = !localStorage.getItem("userEmail")
    ? { status: "error", message: "User information not found. Please sign in again." }
    : !moduleSlug
      ? {
          status: "error",
          message: "Select a course from the Delayed Retention Assessment (O3) page.",
        }
      : accessState.moduleSlug === moduleSlug
        ? accessState
        : { status: "loading" };

  useEffect(() => {
    let active = true;

    const email = localStorage.getItem("userEmail");
    if (!email || !moduleSlug) {
      return () => {
        active = false;
      };
    }

    fetch(`http://127.0.0.1:8000/api/course-progress/?email=${encodeURIComponent(email)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Unable to verify delayed-assessment access.");
        }
        if (!Array.isArray(data)) {
          throw new Error("The server returned an invalid course progress response.");
        }
        const course = data.find((item) => item.slug === moduleSlug);
        if (!course) {
          throw new Error("The selected course was not found.");
        }
        if (active) {
          setAccessState({
            moduleSlug,
            status: course.delayed_assessment_unlocked ? "ready" : "locked",
            course,
          });
        }
      })
      .catch((error) => {
        if (active) setAccessState({ moduleSlug, status: "error", message: error.message });
      });

    return () => {
      active = false;
    };
  }, [moduleSlug]);

  // --------------------------------------------------
  // MODULE DATA
  // --------------------------------------------------

  const moduleData = {
    "authentication-authorization": {
      title: "Authentication Fundamentals",
      questions: [
        { question: "What does authentication establish?", options: ["The page layout", "The identity of a user or system", "The database schema", "The user's preferred language"], answer: 1 },
        { question: "What is an identity provider responsible for in a sign-in flow?", options: ["Executing the application's database queries", "Rendering the application's web pages", "Authenticating the user and returning identity information", "Choosing the user's browser"], answer: 2 },
        { question: "What does an audience claim help a relying application determine?", options: ["Whether the token is intended for that application", "The user's password", "The user's screen size", "The application's source-code language"], answer: 0 },
        { question: "What does federation allow an application to do?", options: ["Share one password among all users", "Skip identity verification", "Store credentials in page source", "Rely on authentication from a trusted identity provider"], answer: 3 },
        { question: "Which pair lists authentication methods covered by the linked video?", options: ["Database index and CSS theme", "Smart card and authenticator app", "File extension and server log", "HTML form and page title"], answer: 1 },
      ],
    },
    "sql-injection": {
      title: "SQL Injection",
      questions: [
        { question: "What can happen when a user-controlled value is combined with SQL command text?", options: ["The database automatically verifies the user's identity", "The value may alter the intended query", "The query becomes encrypted", "The database ignores all input"], answer: 1 },
        { question: "Which query style keeps values separate from SQL syntax?", options: ["String concatenation", "Raw command construction", "Parameterized query", "Embedding values in comments"], answer: 2 },
        { question: "What should a prepared statement do with a search term?", options: ["Bind it as a value", "Append it to the SQL command", "Treat it as a table name", "Return it to the browser as a query"], answer: 0 },
        { question: "Which code pattern should be reviewed as a possible injection risk?", options: ["Using a fixed SQL statement with bound values", "Passing values through a query parameter API", "Keeping SQL structure independent of input", "Building SQL by joining raw input into a string"], answer: 3 },
        { question: "What is the security goal of parameterizing a database query?", options: ["Encrypt every file on the server", "Prevent data values from changing the query structure", "Disable database authentication", "Allow all user input without review"], answer: 1 },
      ],
    },
    "cross-site-scripting": {
      title: "Cross-Site Scripting",
      questions: [
        { question: "What is the browser's role in an XSS attack?", options: ["It parameterizes the server's SQL queries", "It verifies software update signatures", "It may interpret untrusted content as active web content", "It configures the identity provider"], answer: 2 },
        { question: "Why can XSS threaten an enterprise application?", options: ["Malicious content may act in the victim's application context", "It automatically rotates cryptographic keys", "It blocks all database connections", "It prevents the browser from rendering pages"], answer: 0 },
        { question: "What kind of code is relevant to review for XSS?", options: ["Only code that reads configuration files", "Only database backup scripts", "Only code that has no user-facing output", "Custom code that handles or displays untrusted content"], answer: 3 },
        { question: "What can a security code profiler help developers do?", options: ["Replace all user authentication", "Identify and correct code-level weaknesses", "Automatically approve untrusted content", "Encrypt every network connection"], answer: 1 },
        { question: "What is the key concern when untrusted content reaches a webpage without safe handling?", options: ["It always changes the database schema", "It disables the user's identity provider", "The browser may treat it as executable content", "It prevents all page styling"], answer: 2 },
      ],
    },
    "input-validation": {
      title: "Input Validation",
      questions: [
        { question: "What should input validation compare incoming data against?", options: ["The user's preferred page theme", "The program's expected type, format, or value requirements", "The database's current row count", "The application's display name"], answer: 1 },
        { question: "When should an application validate input?", options: ["Only after it is stored", "Only after it causes a failure", "Only when the application closes", "Before relying on it in processing"], answer: 3 },
        { question: "How should an application handle a value that does not meet its expected format?", options: ["Reject it or handle it safely", "Process it as valid", "Execute it as code", "Ignore all validation results"], answer: 0 },
        { question: "Which example is an input validation check?", options: ["Accepting every string without inspection", "Trusting data because it came from a browser", "Confirming a value expected to be numeric contains a valid number", "Skipping checks for form submissions"], answer: 2 },
        { question: "Why is validating input useful in secure C or PHP code?", options: ["It automatically encrypts every variable", "It helps prevent unexpected data from entering operations that rely on specific input properties", "It replaces the need to inspect program behavior", "It guarantees every application is vulnerability-free"], answer: 1 },
      ],
    },
    "insecure-file-handling": {
      title: "OWASP Top 10 2025: Insecure Data Handling",
      questions: [
        { question: "Which OWASP Top 10 2025 topic is identified as A04 in the linked walkthrough?", options: ["Security misconfiguration", "Broken access control", "Cryptographic failures", "File upload handling"], answer: 2 },
        { question: "What is a central risk of an injection vulnerability?", options: ["A software signature is verified", "Untrusted input can be interpreted as part of a command or query", "A cryptographic key is stored securely", "A fixed query uses bound parameters"], answer: 1 },
        { question: "Which technique helps prevent user input from changing SQL command structure?", options: ["Parameterized queries", "String concatenation", "Disabling validation", "Logging the raw query"], answer: 0 },
        { question: "What is the concern behind software or data integrity failures?", options: ["A user forgets a password", "A page uses too much memory", "A database returns an empty result", "Software or data may be modified without a trustworthy integrity check"], answer: 3 },
        { question: "Before trusting a downloaded software update, what should a system do?", options: ["Install it based only on its filename", "Disable signature checks", "Verify its integrity using a trusted mechanism", "Run it before checking its source"], answer: 2 },
      ],
    },
    "security-misconfiguration": {
      title: "Security Misconfiguration",
      questions: [
        { question: "What is a security misconfiguration?", options: ["A validated user input value", "A security setting or control that is missing, weak, or incorrectly applied", "A correctly signed software update", "A parameterized database query"], answer: 1 },
        { question: "Why can default or unnecessary settings create security risk?", options: ["They always encrypt sensitive data", "They prevent all software updates", "They make input validation unnecessary", "They may expose features or access that the application does not need"], answer: 3 },
        { question: "What risk can verbose production errors introduce?", options: ["They may disclose internal implementation details", "They automatically remove security headers", "They verify a user's identity", "They prevent the application from logging"], answer: 0 },
        { question: "How can teams reduce configuration mistakes?", options: ["Keep all default options without review", "Enable every service to simplify deployment", "Identify and test configuration weaknesses, then apply secure settings", "Wait for an incident before checking settings"], answer: 2 },
        { question: "When should deployed security settings be reviewed?", options: ["Only after a breach", "During development and deployment and as the application changes", "Only when the application is first installed", "Never, once the application starts"], answer: 1 },
      ],
    },
  };

  // --------------------------------------------------
  // CURRENT MODULE
  // --------------------------------------------------

  const currentModule =
    moduleData[moduleSlug];

  // --------------------------------------------------
  // HANDLE ANSWER
  // --------------------------------------------------

  const handleAnswer = (questionIndex, optionIndex) => {
    setAnswerState((previous) => ({
      moduleSlug,
      answers: {
        ...(previous.moduleSlug === moduleSlug ? previous.answers : {}),
        [questionIndex]: optionIndex,
      },
    }));
  };

  // --------------------------------------------------
  // SUBMIT ASSESSMENT
  // --------------------------------------------------

  const handleSubmit = async () => {
    if (access.status !== "ready" || !currentModule) {
      return;
    }

    // Check whether all questions are answered
    if (
      Object.keys(selectedAnswers).length !==
      currentModule.questions.length
    ) {
      alert("Please answer all questions before submitting.");
      return;
    }

    // Calculate score
    let correctAnswers = 0;

    currentModule.questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.answer) {
        correctAnswers++;
      }
    });

    const percentage = Math.round(
      (correctAnswers / currentModule.questions.length) * 100
    );

    // Get logged-in user's email
    const email = localStorage.getItem("userEmail");

    if (!email) {
      alert("User information not found. Please login again.");
      return;
    }

    setSubmitting(true);

    try {
      // Save delayed assessment to Django
      const response = await fetch(
        "http://127.0.0.1:8000/api/save-assessment/",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: email,
            module: moduleSlug,
            assessment_type: "delayed",
            score: percentage,
            total_questions: currentModule.questions.length,
          }),
        }
      );

      const data = await response.json();

      // Handle backend error
      if (!response.ok) {
        console.error("Django error:", data);

        alert(
          data.error ||
            data.message ||
            JSON.stringify(data)
        );

        setSubmitting(false);
        return;
      }

      // --------------------------------------------------
      // IMPORTANT:
      // Use BACKTICKS so moduleSlug is actually inserted
      // into the URL.
      // --------------------------------------------------

      navigate(
        `/retention?module=${encodeURIComponent(moduleSlug)}`,
        {
          state: {
            module: moduleSlug,
            delayedScore: percentage,
            correct: correctAnswers,
            total: currentModule.questions.length,
          },
        }
      );
    } catch (error) {
      console.error(
        "Delayed assessment error:",
        error
      );

      alert(
        "Unable to connect to the Django server. Make sure the backend is running."
      );

      setSubmitting(false);
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="page">
      <Navbar />

      <main className="container">
        <div className="module-header">
          <h1>Delayed Retention Assessment (O3)</h1>
          <p className="page-description">
            Evaluate how much secure-coding knowledge has been retained.
          </p>
        </div>

        {access.status === "loading" && (
          <p role="status">Checking delayed-assessment availability...</p>
        )}
        {access.status === "error" && (
          <div className="card" role="alert">
            <p>{access.message}</p>
            <Link to="/delayed-assessment" className="primary-btn">
              Return to Delayed Retention Assessment (O3)
            </Link>
          </div>
        )}
        {access.status === "locked" && (
          <div className="card">
            <h2>Delayed Assessment Locked</h2>
            <p>
              {access.course?.module_completed
                ? "Complete the next course’s final assessment before taking this delayed assessment."
                : "Pass this course’s final assessment before taking its delayed assessment."}
            </p>
            <div className="module-actions">
              <Link to="/training" className="primary-btn">
                {access.course?.module_completed ? "Continue to Next Module" : "Continue to Module"}
              </Link>
              <Link
                to={`/delayed-assessment?module=${encodeURIComponent(moduleSlug)}`}
                className="secondary-btn"
              >
                View O3 Availability
              </Link>
            </div>
          </div>
        )}
        {access.status === "ready" && !currentModule && (
          <div className="card" role="alert">
            <p>This course does not have a delayed assessment.</p>
            <Link to="/delayed-assessment" className="primary-btn">
              Return to Delayed Retention Assessment (O3)
            </Link>
          </div>
        )}
        {access.status === "ready" && currentModule && (
          <>
            <div className="module-header">
              <p className="page-description">
                Course: <strong>{access.course.title}</strong>
              </p>
            </div>

            <div className="assessment-info">
              <strong>Delayed Assessment</strong>
              <span>Answer all {currentModule.questions.length} questions.</span>
            </div>

            <div className="assessment-questions">
              {currentModule.questions.map((question, questionIndex) => (

              <div
                className="question-card"
                key={questionIndex}
              >

                <h3>
                  {questionIndex + 1}.{" "}
                  {question.question}
                </h3>

                <div className="question-options">

                  {question.options.map(
                    (option, optionIndex) => (

                      <label
                        className={`option ${
                          selectedAnswers[
                            questionIndex
                          ] === optionIndex
                            ? "selected"
                            : ""
                        }`}
                        key={optionIndex}
                      >

                        <input
                          type="radio"
                          name={`question-${questionIndex}`}
                          checked={
                            selectedAnswers[
                              questionIndex
                            ] === optionIndex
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

            <div className="module-actions">
              <button
                className="primary-btn"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Saving Result..." : "Submit Delayed Assessment"}
              </button>
              <Link to={`/delayed-assessment?module=${encodeURIComponent(moduleSlug)}`} className="secondary-btn">
                Back to O3 Availability
              </Link>
            </div>
          </>
        )}

      </main>
    </div>
  );
}

export default DelayedAssessment;