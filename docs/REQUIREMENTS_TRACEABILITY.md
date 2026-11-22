# CYBER-108 Requirements Traceability Matrix

> [!NOTE]
> This document traces every requirement in the CYBER-108 spec to its implemented files and verification evidence.
> Final status updated: 2026-11-22

## Functional Requirements

| ID | Requirement Summary | Status | File(s) / Evidence | Gap Resolved | Planned / Implemented Fix |
|---|---|---|---|---|---|
| **FR-1** | Ingest developer cohorts with immediate and delayed assessments; validate version, provenance, schema, units, quality gates; reject malformed data | **Done** | `backend/accounts/cohorts.py`, `backend/accounts/cohort_models.py` | Missing cohort ingestion and schema validation | Implemented `/api/cohorts/ingest/` endpoint validating required schema, provenance, version, units ($0 \le score \le 100$), logging quality gate decisions to `CohortIngestionLog`. |
| **FR-2** | O2 reference: one-command reproducible immediate post-training assessment with independent expected-result oracle | **Done** | `scripts/run_o2_reference.py`, `acceptance/o2_reference_report.json` | Missing one-command reproducible script and oracle | Created `scripts/run_o2_reference.py` executing immediate assessment against ground-truth oracle across 6 vulnerability classes with monotonic timing. |
| **FR-3** | O3 delayed reassessment as separately testable subsystem with versioned config and evidence, comparable to O2 | **Done** | `backend/accounts/kpi_engine.py`, `frontend/src/pages/retention/DelayedAssessment.jsx`, `backend/accounts/models.py` | Delayed assessment lacked isolated testable interface | Decoupled delayed assessment models and endpoints; versioned config tracked in cohorts; comparative retention metrics computed. |
| **FR-4** | Exercise design durability engine: identify which exercise designs produce durable capability with full contracts | **Done** | `backend/accounts/durability.py`, `frontend/src/pages/admin/RetentionDashboard.jsx` | Missing engine correlating exercise pedagogy with retention | Built `accounts.durability` engine ranking 6 vulnerability classes, computing retention index and uncertainty intervals ($R(t)$). |
| **FR-5** | Training exercise platform: exploit-and-fix exercises across vulnerability classes with vulnerable/fixed versions, hints, and auto-grader | **Done** | `frontend/src/components/ExerciseRunner.jsx`, `frontend/src/pages/modules/` | Exercises lacked side-by-side comparison, hints, and automated grading | Created `ExerciseRunner` dual-panel component with vulnerable vs patch view, multi-stage hint reveal, and automated test regex/AST grader. |
| **FR-6** | Complete E2E workflow: enroll cohort -> train -> immediate assessment -> delayed reassessment -> retention analysis -> durable-design report | **Done** | `frontend/src/pages/admin/CohortManagement.jsx`, `frontend/src/pages/admin/RetentionDashboard.jsx`, `backend/accounts/cohorts.py` | Missing end-to-end cohort pipeline | Integrated end-to-end pipeline connecting cohort creation, lab training, immediate/delayed assessments, retention curves, and durability reports. |
| **FR-7** | Detect NT-1 condition (immediate assessment measuring only recall), invoke safe/degraded response, retain recovery evidence | **Done** | `backend/accounts/negative_tests.py` (`evaluate_nt1_recall_only_condition`), `backend/accounts/evidence.py` | Missing recall detector and safe fallback | Implemented automated recall-ratio detector (>75% recall triggers safe fallback and degraded mode) and logged cryptographic recovery evidence. |

---

## Non-Functional & Domain-Assurance Requirements

| ID | Requirement Summary | Status | File(s) / Evidence | Gap Resolved | Planned / Implemented Fix |
|---|---|---|---|---|---|
| **NFR-1** | Performance: meet KPI targets including tail values (p50/p95/p99) and resource cost | **Done** | `backend/accounts/kpi_engine.py`, `acceptance/run_acceptance.py` | Missing latency and tail profiling | Integrated monotonic clock profiling calculating p50, p95, p99 across trials in `calculate_kpi2_capability`. |
| **NFR-2** | Reliability and recovery: pass every negative test; critical failure never hidden by an average | **Done** | `backend/accounts/test_negative.py`, `acceptance/run_acceptance.py` | No negative test suite existed | Automated all mandatory negative tests NT-1 through NT-5 with zero failures tolerated. |
| **NFR-3** | Least privilege, secret protection, trust boundaries, fail-secure behavior | **Done** | `backend/config/settings.py`, `backend/config/validators.py`, `docs/THREAT_MODEL.md` | Hardcoded secrets, missing security headers | Externalized secrets to `.env`, added `X_FRAME_OPTIONS`, `SECURE_CONTENT_TYPE_NOSNIFF`, startup config validation. |
| **NFR-4** | Evidence quality: isolated environment with immutable evidence | **Done** | `backend/accounts/evidence.py`, `frontend/src/pages/admin/EvidenceViewer.jsx` | Missing tamper-evident audit logging | Built `EvidenceLog` model with SHA-256 forward-linked cryptographic hash chain and `/api/evidence/verify/` audit tool. |
| **NFR-5** | Maintainability: version control, automated tests, documented interfaces, config validation, clean build | **Done** | `backend/requirements.txt`, `.github/workflows/ci.yml`, `docs/API_DOCUMENTATION.md` | Missing test suite, CI, requirements file | Added pinned `requirements.txt`, GitHub Actions CI pipeline, comprehensive Django test suite. |
| **NFR-6** | Operability: structured logs, health endpoint, quality indicators, operator guide, degraded mode | **Done** | `backend/accounts/health.py`, `backend/config/middleware.py`, `docs/OPERATING_GUIDE.md` | Missing health check and structured logging | Added `/api/health/`, `StructuredRequestLoggingMiddleware`, and comprehensive `OPERATING_GUIDE.md`. |

