from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class CarMake(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name


class CarModel(models.Model):
    class CarType(models.TextChoices):
        SEDAN = "Sedan", "Sedan"
        SUV = "SUV", "SUV"
        WAGON = "Wagon", "Wagon"
        COUPE = "Coupe", "Coupe"
        HATCHBACK = "Hatchback", "Hatchback"
        TRUCK = "Truck", "Truck"
        OTHER = "Other", "Other"

    make = models.ForeignKey(
        CarMake, on_delete=models.CASCADE, related_name="models"
    )
    name = models.CharField(max_length=100)
    car_type = models.CharField(
        max_length=20, choices=CarType.choices, default=CarType.OTHER
    )
    year = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(2015), MaxValueValidator(2023)]
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["make", "name", "year"], name="unique_make_model_year"
            )
        ]
        ordering = ["make__name", "name", "year"]

    def __str__(self):
        return f"{self.year} {self.make} {self.name}"
