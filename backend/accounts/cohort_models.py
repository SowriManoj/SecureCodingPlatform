"""
Cohort and Longitudinal Ingestion Models for CYBER-108 (FR-1, FR-6).
Stores cohorts, membership, and ingestion quality audit records.
"""
from django.db import models
from django.contrib.auth.models import User

class Cohort(models.Model):
    name = models.CharField(max_length=150, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    training_config = models.JSONField(default=dict, blank=True)
    version = models.CharField(max_length=50, default="v1.0")
    is_active = models.BooleanField(default=True)
    is_synthetic = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.name} ({self.version})"

class CohortMember(models.Model):
    STATUS_CHOICES = [
        ("enrolled", "Enrolled"),
        ("in_training", "In Training"),
        ("immediate_assessed", "Immediate Assessed"),
        ("delayed_assessed", "Delayed Assessed"),
        ("completed", "Completed"),
        ("dropped", "Dropped"),
    ]

    cohort = models.ForeignKey(Cohort, on_delete=models.CASCADE, related_name="members")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="cohort_memberships")
    enrolled_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default="enrolled")

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["cohort", "user"], name="unique_cohort_user_membership")
        ]

    def __str__(self):
        return f"{self.user.username} in {self.cohort.name} [{self.status}]"

class CohortIngestionLog(models.Model):
    cohort = models.ForeignKey(Cohort, on_delete=models.CASCADE, related_name="ingestion_logs")
    ingested_at = models.DateTimeField(auto_now_add=True)
    source_url = models.CharField(max_length=255, blank=True)
    schema_version = models.CharField(max_length=50)
    provenance_date = models.CharField(max_length=50, blank=True)
    record_count = models.IntegerField(default=0)
    validation_status = models.CharField(max_length=30)  # ACCEPTED, REJECTED, SAFE_DEGRADED
    validation_errors = models.JSONField(default=list, blank=True)
    quality_gates_passed = models.BooleanField(default=False)

    def __str__(self):
        return f"Ingestion {self.cohort.name} @ {self.ingested_at} ({self.validation_status})"
