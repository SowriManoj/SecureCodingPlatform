import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../../components/Navbar";

function Retention() {
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRetention = async () => {
      const email = localStorage.getItem("userEmail");

      const params = new URLSearchParams(
        location.search
      );

      const moduleSlug =
        params.get("module") ||
        location.state?.module ||
        "authentication-authorization";

      if (!email) {
        setError(
          "User information not found. Please login again."
        );
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/retention-analysis/?email=${encodeURIComponent(
            email
          )}&module=${encodeURIComponent(moduleSlug)}`
        );

        const result = await response.json();

        if (!response.ok) {
          setError(
            result.error ||
              result.message ||
              "Unable to load retention analysis."
          );

          setLoading(false);
          return;
        }

        setData(result);
      } catch (err) {
        console.error(
          "Retention error:",
          err
        );

        setError(
          "Unable to connect to the Django server. Make sure the backend is running."
        );
      }

      setLoading(false);
    };

    fetchRetention();
  }, [location.search, location.state]);

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="page">
        <Navbar />

        <main className="container">

          <div className="card">

            <h2>
              Loading Retention Analysis...
            </h2>

            <p>
              Please wait while your assessment
              results are being analyzed.
            </p>

          </div>

        </main>
      </div>
    );
  }

  // --------------------------------------------------
  // ERROR
  // --------------------------------------------------

  if (error) {
    return (
      <div className="page">
        <Navbar />

        <main className="container">

          <div className="card">

            <h2>
              Unable to Load Retention Data
            </h2>

            <p>{error}</p>

            <div className="module-actions">

              <button
                className="primary-btn"
                onClick={() =>
                  navigate("/dashboard")
                }
              >
                Back to Dashboard
              </button>

            </div>

          </div>

        </main>
      </div>
    );
  }

  // --------------------------------------------------
  // RETENTION RESULT
  // --------------------------------------------------

  return (
    <div className="page">

      <Navbar />

      <main className="container">

        {/* PAGE HEADER */}

        <div className="module-header">

          <h1>
            Retention Analysis
          </h1>

          <p className="page-description">
            Comparison between immediate and delayed
            assessment performance to measure retained
            secure-coding capability.
          </p>

        </div>

        {/* RESULT CARD */}

        {data && (
          <div className="card retention-card">

            {/* COURSE TITLE */}

            <h2>
              {data.course_title ||
                "Authentication & Authorization"}
            </h2>

            {/* SCORE SUMMARY */}

            <div className="retention-summary">

              {/* IMMEDIATE */}

              <div className="retention-box">

                <span className="retention-label">
                  Immediate Score
                </span>

                <strong>
                  {data.immediate_score}%
                </strong>

              </div>

              {/* DELAYED */}

              <div className="retention-box">

                <span className="retention-label">
                  Delayed Score
                </span>

                <strong>
                  {data.delayed_score}%
                </strong>

              </div>

              {/* PERFORMANCE CHANGE */}

              <div className="retention-box">

                <span className="retention-label">
                  Performance Change
                </span>

                <strong>
                  {data.performance_change > 0
                    ? "+"
                    : ""}
                  {data.performance_change} pp
                </strong>

              </div>

              {/* RETENTION */}

              <div className="retention-box highlight">

                <span className="retention-label">
                  Retained Capability
                </span>

                <strong>
                  {data.retention_percentage}%
                </strong>

              </div>

            </div>

            {/* EXPLANATION */}

            <div className="retention-explanation">

              <h3>
                Retention Result
              </h3>

              <p>
                The delayed assessment score was
                compared with the corresponding
                immediate assessment score to measure
                retained secure-coding capability.
              </p>

              <p>
                <strong>
                  Immediate Assessment:
                </strong>{" "}
                {data.immediate_score}%
              </p>

              <p>
                <strong>
                  Delayed Assessment:
                </strong>{" "}
                {data.delayed_score}%
              </p>

              <p>
                <strong>
                  Performance Change:
                </strong>{" "}
                {data.performance_change > 0
                  ? "+"
                  : ""}
                {data.performance_change} percentage
                points
              </p>

              <p>
                <strong>
                  Retained Capability:
                </strong>{" "}
                {data.retention_percentage}%
              </p>

            </div>

            {/* ACTIONS */}

            <div className="module-actions">

              <button
                className="primary-btn"
                onClick={() =>
                  navigate(
                    `/certificate?module=${encodeURIComponent(
                      data.course_slug ||
                        "authentication-authorization"
                    )}`
                  )
                }
              >
                View Certificate →
              </button>

            </div>

          </div>
        )}

      </main>

    </div>
  );
}

export default Retention;