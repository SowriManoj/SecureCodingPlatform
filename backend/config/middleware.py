"""
Structured request logging middleware for CYBER-108 (NFR-6).
Logs method, path, response status, duration, and client details in a structured format.
"""
import time
import logging
import json

logger = logging.getLogger("api_access")

class StructuredRequestLoggingMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start_time = time.monotonic()
        
        response = self.get_response(request)
        
        duration_ms = round((time.monotonic() - start_time) * 1000, 2)
        
        log_data = {
            "method": request.method,
            "path": request.path,
            "status_code": response.status_code,
            "duration_ms": duration_ms,
            "user": str(request.user) if hasattr(request, "user") else "anonymous",
            "remote_addr": request.META.get("REMOTE_ADDR"),
        }
        
        if response.status_code >= 400:
            logger.warning(json.dumps(log_data))
        else:
            logger.info(json.dumps(log_data))
            
        return response
