
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import YouTubeLesson from "../components/YouTubeLesson";
import {
  hasCompletedModuleVideo,
  hasPassedModuleCheck,
  hasPassedModuleLab,
  markModuleVideoCompleted,
} from "../services/moduleProgress";

const modules = [
    {
      number: 1,
      slug: "sql-injection",
      title: "SQL Injection",
      description:
        "Understand SQL injection vulnerabilities and learn how parameterized queries can help prevent them.",
      resource: "SQL Injection and Parameterized Queries",
      videoId: "cx6Xs3F_1Uc",
      videoUrl:
        "https://www.youtube.com/watch?v=cx6Xs3F_1Uc",
      link: "/sql-injection-intro",
      exerciseLink: "/sql-injection",
      assessmentLink: "/sql-assessment",
      available: true,
    },
    {
      number: 2,
      slug: "cross-site-scripting",
      title: "Cross-Site Scripting",
      description:
        "Learn how improper handling of user input can lead to XSS vulnerabilities and how safe output handling can reduce the risk.",
      resource: "Cross-Site Scripting and Safe Output Handling",
      videoId: "cbmBDiR6WaY",
      videoUrl:
        "https://www.youtube.com/watch?v=cbmBDiR6WaY",
      link: "/xss-intro",
      exerciseLink: "/xss",
      assessmentLink: "/xss-assessment",
      available: true,
    },
    {
      number: 3,
      slug: "input-validation",
      title: "Input Validation",
      description:
        "Learn how validating user input helps prevent unexpected and potentially unsafe data from entering an application.",
      resource: "Input Validation and Secure Data Handling",
      videoId: "WKse40yc8XA",
      videoUrl:
        "https://www.youtube.com/watch?v=WKse40yc8XA",
      link: "/input-validation-intro",
      exerciseLink: "/input-validation",
      assessmentLink: "/input-validation-assessment",
      available: true,
    },
    {
      number: 4,
      slug: "authentication-authorization",
      title: "Authentication & Authorization",
      description:
        "Understand secure user authentication and authorization practices for protecting application resources.",
      resource: "Authentication, Authorization and Access Control",
      videoId: "fbSVgC8nGz4",
      videoUrl:
        "https://www.youtube.com/watch?v=fbSVgC8nGz4",
      link: "/authentication-intro",
      exerciseLink: "/authentication-exercise",
      assessmentLink: "/authentication-assessment",
      available: true,
    },
    {
      number: 5,
      slug: "insecure-file-handling",
      title: "OWASP Top 10 2025: Insecure Data Handling",
      description:
        "Explore cryptographic failures, injection risks, and software or data integrity failures.",
      resource: "OWASP Top 10 2025: Insecure Data Handling",
      videoId: "ux3VP8FS1-8",
      videoUrl:
        "https://youtu.be/ux3VP8FS1-8?si=3Cdv1jzcLnbYO2Fq",
      link: "/module/insecure-file-handling/intro",
      exerciseLink: "/module/insecure-file-handling/exercise",
      assessmentLink: "/module/insecure-file-handling/assessment",
      available: true,
    },
    {
      number: 6,
      slug: "security-misconfiguration",
      title: "Security Misconfiguration",
      description:
        "Understand common security configuration problems and how secure configuration practices reduce risk.",
      resource: "Secure Configuration and Deployment",
      videoId: "LOu-TmLB4QQ",
      videoUrl:
        "https://www.youtube.com/watch?v=LOu-TmLB4QQ",
      link: "/module/security-misconfiguration/intro",
      exerciseLink: "/module/security-misconfiguration/exercise",
      assessmentLink: "/module/security-misconfiguration/assessment",
      available: true,
    },
  ];

function getNextModuleStep(module) {
  if (!hasPassedModuleCheck(module.slug)) {
    return { path: module.link, label: "Continue to Learning Check" };
  }
  if (!hasPassedModuleLab(module.slug)) {
    return { path: module.exerciseLink, label: "Continue to Coding Exercise" };
  }
  return { path: module.assessmentLink, label: "Continue to Assessment" };
}

