import json
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.http import JsonResponse
from django.utils import timezone
import uuid

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .models import (
    Profile,
    Course,
    CourseProgress,
    AssessmentResult,
    ExerciseAttempt,
    RetentionResult,
    Certificate,
)


# ==================================================
# HELPER FUNCTIONS
# ==================================================

def get_course(course_value):
    """
    Find a course using either its slug or title.
    """

    if not course_value:
        return None

    # First search by slug
    course = Course.objects.filter(
        slug=course_value
    ).first()

    if course:
        return course

    # Then search by title
    course = Course.objects.filter(
        title__iexact=course_value
    ).first()

    return course


def get_or_create_progress(user, course):
    """
    Get or create progress record for a user and course.
    """

    progress, created = CourseProgress.objects.get_or_create(
        user=user,
        course=course
    )

    return progress


# ==================================================
# REGISTER
# ==================================================

@api_view(["POST"])
def register(request):

    name = request.data.get("name")
    email = request.data.get("email")
    password = request.data.get("password")

    if not name or not email or not password:
        return Response(
            {
                "message": "All fields are required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(username=email).exists():
        return Response(
            {
                "message": "User already exists."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=name
    )

    # Create developer profile
    Profile.objects.create(
        user=user,
        role="Developer"
    )

    return Response(
        {
            "message": "Registration successful."
        },
        status=status.HTTP_201_CREATED
    )


# ==================================================
# LOGIN
# ==================================================

@api_view(["POST"])
def login(request):

    email = request.data.get("email")
    password = request.data.get("password")

    user = authenticate(
        username=email,
        password=password
    )

    if user is None:
        return Response(
            {
                "message": "Invalid email or password."
            },
            status=status.HTTP_401_UNAUTHORIZED
        )

    return Response(
        {
            "message": "Login successful.",
            "name": user.first_name,
            "email": user.email,
            "role": getattr(getattr(user, "profile", None), "role", "Developer"),
        },
        status=status.HTTP_200_OK
    )


# ==================================================
# COURSES
# ==================================================

@api_view(["GET"])
def courses(request):

    course_list = Course.objects.filter(
        is_active=True
    ).order_by("id")

    data = []

    for course in course_list:

        data.append(
            {
                "id": course.id,
                "title": course.title,
                "slug": course.slug,
                "description": course.description,
                "course_type": course.course_type,
                "prerequisite": (
                    course.prerequisite.title
                    if course.prerequisite
                    else None
                ),
            }
        )

    return Response(
        data,
        status=status.HTTP_200_OK
    )


# ==================================================
# COURSE PROGRESS
# ==================================================

@api_view(["GET"])
def course_progress(request):

    email = request.GET.get("email")

    if not email:
        return Response(
            {
                "message": "Email is required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        user = User.objects.get(
            email=email
        )

    except User.DoesNotExist:

        return Response(
            {
                "message": "User not found."
            },
            status=status.HTTP_404_NOT_FOUND
        )

    courses = Course.objects.filter(
        is_active=True
    ).order_by("id")
    security_courses = list(
        courses.filter(course_type="security")
    )
    security_course_ids = [course.id for course in security_courses]
    passed_course_ids = set(
        AssessmentResult.objects.filter(
            user=user,
            course_id__in=security_course_ids,
            assessment_type="intermediate",
            score__gte=60,
        ).values_list("course_id", flat=True)
    )
    delayed_course_ids = set(
        AssessmentResult.objects.filter(
            user=user,
            course_id__in=security_course_ids,
            assessment_type="delayed",
        ).values_list("course_id", flat=True)
    )
    next_security_course_by_id = {
        course.id: security_courses[index + 1]
        if index + 1 < len(security_courses)
        else None
        for index, course in enumerate(security_courses)
    }

    data = []

    for course in courses:

        progress = CourseProgress.objects.filter(
            user=user,
            course=course
        ).first()

        # ------------------------------------------
        # Foundation course
        # ------------------------------------------

        if course.course_type == "foundation":

            locked = False

        else:

            # All secure coding modules require
            # completion of foundation learning check.

            foundation_passed = CourseProgress.objects.filter(
                user=user,
                course__course_type="foundation",
                learning_check_passed=True,
            ).exists()

            locked = not foundation_passed

        # ------------------------------------------
        # Progress status
        # ------------------------------------------

        if progress:

            current_status = progress.status
            learning_score = progress.learning_check_score

        else:

            current_status = "not_started"
            learning_score = 0

        if locked:

            current_status = "locked"

        module_completed = course.id in passed_course_ids
        delayed_completed = course.id in delayed_course_ids
        next_security_course = next_security_course_by_id.get(course.id)
        delayed_assessment_unlocked = (
            course.course_type == "security"
            and module_completed
            and (
                next_security_course is None
                or next_security_course.id in passed_course_ids
            )
        )

        data.append(
            {
                "course_id": course.id,
                "title": course.title,
                "slug": course.slug,
                "status": current_status,
                "module_completed": module_completed,
                "delayed_assessment_unlocked": delayed_assessment_unlocked,
                "delayed_completed": delayed_completed,
                "learning_check_score": learning_score,
                "learning_check_passed": bool(
                    progress and progress.learning_check_passed
                ),
                "learning_check_attempted": AssessmentResult.objects.filter(
                    user=user,
                    course=course,
                    assessment_type="learning_check",
                ).exists(),
                "course_type": course.course_type,
                "locked": locked,
            }
        )

    return Response(
        data,
        status=status.HTTP_200_OK
    )


# ==================================================
# SAVE ASSESSMENT
# ==================================================
@api_view(["POST"])
def save_assessment(request):
    if request.method != "POST":
        return JsonResponse(
            {"error": "POST request required."},
            status=405
        )

    try:
        data = json.loads(request.body)

        email = data.get("email")
        module = data.get("module")
        assessment_type = data.get("assessment_type")
        score = data.get("score")
        total_questions = data.get("total_questions", 0)

        # -------------------------------------------------
        # VALIDATION
        # -------------------------------------------------
        if not email:
            return JsonResponse(
                {"error": "Email is required."},
                status=400
            )

        if not module:
            return JsonResponse(
                {"error": "Module is required."},
                status=400
            )

        if not assessment_type:
            return JsonResponse(
                {"error": "Assessment type is required."},
                status=400
            )

        if score is None:
            return JsonResponse(
                {"error": "Score is required."},
                status=400
            )

        # -------------------------------------------------
        # NORMALIZE ASSESSMENT TYPE
        # -------------------------------------------------
        if assessment_type == "immediate":
            assessment_type = "intermediate"

        allowed_types = [
            "learning_check",
            "intermediate",
            "delayed"
        ]

        if assessment_type not in allowed_types:
            return JsonResponse(
                {
                    "error":
                    "Invalid assessment type."
                },
                status=400
            )

        # -------------------------------------------------
        # FIND USER
        # -------------------------------------------------
        user = User.objects.filter(
            email__iexact=email.strip()
        ).first()

        if not user:
            return JsonResponse(
                {"error": "User not found."},
                status=404
            )

        # -------------------------------------------------
        # FIND COURSE
        # -------------------------------------------------
        if module == "foundation":
            course = Course.objects.filter(
                course_type="foundation",
                is_active=True,
            ).order_by("id").first()
            if course is None:
                course = Course.objects.create(
                    title="Cybersecurity & Secure Coding Basics",
                    slug="foundation",
                    description="Foundation concepts for secure coding training.",
                    course_type="foundation",
                )
        else:
            course = Course.objects.filter(
                slug=module
            ).first()

        if not course:
            return JsonResponse(
                {
                    "error":
                    f"Course '{module}' not found."
                },
                status=404
            )

        if assessment_type == "delayed":
            security_courses = list(
                Course.objects.filter(
                    course_type="security",
                    is_active=True,
                ).order_by("id")
            )
            course_index = next(
                (
                    index
                    for index, security_course in enumerate(security_courses)
                    if security_course.id == course.id
                ),
                None,
            )
            if course_index is None:
                return JsonResponse(
                    {"error": "Delayed assessments are only available for active security courses."},
                    status=400,
                )

            passed_course_ids = set(
                AssessmentResult.objects.filter(
                    user=user,
                    course__in=security_courses,
                    assessment_type="intermediate",
                    score__gte=60,
                ).values_list("course_id", flat=True)
            )
            next_course = (
                security_courses[course_index + 1]
                if course_index + 1 < len(security_courses)
                else None
            )

            if course.id not in passed_course_ids:
                return JsonResponse(
                    {"error": "Pass this course's final assessment before taking its delayed assessment."},
                    status=403,
                )

            if next_course and next_course.id not in passed_course_ids:
                return JsonResponse(
                    {"error": f"Complete {next_course.title} to unlock this delayed assessment."},
                    status=403,
                )

        # -------------------------------------------------
        # CREATE ASSESSMENT RESULT
        # -------------------------------------------------
        result = AssessmentResult.objects.create(
            user=user,
            course=course,
            assessment_type=assessment_type,
            score=int(score),
            total_questions=int(total_questions)
        )

        # -------------------------------------------------
        # UPDATE COURSE PROGRESS
        # -------------------------------------------------
        progress, created = CourseProgress.objects.get_or_create(
            user=user,
            course=course
        )

        if assessment_type == "learning_check":

            progress.learning_check_score = int(score)

            progress.learning_check_passed = (
                progress.learning_check_passed or int(score) >= 60
            )

            if progress.learning_check_passed:
                progress.status = "in_progress"

        elif assessment_type == "intermediate":

            progress.intermediate_completed = (
                int(score) >= 60
            )

            if progress.intermediate_completed:
                progress.status = "in_progress"

        elif assessment_type == "delayed":

            progress.delayed_completed = True

        # -------------------------------------------------
        # COMPLETE COURSE
        # -------------------------------------------------
        if (
            progress.learning_check_passed
            and progress.lab_completed
            and progress.intermediate_completed
            and progress.delayed_completed
        ):
            progress.status = "completed"
            progress.completed_at = timezone.now()

        progress.save()

        # -------------------------------------------------
        # DEBUG
        # -------------------------------------------------
        print("--------------------------------")
        print("ASSESSMENT SAVED")
        print("User:", user.email)
        print("Course:", course.title)
        print("Course Slug:", course.slug)
        print("Assessment Type:", assessment_type)
        print("Score:", score)
        print("Result ID:", result.id)
        print("--------------------------------")

        return JsonResponse(
            {
                "message":
                    "Assessment result saved successfully.",

                "result_id":
                    result.id,

                "email":
                    user.email,

                "course":
                    course.title,

                "module":
                    course.slug,

                "assessment_type":
                    assessment_type,

                "score":
                    int(score)
            },
            status=201
        )

    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON data."},
            status=400
        )

    except Exception as e:
        print("SAVE ASSESSMENT ERROR:", str(e))

        return JsonResponse(
            {
                "error":
                    "Unable to save assessment.", 
                "details":
                    str(e)
            },
            status=500
        )

@api_view(["GET"])
def latest_assessment(request):
    email = request.GET.get("email")
    module = request.GET.get("module")
    assessment_type = request.GET.get("assessment_type")

    if not email:
        return JsonResponse(
            {"error": "Email is required."},
            status=400
        )

    if not module:
        return JsonResponse(
            {"error": "Module is required."},
            status=400
        )

    if not assessment_type:
        return JsonResponse(
            {"error": "Assessment type is required."},
            status=400
        )

    # Support old frontend value
    if assessment_type == "immediate":
        assessment_type = "intermediate"

    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return JsonResponse(
            {"error": "User not found."},
            status=404
        )

    try:
        course = Course.objects.get(slug=module)
    except Course.DoesNotExist:
        return JsonResponse(
            {"error": f"Course '{module}' not found."},
            status=404
        )

    result = (
        AssessmentResult.objects
        .filter(
            user=user,
            course=course,
            assessment_type=assessment_type
        )
        .order_by("-created_at")
        .first()
    )

    if not result:
        return JsonResponse(
            {
                "error": (
                    f"No {assessment_type} assessment result "
                    f"found for this user and module."
                )
            },
            status=404
        )

    return JsonResponse(
        {
            "id": result.id,
            "email": user.email,
            "course_title": course.title,
            "course_slug": course.slug,
            "assessment_type": result.assessment_type,
            "score": result.score,
            "total_questions": result.total_questions,
            "created_at": result.created_at.strftime(
                "%d %b %Y %H:%M"
            ),
        },
        status=200
    )

    
# ==================================================
# RETENTION ANALYSIS
# ==================================================

@api_view(["GET"])
def retention_analysis(request):
    email = request.GET.get("email")
    module = request.GET.get("module")

    if not email:
        return JsonResponse(
            {"error": "Email is required."},
            status=400
        )

    if not module:
        return JsonResponse(
            {"error": "Module is required."},
            status=400
        )

    try:
        # -------------------------------------------------
        # FIND USER
        # -------------------------------------------------
        user = User.objects.filter(
            email__iexact=email.strip()
        ).first()

        if not user:
            return JsonResponse(
                {"error": "User not found."},
                status=404
            )

        # -------------------------------------------------
        # FIND COURSE
        # -------------------------------------------------
        course = Course.objects.filter(
            slug=module
        ).first()

        if not course:
            return JsonResponse(
                {"error": f"Course '{module}' not found."},
                status=404
            )

        # -------------------------------------------------
        # GET LATEST INTERMEDIATE ASSESSMENT
        # -------------------------------------------------
        intermediate_result = (
            AssessmentResult.objects
            .filter(
                user=user,
                course=course,
                assessment_type="intermediate"
            )
            .order_by("-created_at")
            .first()
        )

        # -------------------------------------------------
        # GET LATEST DELAYED ASSESSMENT
        # -------------------------------------------------
        delayed_result = (
            AssessmentResult.objects
            .filter(
                user=user,
                course=course,
                assessment_type="delayed"
            )
            .order_by("-created_at")
            .first()
        )

        # -------------------------------------------------
        # DEBUG INFORMATION
        # -------------------------------------------------
        print("--------------------------------")
        print("RETENTION DEBUG")
        print("Email:", email)
        print("User:", user.email)
        print("Course:", course.title)
        print("Course Slug:", course.slug)
        print(
            "Intermediate:",
            intermediate_result.score if intermediate_result else None
        )
        print(
            "Delayed:",
            delayed_result.score if delayed_result else None
        )
        print("--------------------------------")

        # -------------------------------------------------
        # CHECK INTERMEDIATE
        # -------------------------------------------------
        if not intermediate_result:
            return JsonResponse(
                {
                    "error":
                    "Intermediate assessment result not found "
                    "for this user and module."
                },
                status=400
            )

        # -------------------------------------------------
        # CHECK DELAYED
        # -------------------------------------------------
        if not delayed_result:
            return JsonResponse(
                {
                    "error":
                    "Delayed assessment result not found "
                    "for this user and module."
                },
                status=400
            )

        # -------------------------------------------------
        # SCORES
        # -------------------------------------------------
        immediate_score = intermediate_result.score
        delayed_score = delayed_result.score

        # -------------------------------------------------
        # PERFORMANCE CHANGE
        # -------------------------------------------------
        performance_change = (
            delayed_score - immediate_score
        )

        # -------------------------------------------------
        # RETAINED CAPABILITY
        # -------------------------------------------------
        if immediate_score > 0:
            retention_percentage = round(
                (delayed_score / immediate_score) * 100,
                2
            )
        else:
            retention_percentage = 0

        # Keep retention at maximum 100%
        retention_percentage = min(
            retention_percentage,
            100
        )

        # -------------------------------------------------
        # SAVE RETENTION RESULT
        # -------------------------------------------------
        retention_result = RetentionResult.objects.create(
            user=user,
            course=course,
            immediate_score=immediate_score,
            delayed_score=delayed_score,
            performance_change=performance_change,
            retention_percentage=retention_percentage
        )

        # -------------------------------------------------
        # RESPONSE
        # -------------------------------------------------
        return JsonResponse(
            {
                "course_title": course.title,
                "course_slug": course.slug,

                "immediate_score": immediate_score,
                "delayed_score": delayed_score,

                "performance_change":
                    performance_change,

                "retention_percentage":
                    retention_percentage,

                "retention_result_id":
                    retention_result.id
            },
            status=200
        )

    except Exception as e:
        print("RETENTION ERROR:", str(e))

        return JsonResponse(
            {
                "error": "Unable to calculate retention.",
                "details": str(e)
            },
            status=500
        )

    
# ==================================================
# SAVE EXERCISE ATTEMPT
# ==================================================

@api_view(["POST"])
def save_exercise_attempt(request):

    email = request.data.get("email")

    exercise_type = request.data.get(
        "exercise_type"
    )

    code_submitted = request.data.get(
        "code_submitted",
        ""
    )

    tests_passed = request.data.get(
        "tests_passed",
        0
    )

    total_tests = request.data.get(
        "total_tests",
        0
    )

    passed = request.data.get(
        "passed",
        False
    )

    # ------------------------------------------
    # Validate
    # ------------------------------------------

    if not email or not exercise_type:

        return Response(
            {
                "message": (
                    "email and exercise_type "
                    "are required."
                )
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # ------------------------------------------
    # Find user
    # ------------------------------------------

    try:

        user = User.objects.get(
            email=email
        )

    except User.DoesNotExist:

        return Response(
            {
                "message": "User not found."
            },
            status=status.HTTP_404_NOT_FOUND
        )

    # ------------------------------------------
    # Exercise → Course mapping
    # ------------------------------------------

    course_map = {

        "sql_injection":
            "sql-injection",

        "xss":
            "cross-site-scripting",

        "input_validation":
            "input-validation",

        "authentication":
            "authentication-authorization",

        "file_handling":
            "insecure-file-handling",

        "security_configuration":
            "security-misconfiguration",
    }

    course_slug = course_map.get(
        exercise_type
    )

    if course_slug is None:

        return Response(
            {
                "message": "Invalid exercise type."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # ------------------------------------------
    # Find course
    # ------------------------------------------

    course = Course.objects.filter(
        slug=course_slug
    ).first()

    if course is None:

        return Response(
            {
                "message": (
                    f"Course for {exercise_type} "
                    "has not been created yet."
                )
            },
            status=status.HTTP_404_NOT_FOUND
        )

    # ------------------------------------------
    # Convert test counts
    # ------------------------------------------

    try:

        tests_passed = int(tests_passed)
        total_tests = int(total_tests)

    except (ValueError, TypeError):

        return Response(
            {
                "message": (
                    "Test counts must be numbers."
                )
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # ------------------------------------------
    # Convert passed value
    # ------------------------------------------

    if isinstance(passed, str):

        passed = (
            passed.lower() == "true"
        )

    # ------------------------------------------
    # Save exercise attempt
    # ------------------------------------------

    attempt = ExerciseAttempt.objects.create(
        user=user,
        course=course,
        exercise_type=exercise_type,
        code_submitted=code_submitted,
        tests_passed=tests_passed,
        total_tests=total_tests,
        passed=bool(passed)
    )

    # ------------------------------------------
    # Update progress
    # ------------------------------------------

    progress = get_or_create_progress(
        user,
        course
    )

    if progress.status == "not_started":

        progress.status = "in_progress"

    if attempt.passed:

        progress.lab_completed = True

    progress.save()

    return Response(
        {
            "message": (
                "Exercise attempt saved successfully."
            ),

            "id": attempt.id,

            "course": course.title,

            "course_slug": course.slug,

            "exercise_type": exercise_type,

            "tests_passed": attempt.tests_passed,

            "total_tests": attempt.total_tests,

            "passed": attempt.passed,
        },
        status=status.HTTP_201_CREATED
    )


# ==================================================
# PROFILE
# ==================================================

@api_view(["GET"])
def profile(request):

    email = request.GET.get("email")

    if not email:

        return Response(
            {
                "message": "Email is required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    try:

        user = User.objects.get(
            email=email
        )

    except User.DoesNotExist:

        return Response(
            {
                "message": "User not found."
            },
            status=status.HTTP_404_NOT_FOUND
        )

    profile_obj, created = (
        Profile.objects.get_or_create(
            user=user
        )
    )

    return Response(
        {
            "name": user.first_name,

            "email": user.email,

            "phone": profile_obj.phone,

            "college": profile_obj.college,

            "role": profile_obj.role,

            "date_joined": user.date_joined,
        },
        status=status.HTTP_200_OK
    )


# ==================================================
# CERTIFICATES
# ==================================================

@api_view(["GET"])
def certificates(request):

    email = request.GET.get("email")

    module = request.GET.get("module")

    # ------------------------------------------
    # Validate email
    # ------------------------------------------

    if not email:

        return JsonResponse(
            {
                "error": "Email is required."
            },
            status=400
        )

    # ------------------------------------------
    # Validate module
    # ------------------------------------------

    if not module:

        return JsonResponse(
            {
                "error": "Module is required."
            },
            status=400
        )

    # ------------------------------------------
    # Find user
    # ------------------------------------------

    try:

        user = User.objects.get(
            email=email
        )

    except User.DoesNotExist:

        return JsonResponse(
            {
                "error": "User not found."
            },
            status=404
        )

    # ------------------------------------------
    # Find course
    # ------------------------------------------

    course = get_course(module)

    if course is None:

        return JsonResponse(
            {
                "error": f"Course '{module}' not found."
            },
            status=404
        )

    # ------------------------------------------
    # Check hands-on exercise
    # ------------------------------------------

    exercise_completed = (
        ExerciseAttempt.objects
        .filter(
            user=user,
            course=course,
            passed=True
        )
        .exists()
    )

    if not exercise_completed:

        return JsonResponse(
            {
                "error": (
                    "Complete the hands-on exercise first."
                )
            },
            status=400
        )

    # ------------------------------------------
    # Check intermediate assessment
    # ------------------------------------------

    intermediate_completed = (
        AssessmentResult.objects
        .filter(
            user=user,
            course=course,
            assessment_type="intermediate"
        )
        .exists()
    )

    if not intermediate_completed:

        return JsonResponse(
            {
                "error": (
                    "Complete the intermediate "
                    "assessment first."
                )
            },
            status=400
        )

    # ------------------------------------------
    # Check delayed assessment
    # ------------------------------------------

    delayed_completed = (
        AssessmentResult.objects
        .filter(
            user=user,
            course=course,
            assessment_type="delayed"
        )
        .exists()
    )

    if not delayed_completed:

        return JsonResponse(
            {
                "error": (
                    "Complete the delayed "
                    "assessment first."
                )
            },
            status=400
        )

    # ------------------------------------------
    # Get retention result
    # ------------------------------------------

    retention = (
        RetentionResult.objects
        .filter(
            user=user,
            course=course
        )
        .order_by("-calculated_at")
        .first()
    )

    if not retention:

        return JsonResponse(
            {
                "error": (
                    "Complete retention "
                    "analysis first."
                )
            },
            status=400
        )

    # ------------------------------------------
    # Check existing certificate
    # ------------------------------------------

    certificate = (
        Certificate.objects
        .filter(
            user=user,
            course=course
        )
        .first()
    )

    # ------------------------------------------
    # Create certificate
    # ------------------------------------------

    if not certificate:

        certificate = Certificate.objects.create(

            user=user,

            course=course,

            certificate_id=(
                f"SCT-{course.id}-"
                f"{uuid.uuid4().hex[:8].upper()}"
            )
        )

    # ------------------------------------------
    # Return certificate
    # ------------------------------------------

    return JsonResponse(
        {
            "success": True,

            "certificate_id":
                certificate.certificate_id,

            "student_name":
                user.get_full_name()
                or user.username,

            "email":
                user.email,

            "course_title":
                course.title,

            "course_slug":
                course.slug,

            "immediate_score":
                retention.immediate_score,

            "delayed_score":
                retention.delayed_score,

            "performance_change":
                retention.performance_change,

            "retention_percentage":
                retention.retention_percentage,

            "completion_date":
                certificate.completion_date.strftime(
                    "%d %B %Y"
                ),
        }
    )