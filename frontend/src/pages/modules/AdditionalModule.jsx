import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/Navbar";
import {
  getModuleCodeDraft,
  markModuleLabPassed,
  markModuleCheckPassed,
  saveModuleCodeDraft,
} from "../../services/moduleProgress";

const MODULES = {
  "insecure-file-handling": {
    title: "OWASP Top 10 2025: Insecure Data Handling",
    intro: "Review cryptographic failures, injection risks, and software or data integrity failures from the linked OWASP Top 10 2025 walkthrough.",
    exercise: "Review how this application handles database input and downloaded software. Keep user values separate from SQL commands and verify software integrity before trusting an update.",
    vulnerable: `const query = "SELECT * FROM users WHERE id = " + userId;\nconst update = await downloadUpdate(updateUrl);\ninstall(update);`,
    safePattern: `const query = "SELECT * FROM users WHERE id = ?";\nconst rows = await database.query(query, [userId]);\nconst update = await downloadUpdate(updateUrl);\nif (!verifySignature(update, trustedPublicKey)) throw new Error("Untrusted update");\ninstall(update);`,
    questions: [
      ["Which issue is the focus of OWASP A04:2025 in the linked walkthrough?", ["Broken access control", "Cryptographic failures", "Security logging failures", "File upload handling"], 1],
      ["What makes an injection flaw possible?", ["A cryptographic key is rotated", "A signed update is verified", "User-controlled data is interpreted as part of a command or query", "A database uses a prepared statement"], 2],
      ["Which practice helps keep user-provided values from changing SQL query structure?", ["Bind values as query parameters", "Concatenate values into the SQL string", "Disable database logging", "Return the raw query to the browser"], 0],
      ["What is a software or data integrity failure?", ["A slow database response", "A missing user profile field", "An expired session", "A failure to confirm that software or data has not been tampered with"], 3],
      ["Before installing a downloaded software update, what should the application do?", ["Trust the filename and install it", "Verify it against a trusted signature or integrity mechanism", "Disable cryptographic checks", "Run it with elevated permissions first"], 1],
    ],
  },
  "security-misconfiguration": {
    title: "Security Misconfiguration",
    intro: "Default settings, verbose errors, and missing security controls can expose applications to exploitation.",
    exercise: "Secure the configuration by disabling debug output, restricting methods, and setting security headers.",
    vulnerable: `app.use(cors({ origin: "*" }));\napp.use(errorHandler);\ndebug = true;\ncontent = error.stack;`,
    safePattern: `app.use(cors({ origin: process.env.ALLOWED_ORIGIN }));\napp.disable("x-powered-by");\napp.use((req, res) => res.status(500).send("Server error"));\nres.setHeader("X-Content-Type-Options", "nosniff");`,
    questions: [
      ["What does security misconfiguration describe?", ["A user entering an invalid password", "Security controls or settings that are missing, weak, or incorrectly applied", "A database query using parameters", "A software update with a valid signature"], 1],
      ["Which configuration choice follows a secure-default approach?", ["Leave unnecessary services enabled", "Expose administrative endpoints publicly", "Keep default credentials for convenience", "Use restrictive settings and enable only required features"], 3],
      ["Why can detailed error responses be risky in a production application?", ["They can reveal internal details useful to an attacker", "They automatically encrypt secrets", "They prevent configuration drift", "They disable all application routes"], 0],
      ["What is a useful way to reduce security misconfiguration?", ["Rely on default settings without review", "Disable security updates", "Review and test deployed settings against a secure baseline", "Allow every network origin"], 2],
      ["When should configuration security be checked?", ["Only after a security incident", "During development and deployment, and periodically afterward", "Only when the application is first installed", "Never, if the application builds successfully"], 1],
    ],
  },
};