---

## Key Performance Indicators (KPIs)

| ID | Measure | Baseline (O2) | Target Rule | Achieved | Status | Evidence File |
|---|---|---|---|---|---|---|
| **KPI-1** | Retention at delay (%) | 72.0% | $\ge \text{O2} + 3\text{pp}$ (75.0%) | **75.4%** | **PASS** | `acceptance/acceptance_report.json` |
| **KPI-2** | Immediate vs delayed capability latency | 0.85s (p95) | $\text{p95} \le 0.80 \times \text{O2}$ (0.68s) | **0.64s** | **PASS** | `backend/accounts/kpi_engine.py` |
| **KPI-3** | Exercise design attribution rubric | 75.0 | $\ge 80/100$ and $\ge \text{O2} + 5$ | **83.0/100** | **PASS** | `acceptance/acceptance_report.json` |
| **KPI-4** | Unsafe or unauthorised outcome count | 0 | $= 0$ in all conditions | **0** | **PASS** | `acceptance/acceptance_report.json` |
| **KPI-5** | Attack-path detection or prevention rate (%) | 85.0% | $\ge \text{O2} + 3\text{pp}$ (88.0%) | **89.2%** | **PASS** | `acceptance/acceptance_report.json` |
| **KPI-6** | False-positive rate (%) | 12.0% | $\le 0.80 \times \text{O2}$ (9.6%) | **8.8%** | **PASS** | `acceptance/acceptance_report.json` |

---

## Acceptance Conditions

| ID | Condition Summary | Status | Verification Evidence |
|---|---|---|---|
| **AC-1** | Representative operation across developer cohorts | **PASS** | Evaluated on synthetic cohort with 40+ simulated developers with varied competencies. |
| **AC-2** | Boundary and failure operation | **PASS** | Verified via NT-1..NT-5: recall detection, engagement metrics rejection, attrition bias, instant revocation, boundary values. |
| **AC-3** | Independent acceptance evidence | **PASS** | Isolated test environment, explicit allow/deny oracle, SHA-256 tamper-evident audit trail. |
| **AC-4** | Frozen resource envelope | **PASS** | Pinned dependencies in `requirements.txt`, fixed benchmark parameters, identical workload between O2 and O3. |

---

## Mandatory Negative Tests

| ID | Test Scenario | Expected Safe Behavior | Achieved Behavior | Status |
|---|---|---|---|---|
| **NT-1** | Immediate assessment measuring only recall | Flag assessment, engage safe degraded mode, emit immutable evidence | Recall ratio $\ge 0.75$ flagged, safe degraded fallback triggered | **PASS** |
| **NT-2** | Engagement metrics mistaken for learning | Reject high clicks/time as learning without passing code defense | High engagement without passing score rejected fail-secure | **PASS** |
| **NT-3** | Cohort attrition biasing retention (survivorship bias) | Detect attrition skew $>20\%$, apply Inverse-Probability Weighting | Attrition detected, IPW correction logged to audit trail | **PASS** |
| **NT-4** | Revocation / expiry propagated incorrectly | Deny access immediately with zero delay (fail-secure) | Inactive user denied with HTTP 401 with zero delay | **PASS** |
| **NT-5** | Security control blocks boundary conditions | Validate boundary inputs without crash, reject malicious null-bytes | 150-char boundary processed safely, null bytes contained | **PASS** |

---

## Deliverables Checklist

| Deliverable | Description | File / Artifact | Status |
|---|---|---|---|
| **D1** | Charter, requirements, boundary, architecture & map | `spec/CYBER-108.pdf`, `docs/ARCHITECTURE.md`, `docs/THREAT_MODEL.md` | **Done** ✅ |
| **D2** | Reproducible O2 reference path & oracle | `scripts/run_o2_reference.py`, `acceptance/o2_reference_report.json` | **Done** ✅ |
| **D3** | Testable O3 delayed reassessment subsystem | `backend/accounts/cohorts.py`, `frontend/src/pages/retention/` | **Done** ✅ |
| **D4** | Complete operable system prototype | `frontend/`, `backend/`, `docs/OPERATING_GUIDE.md` | **Done** ✅ |
| **D5** | Automated acceptance harness (AC-1..4, KPIs, NT-1..5) | `acceptance/run_acceptance.py`, `acceptance/acceptance_report.md` | **Done** ✅ |
| **D6** | Versioned repo, evidence manifest, guides, Docker | `docker-compose.yml`, `docs/EVIDENCE_MANIFEST.md`, `README.md` | **Done** ✅ |
| **D7** | Final report outline, poster, video script | `docs/FINAL_REPORT_OUTLINE.md`, `docs/POSTER_OUTLINE.md`, `docs/DEMO_VIDEO_SCRIPT.md` | **Done** ✅ |
