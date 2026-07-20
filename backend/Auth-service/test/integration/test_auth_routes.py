from fastapi.testclient import TestClient

ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsImtpZCI6IitvQk5xeUZrR2dkdTFWQUwiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3B4c2N1a2tkdHl0dmp2Zm9va2JtLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiI3NTY5MDhmMi0wODg3LTQwYzUtYmQ3NS01NjAxMzE3ZTg3NjgiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzU5ODM0OTA3LCJpYXQiOjE3NTk4MzEzMDcsImVtYWlsIjoicHVsaW5kdXZAZ21haWwuY29tIiwicGhvbmUiOiIiLCJhcHBfbWV0YWRhdGEiOnsicHJvdmlkZXIiOiJnb29nbGUiLCJwcm92aWRlcnMiOlsiZ29vZ2xlIl19LCJ1c2VyX21ldGFkYXRhIjp7ImF2YXRhcl91cmwiOiJodHRwczovL2xoMy5nb29nbGV1c2VyY29udGVudC5jb20vYS9BQ2c4b2NKMEJ5MEFHbzFsMTZUWEpwY0g5aVRVQTFPQTNkZWpLRGNuX1NNSTVEdzZFWS1BREs3ZzVnPXM5Ni1jIiwiZW1haWwiOiJwdWxpbmR1dkBnbWFpbC5jb20iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwiZnVsbF9uYW1lIjoiUHVsaW5kdSBSYW5hd2VlcmEiLCJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJuYW1lIjoiUHVsaW5kdSBSYW5hd2VlcmEiLCJwaG9uZV92ZXJpZmllZCI6ZmFsc2UsInBpY3R1cmUiOiJodHRwczovL2xoMy5nb29nbGV1c2VyY29udGVudC5jb20vYS9BQ2c4b2NKMEJ5MEFHbzFsMTZUWEpwY0g5aVRVQTFPQTNkZWpLRGNuX1NNSTVEdzZFWS1BREs3ZzVnPXM5Ni1jIiwicHJvdmlkZXJfaWQiOiIxMTA1MDM0NzI1MjQ4NjgxMjM1MzYiLCJzdWIiOiIxMTA1MDM0NzI1MjQ4NjgxMjM1MzYifSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwxIiwiYW1yIjpbeyJtZXRob2QiOiJvYXV0aCIsInRpbWVzdGFtcCI6MTc1OTgwOTc2Nn1dLCJzZXNzaW9uX2lkIjoiNWVjZjlmNGYtMjJiOC00MGY3LWIyY2MtYmJiZGVlMGVmYjM2IiwiaXNfYW5vbnltb3VzIjpmYWxzZX0.XFliQ9baD-5Gak42CiT4xU5jA8yjsUzIwU5hWm6tHTU"

def test_healthz_endpoint(client: TestClient):
    """
    Tests the GET /healthz endpoint by making a request to the healthz endpoint.
    """
    response = client.get("/healthz")
    
    assert response.status_code == 200
    assert response.json() == {"ok": True}

def test_verify_endpoint_no_token(client: TestClient):
    """
    Tests GET /auth/verify when no Authorization header is provided.
    """
    response = client.get("/verify")
    assert response.status_code == 401
    assert response.json() == {"detail": "Missing or invalid Authorization header"}

def test_verify_endpoint_with_valid_token(client: TestClient):
    """
    Tests GET /verify with a valid Authorization header.
    """
    headers = {"Authorization": "Bearer " + ACCESS_TOKEN}
    response = client.get("/verify", headers=headers)
    assert response.status_code == 200

def test_introspect_endpoint_no_api_key(client: TestClient):
    """
    Tests POST /auth/introspect without the required internal API key.
    """
    response = client.post("/introspect", json={"token": ACCESS_TOKEN})
    assert response.status_code == 403
    assert response.json() == {"detail": "Invalid or missing internal API key"}

def test_introspect_endpoint_with_api_key(client: TestClient):
    """
    Tests POST /introspect with the correct internal API key.
    """
    headers = {"X-internal-api-key": "d02adb458a6abc8d1f1df3e63c7d8fbeb1294bc3f03b516c61ea675c6578d560"}
    body = {"token": ACCESS_TOKEN}
    
    response = client.post("/introspect", headers=headers, json=body)
    
    assert response.status_code == 200


    

def test_get_user_details_endpoint(client: TestClient):
    """
    Tests POST /get-user endpoint.
    """
    request_body = {"user_id": "756908f2-0887-40c5-bd75-5601317e8768"}
    response = client.post("/get-user", json=request_body)
    
    assert response.status_code == 200
    assert response.json()["user"]["user_metadata"]["email"] == "pulinduv@gmail.com" 