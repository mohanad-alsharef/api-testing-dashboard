"""Tests for POST /api/execute proxy and SSRF guard."""

from unittest.mock import AsyncMock, patch

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app
from app.services.http_client import SSRFError, validate_url_ssrf


@pytest.fixture
async def client() -> AsyncClient:
    """Test client for API routes."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.mark.asyncio
async def test_execute_get_success(client: AsyncClient) -> None:
    """Successful GET returns status, body, and timing."""
    mock_execute = AsyncMock(
        return_value=(200, {"content-type": "application/json"}, {"ok": True}, 12.5)
    )
    with patch("app.routers.proxy.execute_request", mock_execute):
        response = await client.post(
            "/api/execute",
            json={
                "url": "https://api.example.com/data",
                "method": "GET",
                "headers": {},
            },
        )

    assert response.status_code == 200
    data = response.json()
    assert data["status_code"] == 200
    assert data["body"] == {"ok": True}
    assert data["response_time_ms"] == 12.5
    assert data["error"] is None
    assert data["overall_pass"] is True


@pytest.mark.asyncio
async def test_execute_blocks_localhost(client: AsyncClient) -> None:
    """Requests to localhost return 400."""
    response = await client.post(
        "/api/execute",
        json={"url": "http://localhost:8080/", "method": "GET"},
    )
    assert response.status_code == 400


def test_ssrf_rejects_loopback_hostname() -> None:
    """validate_url_ssrf rejects localhost by name."""
    with pytest.raises(SSRFError):
        validate_url_ssrf("http://localhost/api")


@pytest.mark.asyncio
async def test_execute_post_with_body(client: AsyncClient) -> None:
    """POST forwards JSON body to target."""
    mock_execute = AsyncMock(
        return_value=(201, {}, {"id": 1}, 20.0)
    )
    with patch("app.routers.proxy.execute_request", mock_execute):
        response = await client.post(
            "/api/execute",
            json={
                "url": "https://api.example.com/items",
                "method": "POST",
                "headers": {"Content-Type": "application/json"},
                "body": '{"name": "test"}',
            },
        )

    assert response.status_code == 200
    assert response.json()["status_code"] == 201
    mock_execute.assert_awaited_once()
