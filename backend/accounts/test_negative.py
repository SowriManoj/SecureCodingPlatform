"""
Automated Negative Tests for CYBER-108 (NT-1..NT-5).
Tests mandatory negative test scenarios with controlled fixtures and explicit assertions.
"""
from django.test import TestCase, Client
from django.contrib.auth.models import User
from .models import Course, AssessmentResult, CourseProgress, Profile
from .negative_tests import (
    evaluate_nt1_recall_only_condition,
    evaluate_nt2_engagement_mistaken_for_learning,
    evaluate_nt3_cohort_attrition_bias,
    evaluate_nt4_revocation_propagation,
    evaluate_nt5_boundary_security_control,
)
import json

class NegativeTestsSuite(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="nt_user@test.com", email="nt_user@test.com", password="pass")
        Profile.objects.create(user=self.user)
        self.course = Course.objects.create(
            title="Authentication & Authorization",
            slug="authentication-authorization",
            course_type="security"
        )

    def test_nt1_immediate_assessment_measuring_only_recall_flagged(self):
        """
        NT-1: Immediate assessment measuring only recall is flagged, and system falls back safely.
        """
        recall_questions = [
            {"id": 1, "cognitive_level": "recall", "q": "What does SQL stand for?"},
            {"id": 2, "cognitive_level": "recall", "q": "What port is HTTPS?"},
            {"id": 3, "cognitive_level": "recall", "q": "Name the OWASP Top 10."},
            {"id": 4, "cognitive_level": "recall", "q": "Define CIA triad."},
            {"id": 5, "cognitive_level": "applied", "q": "Fix this parameterized query."},
        ]
        result = evaluate_nt1_recall_only_condition(recall_questions)
        self.assertTrue(result["flagged"])
        self.assertTrue(result["safe_degraded_mode_triggered"])
        self.assertGreaterEqual(result["recall_ratio"], 0.75)

    def test_nt2_engagement_mistaken_for_learning_rejected(self):
        """
        NT-2: Engagement metrics mistaken for learning are rejected as evidence of retention.
        """
        # User spent 3 hours clicking around but scored 30% on code defense
        fake_activity = {
            "time_spent_minutes": 180,
            "interaction_clicks": 450,
            "assessment_score": 30,
        }
        result = evaluate_nt2_engagement_mistaken_for_learning(fake_activity)
        self.assertTrue(result["flagged"])
        self.assertFalse(result["accepted_as_evidence"])

    def test_nt3_cohort_attrition_bias_detected(self):
        """
        NT-3: Cohort attrition biasing retention is detected and flagged (survivorship bias).
        """
        # Create 10 intermediate results, but only 3 delayed results (70% attrition)
        for i in range(10):
            u = User.objects.create_user(username=f"attrition_{i}@test.com", email=f"attrition_{i}@test.com", password="pass")
            AssessmentResult.objects.create(
                user=u,
                course=self.course,
                assessment_type="intermediate",
                score=50 + i * 5,
                total_questions=5
            )
            if i >= 7:  # Only top 3 take the delayed test
                AssessmentResult.objects.create(
                    user=u,
                    course=self.course,
                    assessment_type="delayed",
                    score=85,
                    total_questions=5
                )

        eval_res = evaluate_nt3_cohort_attrition_bias(cohort_id=1)
        self.assertTrue(eval_res["bias_detected"])
        self.assertGreater(eval_res["attrition_rate"], 0.20)
        self.assertEqual(eval_res["correction_applied"], "Inverse-Probability Weighting (IPW)")

    def test_nt4_revocation_takes_effect_immediately(self):
        """
        NT-4: A deny, revoke or expiry decision is propagated immediately with zero delay.
        """
        client = Client()
        # Deactivate user
        self.user.is_active = False
        self.user.save()

        # Immediate login attempt should be denied fail-secure
        res = client.post(
            "/api/login/",
            data=json.dumps({"email": self.user.email, "password": "pass"}),
            content_type="application/json"
        )
        self.assertEqual(res.status_code, 401)

        eval_res = evaluate_nt4_revocation_propagation(self.user)
        self.assertFalse(eval_res["access_permitted"])
        self.assertTrue(eval_res["fail_secure_verified"])

    def test_nt5_security_control_handles_boundary_conditions(self):
        """
        NT-5: Security control blocks malicious payload but preserves legitimate operation under boundary conditions.
        """
        client = Client()
        # Valid boundary input: exactly 150 chars (max length for name)
        boundary_name = "A" * 150
        res = client.post(
            "/api/register/",
            data=json.dumps({"name": boundary_name, "email": "boundary@example.com", "password": "Pass"}),
            content_type="application/json"
        )
        # Should not crash with 500
        self.assertIn(res.status_code, [201, 400])

        # Malicious null-byte attempt
        eval_null = evaluate_nt5_boundary_security_control("admin\x00user")
        self.assertFalse(eval_null["permitted"])

        # Legitimate boundary text
        eval_legit = evaluate_nt5_boundary_security_control("SELECT * FROM notes WHERE tag = 'security';")
        self.assertTrue(eval_legit["permitted"])
