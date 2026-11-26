# CYBER-108 REST API Documentation

Base URL: `http://localhost:8000/api`

---

## 1. Authentication & Learner Profile
- **`POST /api/register/`**
  - Payload: `{"name": "string", "email": "string", "password": "string"}`
  - Responses: `201 Created`, `400 Bad Request`
- **`POST /api/login/`**
  - Payload: `{"email": "string", "password": "string"}`
  - Responses: `200 OK`, `401 Unauthorized`
- **`GET /api/profile/?email={email}`**
  - Returns learner name, email, college, role, and joined date.

---

## 2. Courses & Exercises
- **`GET /api/courses/`**
  - Returns all active security training modules (SQL Injection, XSS, Input Validation, Authentication, etc.).
- **`GET /api/course-progress/?email={email}`**
  - Returns module locking status, completion state, learning-check score, attempt state, and pass state. `module_completed` is true once the learner has a saved passing intermediate assessment (60% or higher). `delayed_assessment_unlocked` becomes true after the learner passes that course's final assessment and the next course's final assessment; the last course requires only its own pass. `delayed_completed` indicates whether a delayed result has been saved.
  - Secure-coding modules remain locked until the learner's foundation learning check passes (60% or higher). The saved pass persists across sign-outs and later logins.
- **`POST /api/save-exercise/`**
  - Records hands-on lab patch attempt and automated test results.

---

## 3. Assessments & Longitudinal Retention
- **`POST /api/save-assessment/`**
  - Payload: `{"email": "...", "module": "...", "assessment_type": "intermediate|delayed", "score": 85, "total_questions": 5}`
  - Records immediate post-training (O2) or delayed retention (O3) assessment.
  - Delayed submissions are rejected with HTTP 403 until `delayed_assessment_unlocked` is true.
  - Foundation checks use `module: "foundation"` and `assessment_type: "learning_check"`; `score` is a percentage from 0 to 100 and `total_questions` records the question count.
- **`GET /api/latest-assessment/?email={email}&module={slug}&assessment_type={type}`**
  - Retrieves the most recent assessment score for a user on a given module.
- **`GET /api/retention-analysis/?email={email}&module={slug}`**
  - Computes retained capability percentage:
    $$\text{Retention} = \min\left(100, \frac{\text{Delayed Score}}{\text{Immediate Score}} \times 100\right)$$
  - Returns immediate score, delayed score, and score difference.

---

## 4. Cohort Management (FR-1, FR-6)
- **`GET /api/cohorts/`**
  - Returns list of developer cohorts with participant counts and synthetic tags.
- **`POST /api/cohorts/create/`**
  - Payload: `{"name": "...", "description": "...", "version": "v1.0"}`
- **`POST /api/cohorts/ingest/` (FR-1 Quality Gate)**
  - Ingests bulk cohort data with schema and score validation ($0 \le score \le 100$).
  - Rejects malformed, unversioned, or unprovenanced data with HTTP 400.

---

## 5. Engines, KPIs & Evidence (FR-4, NFR-4)
- **`GET /api/kpi/report/?cohort_id={id}`**
  - Evaluates all KPI contracts (KPI-1..KPI-6) against the O2 reference.
- **`GET /api/durability/report/`**
  - Returns ranked exercise design durability metrics across 6 vulnerability classes.
- **`GET /api/evidence/`**
  - Returns immutable SHA-256 hash-chained audit log records.
- **`POST /api/evidence/verify/`**
  - Recalculates and verifies chain integrity from genesis root to tip.
- **`GET /api/health/`**
  - Returns system operational health, DB connectivity, and degraded mode status.
