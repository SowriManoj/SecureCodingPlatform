# CYBER-108 Evidence Manifest Template (AC-3, Provenance Contract)

| Field | Entry / Specification |
|---|---|
| **Dataset Title** | Longitudinal Developer Cohort Retention Benchmark |
| **Canonical Identifier** | `CYBER108-SYNTH-COHORT-2026-V1` |
| **Source URL / Generator** | Internal Seeded Simulator: `scripts/run_o2_reference.py` / `accounts.synthetic_data` |
| **Access / Generation Date** | 2026-11-22 |
| **License / Permission** | Academic Capstone Charter - KL University (Internal Research Use) |
| **Owner / Custodian** | KL University Department of Computer Science & Engineering |
| **Record Identifiers** | Cohort Members: `m_001` through `m_050` (Seeded pseudorandom accounts) |
| **Exclusions** | Inactive participants excluded via simulated selective attrition |
| **Transformations Applied** | Ebbinghaus forgetting curve decay with parameter $S = 8.0 + (\text{score}/20)$ |
| **Configuration Parameters** | Random Seed: `42`, Delay: `3 months`, Baseline Trials: `40` |
| **Objective / KPI Utilizing Evidence** | `O2` (Immediate reference), `O3` (Delayed reassessment), `KPI-1`, `KPI-2`, `AC-1`, `AC-3` |
| **Acceptance Partition Reservation** | Partition `SEED_ACCEPTANCE_99` reserved exclusively for validation; never used for tuning |
