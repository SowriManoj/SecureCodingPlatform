"""
Cohort API and Ingestion Engine for CYBER-108 (FR-1, FR-6).
Implements schema validation, provenance tracking, quality gates, and enrollment.
"""
from django.http import JsonResponse
from django.contrib.auth.models import User
from rest_framework.decorators import api_view
from .cohort_models import Cohort, CohortMember, CohortIngestionLog
from .models import Course, AssessmentResult
from .evidence import log_evidence

REQUIRED_INGESTION_FIELDS = ["version", "provenance_source", "provenance_date", "schema_version", "cohort_name", "members"]

@api_view(["GET"])
def list_cohorts(request):
    """GET /api/cohorts/ - List all active developer cohorts."""
    cohorts = Cohort.objects.all().order_by("-created_at")
    data = []
    for c in cohorts:
        data.append({
            "id": c.id,
            "name": c.name,
            "description": c.description,
            "version": c.version,
            "is_active": c.is_active,
            "is_synthetic": c.is_synthetic,
            "member_count": c.members.count(),
            "created_at": c.created_at.strftime("%Y-%m-%d %H:%M"),
        })
    return JsonResponse(data, safe=False)

@api_view(["POST"])
def create_cohort(request):
    """POST /api/cohorts/create/ - Create a new developer cohort."""
    name = request.data.get("name")
    description = request.data.get("description", "")
    version = request.data.get("version", "v1.0")
    training_config = request.data.get("training_config", {})
    is_synthetic = bool(request.data.get("is_synthetic", False))

    if not name:
        return JsonResponse({"error": "Cohort name is required."}, status=400)

    if Cohort.objects.filter(name=name).exists():
        return JsonResponse({"error": f"Cohort '{name}' already exists."}, status=400)

    cohort = Cohort.objects.create(
        name=name,
        description=description,
        version=version,
        training_config=training_config,
        is_synthetic=is_synthetic,
    )

    log_evidence("COHORT_CREATED", {"cohort_id": cohort.id, "name": cohort.name, "version": cohort.version})

    return JsonResponse({
        "message": "Cohort created successfully.",
        "id": cohort.id,
        "name": cohort.name,
        "version": cohort.version,
    }, status=201)

@api_view(["GET"])
def cohort_detail(request, cohort_id):
    """GET /api/cohorts/<cohort_id>/ - View details of a specific cohort and its members."""
    cohort = Cohort.objects.filter(id=cohort_id).first()
    if not cohort:
        return JsonResponse({"error": "Cohort not found."}, status=404)

    members = []
    for m in cohort.members.select_related("user"):
        members.append({
            "user_id": m.user.id,
            "email": m.user.email,
            "name": m.user.first_name or m.user.username,
            "enrolled_at": m.enrolled_at.strftime("%Y-%m-%d %H:%M"),
            "status": m.status,
        })

    return JsonResponse({
        "id": cohort.id,
        "name": cohort.name,
        "description": cohort.description,
        "version": cohort.version,
        "is_active": cohort.is_active,
        "is_synthetic": cohort.is_synthetic,
        "members": members,
    })

@api_view(["POST"])
def enroll_member(request):
    """POST /api/cohorts/enroll/ - Enroll a user into a cohort."""
    email = request.data.get("email")
    cohort_id = request.data.get("cohort_id")

    if not email or not cohort_id:
        return JsonResponse({"error": "Email and cohort_id are required."}, status=400)

    cohort = Cohort.objects.filter(id=cohort_id).first()
    if not cohort:
        return JsonResponse({"error": "Cohort not found."}, status=404)

    user = User.objects.filter(email__iexact=email.strip()).first()
    if not user:
        return JsonResponse({"error": "User not found."}, status=404)

    membership, created = CohortMember.objects.get_or_create(cohort=cohort, user=user)
    if not created:
        return JsonResponse({"message": "User is already enrolled in this cohort.", "status": membership.status}, status=200)

    log_evidence("MEMBER_ENROLLED", {"cohort_id": cohort.id, "user_email": user.email})
    return JsonResponse({"message": "User enrolled successfully.", "cohort": cohort.name, "user": user.email}, status=201)

