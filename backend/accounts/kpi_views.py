"""
KPI, Durability, and Evidence Views for CYBER-108 API (KPI-1..6, FR-4, NFR-4).
"""
from django.http import JsonResponse
from rest_framework.decorators import api_view
from .kpi_engine import run_all_kpis
from .durability import generate_durability_report
from .evidence import EvidenceLog, verify_evidence_chain
from .negative_tests import (
    evaluate_nt1_recall_only_condition,
    evaluate_nt2_engagement_mistaken_for_learning,
    evaluate_nt3_cohort_attrition_bias,
)

@api_view(["GET"])
def kpi_report_view(request):
    """GET /api/kpi/report/?cohort_id=<id> - Returns full KPI baseline vs achieved evaluation."""
    cohort_id = request.GET.get("cohort_id")
    if cohort_id:
        try:
            cohort_id = int(cohort_id)
        except ValueError:
            cohort_id = None

    report = run_all_kpis(cohort_id=cohort_id)
    return JsonResponse(report)

@api_view(["GET"])
def kpi_dashboard_view(request):
    """GET /api/kpi/dashboard/ - Summary metrics across all cohorts."""
    report = run_all_kpis()
    return JsonResponse({
        "overall_status": "PASS" if report["all_passed"] else "HOLD",
        "kpi_count": len(report["kpis"]),
        "passed_count": sum(1 for k in report["kpis"] if k["passed"]),
        "kpis": report["kpis"],
    })

@api_view(["GET"])
def durability_report_view(request):
    """GET /api/durability/report/ - Returns exercise design durability ranking and analysis."""
    cohort_id = request.GET.get("cohort_id")
    report = generate_durability_report(cohort_id=cohort_id)
    return JsonResponse(report)

@api_view(["GET"])
def evidence_list_view(request):
    """GET /api/evidence/ - List immutable evidence logs with hash chain verification."""
    limit = int(request.GET.get("limit", 100))
    logs = EvidenceLog.objects.all().order_by("-id")[:limit]
    
    chain_verification = verify_evidence_chain()
    
    entries = []
    for l in logs:
        entries.append({
            "id": l.id,
            "event_type": l.event_type,
            "event_data": l.event_data,
            "timestamp": l.timestamp,
            "actor_email": l.actor_email,
            "previous_hash": l.previous_hash,
            "current_hash": l.current_hash,
        })

    return JsonResponse({
        "chain_integrity": chain_verification,
        "count": len(entries),
        "logs": entries,
    })

@api_view(["POST"])
def verify_chain_view(request):
    """POST /api/evidence/verify/ - Recalculates and verifies SHA-256 chain from genesis."""
    verification = verify_evidence_chain()
    return JsonResponse(verification)
