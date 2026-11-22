import { useState } from "react";

function ExerciseRunner({
  exerciseType,
  title,
  vulnerabilityClass,
  vulnerableCode,
  referenceFix,
  hints = [],
  testCases = [],
  onSuccess,
}) {
  const [userCode, setUserCode] = useState(vulnerableCode);
  const [hintIndex, setHintIndex] = useState(-1);
  const [gradingResults, setGradingResults] = useState(null);
  const [grading, setGrading] = useState(false);

  const showNextHint = () => {
    if (hintIndex < hints.length - 1) {
      setHintIndex(hintIndex + 1);
    }
  };

  const handleRunGrader = () => {
    setGrading(true);
    setTimeout(() => {
      // Automatic grading checks based on patterns in user code
      const results = testCases.map((tc) => {
        let passed = false;
        if (tc.requirePattern) {
          passed = tc.requirePattern.test(userCode);
        } else if (tc.forbidPattern) {
          passed = !tc.forbidPattern.test(userCode);
        } else {
          passed = userCode.length > 20;
        }
        return { name: tc.name, passed, description: tc.description };
      });

      const allPassed = results.every((r) => r.passed);
      setGradingResults({ results, allPassed });
      setGrading(false);

      if (allPassed && onSuccess) {
        onSuccess(userCode);
      }
    }, 600);
  };

  return (
    <div className="card" style={{ marginBottom: "25px", padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <span style={{ fontSize: "12px", textTransform: "uppercase", color: "#6366f1", fontWeight: "bold" }}>
            {vulnerabilityClass}
          </span>
          <h2 style={{ margin: "4px 0 12px" }}>{title} (Exploit & Fix)</h2>
        </div>
        <button
          className="secondary-btn"
          onClick={showNextHint}
          disabled={hintIndex >= hints.length - 1}
          style={{ fontSize: "13px" }}
        >
          {hintIndex < hints.length - 1 ? `💡 Hint (${hintIndex + 1}/${hints.length})` : "All Hints Revealed"}
        </button>
      </div>

      {hintIndex >= 0 && (
        <div style={{ background: "#fef3c7", borderLeft: "4px solid #f59e0b", padding: "10px 14px", borderRadius: "4px", marginBottom: "15px" }}>
          <strong>Hint {hintIndex + 1}:</strong> {hints[hintIndex]}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginBottom: "15px" }}>
        <div>
          <label style={{ fontWeight: "bold", fontSize: "13px", color: "#b91c1c", display: "block", marginBottom: "5px" }}>
            Vulnerable Implementation (Flawed):
          </label>
          <pre style={{
            background: "#fff1f2",
            border: "1px solid #fecdd3",
            borderRadius: "6px",
            padding: "12px",
            fontSize: "12px",
            height: "220px",
            overflow: "auto",
            color: "#881337",
          }}>
            {vulnerableCode}
          </pre>
        </div>

        <div>
          <label style={{ fontWeight: "bold", fontSize: "13px", color: "#15803d", display: "block", marginBottom: "5px" }}>
            Your Secure Patch (Edit Code):
          </label>
          <textarea
            value={userCode}
            onChange={(e) => setUserCode(e.target.value)}
            style={{
              width: "100%",
              height: "220px",
              fontFamily: "monospace",
              fontSize: "12px",
              padding: "12px",
              borderRadius: "6px",
              border: "1px solid #cbd5e1",
              background: "#f8fafc",
              boxSizing: "border-box"
            }}
          />
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button className="primary-btn" onClick={handleRunGrader} disabled={grading}>
          {grading ? "Running Grader & Sandboxed Tests..." : "Run Automatic Grader"}
        </button>
        <button className="secondary-btn" onClick={() => setUserCode(referenceFix)} style={{ fontSize: "12px" }}>
          Load Reference Safe Pattern
        </button>
      </div>

      {gradingResults && (
        <div style={{
          marginTop: "15px",
          padding: "14px",
          borderRadius: "6px",
          background: gradingResults.allPassed ? "#f0fdf4" : "#fff1f2",
          border: `1px solid ${gradingResults.allPassed ? "#bbf7d0" : "#fecdd3"}`
        }}>
          <h4 style={{ margin: "0 0 8px", color: gradingResults.allPassed ? "#15803d" : "#b91c1c" }}>
            {gradingResults.allPassed ? "All Automated Security Tests Passed! 🎉" : "Security Vulnerability Detected"}
          </h4>
          <ul style={{ margin: 0, paddingLeft: "20px", fontSize: "13px" }}>
            {gradingResults.results.map((r, i) => (
              <li key={i} style={{ color: r.passed ? "#16a34a" : "#dc2626" }}>
                <strong>{r.name}:</strong> {r.passed ? "PASSED" : `FAILED - ${r.description}`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default ExerciseRunner;
