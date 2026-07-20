import jwt

def decode_jwt(token: str):
    """Decode a JWT token and return the payload."""
    if token.startswith("Bearer "):
        token = token[7:]

    try:
        payload = jwt.decode(token, options={"verify_signature": False})
        return payload
    except Exception:
        return {}
