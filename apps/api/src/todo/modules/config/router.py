from fastapi import APIRouter

from todo.core.config import get_settings
from todo.modules.config.schemas import ConfigRead

router = APIRouter()


@router.get("/config", response_model=ConfigRead)
async def read_config() -> ConfigRead:
    """Runtime config for the web app (public values only)."""
    return ConfigRead(neon_auth_base_url=get_settings().neon_auth_base_url or None)
