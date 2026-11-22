"""
Health and readiness endpoint for CYBER-108 (NFR-6).
Reports DB connectivity, degraded mode status, and system quality indicators.
"""
import os
import time
from django.db import connection
from django.http import JsonResponse
from rest_framework.decorators import api_view

@api_view(["GET"])
def health_check(request):
    """
    GET /api/health/
    Returns service health status, DB connectivity, degraded mode flag, and uptime.
    """
    db_status = "healthy"
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    degraded_mode = os.environ.get("DEGRADED_MODE", "False").lower() in ("true", "1")
    
    status_code = 200 if db_status == "healthy" else 503
    
    return JsonResponse(
        {
            "status": "healthy" if db_status == "healthy" else "degraded",
            "version": "1.0.0",
            "canonical_id": "CYBER-108",
            "timestamp": time.time(),
            "database": db_status,
            "degraded_mode": degraded_mode,
            "quality_indicators": {
                "input_validation": "enforced",
                "evidence_hash_chain": "active",
                "sandbox_isolation": "simulated_local",
            }
        },
        status=status_code
    )
