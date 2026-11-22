import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";

function BasicsIntro() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <Navbar />

      <main className="container">
        <div className="module-header">
          <h1>Cybersecurity & Secure Coding Basics</h1>

          <p className="page-description">
            Build the fundamental knowledge required before starting
            the hands-on secure coding training modules.
          </p>
        </div>

        <div className="card">
          <h2>About This Module</h2>

          <p>
            This foundation module introduces the basic concepts
            required for secure coding and cybersecurity.
          </p>

          <h2>Topics Covered</h2>

          <ul className="topic-list">
            <li>Cybersecurity fundamentals</li>
            <li>Vulnerabilities, threats and risks</li>
            <li>CIA Triad</li>
            <li>Trusted and untrusted data</li>
            <li>Authentication and authorization</li>
            <li>Secure coding principles</li>
          </ul>

          <h2>Learning Objective</h2>

          <p>
            Understand the basic security concepts required before
            starting the hands-on secure coding modules.
          </p>

          <div className="module-actions">
            <button
              className="primary-btn"
              onClick={() => navigate("/foundation/assessment")}
            >
              Start Learning Check
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default BasicsIntro;