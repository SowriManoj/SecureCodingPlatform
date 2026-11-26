from django.test import TestCase, Client
from django.contrib.auth.models import User
from .models import (
    Profile,
    Course,
    CourseProgress,
    AssessmentResult,
    ExerciseAttempt,
    RetentionResult,
    Certificate,
    Cohort,
    CohortMember,
    EvidenceLog,
)
from .evidence import verify_evidence_chain
import json

class AuthAndProfileTests(TestCase):
    def test_register_success(self):
        client = Client()
        response = client.post(
            "/api/register/",
            data=json.dumps({"name": "Test User", "email": "test@example.com", "password": "SecurePass123!"}),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 201)

    def test_register_duplicate_fails(self):
        client = Client()
        payload = {"name": "Test", "email": "dup@example.com", "password": "Pass123!"}
        client.post("/api/register/", data=json.dumps(payload), content_type="application/json")
        response = client.post("/api/register/", data=json.dumps(payload), content_type="application/json")
        self.assertEqual(response.status_code, 400)

    def test_login_success(self):
        client = Client()
        client.post(
            "/api/register/",
            data=json.dumps({"name": "Login User", "email": "login@example.com", "password": "Pass123!"}),
            content_type="application/json"
        )
        response = client.post(
            "/api/login/",
            data=json.dumps({"email": "login@example.com", "password": "Pass123!"}),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)

    def test_login_invalid_password(self):
        client = Client()
        response = client.post(
            "/api/login/",
            data=json.dumps({"email": "unknown@example.com", "password": "wrong"}),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 401)

