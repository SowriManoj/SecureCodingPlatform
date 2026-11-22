
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function Training() {
  const modules = [
    {
      number: 1,
      title: "SQL Injection",
      description:
        "Understand SQL injection vulnerabilities and learn how parameterized queries can help prevent them.",
      resource: "SQL Injection and Parameterized Queries",
      videoUrl:
        "https://www.youtube.com/watch?v=cx6Xs3F_1Uc",
      link: "/sql-injection-intro",
      available: true,
    },
    {
      number: 2,
      title: "Cross-Site Scripting",
      description:
        "Learn how improper handling of user input can lead to XSS vulnerabilities and how safe output handling can reduce the risk.",
      resource: "Cross-Site Scripting and Safe Output Handling",
      videoUrl:
        "https://www.youtube.com/watch?v=cbmBDiR6WaY",
      link: "/xss-intro",
      available: true,
    },
    {
      number: 3,
      title: "Input Validation",
      description:
        "Learn how validating user input helps prevent unexpected and potentially unsafe data from entering an application.",
      resource: "Input Validation and Secure Data Handling",
      videoUrl:
        "https://www.youtube.com/watch?v=WKse40yc8XA",
      link: "/input-validation-intro",
      available: true,
    },
    {
      number: 4,
      title: "Authentication & Authorization",
      description:
        "Understand secure user authentication and authorization practices for protecting application resources.",
      resource: "Authentication, Authorization and Access Control",
      videoUrl:
        "https://www.youtube.com/watch?v=fbSVgC8nGz4",
      link: "/authentication-intro",
      available: true,
    },
    {
      number: 5,
      title: "Insecure File Handling",
      description:
        "Learn how unsafe file uploads and file operations can introduce security vulnerabilities.",
      resource: "Secure File Upload and File Handling",
      videoUrl:
        "https://www.youtube.com/results?search_query=OWASP+secure+file+upload+handling+tutorial",
      link: "/insecure-file-handling-intro",
      available: true,
    },
    {
      number: 6,
      title: "Security Misconfiguration",
      description:
        "Understand common security configuration problems and how secure configuration practices reduce risk.",
      resource: "Secure Configuration and Deployment",
      videoUrl:
        "https://www.youtube.com/watch?v=LOu-TmLB4QQ",
      available: false,
    },
  ];

  return (
    <div className="page">
      <Navbar />

      <main className="container">
        <div className="module-header">
          <h1>Training Modules</h1>

          <p className="page-description">
            Learn secure coding concepts through explanations,
            learning resources, and hands-on exercises.
          </p>
        </div>

        <div className="training-modules">
          {modules.map((module) => (
            <div
              className="card training-module-card"
              key={module.number}
            >
              <h2>
                Module {module.number}: {module.title}
              </h2>

              <p>{module.description}</p>

              <div className="module-status">
                {module.available ? "Available" : "Coming Soon"}
              </div>

              <div className="learning-resource">
                <h3>Learning Resource</h3>

                <p>{module.resource}</p>

                {module.available && (
                  <a
                    href={module.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="primary-btn"
                    style={{
                      display: "inline-block",
                      textDecoration: "none",
                    }}
                  >
                    ▶ Watch Video
                  </a>
                )}
              </div>

              {module.available ? (
                <div className="module-actions">
                  <Link
                    to={module.link}
                    className="primary-btn"
                  >
                    Continue to Module
                  </Link>
                </div>
              ) : (
                <div className="module-actions">
                  <button className="card-btn" disabled>
                    Module Under Development
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default Training;
