"""
Configuration validation module for CYBER-108 backend.
Validates environment settings at startup (NFR-5).
"""
import os
import sys
import logging

logger = logging.getLogger(__name__)

def validate_configuration():
    """
    Validate core configuration parameters at startup.
    Returns a dict with validation status and warnings/errors.
    """
    warnings = []
    errors = []

    secret_key = os.environ.get("SECRET_KEY", "")
    if not secret_key or "django-insecure" in secret_key or len(secret_key) < 32:
        warnings.append("SECRET_KEY is insecure, missing, or less than 32 characters.")

    debug = os.environ.get("DEBUG", "True").lower() in ("true", "1")
    if debug:
        warnings.append("DEBUG mode is enabled. Disable in production environments.")

    allowed_hosts = os.environ.get("ALLOWED_HOSTS", "")
    if not allowed_hosts:
        warnings.append("ALLOWED_HOSTS is not explicitly configured.")

    degraded_mode = os.environ.get("DEGRADED_MODE", "False").lower() in ("true", "1")
    if degraded_mode:
        warnings.append("System is running in DEGRADED MODE (NT-1/FR-7 fallback).")

    is_valid = len(errors) == 0
    if warnings:
        for w in warnings:
            logger.warning("[CONFIG VALIDATION WARNING] %s", w)
    
    return {
        "valid": is_valid,
        "warnings": warnings,
        "errors": errors,
        "degraded_mode": degraded_mode,
    }
