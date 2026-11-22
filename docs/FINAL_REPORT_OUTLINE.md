# CYBER-108 Capstone Final Report Outline

> **Note on Academic Honesty:** This document provides the structural outline for the final capstone thesis/paper. In accordance with the honesty rule, experimental results shown below reference the verified synthetic benchmark environment until live human cohort data is collected.

## 1. Title and Abstract
- **Title:** Hands-On Secure Coding Training Measured on Retained Capability
- **Authors & Affiliation:** KL University, Department of Computer Science & Engineering
- **Abstract:** Motivation, problem of rapid knowledge decay in traditional cyber training, proposed longitudinal evaluation architecture, summary of O2 vs O3 findings, and durable exercise design principles.

## 2. Introduction & Problem Statement
- The gap in current application security education: measuring engagement instead of persistent capability.
- The deadline scenario: how software developers revert to vulnerable coding habits months after training.
- Research Objectives: O1 (Problem validation), O2 (Immediate reference), O3 (Delayed reassessment), O4 (Durability engine), O5 (Independent acceptance).

## 3. Related Work & Background
- OWASP Secure Coding Dojo and traditional CTF models.
- Cognitive psychology of learning: Ebbinghaus forgetting curve, spaced retrieval, and hands-on perturbation.
- Limitations of short-term multiple-choice pre/post testing.

## 4. System Architecture & Methodology
- Architectural overview (Presentation, Application, Persistence, Evidence layers).
- Decoupling immediate post-training assessments (O2) from delayed assessments (O3).
- Exercise Design Durability Engine: correlating pedagogy models (exploit-then-fix vs lecture) with retention.
- Cryptographic non-repudiation: SHA-256 hash-chained audit logging.

## 5. Experimental Setup & Protocol
- Cohort ingestion protocol and schema quality gates (FR-1).
- Pinned resource envelope and independent oracle design.
- Synthetic cohort generator specifications (seed=42, forgetting parameters, selective attrition model).

## 6. Evaluation & Results
- **O2 Reference Baseline:** Immediate competency across 6 vulnerability classes.
- **O3 Longitudinal Reassessment:** Observed decay curves across 3-month intervals.
- **KPI Analysis:** Detailed verification table for KPI-1 through KPI-6.
- **Durability Rankings:** Pedagogical analysis of why exploit-then-patch patterns exhibit superior durability.

## 7. Mandatory Negative Testing & Threat Validation
- NT-1: Safe degradation under recall-only assessments.
- NT-2: Rejection of false engagement metrics.
- NT-3: Correction of survivorship bias via Inverse-Probability Weighting (IPW).
- NT-4: Fail-secure revocation propagation.
- NT-5: Boundary condition handling.

## 8. Limitations & Future Work
- Distinguishing synthetic simulator results from live human developer trials.
- Planned campus cohort study at KL University.

## 9. Conclusion & Recommendations
- Summary of findings, final gate acceptance statement, and architectural contributions.
