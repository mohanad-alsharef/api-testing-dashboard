"""Proxy endpoint to execute outbound API requests."""

import httpx
from fastapi import APIRouter, HTTPException

from app.models import ExecuteRequest, ExecuteResponse
from app.services.assertions import evaluate_assertions, overall_pass
from app.services.http_client import SSRFError, execute_request
from app.services.schema_validator import validate_json_schema

router = APIRouter(prefix="/api", tags=["proxy"])


@router.post("/execute", response_model=ExecuteResponse)
async def execute_api_request(payload: ExecuteRequest) -> ExecuteResponse:
    """
    Forward an HTTP request to the target URL and return timing, body, and checks.
    """
    status_code: int | None = None
    response_time_ms: float | None = None
    headers: dict[str, str] = {}
    body = None
    error: str | None = None

    try:
        status_code, headers, body, response_time_ms = await execute_request(
            payload.url,
            payload.method,
            payload.headers,
            payload.body,
        )
    except SSRFError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except httpx.TimeoutException:
        error = "Request timed out"
    except httpx.HTTPError as exc:
        error = f"Request failed: {exc}"

    schema_valid, schema_errors = (None, [])
    if error is None and payload.json_schema is not None:
        schema_valid, schema_errors = validate_json_schema(body, payload.json_schema)

    assertion_results = []
    if error is None:
        assertion_results = evaluate_assertions(
            payload.assertions,
            status_code,
            response_time_ms,
            body,
        )

    schema_ok = schema_valid is not False
    assertions_ok = overall_pass(assertion_results, had_error=error is not None)
    opass = error is None and schema_ok and assertions_ok

    return ExecuteResponse(
        status_code=status_code,
        response_time_ms=response_time_ms,
        headers=headers,
        body=body,
        schema_valid=schema_valid,
        schema_errors=schema_errors,
        assertion_results=assertion_results,
        overall_pass=opass,
        error=error,
    )
