# CYBER-108 Threat Model & STRIDE Analysis

## 1. Trust Boundaries and System Assets
The system processes educational security exercises, student identities, assessment evaluations, and research metrics.

### Trust Boundaries:
1. **TB-1: Untrusted Web Client to API (Internet/LAN)**
   - Traffic crossing from developer/admin browser to Django REST Framework backend.
   - Guarded by CORS, input validation, role-based route guards, and CSRF/auth controls.
2. **TB-2: API Application to Persistence Layer**
   - Querying SQLite database through Django ORM parameterization.
3. **TB-3: Student Code Execution Sandbox**
   - Untrusted exploit/patch code submitted by developers.
   - Guarded by local sandboxed execution / pattern parsing; no live shell or host file access allowed.
4. **TB-4: Audit Log Integrity Boundary**
   - Guarded by SHA-256 forward-linked cryptographic hash chain.

---

## 2. STRIDE Threat Matrix

| STRIDE Category | Threat Description | Affected Component | Mitigation Implemented | Validation |
|---|---|---|---|---|
| **Spoofing** | Attacker impersonates an instructor or admin to alter cohort retention scores. | Authentication (`/api/login/`, `Profile.role`) | Role verification, session checks, and hashed passwords via Django PBKDF2. | `AuthAndProfileTests` |
| **Tampering** | Malicious participant alters delayed assessment score in transit to inflate retention. | Assessment Service (`/api/save-assessment/`) | Server-side percentage re-calculation, strict bounds checking ($0 \le score \le 100$), and immutable audit logging. | `AssessmentAndRetentionTests` |
| **Repudiation** | Instructor denies having approved an invalid cohort dataset or altering configurations. | Audit Log (`EvidenceLog`) | Append-only SHA-256 hash-chained log linking event type, actor, payload, and timestamp. | `verify_evidence_chain()` unit test |
| **Information Disclosure** | Leakage of production `SECRET_KEY` or database credentials in public repo. | Configuration (`settings.py`, `.env`) | All secrets externalized to `.env`, `.env.example` scrubbed, startup config validator flags insecure defaults. | `validate_configuration()` |
| **Denial of Service** | Malformed cohort JSON ingestion crashes backend or consumes memory. | Ingestion API (`/api/cohorts/ingest/`) | Strict JSON schema parsing, size/record count validation, fast fail-secure rejections. | `test_register_missing_fields`, `NT-5` |
| **Elevation of Privilege** | Normal developer calls admin endpoints (`/api/cohorts/create/`, `/api/kpi/`). | Admin Routing & DRF Views | Role-based check on user profile, frontend `AdminProtectedRoute` preventing route transition. | `NT-4` Immediate Revocation Test |

---

## 3. Residual Risks & Future Hardening
- **Local SQLite Sandbox:** SQLite is suitable for demo and capstone verification, but production multi-cohort deployment requires PostgreSQL with connection pooling.
- **Dockerized Code Isolation:** Exercises currently run in synthetic AST pattern validation; deploying in Kubernetes/gVisor isolated micro-vms is recommended for live multi-tenant execution.
