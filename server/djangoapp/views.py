import json
import logging

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_http_methods, require_POST
from requests import RequestException

from . import restapis
from .models import CarModel

logger = logging.getLogger(__name__)


def _json_body(request):
    try:
        body = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None
    return body if isinstance(body, dict) else None


@csrf_exempt
@require_POST
def login_user(request):
    data = _json_body(request)
    if not data or not data.get("userName") or not data.get("password"):
        return JsonResponse(
            {"error": "Username and password are required."}, status=400
        )

    username = data["userName"]
    user = authenticate(username=username, password=data["password"])
    if user is None:
        return JsonResponse(
            {"userName": username, "status": "Unauthenticated"}, status=401
        )
    login(request, user)
    return JsonResponse({"userName": username, "status": "Authenticated"})


@csrf_exempt
@require_http_methods(["GET", "POST"])
def logout_user(request):
    logout(request)
    if request.method == "GET":
        return JsonResponse({"userName": ""})
    return JsonResponse({"status": "Logged out"})


@csrf_exempt
@require_POST
def registration(request):
    data = _json_body(request)
    required = ("userName", "firstName", "lastName", "email", "password")
    if not data or any(not data.get(field) for field in required):
        return JsonResponse(
            {"error": "All registration fields are required."}, status=400
        )
    try:
        validate_email(data["email"])
    except ValidationError:
        return JsonResponse({"error": "Enter a valid email address."}, status=400)
    try:
        validate_password(data["password"])
    except ValidationError as error:
        return JsonResponse({"error": error.messages[0]}, status=400)
    if User.objects.filter(username=data["userName"]).exists():
        return JsonResponse({"error": "That username is already taken."}, status=409)

    try:
        user = User.objects.create_user(
            username=data["userName"],
            first_name=data["firstName"],
            last_name=data["lastName"],
            email=data["email"],
            password=data["password"],
        )
    except IntegrityError:
        return JsonResponse({"error": "Unable to create that user."}, status=409)
    return JsonResponse(
        {"userName": user.username, "status": "Registered"}, status=201
    )


def _proxy_error(operation):
    logger.exception("Dealership API request failed during %s", operation)
    return JsonResponse(
        {"error": "The dealership service is unavailable."}, status=502
    )


@require_GET
def get_dealerships(request):
    try:
        dealers = restapis.get_request("fetchDealers")
    except (RequestException, ValueError, KeyError):
        return _proxy_error("dealer listing")
    return JsonResponse({"status": 200, "dealers": dealers})


@require_GET
def get_dealerships_by_state(request, state):
    try:
        dealers = restapis.get_request(f"fetchDealers/{state}")
    except (RequestException, ValueError, KeyError):
        return _proxy_error("dealer state filter")
    return JsonResponse({"status": 200, "dealers": dealers})


@require_GET
def get_dealer_details(request, dealer_id):
    try:
        dealer = restapis.get_request(f"fetchDealer/{dealer_id}")
    except (RequestException, ValueError, KeyError):
        return _proxy_error("dealer details")
    if not dealer:
        return JsonResponse({"error": "Dealer not found."}, status=404)
    return JsonResponse({"status": 200, "dealer": dealer})


@require_GET
def get_dealer_reviews(request, dealer_id):
    try:
        reviews = restapis.get_request(f"fetchReviews/dealer/{dealer_id}")
        for review in reviews:
            review["sentiment"] = restapis.analyze_review_sentiments(
                review.get("review", "")
            )
    except (RequestException, ValueError, KeyError, TypeError):
        return _proxy_error("dealer reviews")
    return JsonResponse({"status": 200, "reviews": reviews})


@require_GET
def get_cars(request):
    cars = CarModel.objects.select_related("make").all()
    return JsonResponse(
        {
            "CarModels": [
                {
                    "CarMake": car.make.name,
                    "CarModel": car.name,
                    "Year": car.year,
                    "Type": car.car_type,
                }
                for car in cars
            ]
        }
    )


@csrf_exempt
@require_POST
def add_review(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Log in to post a review."}, status=401)
    data = _json_body(request)
    required = (
        "dealership",
        "review",
        "purchase_date",
        "car_make",
        "car_model",
        "car_year",
    )
    if not data or any(not data.get(field) for field in required):
        return JsonResponse({"error": "All review fields are required."}, status=400)
    try:
        dealership_id = int(data["dealership"])
        car_year = int(data["car_year"])
    except (TypeError, ValueError):
        return JsonResponse(
            {"error": "Dealer ID and car year must be integers."}, status=400
        )
    if car_year < 2015 or car_year > 2023:
        return JsonResponse(
            {"error": "Car year must be between 2015 and 2023."}, status=400
        )
    data["dealership"] = dealership_id
    data["car_year"] = car_year
    data["name"] = (
        f"{request.user.first_name} {request.user.last_name}".strip()
        or request.user.username
    )
    data["purchase"] = True
    try:
        review = restapis.post_review(data)
    except (RequestException, ValueError, KeyError):
        return _proxy_error("review submission")
    return JsonResponse({"status": 200, "review": review})
