from django.db import migrations


def normalize_foundation_scores(apps, schema_editor):
    Course = apps.get_model("accounts", "Course")
    AssessmentResult = apps.get_model("accounts", "AssessmentResult")
    CourseProgress = apps.get_model("accounts", "CourseProgress")
    database = schema_editor.connection.alias

    foundation_ids = list(
        Course.objects.using(database)
        .filter(course_type="foundation")
        .values_list("id", flat=True)
    )
    if not foundation_ids:
        return

    results = AssessmentResult.objects.using(database).filter(
        course_id__in=foundation_ids,
        assessment_type="learning_check",
    )
    for result in results.iterator():
        if 0 < result.score <= result.total_questions and result.total_questions > 0:
            result.score = round(result.score * 100 / result.total_questions)
            result.save(update_fields=["score"], using=database)

    progress_records = CourseProgress.objects.using(database).filter(
        course_id__in=foundation_ids
    )
    for progress in progress_records.iterator():
        course_results = AssessmentResult.objects.using(database).filter(
            user_id=progress.user_id,
            course_id=progress.course_id,
            assessment_type="learning_check",
        )
        latest = course_results.order_by("-created_at", "-id").first()
        passed_before = progress.learning_check_passed
        passed_in_history = course_results.filter(score__gte=60).exists()
        if latest:
            progress.learning_check_score = latest.score
        progress.learning_check_passed = passed_before or passed_in_history
        if progress.learning_check_passed and progress.status == "not_started":
            progress.status = "in_progress"
        progress.save(
            update_fields=[
                "learning_check_score",
                "learning_check_passed",
                "status",
            ],
            using=database,
        )


class Migration(migrations.Migration):
    dependencies = [
        ("accounts", "0003_alter_assessmentresult_id_alter_certificate_id_and_more"),
    ]

    operations = [
        migrations.RunPython(
            normalize_foundation_scores,
            migrations.RunPython.noop,
        ),
    ]
