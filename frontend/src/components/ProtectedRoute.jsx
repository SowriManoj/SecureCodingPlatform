import { Navigate, useLocation } from "react-router-dom";
import FoundationAccessGuard from "./FoundationAccessGuard";
import {
  hasCompletedModuleVideo,
  hasPassedModuleLab,
  hasPassedModuleCheck,
} from "../services/moduleProgress";

const MODULE_ROUTE_RULES = [
  { path: "/sql-injection-intro", slug: "sql-injection", stage: "intro" },
  { path: "/xss-intro", slug: "cross-site-scripting", stage: "intro" },
  { path: "/input-validation-intro", slug: "input-validation", stage: "intro" },
  { path: "/authentication-intro", slug: "authentication-authorization", stage: "intro" },
  { path: "/authentication-learning-check", slug: "authentication-authorization", stage: "learning-check" },
  { path: "/sql-injection", slug: "sql-injection", stage: "exercise" },
  { path: "/xss", slug: "cross-site-scripting", stage: "exercise" },
  { path: "/input-validation", slug: "input-validation", stage: "exercise" },
  { path: "/authentication-exercise", slug: "authentication-authorization", stage: "exercise" },
  { path: "/sql-assessment", slug: "sql-injection", stage: "assessment" },
  { path: "/sql-assessment-result", slug: "sql-injection", stage: "assessment" },
  { path: "/xss-assessment", slug: "cross-site-scripting", stage: "assessment" },
  { path: "/xss-assessment-result", slug: "cross-site-scripting", stage: "assessment" },
  { path: "/input-validation-assessment", slug: "input-validation", stage: "assessment" },
  { path: "/input-validation-assessment-result", slug: "input-validation", stage: "assessment" },
  { path: "/authentication-assessment", slug: "authentication-authorization", stage: "assessment" },
  { path: "/authentication-assessment-result", slug: "authentication-authorization", stage: "assessment" },
];

function ProtectedRoute({ children }) {
  const location = useLocation();
  const isLoggedIn = localStorage.getItem("isLoggedIn");

  if (isLoggedIn !== "true") {
    return <Navigate to="/" replace />;
  }

  if (
    location.pathname === "/foundation/assessment" &&
    !hasCompletedModuleVideo("foundation")
  ) {
    return <Navigate to="/foundation" replace />;
  }

  const foundationRequired =
    location.pathname === "/training" ||
    location.pathname.startsWith("/sql-") ||
    location.pathname.startsWith("/xss") ||
    location.pathname.startsWith("/input-validation") ||
    location.pathname.startsWith("/authentication-") ||
    location.pathname === "/authentication-exercise" ||
    location.pathname === "/exercise" ||
    location.pathname === "/assessment" ||
    location.pathname.startsWith("/module/") ||
    location.pathname.startsWith("/delayed-assessment");

  const moduleRoute = MODULE_ROUTE_RULES.find((route) => route.path === location.pathname);
  const additionalModule = location.pathname.match(/^\/module\/([^/]+)\/([^/]+)$/);
  const additionalRoute = additionalModule
    ? {
        slug: additionalModule[1],
        stage: ["intro", "learning-check"].includes(additionalModule[2])
          ? "intro"
          : ["assessment", "result"].includes(additionalModule[2])
            ? "assessment"
            : "exercise",
      }
    : null;
  const requiredRoute = moduleRoute || additionalRoute;

  if (requiredRoute) {
    if (!hasCompletedModuleVideo(requiredRoute.slug)) {
      return <Navigate to="/training" replace />;
    }

    if (
      ["exercise", "assessment"].includes(requiredRoute.stage) &&
      !hasPassedModuleCheck(requiredRoute.slug)
    ) {
      const learningCheckPath = requiredRoute.slug === "insecure-file-handling" ||
        requiredRoute.slug === "security-misconfiguration"
        ? `/module/${requiredRoute.slug}/learning-check`
        : MODULE_ROUTE_RULES.find((route) => route.slug === requiredRoute.slug && route.stage === "intro")?.path;
      return <Navigate to={learningCheckPath || "/training"} replace />;
    }

    if (requiredRoute.stage === "assessment" && !hasPassedModuleLab(requiredRoute.slug)) {
      const exercisePath = MODULE_ROUTE_RULES.find(
        (route) => route.slug === requiredRoute.slug && route.stage === "exercise"
      )?.path || `/module/${requiredRoute.slug}/exercise`;
      return <Navigate to={exercisePath} replace />;
    }
  }

  const content = foundationRequired
    ? <FoundationAccessGuard>{children}</FoundationAccessGuard>
    : children;
  return content;
}

export default ProtectedRoute;