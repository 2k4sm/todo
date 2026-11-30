"""App factory: wires config, logging, errors and the feature routers.

Every router is mounted under /api (the web container forwards /api/* here).
"""

from fastapi import FastAPI

from todo.core.config import get_settings
from todo.core.errors import register_error_handlers
from todo.core.logging import configure_logging
from todo.modules.config.router import router as config_router
from todo.modules.health.router import router as health_router
from todo.modules.tasks.router import router as tasks_router


def create_app() -> FastAPI:
    settings = get_settings()
    configure_logging(settings.log_level)
    app = FastAPI(
        title="Todo",
        version="0.1.0",
        openapi_url="/api/openapi.json",
        docs_url="/api/docs" if settings.environment != "production" else None,
    )
    register_error_handlers(app)
    # One line per feature module, all under /api.
    app.include_router(health_router, prefix="/api")
    app.include_router(config_router, prefix="/api")
    app.include_router(tasks_router, prefix="/api")
    return app


app = create_app()
