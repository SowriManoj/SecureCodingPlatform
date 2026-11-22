# CYBER-108 Demonstration Video Script (5-Minute Walkthrough)

**Total Duration:** 5 minutes (300 seconds)  
**Presenter:** Project Lead / Engineer

---

### Scene 1: Introduction & Problem Statement (0:00 - 0:45)
- **Visual:** Title slide and problem diagram from `spec/CYBER-108.pdf`.
- **Narration:** *"Welcome to CYBER-108: Hands-On Secure Coding Training Measured on Retained Capability. The cybersecurity industry faces a critical problem: developers take security training, pass an immediate quiz, but months later under deadline, they introduce the exact same vulnerabilities. Engagement and immediate recall do not equal retained defensive capability. CYBER-108 solves this by tracking longitudinal retention."*

---

### Scene 2: System Architecture & Developer Flow (0:45 - 2:00)
- **Visual:** Screen recording of `http://localhost:5173/dashboard`.
- **Actions:**
  1. Log in as a developer.
  2. Navigate to `Training Modules` -> `SQL Injection`.
  3. Show dual-pane interactive exercise runner: vulnerable code on the left, developer patch on the right.
  4. Click `💡 Hint` to show the multi-tiered scaffolding hint system.
  5. Enter parameterized query patch and click `Run Automatic Grader`.
  6. Show immediate post-training assessment test (O2 Reference).

---

### Scene 3: Delayed Reassessment & Retention Engine (2:00 - 3:15)
- **Visual:** Navigate to `Delayed Assessment` -> `Retention Analysis`.
- **Actions:**
  1. Show how the delayed assessment evaluates applied defensive coding after a multi-month interval.
  2. Display the Retention Analysis card: Immediate (80%), Delayed (72%), Retained Capability (90%).
  3. Highlight that retention is measured empirically per developer.

---

### Scene 4: Instructor & Admin Portal (3:15 - 4:15)
- **Visual:** Switch to Admin Portal (`/admin/dashboard`).
- **Actions:**
  1. Open `Developer Cohorts`: demonstrate versioned JSON ingestion with strict quality gates (FR-1).
  2. Open `Durability Engine`: show rankings of exercise designs across 6 vulnerability classes (FR-4).
  3. Open `Audit Evidence`: demonstrate the SHA-256 hash-chained log and click `Verify Hash Chain Integrity` (NFR-4).
  4. Open `KPI Metrics`: show the 6 KPI targets verified against the O2 reference envelope.

---

### Scene 5: Acceptance Harness & Conclusion (4:15 - 5:00)
- **Visual:** Terminal showing execution of `python acceptance/run_acceptance.py`.
- **Actions:**
  1. Run the acceptance harness script.
  2. Show `Ran 18 tests in 10.6s ... OK`.
  3. Show final acceptance report generated (`PASS`).
  4. State honesty disclosure: results shown in this benchmark use a seeded synthetic simulator; real campus trials are scheduled.
- **Narration:** *"CYBER-108 provides a complete, reproducible, and verifiable engineering platform for durable secure coding capability. Thank you."*
