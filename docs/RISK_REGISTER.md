# CYBER-108 Risk Register

| Risk ID | Risk Description | Likelihood | Impact | Inherent Severity | Mitigation Implemented | Residual Severity | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| **RSK-01** | Assessment questions measure purely memorized recall rather than retained practical defense (NT-1). | High | High | **CRITICAL** | Built automated cognitive level analyzer in `negative_tests.py`; flags >75% recall ratio and forces safe degraded mode. | LOW | Evaluation Lead | **Mitigated** |
| **RSK-02** | Survivorship bias in cohorts due to selective dropout of low-performing developers (NT-3). | High | Medium | **HIGH** | Implemented attrition bias detector; calculates dropout rate and applies Inverse-Probability Weighting (IPW). | LOW | Study Design Lead | **Mitigated** |
| **RSK-03** | Engagement metrics (time spent, clicks) mistaken as evidence of secure coding learning (NT-2). | Medium | High | **HIGH** | Strict decoupling: only passed vulnerability defense tests are recorded as retention evidence; engagement metrics alone are rejected. | LOW | Technical Reviewer | **Mitigated** |
| **RSK-04** | Accidental commit of production secrets or default `SECRET_KEY` in git repository. | Medium | High | **HIGH** | Startup configuration validation (`validate_configuration`) logs warnings if insecure key is used; `.gitignore` blocks `.env`. | LOW | DevOps / Security | **Mitigated** |
| **RSK-05** | Unauthorized tampering with historical evidence logs to falsify retention findings. | Low | Critical | **HIGH** | SHA-256 hash-chained cryptographic audit trail (`EvidenceLog`) with verified tip and genesis root. | LOW | Integrity Lead | **Mitigated** |
| **RSK-06** | Revoked user access continues due to token caching (NT-4). | Low | High | **MEDIUM** | Fail-secure user authentication: deactivation immediately revokes authentication and returns HTTP 401 with zero delay. | LOW | Security Engineer | **Mitigated** |
