import json
from unittest.mock import patch

from django.contrib.auth.models import User
from django.test import TestCase

from .models import CarMake, CarModel


class UserAndInventoryTests(TestCase):
    def test_registration_creates_user_and_login_sets_session(self):
        registration = self.client.post(
            "/djangoapp/register",
            data=json.dumps(
                {
                    "userName": "carfan",
                    "firstName": "Car",
                    "lastName": "Fan",
                    "email": "carfan@example.com",
                    "password": "StrongPass123!a",
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(registration.status_code, 201)
        self.assertTrue(User.objects.get(username="carfan").check_password("StrongPass123!a"))

        response = self.client.post(
            "/djangoapp/login",
            data=json.dumps({"userName": "carfan", "password": "StrongPass123!a"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "Authenticated")

    def test_registration_rejects_duplicate_username(self):
        User.objects.create_user(username="carfan", password="StrongPass123!a")
        response = self.client.post(
            "/djangoapp/register",
            data=json.dumps(
                {
                    "userName": "carfan",
                    "firstName": "Car",
                    "lastName": "Fan",
                    "email": "carfan@example.com",
                    "password": "StrongPass123!a",
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409)

    def test_car_models_are_returned_with_their_make(self):
        make = CarMake.objects.create(name="Toyota")
        CarModel.objects.create(
            make=make,
            name="Camry",
            year=2020,
            car_type=CarModel.CarType.SEDAN,
        )
        response = self.client.get("/djangoapp/get_cars")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["CarModels"][0]["CarMake"], "Toyota"
        )

    @patch("djangoapp.views.restapis.get_request")
    def test_dealer_list_is_proxied(self, get_request):
        get_request.return_value = [{"id": 29, "state": "Kansas"}]
        response = self.client.get("/djangoapp/get_dealers")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["dealers"][0]["id"], 29)

    def test_static_pages_render(self):
        self.assertEqual(self.client.get("/about/").status_code, 200)
        self.assertEqual(self.client.get("/contact/").status_code, 200)

    def test_logout_clears_session_and_reviews_require_authentication(self):
        user = User.objects.create_user(username="carfan", password="StrongPass123!a")
        self.client.force_login(user)
        logout_response = self.client.post("/djangoapp/logout")
        self.assertEqual(logout_response.json()["status"], "Logged out")
        self.assertNotIn("_auth_user_id", self.client.session)

        review_response = self.client.post(
            "/djangoapp/add_review",
            data=json.dumps({"review": "Not logged in"}),
            content_type="application/json",
        )
        self.assertEqual(review_response.status_code, 401)

    def test_get_logout_returns_empty_username_and_clears_session(self):
        user = User.objects.create_user(username="carfan", password="StrongPass123!a")
        self.client.force_login(user)

        response = self.client.get("/djangoapp/logout")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"userName": ""})
        self.assertNotIn("_auth_user_id", self.client.session)

    @patch("djangoapp.views.restapis.post_review")
    def test_authenticated_user_can_submit_review(self, post_review):
        user = User.objects.create_user(
            username="carfan",
            first_name="Car",
            last_name="Fan",
            password="StrongPass123!a",
        )
        self.client.force_login(user)
        post_review.return_value = {"id": 51, "review": "Fantastic services"}
        response = self.client.post(
            "/djangoapp/add_review",
            data=json.dumps(
                {
                    "dealership": 29,
                    "review": "Fantastic services",
                    "purchase_date": "2024-01-15",
                    "car_make": "Toyota",
                    "car_model": "Camry",
                    "car_year": 2020,
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["review"]["id"], 51)
        self.assertEqual(post_review.call_args.args[0]["name"], "Car Fan")
