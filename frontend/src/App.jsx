import "./App.css";


import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import { ThemeProvider } from "./context/ThemeContext";

// Public pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

// Main pages
import Dashboard from "./pages/Dashboard";
import Training from "./pages/Training";

// Route protection
import ProtectedRoute from "./components/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

// Foundation
import BasicsIntro from "./pages/foundation/BasicsIntro";
import BasicsAssessment from "./pages/foundation/BasicsAssessment";
import BasicsResult from "./pages/foundation/BasicsResult";

// SQL Injection
import SQLInjectionIntro from "./pages/modules/SQLInjection/Intro";
import SQLInjectionExercise from "./pages/modules/SQLInjection/Exercise";
import SQLAssessment from "./pages/modules/SQLInjection/Assessment";
import SQLAssessmentResult from "./pages/modules/SQLInjection/Result";

// XSS
import XSSIntro from "./pages/modules/XSS/Intro";
import XSSExercise from "./pages/modules/XSS/Exercise";
import XSSAssessment from "./pages/modules/XSS/Assessment";
import XSSAssessmentResult from "./pages/modules/XSS/Result";

// Input Validation
import InputValidationIntro from "./pages/modules/InputValidation/Intro";
import InputValidationExercise from "./pages/modules/InputValidation/Exercise";
import InputValidationAssessment from "./pages/modules/InputValidation/Assessment";
import InputValidationAssessmentResult from "./pages/modules/InputValidation/Result";

//Authentication & Authorization
import AuthenticationIntro from "./pages/modules/Authentication/Intro";
import AuthenticationAssessment from "./pages/modules/Authentication/Assessment";
import AuthenticationExercise from "./pages/modules/Authentication/Exercise";
import AuthenticationIntermediateAssessment from "./pages/modules/Authentication/IntermediateAssessment";
import AuthenticateResult from "./pages/modules/Authentication/Result";


// Retention
import DelayedAssessment from "./pages/retention/DelayedAssessment";
import DelayedRetention from "./pages/retention/DelayedRetention";
import Retention from "./pages/retention/Retention";

// Legacy pages - kept temporarily
import Exercise from "./pages/legacy/Exercise";
import Assessment from "./pages/legacy/Assessment";
import Results from "./pages/legacy/Results";

// Admin pages
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminModules from "./pages/admin/AdminModules";
import AdminExercises from "./pages/admin/AdminExercises";
import AdminAssessments from "./pages/admin/AdminAssessments";
import AdminRetention from "./pages/admin/AdminRetention";
import AdminReports from "./pages/admin/AdminReports";
import CohortManagement from "./pages/admin/CohortManagement";
import KPIDashboard from "./pages/admin/KPIDashboard";
import RetentionDashboard from "./pages/admin/RetentionDashboard";
import EvidenceViewer from "./pages/admin/EvidenceViewer";
import AcceptanceStatus from "./pages/admin/AcceptanceStatus";
import InstructorDashboard from "./pages/instructor/InstructorDashboard";
import DeveloperProfile from "./pages/DeveloperProfile";
import AdditionalModule from "./pages/modules/AdditionalModule";

// Cerificate page
import Certificate from "./pages/Certificate";

