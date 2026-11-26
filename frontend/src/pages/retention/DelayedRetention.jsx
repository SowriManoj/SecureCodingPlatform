import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../../components/Navbar";

const moduleOrder = [
  "sql-injection",
  "cross-site-scripting",
  "input-validation",
  "authentication-authorization",
  "insecure-file-handling",
  "security-misconfiguration",
];

function DelayedRetention() {
  const location = useLocation();
  const requestedModule = new URLSearchParams(location.search).get("module");
  const [progress, setProgress] = useState(() => (
    localStorage.getItem("userEmail")
      ? { status: "loading", courses: [] }
      : {
          status: "error",
          courses: [],
          message: "User information not found. Please sign in again.",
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
          throw new Error(data.error || data.message || "Unable to load course progress.");
        }
        if (!Array.isArray(data)) {
          throw new Error("The server returned an invalid course progress response.");
        }
        if (active) setProgress({ status: "ready", courses: data });
      })
      .catch((error) => {
        if (active) {
          setProgress({ status: "error", courses: [], message: error.message });
        }
      });

    return () => {
      active = false;
    };
  }, [retry]);

  const coursesBySlug = Object.fromEntries(
    progress.courses.map((course) => [course.slug, course])
  );
  const moduleCourses = moduleOrder
    .map((slug) => coursesBySlug[slug])
    .filter(Boolean);
  const selectedCourse = coursesBySlug[requestedModule];
  const selectedIndex = moduleOrder.indexOf(requestedModule);
  const nextCourse = selectedIndex >= 0
    ? coursesBySlug[moduleOrder[selectedIndex + 1]]
    : null;

  const getCourseStatus = (course) => {
    if (course.delayed_completed) return "Completed";
    if (course.delayed_assessment_unlocked) return "Available";
    if (!course.module_completed) return "Locked · Complete the final assessment first";
    if (nextCourseFor(course.slug)) {
      return `Locked · Complete ${nextCourseFor(course.slug).title} first`;
    }
    return "Locked";
  };

  function nextCourseFor(slug) {
    const index = moduleOrder.indexOf(slug);
    return index >= 0 ? coursesBySlug[moduleOrder[index + 1]] : null;
  }

  return (
    <div className="page">
      <Navbar />
      <main className="container">
        <div className="module-header">
          <h1>Delayed Retention Assessment (O3)</h1>
          <p className="page-description">
            Delayed assessments unlock after you pass the next course’s final assessment.
            The final course unlocks after its own final assessment.
          </p>
        </div>

        {progress.status === "loading" && <p role="status">Loading delayed-assessment availability...</p>}
        {progress.status === "error" && (
          <p role="alert">
            {progress.message}{" "}
            <button className="secondary-btn" onClick={() => setRetry((current) => current + 1)}>
              Try again
            </button>
          </p>
        )}

        {progress.status === "ready" && requestedModule && !selectedCourse && (
          <div className="card" role="alert">
            <h2>Course not found</h2>
            <p>This course does not have a delayed assessment.</p>
            <Link to="/training" className="primary-btn">Return to Training</Link>
          </div>
        )}

        {progress.status === "ready" && selectedCourse && (
          <section className="card">
            <h2>{selectedCourse.title}</h2>
            <p>
              Status: <strong>{getCourseStatus(selectedCourse)}</strong>
            </p>

            {selectedCourse.delayed_assessment_unlocked ? (
              selectedCourse.delayed_completed ? (
                <Link
                  to={`/delayed-assessment/quiz?module=${encodeURIComponent(selectedCourse.slug)}`}
                  className="primary-btn"
                >
                  Retake Delayed Assessment
                </Link>
              ) : (
                <Link
                  to={`/delayed-assessment/quiz?module=${encodeURIComponent(selectedCourse.slug)}`}
                  className="primary-btn"
                >
                  Start Delayed Assessment
                </Link>
              )
            ) : (
              <>
                <p>
                  {selectedCourse.module_completed
                    ? nextCourse
                      ? `Complete ${nextCourse.title} to unlock this delayed assessment.`
                      : "Complete this course's final assessment to unlock its delayed assessment."
                    : "Pass this course's final assessment before taking its delayed assessment."}
                </p>
                <Link to="/training" className="primary-btn">
                  {selectedCourse.module_completed ? "Continue to Next Module" : "Continue to Module"}
                </Link>
              </>
            )}
          </section>
        )}

        {progress.status === "ready" && (
          <section>
            <h2>Course Delayed Assessments</h2>
            <div className="cards">
              {moduleCourses.map((course) => (
                <div className="card" key={course.slug}>
                  <h3>{course.title}</h3>
                  <p>
                    Status: <strong>{getCourseStatus(course)}</strong>
                  </p>
                  <Link
                    to={`/delayed-assessment?module=${encodeURIComponent(course.slug)}`}
                    className="card-btn"
                  >
                    {course.delayed_assessment_unlocked
                      ? "Open Delayed Assessment"
                      : "View Delayed Assessment"}
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default DelayedRetention;
