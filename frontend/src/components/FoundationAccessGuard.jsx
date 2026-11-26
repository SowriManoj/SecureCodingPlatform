import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

function FoundationAccessGuard({ children }) {
  const [access, setAccess] = useState(() => (
    localStorage.getItem("userEmail")
      ? { status: "loading" }
      : { status: "error", message: "Sign in again to check your foundation progress." }
  ));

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
          throw new Error(data.error || data.message || "Unable to verify foundation completion.");
        }
        if (!Array.isArray(data)) {
          throw new Error("The server returned an invalid course progress response.");
        }
        const completed = data.some(
          (course) => course.course_type === "foundation" && course.learning_check_passed
        );
        if (active) setAccess({ status: completed ? "allowed" : "required" });
      })
      .catch((error) => {
        if (active) setAccess({ status: "error", message: error.message });
      });

    return () => {
      active = false;
    };
  }, []);

  if (access.status === "loading") {
    return <main className="container"><div className="card">Checking your foundation progress...</div></main>;
  }
  if (access.status === "required") {
    return <Navigate to="/foundation" replace />;
  }
  if (access.status === "error") {
    return <main className="container"><div className="card" role="alert">{access.message}</div></main>;
  }

  return children;
}

export default FoundationAccessGuard;