function App() {
  return (
    <ThemeProvider>
    <BrowserRouter>
      <Routes>

        {/* ==================== PUBLIC PAGES ==================== */}

        <Route path="/" element={<Login />} />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />


        {/* ==================== STUDENT PAGES ==================== */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/training"
          element={
            <ProtectedRoute>
              <Training />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <DeveloperProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/module/:moduleKey/:stage"
          element={
            <ProtectedRoute>
              <AdditionalModule />
            </ProtectedRoute>
          }
        />


        {/* ==================== FOUNDATION ==================== */}

        <Route
          path="/foundation"
          element={
            <ProtectedRoute>
              <BasicsIntro />
            </ProtectedRoute>
          }
        />

        <Route
          path="/foundation/assessment"
          element={
            <ProtectedRoute>
              <BasicsAssessment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/foundation/result"
          element={
            <ProtectedRoute>
              <BasicsResult />
            </ProtectedRoute>
          }
        />


        {/* ==================== SQL INJECTION ==================== */}

        <Route
          path="/sql-injection-intro"
          element={
            <ProtectedRoute>
              <SQLInjectionIntro />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sql-injection"
          element={
            <ProtectedRoute>
              <SQLInjectionExercise />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sql-assessment"
          element={
            <ProtectedRoute>
              <SQLAssessment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sql-assessment-result"
          element={
            <ProtectedRoute>
              <SQLAssessmentResult />
            </ProtectedRoute>
          }
        />


        {/* ==================== XSS ==================== */}

        <Route
          path="/xss-intro"
          element={
            <ProtectedRoute>
              <XSSIntro />
            </ProtectedRoute>
          }
        />

        <Route
          path="/xss"
          element={
            <ProtectedRoute>
              <XSSExercise />
            </ProtectedRoute>
          }
        />

        <Route
          path="/xss-assessment"
          element={
            <ProtectedRoute>
              <XSSAssessment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/xss-assessment-result"
          element={
            <ProtectedRoute>
              <XSSAssessmentResult />
            </ProtectedRoute>
          }
        />


        {/* ==================== INPUT VALIDATION ==================== */}

        <Route
          path="/input-validation-intro"
          element={
            <ProtectedRoute>
              <InputValidationIntro />
            </ProtectedRoute>
          }
        />

        <Route
          path="/input-validation"
          element={
            <ProtectedRoute>
              <InputValidationExercise />
            </ProtectedRoute>
          }
        />

        <Route
          path="/input-validation-assessment"
          element={
            <ProtectedRoute>
              <InputValidationAssessment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/input-validation-assessment-result"
          element={
            <ProtectedRoute>
              <InputValidationAssessmentResult />
            </ProtectedRoute>
          }
        />

        {/* ==================== Authentication & Authorization==================== */}
        <Route
          path="/authentication-intro"
          element={
            <ProtectedRoute>
              <AuthenticationIntro />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/authentication-learning-check"
          element={
            <ProtectedRoute>
              <AuthenticationAssessment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/authentication-exercise"
          element={
            <ProtectedRoute>
              <AuthenticationExercise />
            </ProtectedRoute>
          }
        />

        <Route
          path="/authentication-assessment"
          element={
            <ProtectedRoute>
              <AuthenticationIntermediateAssessment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/authentication-assessment-result"
          element={
            <ProtectedRoute>
              <AuthenticateResult />
            </ProtectedRoute>
          }
        />


        {/* ==================== RETENTION ==================== */}

        <Route
          path="/delayed-assessment"
          element={
            <ProtectedRoute>
              <DelayedRetention />
            </ProtectedRoute>
          }
        />

        <Route
          path="/delayed-assessment/quiz"
          element={
            <ProtectedRoute>
              <DelayedAssessment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/retention"
          element={
            <ProtectedRoute>
              <Retention />
            </ProtectedRoute>
          }
        />


        {/* ==================== LEGACY ==================== */}

        {/* Kept temporarily while we transition to the new module flow */}

        <Route
          path="/exercise"
          element={
            <ProtectedRoute>
              <Exercise />
            </ProtectedRoute>
          }
        />

        <Route
          path="/assessment"
          element={
            <ProtectedRoute>
              <Assessment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/results"
          element={
            <ProtectedRoute>
              <Results />
            </ProtectedRoute>
          }
        />

        {/* ==================== CERTIFICATE ==================== */}

        <Route
          path="/certificate"
          element={
            <ProtectedRoute>
              <Certificate />
            </ProtectedRoute>
          }
        />

        {/* ==================== ADMIN ==================== */}

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        <Route
          path="/admin/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <AdminProtectedRoute>
              <AdminUsers />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/modules"
          element={
            <AdminProtectedRoute>
              <AdminModules />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/exercises"
          element={
            <AdminProtectedRoute>
              <AdminExercises />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/assessments"
          element={
            <AdminProtectedRoute>
              <AdminAssessments />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/retention"
          element={
            <AdminProtectedRoute>
              <AdminRetention />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/reports"
          element={
            <AdminProtectedRoute>
              <AdminReports />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/cohorts"
          element={
            <AdminProtectedRoute>
              <CohortManagement />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/kpi"
          element={
            <AdminProtectedRoute>
              <KPIDashboard />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/retention-dashboard"
          element={
            <AdminProtectedRoute>
              <RetentionDashboard />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/evidence"
          element={
            <AdminProtectedRoute>
              <EvidenceViewer />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/acceptance"
          element={
            <AdminProtectedRoute>
              <AcceptanceStatus />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/instructor"
          element={
            <ProtectedRoute>
              <InstructorDashboard />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;