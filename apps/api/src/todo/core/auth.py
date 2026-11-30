"""Login via Neon Auth (only for products that need it).

Neon Auth issues EdDSA (Ed25519) JWTs, valid 15 minutes, verifiable at
<NEON_AUTH_BASE_URL>/.well-known/jwks.json. The Auth URL includes the branch
path (e.g. `.../neondb/auth`); the token's issuer is its origin
(`https://...neonauth...`), so the two are derived separately.
Protect a route with `user: CurrentUser` in its signature. Without
NEON_AUTH_BASE_URL every protected route answers 503, so nothing is silently open.
"""

from functools import lru_cache
from typing import Annotated
from urllib.parse import urlsplit

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel

from todo.core.config import get_settings

_bearer = HTTPBearer(auto_error=False)


class User(BaseModel):
    id: str
    email: str | None = None


def auth_issuer(base_url: str) -> str:
    """The token `iss` for a Neon Auth base URL (origin, without the branch path)."""
    parts = urlsplit(base_url)
    return f"{parts.scheme}://{parts.netloc}"


@lru_cache
def _jwks_client(base_url: str) -> jwt.PyJWKClient:
    return jwt.PyJWKClient(f"{base_url.rstrip('/')}/.well-known/jwks.json", cache_keys=True)


def current_user(
    creds: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> User:
    base_url = get_settings().neon_auth_base_url
    if not base_url:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "login is not configured")
    if creds is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "missing bearer token")
    try:
        key = _jwks_client(base_url).get_signing_key_from_jwt(creds.credentials)
        claims = jwt.decode(
            creds.credentials,
            key.key,
            algorithms=["EdDSA"],
            issuer=auth_issuer(base_url),
            options={"verify_aud": False},
        )
    except jwt.PyJWTError as exc:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "invalid token") from exc
    return User(id=str(claims["sub"]), email=claims.get("email"))


CurrentUser = Annotated[User, Depends(current_user)]
