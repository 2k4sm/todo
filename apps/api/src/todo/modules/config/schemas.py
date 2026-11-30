from pydantic import BaseModel


class ConfigRead(BaseModel):
    """Public runtime configuration the browser needs before sign-in.

    Only values that are safe to expose belong here. The Neon Auth base URL is
    public: the browser has to call it to sign a user in.
    """

    neon_auth_base_url: str | None = None
