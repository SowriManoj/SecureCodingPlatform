
import { useNavigate } from "react-router-dom";
import Navbar from "../../../components/Navbar";

function AuthenticationIntro() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <Navbar />

      <main className="container">
        <div className="module-header">
          <h1>Authentication & Authorization</h1>

          <p className="page-description">
            Learn how secure authentication and authorization
            help protect users, resources and application functionality.
          </p>
        </div>

        <div className="card">
          <h2>About This Module</h2>

          <p>
            This module introduces secure practices for verifying
            user identity and controlling access to application resources.
          </p>

          <h2>Topics Covered</h2>

          <ul className="topic-list">
            <li>Authentication and authorization</li>
            <li>Identity verification</li>
            <li>Access control</li>
            <li>Password security</li>
            <li>Session security</li>
            <li>Least privilege</li>
          </ul>

          {/* Video Lesson */}
          <h2>Video Lesson</h2>

          <p>
            Watch this video to understand modern authentication
            concepts and identity verification.
          </p>

          <div style={{
            position: "relative",
            width: "100%",
            paddingBottom: "56.25%",
            height: 0,
            overflow: "hidden",
            borderRadius: "10px",
            marginBottom: "25px"
          }}>
            <iframe
              src="https://www.youtube-nocookie.com/embed/fbSVgC8nGz4"
              title="Modern Authentication Basics"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                border: 0
              }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>

          <h2>Learning Objective</h2>

          <p>
            Understand the difference between authentication and
            authorization and apply secure access-control practices.
          </p>

          <div className="module-actions">
            <button
              className="primary-btn"
              onClick={() =>
                navigate("/authentication-learning-check")
              }
            >
              Start Learning Check
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AuthenticationIntro;
