from django.db import models
from django.contrib.auth.models import User


class Profile(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile"
    )
    phone = models.CharField(max_length=15, blank=True)
    college = models.CharField(max_length=150, blank=True)
    role = models.CharField(
        max_length=50,
        default="Developer"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.user.username


class Course(models.Model):

    COURSE_TYPES = [
        ("foundation", "Foundation"),
        ("security", "Secure Coding"),
    ]

    title = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    course_type = models.CharField(
        max_length=20,
        choices=COURSE_TYPES
    )

    prerequisite = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="dependent_courses"
    )

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class CourseProgress(models.Model):

    STATUS_CHOICES = [
        ("not_started", "Not Started"),
        ("in_progress", "In Progress"),
        ("completed", "Completed"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="course_progress"
    )

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="progress"
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="not_started"
    )

    learning_check_score = models.IntegerField(default=0)
    learning_check_passed = models.BooleanField(default=False)

    lab_completed = models.BooleanField(default=False)

    intermediate_completed = models.BooleanField(default=False)
    delayed_completed = models.BooleanField(default=False)

    started_at = models.DateTimeField(
        null=True,
        blank=True
    )

    completed_at = models.DateTimeField(
        null=True,
        blank=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "course"],
                name="unique_user_course_progress"
            )
        ]

    def __str__(self):
        return f"{self.user.username} - {self.course.title}"


class AssessmentResult(models.Model):

    ASSESSMENT_TYPES = [
        ("learning_check", "Learning Check"),
        ("intermediate", "Intermediate Assessment"),
        ("delayed", "Delayed Assessment"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="assessment_results"
    )

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="assessment_results"
    )

    assessment_type = models.CharField(
        max_length=20,
        choices=ASSESSMENT_TYPES
    )

    score = models.IntegerField()
    total_questions = models.IntegerField(default=0)

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return (
            f"{self.user.username} - "
            f"{self.course.title} - "
            f"{self.assessment_type} - "
            f"{self.score}%"
        )


class ExerciseAttempt(models.Model):

    EXERCISE_TYPES = [
        ("sql_injection", "SQL Injection"),
        ("xss", "Cross-Site Scripting"),
        ("input_validation", "Input Validation"),
        ("authentication", "Authentication & Authorization"),
        ("file_handling", "Insecure File Handling"),
        ("security_configuration", "Security Misconfiguration"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="exercise_attempts"
    )

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="exercise_attempts"
    )

    exercise_type = models.CharField(
        max_length=30,
        choices=EXERCISE_TYPES
    )

    code_submitted = models.TextField(
        blank=True
    )

    tests_passed = models.IntegerField(
        default=0
    )

    total_tests = models.IntegerField(
        default=0
    )

    passed = models.BooleanField(
        default=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return (
            f"{self.user.username} - "
            f"{self.course.title} - "
            f"{self.tests_passed}/{self.total_tests}"
        )


class RetentionResult(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="retention_results"
    )

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="retention_results"
    )

    immediate_score = models.IntegerField()
    delayed_score = models.IntegerField()

    performance_change = models.IntegerField(
        default=0
    )

    retention_percentage = models.FloatField(
        default=0
    )

    calculated_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return (
            f"{self.user.username} - "
            f"{self.course.title} - "
            f"{self.retention_percentage}%"
        )


class Certificate(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="certificates"
    )

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="certificates"
    )

    certificate_id = models.CharField(
        max_length=50,
        unique=True
    )

    completion_date = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return (
            f"{self.certificate_id} - "
            f"{self.user.username}"
        )


# ==================================================
# CYBER-108 SPEC ADDITIONS (FR-1, FR-6, NFR-4)
# ==================================================
from .cohort_models import Cohort, CohortMember, CohortIngestionLog
from .evidence import EvidenceLog
