"""Outbound HTTP proxy with timing and SSRF protection."""

import ipaddress
import socket
import time
from typing import Any
from urllib.parse import urlparse

import httpx

from app.config import settings
from app.models import HttpMethod


class SSRFError(ValueError):
    """Raised when a URL targets a blocked (private) network address."""


def _is_blocked_ip(ip_str: str) -> bool:
    """Return True if the IP is private, loopback, link-local, or reserved."""
    try:
        addr = ipaddress.ip_address(ip_str)
    except ValueError:
        return True
    return (
        addr.is_private
        or addr.is_loopback
        or addr.is_link_local
        or addr.is_reserved
        or addr.is_multicast
    )


def validate_url_ssrf(url: str) -> None:
    """
    Resolve hostname and reject URLs that point to private or local networks.

    Raises:
        SSRFError: If the host resolves to a blocked address.
        ValueError: If the URL is malformed or uses a non-http(s) scheme.
    """
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        raise ValueError("Only http and https URLs are allowed")
    if not parsed.hostname:
        raise ValueError("URL must include a hostname")

    hostname = parsed.hostname
    if hostname in ("localhost", "127.0.0.1", "::1"):
        raise SSRFError("Requests to localhost are not allowed")

    try:
        infos = socket.getaddrinfo(hostname, parsed.port or 80)
    except socket.gaierror as exc:
        raise ValueError(f"Could not resolve host: {hostname}") from exc

    for info in infos:
        ip = info[4][0]
        if _is_blocked_ip(ip):
            raise SSRFError(f"Requests to private or local addresses are not allowed: {ip}")


def _parse_response_body(response: httpx.Response) -> Any:
    """Return JSON object if possible, otherwise decoded text."""
    content_type = response.headers.get("content-type", "")
    if "application/json" in content_type:
        try:
            return response.json()
        except Exception:
            pass
    try:
        return response.json()
    except Exception:
        text = response.text
        if len(text) > settings.max_body_bytes:
            return text[: settings.max_body_bytes] + "...[truncated]"
        return text


async def execute_request(
    url: str,
    method: HttpMethod,
    headers: dict[str, str],
    body: str | None,
) -> tuple[int, dict[str, str], Any, float]:
    """
    Send an HTTP request and return status, headers, body, and elapsed ms.

    Returns:
        Tuple of (status_code, response_headers, body, response_time_ms).

    Raises:
        SSRFError: Blocked target URL.
        httpx.HTTPError: Network or timeout errors.
    """
    validate_url_ssrf(url)

    request_headers = {k: v for k, v in headers.items() if k.lower() != "host"}
    content: str | bytes | None = body
    if body and method in (HttpMethod.POST, HttpMethod.PUT):
        content = body.encode("utf-8") if isinstance(body, str) else body

    timeout = httpx.Timeout(settings.request_timeout_seconds)
    start = time.perf_counter()

    async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
        response = await client.request(
            method.value,
            url,
            headers=request_headers,
            content=content if method in (HttpMethod.POST, HttpMethod.PUT) else None,
        )

    elapsed_ms = (time.perf_counter() - start) * 1000
    resp_headers = dict(response.headers)
    resp_body = _parse_response_body(response)

    return response.status_code, resp_headers, resp_body, round(elapsed_ms, 2)
