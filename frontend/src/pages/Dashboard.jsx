import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function Dashboard() {
  const userName =
    localStorage.getItem("userName") || "User";

  return (
    <div className="page">

      <Navbar dashboard />

      <main className="container">

        <h1>Welcome, {userName}</h1>

        <p className="page-description">
          Continue your secure coding training and build
          practical cybersecurity skills through hands-on learning.
        </p>

        <div className="cards">

          {/* Foundation */}
          <div className="card">
            <h3>Cybersecurity & Secure Coding Basics</h3>

            <p>
              Learn the fundamental concepts of cybersecurity,
              secure coding, trusted data, authentication,
              authorization and security principles.
            </p>

            <Link
              to="/foundation"
              className="card-btn"
            >
              Start Foundation
            </Link>
          </div>


          {/* Training Modules */}
          <div className="card">
            <h3>Training Modules</h3>

            <p>
              Learn and practice secure coding through
              vulnerability-focused training modules such as
              SQL Injection, XSS and Input Validation.
            </p>

            <Link
              to="/training"
              className="card-btn"
            >
              View Training
            </Link>
          </div>


          {/* Progress */}
          <div className="card">
            <h3>Progress & Results</h3>

            <p>
              View your assessment performance, training
              progress and retained capability results.
            </p>

            <Link
              to="/results"
              className="card-btn"
            >
              View Progress
            </Link>
          </div>

        </div>

      </main>
    </div>
  );
}

export default Dashboard;