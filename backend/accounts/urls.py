from django.urls import path
from .views import (
    register,
    login,
    courses,
    course_progress,
    save_assessment,
    latest_assessment,
    retention_analysis,
    save_exercise_attempt,
    profile,
    certificates,
)
from .health import health_check
from .cohorts import (
    list_cohorts,
    create_cohort,
    cohort_detail,
    enroll_member,
    ingest_cohort_data,
)
from .kpi_views import (
    kpi_report_view,
    kpi_dashboard_view,
    durability_report_view,
    evidence_list_view,
    verify_chain_view,
)

urlpatterns = [
    # Core Student & Auth Routes
    path("register/", register),
    path("login/", login),
    path("courses/", courses),
    path("course-progress/", course_progress),
    path("save-assessment/", save_assessment),
    path("latest-assessment/", latest_assessment),
    path("retention-analysis/", retention_analysis),
    path("save-exercise/", save_exercise_attempt),
    path("profile/", profile),
    path("certificates/", certificates),

    # Health & System Readiness (NFR-6)
    path("health/", health_check),

    # Cohort Management & Quality Ingestion (FR-1, FR-6)
    path("cohorts/", list_cohorts),
    path("cohorts/create/", create_cohort),
    path("cohorts/<int:cohort_id>/", cohort_detail),
    path("cohorts/enroll/", enroll_member),
    path("cohorts/ingest/", ingest_cohort_data),

    # KPI & Acceptance Reporting (KPI-1..6, AC-1..4)
    path("kpi/report/", kpi_report_view),
    path("kpi/dashboard/", kpi_dashboard_view),

    # Exercise Design Durability Engine (FR-4)
    path("durability/report/", durability_report_view),

    # Hash-Chained Evidence Log & Verification (NFR-4, AC-3)
    path("evidence/", evidence_list_view),
    path("evidence/verify/", verify_chain_view),
]