function AdditionalModule() {
  const { moduleKey, stage = "intro" } = useParams();
  const module = MODULES[moduleKey];
  const navigate = useNavigate();
  const location = useLocation();
  const [code, setCode] = useState(() => getModuleCodeDraft(moduleKey, module?.vulnerable ?? ""));
  const [answers, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);
  const [quizResult, setQuizResult] = useState(null);

  if (!module) return <div className="page"><main className="container"><div className="card">Unknown module.</div></main></div>;

  const updateCode = (value) => {
    setCode(value);
    saveModuleCodeDraft(moduleKey, value);
  };

  const runExercise = async () => {
    const required = moduleKey === "insecure-file-handling"
      ? ["where id = ?", "database.query", "verifysignature", "trustedpublickey"]
      : ["allowed_origin", "x-powered-by", "nosniff"];
    const normalized = code.toLowerCase();
    const testsPassed = required.filter((token) => normalized.includes(token)).length;
    const passed = testsPassed === required.length;
    markModuleLabPassed(moduleKey, false);
    const email = localStorage.getItem("userEmail");
    if (!email) {
      alert("User information not found. Please login again.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/save-exercise/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          module: moduleKey,
          exercise_type: moduleKey === "insecure-file-handling" ? "file_handling" : "security_configuration",
          code_submitted: code,
          tests_passed: testsPassed,
          total_tests: required.length,
          passed,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || "Unable to save exercise.");
      if (!passed) {
        alert(`Passed ${testsPassed}/${required.length} checks. Review the secure pattern and try again.`);
        return;
      }
      markModuleLabPassed(moduleKey, true);
      navigate(`/module/${moduleKey}/assessment`);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const submitAssessment = async () => {
    if (Object.keys(answers).length !== module.questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }
    const correct = module.questions.reduce((sum, question, index) => sum + (answers[index] === question[2] ? 1 : 0), 0);
    const score = Math.round((correct / module.questions.length) * 100);
    const email = localStorage.getItem("userEmail");
    setSaving(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/save-assessment/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          module: moduleKey,
          assessment_type: "intermediate",
          score,
          total_questions: module.questions.length,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || "Unable to save assessment.");
      navigate(`/module/${moduleKey}/result`, { state: { score, correct, total: module.questions.length } });
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const submitLearningCheck = () => {
    if (Object.keys(answers).length !== module.questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }

    const correct = module.questions.reduce(
      (sum, question, index) => sum + (answers[index] === question[2] ? 1 : 0),
      0
    );
    const passed = (correct / module.questions.length) * 100 >= 60;
    setQuizResult({ correct, passed });
    if (passed) {
      markModuleCheckPassed(moduleKey);
    }
  };

  return (
    <div className="page">
      <Navbar />
      <main className="container">
        <div className="module-header">
          <h1>{module.title}</h1>
          <p className="page-description">Module 5/6 hands-on secure coding lab.</p>
        </div>
        {stage === "intro" && (
          <div className="card">
            <h2>Learning Objective</h2>
            <p>{module.intro}</p>
            <div className="module-actions">
              <button className="primary-btn" onClick={() => navigate(`/module/${moduleKey}/learning-check`)}>
                Start Learning Check
              </button>
            </div>
          </div>
        )}
        {stage === "learning-check" && (
          <div>
            <div className="assessment-info">
              <strong>Module Learning Check</strong>
              <span>Pass requirement: 60%. Answer all {module.questions.length} questions.</span>
            </div>
            {module.questions.map(([question, options], questionIndex) => (
              <div className="question-card" key={question}>
                <h3>{questionIndex + 1}. {question}</h3>
                {options.map((option, optionIndex) => (
                  <label className={`option ${answers[questionIndex] === optionIndex ? "selected" : ""}`} key={option}>
                    <input
                      type="radio"
                      name={`learning-${questionIndex}`}
                      checked={answers[questionIndex] === optionIndex}
                      onChange={() => setAnswers((previous) => ({ ...previous, [questionIndex]: optionIndex }))}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            ))}
            <button className="primary-btn" onClick={submitLearningCheck}>
              Submit Learning Check
            </button>
            {quizResult && (
              <div className="card" role="status">
                <p>
                  {quizResult.correct} / {module.questions.length} correct.
                  {quizResult.passed
                    ? " You passed and may continue to the coding exercise."
                    : " You need at least 60%. Review and try again."}
                </p>
                {quizResult.passed && (
                  <button className="primary-btn" onClick={() => navigate(`/module/${moduleKey}/exercise`)}>
                    Continue to Coding Exercise
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        {stage === "exercise" && (
          <div className="card">
            <h2>Exploit & Fix Exercise</h2>
            <p>{module.exercise}</p>
            <label><strong>Vulnerable implementation</strong></label>
            <pre>{module.vulnerable}</pre>
            <label><strong>Your secure patch</strong></label>
            <textarea
              className="code-editor"
              rows="12"
              value={code}
              onChange={(event) => {
                updateCode(event.target.value);
                markModuleLabPassed(moduleKey, false);
              }}
            />
            <div className="module-actions">
              <button className="secondary-btn" onClick={() => updateCode(module.safePattern)}>Load Reference Safe Pattern</button>
              <button className="primary-btn" onClick={runExercise} disabled={saving}>{saving ? "Saving..." : "Run Grader & Continue"}</button>
            </div>
          </div>
        )}
        {stage === "assessment" && (
          <div>
            <div className="assessment-info"><strong>Immediate Assessment</strong><span>Answer all {module.questions.length} questions.</span></div>
            {module.questions.map(([question, options], questionIndex) => (
              <div className="question-card" key={question}>
                <h3>{questionIndex + 1}. {question}</h3>
                {options.map((option, optionIndex) => (
                  <label className={`option ${answers[questionIndex] === optionIndex ? "selected" : ""}`} key={option}>
                    <input type="radio" name={`q-${questionIndex}`} checked={answers[questionIndex] === optionIndex} onChange={() => setAnswers((previous) => ({ ...previous, [questionIndex]: optionIndex }))} />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            ))}
            <button className="primary-btn" onClick={submitAssessment} disabled={saving}>{saving ? "Saving..." : "Submit Assessment"}</button>
          </div>
        )}
        {stage === "result" && (
          <div className="card assessment-result">
            <h2>{location.state?.score >= 60 ? "Assessment Completed" : "Assessment Not Passed"}</h2>
            <div className="score-display" style={{ display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap" }}>
              <div>
                <span className="score-number" style={{ display: "block" }}>{location.state?.score ?? 0}%</span>
                <span>Overall score</span>
              </div>
              <div>
                <strong style={{ display: "block", fontSize: "24px" }}>{location.state?.correct ?? 0} / {location.state?.total ?? 0}</strong>
                <span>Correct answers</span>
              </div>
            </div>
            <button className="primary-btn" onClick={() => navigate(location.state?.score >= 60 ? "/training" : `/module/${moduleKey}/assessment`)}>
              {location.state?.score >= 60 ? "Continue to Next Module" : "Try Again"}
            </button>
            {location.state?.score >= 60 && (
              <Link
                to={`/delayed-assessment?module=${encodeURIComponent(moduleKey)}`}
                className="secondary-btn"
              >
                Delayed Assessment
              </Link>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default AdditionalModule;
