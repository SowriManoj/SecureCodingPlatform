"""
Immutable Hash-Chained Evidence Logger for CYBER-108 (NFR-4, AC-3, FR-7).
Implements append-only, cryptographic hash-chained audit trails.
"""
import hashlib
import json
import time
from django.db import models

class EvidenceLog(models.Model):
    event_type = models.CharField(max_length=100)
    event_data = models.JSONField(default=dict)
    timestamp = models.FloatField(default=time.time)
    actor_email = models.CharField(max_length=150, blank=True, default="system")
    previous_hash = models.CharField(max_length=64, default="GENESIS")
    current_hash = models.CharField(max_length=64)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return f"[{self.event_type}] {self.current_hash[:8]} by {self.actor_email}"

def log_evidence(event_type: str, event_data: dict, actor_email: str = "system") -> EvidenceLog:
    """
    Append an immutable, hash-chained record to the audit log.
    current_hash = SHA-256(previous_hash + event_type + canonical_json(event_data) + timestamp + actor_email)
    """
    last_log = EvidenceLog.objects.order_by("-id").first()
    prev_hash = last_log.current_hash if last_log else "GENESIS_CYBER108_EVIDENCE_ROOT"
    
    current_time = time.time()
    serialized_payload = json.dumps(event_data, sort_keys=True)
    
    hash_input = f"{prev_hash}|{event_type}|{serialized_payload}|{current_time}|{actor_email}"
    curr_hash = hashlib.sha256(hash_input.encode("utf-8")).hexdigest()
    
    record = EvidenceLog.objects.create(
        event_type=event_type,
        event_data=event_data,
        timestamp=current_time,
        actor_email=actor_email,
        previous_hash=prev_hash,
        current_hash=curr_hash,
    )
    return record

def verify_evidence_chain() -> dict:
    """
    Verify the integrity of all evidence logs from root to tip.
    Returns validation status, total count, and any broken links.
    """
    records = list(EvidenceLog.objects.order_by("id"))
    if not records:
        return {"valid": True, "count": 0, "broken_at": None}

    expected_prev = "GENESIS_CYBER108_EVIDENCE_ROOT"
    for r in records:
        if r.previous_hash != expected_prev:
            return {"valid": False, "count": len(records), "broken_at": r.id, "reason": "Previous hash mismatch"}
        
        serialized_payload = json.dumps(r.event_data, sort_keys=True)
        hash_input = f"{r.previous_hash}|{r.event_type}|{serialized_payload}|{r.timestamp}|{r.actor_email}"
        recalculated = hashlib.sha256(hash_input.encode("utf-8")).hexdigest()
        if recalculated != r.current_hash:
            return {"valid": False, "count": len(records), "broken_at": r.id, "reason": "Hash content tampered"}
        
        expected_prev = r.current_hash

    return {"valid": True, "count": len(records), "tip_hash": expected_prev}
