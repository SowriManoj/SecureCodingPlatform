import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";

function Results() {
  const email = localStorage.getItem("userEmail");

  const modules = [
    {
      slug: "sql-injection",
      name: "SQL Injection",
    },
    {
      slug: "cross-site-scripting",
      name: "Cross-Site Scripting",
    },
    {
      slug: "input-validation",
      name: "Input Validation",
    },
    {
      slug: "authentication-authorization",
      name: "Authentication & Authorization",
    },
    {
      slug: "insecure-file-handling",
      name: "Insecure File Handling",
    },
    {
      slug: "security-misconfiguration",
      name: "Security Misconfiguration",
    },
  ];

  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!email) {
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      const resultData = {};

      for (const module of modules) {
        try {
          const response = await fetch(
            `http://127.0.0.1:8000/api/latest-assessment/?email=${encodeURIComponent(
              email
            )}&module=${encodeURIComponent(
              module.slug
            )}&assessment_type=intermediate`
          );

          const data = await response.json();

          if (response.ok) {
            resultData[module.slug] = data;
          }
        } catch (error) {
          console.error(
            `Unable to load ${module.name} result`,
            error
          );
        }
      }

      setResults(resultData);
      setLoading(false);
    };

    fetchResults();
  }, [email]);

  return (
    <div className="page">
      <Navbar />

      <main className="container">

        <div className="module-header">
          <h1>Progress & Results</h1>

          <p className="page-description">
            View your assessment performance, training progress
            and retained capability results.
          </p>
        </div>

        {loading ? (
          <div className="card">
            <h2>Loading Results...</h2>
            <p>
              Please wait while your training results are loaded.
            </p>
          </div>
        ) : (
          <div className="results-list">

            {modules.map((module) => {
              const result = results[module.slug];

              return (
                <div className="card result-card" key={module.slug}>

                  <h2>{module.name}</h2>

                  {!result ? (
                    <div>
                      <p className="result-status">
                        Not attempted
                      </p>

                      <p>
                        Complete the module assessment to
                        view your result here.
                      </p>
                    </div>
                  ) : (
                    <div className="result-details">

                      <div className="result-row">
                        <span>Intermediate Assessment</span>
                        <strong>
                          {result.score}%
                        </strong>
                      </div>

                      <div className="result-row">
                        <span>Status</span>
                        <strong>Completed</strong>
                      </div>

                    </div>
                  )}

                </div>
              );
            })}

          </div>
        )}

      </main>
    </div>
  );
}

export default Results;