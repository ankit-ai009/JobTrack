from rest_framework.test import APITestCase


class JobTrackTests(APITestCase):
    def signup(self, email):
        r = self.client.post("/api/auth/register/", {"name": "T", "email": email, "password": "secret1"}, format="json")
        self.assertEqual(r.status_code, 201, r.data)
        return r.data["access"]

    def as_user(self, token):
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def make_app(self, role="Backend Dev", company="Acme"):
        c = self.client.post("/api/companies/", {"name": company}, format="json").data["id"]
        return c, self.client.post("/api/applications/", {"company": c, "role": role}, format="json").data["id"]

    def test_login_returns_tokens(self):
        self.signup("a@x.com")
        self.client.credentials()
        r = self.client.post("/api/auth/login/", {"username": "a@x.com", "password": "secret1"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertIn("access", r.data)

    def test_requires_auth(self):
        self.assertEqual(self.client.get("/api/applications/").status_code, 401)

    def test_records_are_user_scoped(self):
        self.as_user(self.signup("a@x.com"))
        company, app = self.make_app()
        self.as_user(self.signup("b@x.com"))
        self.assertEqual(self.client.get("/api/applications/").data["count"], 0)
        self.assertEqual(self.client.get(f"/api/applications/{app}/").status_code, 404)
        r = self.client.post("/api/applications/", {"company": company, "role": "X"}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_status_update_filter_notes_and_stats(self):
        self.as_user(self.signup("a@x.com"))
        _, app = self.make_app()
        self.client.patch(f"/api/applications/{app}/", {"status": "interview"}, format="json")
        self.assertEqual(self.client.get("/api/applications/?status=interview").data["count"], 1)
        self.assertEqual(self.client.patch(f"/api/applications/{app}/", {"status": "bogus"}, format="json").status_code, 400)
        self.client.post("/api/notes/", {"application": app, "text": "Phone screen Tuesday"}, format="json")
        self.assertEqual(self.client.get(f"/api/notes/?application={app}").data["count"], 1)
        self.assertEqual(self.client.get("/api/applications/stats/").data["by_status"]["interview"], 1)
