# CYBER-108 Architecture Decision Records & System Architecture

## 1. System Boundary and Charter
- **Canonical ID:** CYBER-108
- **Title:** Hands-On Secure Coding Training Measured on Retained Capability
- **Dominant Specialization:** Cybersecurity & Blockchain Systems
- **Core Premise:** Traditional secure coding instruction measures immediate engagement and recall, which decays rapidly. CYBER-108 establishes a longitudinal measurement framework where developer capability is assessed immediately after training (O2 reference) and systematically reassessed after multi-month delay intervals (O3 contribution) to determine which exercise designs produce durable secure coding habits (O4 integration).

## 2. Component Architecture

```mermaid
flowchart TD
    subgraph Client ["Presentation Layer (Vite + React)"]
        SPA["Single Page App"]
        ER["ExerciseRunner (Dual Pane)"]
        DASH["Dashboards (Retention, KPI, Evidence)"]
    end

    subgraph Service ["Application Layer (Django REST Framework)"]
        AUTH_SVC["Authentication & Profile Service"]
        COHORT_SVC["Cohort Management & Ingestion (FR-1)"]
        ASSESS_SVC["Assessment Evaluation Engine (FR-2, FR-3)"]
        DURABILITY_SVC["Exercise Durability Engine (FR-4)"]
        KPI_SVC["KPI & Acceptance Evaluator (AC-1..4, KPI-1..6)"]
        EVIDENCE_SVC["Cryptographic Logger (NFR-4)"]
    end

    subgraph Core ["Persistence & Integrity Layer"]
        ORM["Django ORM Models"]
        SQLITE[("SQLite3 Database")]
        CHAIN["SHA-256 Hash Chain"]
    end

    SPA --> AUTH_SVC
    ER --> ASSESS_SVC
    DASH --> KPI_SVC
    DASH --> DURABILITY_SVC
    DASH --> EVIDENCE_SVC
    COHORT_SVC --> ORM
    ASSESS_SVC --> ORM
    DURABILITY_SVC --> ORM
    KPI_SVC --> ORM
    EVIDENCE_SVC --> CHAIN
    ORM --> SQLITE
```

## 3. Key Architecture Decisions (ADRs)

### ADR-01: Decoupling Immediate (O2) and Delayed (O3) Evaluation Subsystems
- **Context:** The spec demands that O3 (delayed reassessment) be a separately testable subsystem with versioned configuration and evidence, comparable to O2 under the same resource envelope.
- **Decision:** Immediate post-training assessments are recorded as `intermediate` assessment records, while multi-month retention reassessments are recorded as `delayed` records. The `RetentionResult` model explicitly links both to calculate percentage retained capability and score differential without mutating original baseline records.

### ADR-02: Cryptographic Hash Chaining for Evidence Records (NFR-4)
- **Context:** NFR-4 requires all adversarial and evaluation logs to be immutable and tamper-evident.
- **Decision:** Implemented `EvidenceLog` with SHA-256 hash chaining:
  $$H_i = \text{SHA-256}(H_{i-1} \parallel \text{event\_type} \parallel \text{canonical\_json}(\text{data}) \parallel \text{timestamp} \parallel \text{actor})$$
  A dedicated endpoint `/api/evidence/verify/` re-evaluates the chain from the genesis root to verify non-repudiation.

### ADR-03: Quality Gates on Ingested Cohort Data (FR-1)
- **Context:** FR-1 requires validating version, provenance, schema, units, and quality gates before cohort data is ingested.
- **Decision:** `accounts.cohorts.ingest_cohort_data` validates top-level metadata (`version`, `provenance_source`, `provenance_date`, `schema_version`, `cohort_name`), validates all score units within $[0, 100]$, and creates a `CohortIngestionLog` audit entry. Malformed payloads are rejected fail-secure with HTTP 400.

### ADR-04: Graceful Degraded Mode Handling (FR-7 / NT-1)
- **Context:** When an immediate assessment tests only recall (NT-1), the system must contain the condition and engage a documented safe fallback.
- **Decision:** Detection of pure recall questions flags the assessment, prevents it from being used as a retention reference, and logs an immutable audit event while alerting instructors.
