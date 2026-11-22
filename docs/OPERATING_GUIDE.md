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
