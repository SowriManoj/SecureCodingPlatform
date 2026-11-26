"""
Synthetic Cohort Dataset Generator for CYBER-108 (AC-1, Honesty Rule).
Generates clearly labeled SYNTHETIC cohort data with a documented, seeded simulator
including forgetting-curve behaviour and attrition.
"""
import random
import math
import uuid
from django.contrib.auth.models import User
from .models import Course, AssessmentResult, RetentionResult, Profile
from .cohort_models import Cohort, CohortMember, CohortIngestionLog
from .evidence import log_evidence

FIRST_NAMES = [
    "Aarav", "Aditi", "Bhavna", "Chirag", "Deepak", "Divya", "Eshwar", "Farhan",
    "Gaurav", "Harini", "Irfan", "Jaya", "Kavya", "Lokesh", "Manoj", "Neha",
    "Omkar", "Pooja", "Rahul", "Sneha", "Tarun", "Uma", "Vikram", "Yamini"
]

LAST_NAMES = [
    "Sharma", "Verma", "Patel", "Reddy", "Rao", "Nair", "Iyer", "Gupta",
    "Singh", "Mehta", "Joshi", "Bose", "Das", "Chowdhury", "Kulkarni", "Menon"
]

def generate_synthetic_cohort_data(seed=42, n_members=40, delay_months=3):
    """
    Simulates developer retention using Ebbinghaus forgetting curve with spaced learning adjustment:
    R(t) = exp(-t / S) where S is stability factor based on hands-on practice.
    """
    rng = random.Random(seed)
    members = []

    for i in range(n_members):
        first = rng.choice(FIRST_NAMES)
        last = rng.choice(LAST_NAMES)
        email = f"{first.lower()}.{last.lower()}{rng.randint(10, 99)}@synthetic-cohort.test"
        
        # Immediate capability score (mean 82, std 10, range 50-100)
        imm_score = min(100, max(50, int(rng.gauss(82, 10))))
        
        # Forgetting curve simulation:
        # Retention stability S depends on score and baseline competency
        stability = 8.0 + (imm_score / 20.0)  # months
        retention_decay = math.exp(-delay_months / stability)
        noise = rng.gauss(0, 4)
        
        del_score = min(100, max(40, int(imm_score * retention_decay + noise)))
        
        # Simulate attrition: 10% dropout, slightly higher for lower initial scores
        dropped_out = (imm_score < 65 and rng.random() < 0.25) or (rng.random() < 0.05)
        
        members.append({
            "name": f"{first} {last}",
            "email": email,
            "immediate_score": imm_score,
            "delayed_score": None if dropped_out else del_score,
            "dropped_out": dropped_out,
            "delay_months": delay_months,
            "total_questions": 5,
        })

    return {
        "version": "1.0.0-synthetic",
        "schema_version": "cohort-retention-v1",
        "provenance_source": "https://cyber108.kluniversity.in/datasets/synthetic-cohort-simulator-seed42",
        "provenance_date": "2026-11-22",
        "cohort_name": f"Synthetic Cohort KL-CYBER-108 (Seed {seed})",
        "is_synthetic": True,
        "simulator_parameters": {
            "seed": seed,
            "model": "ebbinghaus_spaced_retrieval_v2",
            "delay_months": delay_months,
            "attrition_rate": "simulated_selective",
        },
        "members": members,
    }

def seed_synthetic_cohort_to_database(seed=42):
    """
    Populates database with synthetic cohort and records for reproducible demonstration.
    """
    data = generate_synthetic_cohort_data(seed=seed, n_members=35, delay_months=3)
    
    admin_user, _ = User.objects.get_or_create(
        username="admin",
        defaults={
            "email": "admin@cyber108.local",
            "first_name": "CYBER-108",
            "is_staff": True,
            "is_superuser": True,
        },
    )
    admin_user.email = "admin@cyber108.local"
    admin_user.is_staff = True
    admin_user.is_superuser = True
    admin_user.set_password("admin123")
    admin_user.save()
    Profile.objects.update_or_create(
        user=admin_user,
        defaults={"role": "Administrator", "college": "KL University"},
    )

    course_specs = [
        ("sql-injection", "SQL Injection", "Hands-on SQL injection training"),
        ("cross-site-scripting", "Cross-Site Scripting", "Context-aware output encoding training"),
        ("input-validation", "Input Validation", "Allowlist and boundary validation training"),
        ("authentication-authorization", "Authentication & Authorization", "Secure session handling, least privilege, RBAC implementation."),
        ("insecure-file-handling", "Insecure File Handling", "Safe file upload and access training"),
        ("security-misconfiguration", "Security Misconfiguration", "Secure configuration and hardening training"),
    ]
    if not Course.objects.filter(course_type="foundation").exists():
        Course.objects.create(
            title="Cybersecurity & Secure Coding Basics",
            slug="foundation",
            description="Foundation concepts for secure coding training.",
            course_type="foundation",
        )

    for slug, title, description in course_specs:
        Course.objects.get_or_create(
            slug=slug,
            defaults={
                "title": title,
                "description": description,
                "course_type": "security",
            },
        )
    
    # 1. Ensure course exists
    course, _ = Course.objects.get_or_create(
        slug="authentication-authorization",
        defaults={
            "title": "Authentication & Authorization",
            "description": "Secure session handling, least privilege, RBAC implementation.",
            "course_type": "security",
        }
    )

    # 2. Create Cohort
    cohort, _ = Cohort.objects.get_or_create(
        name=data["cohort_name"],
        defaults={
            "description": "Seeded synthetic developer cohort for longitudinal retention benchmark.",
            "version": data["version"],
            "is_synthetic": True,
            "training_config": data["simulator_parameters"],
        }
    )

    # 3. Create users, progress, and results
    for m in data["members"]:
        user, _ = User.objects.get_or_create(
            username=m["email"],
            defaults={"email": m["email"], "first_name": m["name"]}
        )
        if not user.has_usable_password():
            user.set_password("DemoPass123!")
            user.save(update_fields=["password"])
        Profile.objects.get_or_create(user=user, defaults={"role": "Developer", "college": "KL University"})
        
        status = "dropped" if m["dropped_out"] else "completed"
        CohortMember.objects.get_or_create(cohort=cohort, user=user, defaults={"status": status})

        # Immediate assessment
        AssessmentResult.objects.get_or_create(
            user=user,
            course=course,
            assessment_type="intermediate",
            defaults={"score": m["immediate_score"], "total_questions": 5}
        )

        # Delayed assessment (if not dropped out)
        if not m["dropped_out"] and m["delayed_score"] is not None:
            AssessmentResult.objects.get_or_create(
                user=user,
                course=course,
                assessment_type="delayed",
                defaults={"score": m["delayed_score"], "total_questions": 5}
            )

            # Retention Result
            imm = m["immediate_score"]
            dly = m["delayed_score"]
            ret_pct = round((dly / imm) * 100, 2) if imm > 0 else 0
            ret_pct = min(ret_pct, 100.0)
            
            RetentionResult.objects.get_or_create(
                user=user,
                course=course,
                defaults={
                    "immediate_score": imm,
                    "delayed_score": dly,
                    "performance_change": dly - imm,
                    "retention_percentage": ret_pct,
                }
            )

    log_evidence("SYNTHETIC_DATASET_SEEDED", {
        "cohort_name": cohort.name,
        "seed": seed,
        "members_count": len(data["members"]),
        "synthetic": True,
    })

    return cohort
