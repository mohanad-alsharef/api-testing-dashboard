"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import proxy

app = FastAPI(
    title="API Testing Dashboard",
    description="Proxy API requests with timing, schema validation, and assertions",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(proxy.router)


@app.get("/health")
async def health() -> dict[str, str]:
    """Health check for Docker and load balancers."""
    return {"status": "ok"}
