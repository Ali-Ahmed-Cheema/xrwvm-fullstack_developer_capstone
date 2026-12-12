import os
from pathlib import Path
import importlib
import unittest

os.environ["NLTK_DATA"] = str(Path(__file__).resolve().parent)
app = importlib.import_module("app").app


class SentimentEndpointTests(unittest.TestCase):
    def test_analyze_returns_json_sentiment(self):
        response = app.test_client().get("/analyze/Fantastic%20services")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json(), {"sentiment": "positive"})
