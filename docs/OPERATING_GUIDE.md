# CYBER-108 Operating & Recovery Guide (NFR-6)

## 1. System Requirements & Prerequisites
- **Operating System:** Windows 10/11, macOS, or Linux
- **Python:** 3.12 or later
- **Node.js:** 20.x or later (with npm 10+)
- **Docker:** (Optional) Docker Desktop 4.x+ with Compose v2

---

## 2. Configuration Parameters (.env)
| Parameter | Default Value | Description |
|---|---|---|
| `SECRET_KEY` | *(64-char string)* | Django cryptographic signing key. Must be overridden in production. |
| `DEBUG` | `True` (dev) / `False` (prod) | Enables Django interactive debug pages. |
| `ALLOWED_HOSTS` | `localhost,127.0.0.1` | Host/domain names that this Django site can serve. |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Allowed frontend web application origins. |
| `DEGRADED_MODE` | `False` | When `True`, system engages safe fallback mode (FR-7). |

---

## 3. Standard Operating Procedures (SOP)

### Starting the System
1. **Backend:**
   ```powershell
   cd backend
   .\venv\Scripts\activate
   python manage.py runserver 127.0.0.1:8000
   ```
2. **Frontend:**
   ```powershell
   cd frontend
   npm run dev
   ```

### Health & Quality Verification
Query the health endpoint:
```powershell
curl http://localhost:8000/api/health/
```
Expected response:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "canonical_id": "CYBER-108",
  "database": "healthy",
  "degraded_mode": false,
  "quality_indicators": {
    "input_validation": "enforced",
    "evidence_hash_chain": "active"
  }
}
```

### Developer Learning Flow
1. Sign in or register as a developer.
2. In Foundation Track, watch the [Cybersecurity Basics video](https://youtu.be/ey4dXseAODE) before opening the foundation learning check. The video must be played through to its end, with at least 90% of its timeline watched.
3. Pass the foundation learning check with at least 60% to unlock the six secure-coding labs. Foundation progress is stored in the backend.
4. After signing out and signing in again, learners who passed can continue to the labs without repeating the foundation prerequisite. Learners who have not passed are returned to Foundation Track when they try to open a lab or its route directly.
5. In Training Modules, learners must play at least 90% of each embedded lesson and reach its end before the module button is enabled. Each module then requires a 60% learning-check score before its coding exercise is accessible. All lab test cases must pass before the related assessment can be opened; failed tests keep the assessment locked, including when its URL is entered directly. A score of at least 60% is required to complete the module assessment; lower scores require a retake.
6. Returning learners resume each module at its next unfinished step: learning check, coding exercise, or assessment. In-progress coding drafts are saved in the same browser for that learner; a passing assessment marks the module completed.
7. Each module and the Delayed Retention Assessment (O3) page list that course's delayed assessment. It remains locked until the learner passes the next module's final assessment; the last module unlocks after its own final assessment. Selecting a locked option opens O3 with the lock reason and a Continue to Next Module action. The API also rejects delayed submissions until the course is unlocked.

---

## 4. Degraded Mode & Recovery Procedures (NFR-2, NFR-6)

### Triggering Degraded Mode (NT-1 / Incident Containment)
Set in `backend/.env`:
```env
DEGRADED_MODE=True
```
Restart server. The `/api/health/` endpoint will report `"degraded_mode": true`. The system will reject non-critical cohort operations and require manual instructor verification for score submissions.

### Audit Chain Recovery
If the hash chain reports corruption via `/api/evidence/verify/`:
1. Inspect the record flagged at `broken_at`.
2. Compare the previous hash against the preceding log entry.
3. If an unauthorized edit took place in the database, restore from the last verified daily SQLite snapshot:
   ```powershell
   cp backend/backups/db_verified.sqlite3 backend/db.sqlite3
   ```
4. Re-run `python acceptance/run_acceptance.py` to confirm zero integrity errors.
