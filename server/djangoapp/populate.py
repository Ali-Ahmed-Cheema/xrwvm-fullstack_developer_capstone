import json
from pathlib import Path

from django.db import transaction

from .models import CarMake, CarModel


def initiate():
    data_file = (
        Path(__file__).resolve().parents[1]
        / "database"
        / "data"
        / "car_records.json"
    )
    with data_file.open(encoding="utf-8") as source:
        records = json.load(source)["cars"]

    with transaction.atomic():
        for record in records:
            year = int(record["year"])
            if year < 2015 or year > 2023:
                continue
            make, _ = CarMake.objects.get_or_create(name=record["make"])
            car_type = record.get("bodyType", "Other")
            valid_types = {choice[0] for choice in CarModel.CarType.choices}
            if car_type not in valid_types:
                car_type = CarModel.CarType.OTHER
            CarModel.objects.get_or_create(
                make=make,
                name=record["model"],
                year=year,
                defaults={"car_type": car_type},
            )
