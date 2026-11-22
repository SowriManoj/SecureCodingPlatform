from django.contrib import admin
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
    CohortIngestionLog,
    EvidenceLog,
)

admin.site.register(Profile)
admin.site.register(Course)
admin.site.register(CourseProgress)
admin.site.register(AssessmentResult)
admin.site.register(ExerciseAttempt)
admin.site.register(RetentionResult)
admin.site.register(Certificate)
admin.site.register(Cohort)
admin.site.register(CohortMember)
admin.site.register(CohortIngestionLog)
admin.site.register(EvidenceLog)