@api_view(["POST"])
def ingest_cohort_data(request):
    """
    POST /api/cohorts/ingest/ (FR-1)
    Validates version, provenance, schema, units and quality gates before ingestion.
    Rejects malformed or unversioned data.
    """
    payload = request.data
    errors = []

    # 1. Quality Gate: Validate required top-level schema fields
    for field in REQUIRED_INGESTION_FIELDS:
        if field not in payload or not payload[field]:
            errors.append(f"Missing required field: '{field}'")

    if errors:
        return JsonResponse({
            "validation_status": "REJECTED",
            "errors": errors,
            "message": "Data ingestion rejected: missing schema or quality gate failure."
        }, status=400)

    # 2. Quality Gate: Version & provenance validation
    version = str(payload.get("version"))
    schema_version = str(payload.get("schema_version"))
    provenance_source = str(payload.get("provenance_source"))
    provenance_date = str(payload.get("provenance_date"))
    cohort_name = str(payload.get("cohort_name"))
    members_data = payload.get("members", [])

    if not isinstance(members_data, list) or len(members_data) == 0:
        return JsonResponse({
            "validation_status": "REJECTED",
            "errors": ["'members' must be a non-empty array of developer records."],
            "message": "Data rejected: no participant records."
        }, status=400)

    # 3. Quality Gate: Validate member schema and score units (0-100 percentage)
    validated_members = []
    for idx, m in enumerate(members_data):
        email = m.get("email")
        if not email or "@" not in email:
            errors.append(f"Row {idx}: Invalid or missing email '{email}'.")
            continue

        imm_score = m.get("immediate_score")
        if imm_score is not None:
            if not isinstance(imm_score, (int, float)) or imm_score < 0 or imm_score > 100:
                errors.append(f"Row {idx} ({email}): immediate_score must be between 0 and 100.")
                continue

        del_score = m.get("delayed_score")
        if del_score is not None:
            if not isinstance(del_score, (int, float)) or del_score < 0 or del_score > 100:
                errors.append(f"Row {idx} ({email}): delayed_score must be between 0 and 100.")
                continue

        validated_members.append(m)

    if errors:
        return JsonResponse({
            "validation_status": "REJECTED",
            "errors": errors,
            "message": "Quality gate failure on member record schema or units."
        }, status=400)

    # 4. Ingest and create/update Cohort
    cohort, _ = Cohort.objects.get_or_create(
        name=cohort_name,
        defaults={
            "version": version,
            "description": f"Ingested from {provenance_source} on {provenance_date}",
            "is_synthetic": bool(payload.get("is_synthetic", False)),
        }
    )

    # Ingest members and scores
    default_course = Course.objects.first()
    for m in validated_members:
        u, _ = User.objects.get_or_create(
            username=m["email"],
            defaults={"email": m["email"], "first_name": m.get("name", m["email"].split("@")[0])}
        )
        CohortMember.objects.get_or_create(cohort=cohort, user=u, defaults={"status": "completed"})

        if default_course and m.get("immediate_score") is not None:
            AssessmentResult.objects.create(
                user=u,
                course=default_course,
                assessment_type="intermediate",
                score=int(m["immediate_score"]),
                total_questions=m.get("total_questions", 5)
            )

        if default_course and m.get("delayed_score") is not None:
            AssessmentResult.objects.create(
                user=u,
                course=default_course,
                assessment_type="delayed",
                score=int(m["delayed_score"]),
                total_questions=m.get("total_questions", 5)
            )

    # Log ingestion audit
    CohortIngestionLog.objects.create(
        cohort=cohort,
        source_url=provenance_source,
        schema_version=schema_version,
        provenance_date=provenance_date,
        record_count=len(validated_members),
        validation_status="ACCEPTED",
        validation_errors=[],
        quality_gates_passed=True,
    )

    log_evidence("COHORT_DATA_INGESTED", {
        "cohort_id": cohort.id,
        "cohort_name": cohort.name,
        "records": len(validated_members),
        "source": provenance_source,
        "is_synthetic": cohort.is_synthetic,
    })

    return JsonResponse({
        "validation_status": "ACCEPTED",
        "cohort_id": cohort.id,
        "cohort_name": cohort.name,
        "records_ingested": len(validated_members),
        "quality_gates_passed": True,
        "message": "Data ingestion successful. Quality gates passed."
    }, status=201)