function Training() {
  const [completedVideos, setCompletedVideos] = useState(() => Object.fromEntries(
    modules.map((module) => [module.number, hasCompletedModuleVideo(module.slug)])
  ));
  const [completionStatus, setCompletionStatus] = useState(() => (
    localStorage.getItem("userEmail")
      ? { status: "loading", bySlug: {} }
      : {
          status: "error",
          bySlug: {},
          message: "Your account information is unavailable. Please sign in again.",
        }
  ));
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const email = localStorage.getItem("userEmail");

    if (!email) {
      return () => {
        active = false;
      };
    }

    fetch(`http://127.0.0.1:8000/api/course-progress/?email=${encodeURIComponent(email)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Unable to load module completion status.");
        }
        if (!Array.isArray(data)) {
          throw new Error("The server returned an invalid course progress response.");
        }

        const coursesBySlug = Object.fromEntries(
          data.map((course) => [course.slug, course])
        );
        const bySlug = Object.fromEntries(
          modules.map((module) => {
            const course = coursesBySlug[module.slug];
            return [
              module.slug,
              {
                completed: Boolean(course?.module_completed),
                delayedAssessmentUnlocked: Boolean(course?.delayed_assessment_unlocked),
                delayedAssessmentCompleted: Boolean(course?.delayed_completed),
              },
            ];
          })
        );
        if (active) setCompletionStatus({ status: "ready", bySlug });
      })
      .catch((error) => {
        if (active) {
          setCompletionStatus({
            status: "error",
            bySlug: {},
            message: error.message,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [retry]);

  const handleVideoCompletion = (module) => {
    markModuleVideoCompleted(module.slug, true);
    setCompletedVideos((previous) => ({
      ...previous,
      [module.number]: true,
    }));
  };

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
          {completionStatus.status === "loading" && (
            <p role="status">Loading your module completion status...</p>
          )}
          {completionStatus.status === "error" && (
            <p role="alert">
              {completionStatus.message}{" "}
              <button className="secondary-btn" onClick={() => setRetry((current) => current + 1)}>
                Try again
              </button>
            </p>
          )}
        </div>

        <div className="training-modules">
          {modules.map((module) => {
            const moduleProgress = completionStatus.bySlug[module.slug] || {};
            const completed = Boolean(moduleProgress.completed);
            const nextStep = getNextModuleStep(module);

            return (
            <div
              className="card training-module-card"
              key={module.number}
            >
              <h2>
                Module {module.number}: {module.title}
              </h2>

              <p>{module.description}</p>

              <div className={`module-status ${completed ? "completed" : ""}`}>
                {completionStatus.status === "loading"
                  ? "Checking completion..."
                  : completionStatus.status === "error"
                    ? "Status unavailable"
                    : completed
                      ? "Completed"
                      : module.available
                        ? "Available"
                        : "Coming Soon"}
              </div>

              <div className="learning-resource">
                <h3>Learning Resource</h3>

                <p>{module.resource}</p>

                {module.available && (
                  <YouTubeLesson
                    videoId={module.videoId}
                    title={module.resource}
                    completed={Boolean(completedVideos[module.number])}
                    onComplete={() => handleVideoCompletion(module)}
                  />
                )}
              </div>

              {module.available ? (
                <div className="module-actions">
                  {completionStatus.status !== "ready" ? (
                    <button className="primary-btn" disabled>
                      {completionStatus.status === "loading"
                        ? "Checking your progress..."
                        : "Progress unavailable"}
                    </button>
                  ) : completed ? (
                    <Link to={module.link} className="primary-btn">
                      Continue to Module
                    </Link>
                  ) : !completedVideos[module.number] ? (
                    <button className="primary-btn" disabled>
                      Complete the video to continue
                    </button>
                  ) : (
                    <Link to={nextStep.path} className="primary-btn">
                      {nextStep.label}
                    </Link>
                  )}
                  <Link
                    to={`/delayed-assessment?module=${encodeURIComponent(module.slug)}`}
                    className="secondary-btn"
                  >
                    {completionStatus.status === "ready" && moduleProgress.delayedAssessmentCompleted
                      ? "Review Delayed Assessment"
                      : completionStatus.status === "ready" && moduleProgress.delayedAssessmentUnlocked
                        ? "Delayed Assessment"
                        : completionStatus.status === "ready"
                          ? "Delayed Assessment (Locked)"
                          : "Delayed Assessment"}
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
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default Training;