class CourseAndProgressTests(TestCase):
    def setUp(self):
        self.foundation = Course.objects.create(
            title="Cybersecurity Basics",
            slug="foundation",
            description="Foundation course",
            course_type="foundation"
        )
        self.course = Course.objects.create(
            title="SQL Injection",
            slug="sql-injection",
            description="Hands-on SQL injection training",
            course_type="security"
        )
        self.user = User.objects.create_user(username="prog@test.com", email="prog@test.com", password="pass")
        Profile.objects.create(user=self.user)

    def test_course_list(self):
        client = Client()
        response = client.get("/api/courses/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(any(c["slug"] == "sql-injection" for c in data))

    def test_course_progress_endpoint(self):
        client = Client()
        response = client.get(f"/api/course-progress/?email={self.user.email}")
        self.assertEqual(response.status_code, 200)

    def test_course_progress_reports_module_completion_after_passing_assessment(self):
        client = Client()
        assessment_url = "/api/save-assessment/"

        failed = client.post(
            assessment_url,
            data=json.dumps({
                "email": self.user.email,
                "module": self.course.slug,
                "assessment_type": "immediate",
                "score": 40,
                "total_questions": 5,
            }),
            content_type="application/json"
        )
        self.assertEqual(failed.status_code, 201)

        progress = client.get(f"/api/course-progress/?email={self.user.email}").json()
        security_course = next(item for item in progress if item["slug"] == self.course.slug)
        self.assertFalse(security_course["module_completed"])

        passed = client.post(
            assessment_url,
            data=json.dumps({
                "email": self.user.email,
                "module": self.course.slug,
                "assessment_type": "immediate",
                "score": 60,
                "total_questions": 5,
            }),
            content_type="application/json"
        )
        self.assertEqual(passed.status_code, 201)

        progress = client.get(f"/api/course-progress/?email={self.user.email}").json()
        security_course = next(item for item in progress if item["slug"] == self.course.slug)
        self.assertTrue(security_course["module_completed"])

        failed_retake = client.post(
            assessment_url,
            data=json.dumps({
                "email": self.user.email,
                "module": self.course.slug,
                "assessment_type": "immediate",
                "score": 40,
                "total_questions": 5,
            }),
            content_type="application/json"
        )
        self.assertEqual(failed_retake.status_code, 201)

        progress = client.get(f"/api/course-progress/?email={self.user.email}").json()
        security_course = next(item for item in progress if item["slug"] == self.course.slug)
        self.assertTrue(security_course["module_completed"])

    def test_delayed_assessment_unlocks_after_next_course_and_api_enforces_it(self):
        client = Client()
        next_course = Course.objects.create(
            title="Cross-Site Scripting",
            slug="cross-site-scripting",
            description="XSS module",
            course_type="security",
        )
        assessment_url = "/api/save-assessment/"

        current_final = client.post(
            assessment_url,
            data=json.dumps({
                "email": self.user.email,
                "module": self.course.slug,
                "assessment_type": "intermediate",
                "score": 80,
                "total_questions": 5,
            }),
            content_type="application/json",
        )
        self.assertEqual(current_final.status_code, 201)

        locked_attempt = client.post(
            assessment_url,
            data=json.dumps({
                "email": self.user.email,
                "module": self.course.slug,
                "assessment_type": "delayed",
                "score": 80,
                "total_questions": 5,
            }),
            content_type="application/json",
        )
        self.assertEqual(locked_attempt.status_code, 403)

        progress = client.get(f"/api/course-progress/?email={self.user.email}").json()
        current_course = next(item for item in progress if item["slug"] == self.course.slug)
        self.assertFalse(current_course["delayed_assessment_unlocked"])

        next_final = client.post(
            assessment_url,
            data=json.dumps({
                "email": self.user.email,
                "module": next_course.slug,
                "assessment_type": "intermediate",
                "score": 80,
                "total_questions": 5,
            }),
            content_type="application/json",
        )
        self.assertEqual(next_final.status_code, 201)

        progress = client.get(f"/api/course-progress/?email={self.user.email}").json()
        current_course = next(item for item in progress if item["slug"] == self.course.slug)
        self.assertTrue(current_course["delayed_assessment_unlocked"])

        unlocked_attempt = client.post(
            assessment_url,
            data=json.dumps({
                "email": self.user.email,
                "module": self.course.slug,
                "assessment_type": "delayed",
                "score": 80,
                "total_questions": 5,
            }),
            content_type="application/json",
        )
        self.assertEqual(unlocked_attempt.status_code, 201)

        progress = client.get(f"/api/course-progress/?email={self.user.email}").json()
        current_course = next(item for item in progress if item["slug"] == self.course.slug)
        self.assertTrue(current_course["delayed_completed"])

    def test_foundation_attempt_is_saved_and_unlocks_training_after_pass(self):
        client = Client()

        failed = client.post(
            "/api/save-assessment/",
            data=json.dumps({
                "email": self.user.email,
                "module": "foundation",
                "assessment_type": "learning_check",
                "score": 40,
                "total_questions": 5,
            }),
            content_type="application/json"
        )
        self.assertEqual(failed.status_code, 201)

        progress = client.get(f"/api/course-progress/?email={self.user.email}").json()
        security_course = next(item for item in progress if item["slug"] == self.course.slug)
        foundation_course = next(item for item in progress if item["slug"] == self.foundation.slug)
        self.assertTrue(foundation_course["learning_check_attempted"])
        self.assertFalse(foundation_course["learning_check_passed"])
        self.assertTrue(security_course["locked"])

        passed = client.post(
            "/api/save-assessment/",
            data=json.dumps({
                "email": self.user.email,
                "module": "foundation",
                "assessment_type": "learning_check",
                "score": 60,
                "total_questions": 5,
            }),
            content_type="application/json"
        )
        self.assertEqual(passed.status_code, 201)

        # A fresh request after login still sees the server-persisted prerequisite.
        client.post(
            "/api/login/",
            data=json.dumps({"email": self.user.email, "password": "pass"}),
            content_type="application/json"
        )
        progress = client.get(f"/api/course-progress/?email={self.user.email}").json()
        security_course = next(item for item in progress if item["slug"] == self.course.slug)
        foundation_course = next(item for item in progress if item["slug"] == self.foundation.slug)
        self.assertTrue(foundation_course["learning_check_passed"])
        self.assertFalse(security_course["locked"])

class AssessmentAndRetentionTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="ret@test.com", email="ret@test.com", password="pass")
        Profile.objects.create(user=self.user)
        self.course = Course.objects.create(
            title="Authentication & Authorization",
            slug="authentication-authorization",
            description="Auth module",
            course_type="security"
        )

    def test_save_and_retrieve_assessment(self):
        client = Client()
        res = client.post(
            "/api/save-assessment/",
            data=json.dumps({
                "email": self.user.email,
                "module": self.course.slug,
                "assessment_type": "intermediate",
                "score": 85,
                "total_questions": 5
            }),
            content_type="application/json"
        )
        self.assertEqual(res.status_code, 201)

        # Retrieve latest
        latest_res = client.get(
            f"/api/latest-assessment/?email={self.user.email}&module={self.course.slug}&assessment_type=intermediate"
        )
        self.assertEqual(latest_res.status_code, 200)
        self.assertEqual(latest_res.json()["score"], 85)

    def test_retention_calculation(self):
        client = Client()
        # Save intermediate (immediate)
        client.post(
            "/api/save-assessment/",
            data=json.dumps({
                "email": self.user.email,
                "module": self.course.slug,
                "assessment_type": "intermediate",
                "score": 80,
                "total_questions": 5
            }),
            content_type="application/json"
        )
        # Save delayed
        client.post(
            "/api/save-assessment/",
            data=json.dumps({
                "email": self.user.email,
                "module": self.course.slug,
                "assessment_type": "delayed",
                "score": 72,
                "total_questions": 5
            }),
            content_type="application/json"
        )
        res = client.get(f"/api/retention-analysis/?email={self.user.email}&module={self.course.slug}")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["immediate_score"], 80)
        self.assertEqual(data["delayed_score"], 72)
        self.assertEqual(data["retention_percentage"], 90.0)

class HealthAndEvidenceTests(TestCase):
    def test_health_check(self):
        client = Client()
        response = client.get("/api/health/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["canonical_id"], "CYBER-108")

    def test_evidence_hash_chain_integrity(self):
        client = Client()
        res = client.get("/api/evidence/")
        self.assertEqual(res.status_code, 200)
        verification = verify_evidence_chain()
        self.assertTrue(verification["valid"])

class CohortAndKPITests(TestCase):
    def test_create_and_list_cohort(self):
        client = Client()
        res = client.post(
            "/api/cohorts/create/",
            data=json.dumps({"name": "Cohort 2026-A", "description": "Spring cohort", "version": "v1.0"}),
            content_type="application/json"
        )
        self.assertEqual(res.status_code, 201)

        list_res = client.get("/api/cohorts/")
        self.assertEqual(list_res.status_code, 200)

    def test_kpi_dashboard_endpoint(self):
        client = Client()
        res = client.get("/api/kpi/dashboard/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["kpi_count"], 6)

    def test_durability_report_endpoint(self):
        client = Client()
        res = client.get("/api/durability/report/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("rankings", res.json())
