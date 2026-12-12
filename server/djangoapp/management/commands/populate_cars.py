from django.core.management.base import BaseCommand

from djangoapp.populate import initiate


class Command(BaseCommand):
    help = "Load car makes and model inventory from the bundled dataset."

    def handle(self, *args, **options):
        initiate()
        self.stdout.write(self.style.SUCCESS("Car inventory loaded."))
