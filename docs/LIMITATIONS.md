# CYBER-108 Research Limitations & Residual Risks

In accordance with the Capstone Project Honesty Rule and scientific integrity principles, the following limitations and residual risks are documented:

## 1. Primary Evidence Limitations (Synthetic Cohorts)
- **Current Data State:** Real human developer cohort data tracking retention across 3-6 month intervals does not yet exist for this prototype.
- **Synthetic Simulator:** All cohort datasets in the repository were generated using a documented, deterministic simulator based on the **Ebbinghaus spaced-retrieval forgetting curve** ($R(t) = e^{-t/S}$) with a random seed ($42$).
- **Selective Attrition:** The simulator models realistic dropouts (10-15%) with survivorship skew, which is compensated for using Inverse-Probability Weighting (IPW).
- **Mandatory Next Step:** Before any empirical research claims are submitted to conferences (e.g., IEEE S&P, USENIX Security), a live randomized controlled trial with human student cohorts across multiple academic semesters must be completed.

## 2. Execution Environment & Sandboxing
- **Current Sandbox:** In this capstone prototype, client submissions are checked using AST/regular expression structural pattern analysis and unit assertions.
- **Production Requirement:** For multi-tenant public deployment, untrusted user code execution must run within ephemeral Docker/gVisor micro-containers with non-root privileges and strict resource quotas (memory, CPU, network isolation).

## 3. Database & Concurrency Envelope
- **Database Engine:** The platform is currently configured with SQLite for seamless single-command zero-dependency evaluation.
- **Production Scalability:** SQLite is limited to a single writer. For university-wide concurrent cohort examinations (e.g. 500+ simultaneous students), the database should be migrated to PostgreSQL.
