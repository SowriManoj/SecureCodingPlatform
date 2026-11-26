import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import YouTubeLesson from "../../components/YouTubeLesson";
import {
  hasCompletedModuleVideo,
  markModuleVideoCompleted,
} from "../../services/moduleProgress";

const FOUNDATION_VIDEO_ID = "ey4dXseAODE";

function BasicsIntro() {
  const navigate = useNavigate();
  const [videoCompleted, setVideoCompleted] = useState(
    () => hasCompletedModuleVideo("foundation")
  );
  const [status, setStatus] = useState(() => (
    localStorage.getItem("userEmail") ? "loading" : "error"
  ));
  const [error, setError] = useState(() => (
    localStorage.getItem("userEmail")
      ? ""
      : "Your account information is unavailable. Please sign in again."
  ));
  const [retry, setRetry] = useState(0);

  const handleVideoCompletion = () => {
    markModuleVideoCompleted("foundation", true);
    setVideoCompleted(true);
  };

  useEffect(() => {
    let active = true;
    const email = localStorage.getItem("userEmail");

    if (!email) return () => {
      active = false;
    };

    fetch(`http://127.0.0.1:8000/api/course-progress/?email=${encodeURIComponent(email)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Unable to verify your foundation progress.");
        }
        if (!Array.isArray(data)) {
          throw new Error("The server returned an invalid course progress response.");
        }

        const passed = data.some(
          (course) => course.course_type === "foundation" && course.learning_check_passed
        );
        if (active && passed) {
          navigate("/training", { replace: true });
        } else if (active) {
          setStatus("not-passed");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setStatus("error");
        }
      });

    return () => {
      active = false;
    };
  }, [navigate, retry]);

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
          {status === "loading" ? (
            <p>Checking your saved foundation result...</p>
          ) : status === "error" ? (
            <div role="alert">
              <p>{error}</p>
              <button className="secondary-btn" onClick={() => setRetry((current) => current + 1)}>
                Check Again
              </button>
            </div>
          ) : (
          <>
          <h2>Cybersecurity Basics Video (4:26)</h2>
          <p>
            Watch this short introduction before taking the foundation learning check.
          </p>
          <YouTubeLesson
            videoId={FOUNDATION_VIDEO_ID}
            title="Cybersecurity Basics Video"
            completed={videoCompleted}
            onComplete={handleVideoCompletion}
            continueLabel="foundation learning check"
          />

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
              disabled={!videoCompleted}
            >
              {videoCompleted
                ? "Start Foundation Assessment"
                : "Watch the video to unlock the assessment"}
            </button>
          </div>
          </>
          )}
        </div>
      </main>
    </div>
  );
}

export default BasicsIntro;