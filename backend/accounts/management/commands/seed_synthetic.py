from django.core.management.base import BaseCommand
from accounts.synthetic_data import seed_synthetic_cohort_to_database

class Command(BaseCommand):
    help = "Seeds database with synthetic developer cohort data for CYBER-108 retention testing (AC-1)."

    def add_arguments(self, parser):
        parser.add_argument("--seed", type=int, default=42, help="Random seed for deterministic cohort generator.")

    def handle(self, *args, **options):
        seed = options["seed"]
        self.stdout.write(f"Generating synthetic cohort with seed={seed}...")
        cohort = seed_synthetic_cohort_to_database(seed=seed)
        self.stdout.write(self.style.SUCCESS(f"Successfully created synthetic cohort: {cohort.name}"))
