"""Pydantic models for API request and response payloads."""

from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class HttpMethod(str, Enum):
    """Supported HTTP methods for outbound proxy requests."""

    GET = "GET"
    POST = "POST"
    PUT = "PUT"
    DELETE = "DELETE"


class AssertionType(str, Enum):
    """Supported assertion rule types."""

    STATUS_EQUALS = "status_equals"
    STATUS_IN = "status_in"
    RESPONSE_TIME_LT = "response_time_lt"
    BODY_CONTAINS = "body_contains"
    JSON_PATH_EQUALS = "json_path_equals"


class AssertionRule(BaseModel):
    """A single assertion rule to evaluate against a response."""

    type: AssertionType
    value: Any = Field(
        description="Rule-specific value: number, list, string, or {path, expected}"
    )


class ExecuteRequest(BaseModel):
    """Incoming payload for POST /api/execute."""

    url: str
    method: HttpMethod = HttpMethod.GET
    headers: dict[str, str] = Field(default_factory=dict)
    body: str | None = None
    json_schema: dict[str, Any] | None = None
    assertions: list[AssertionRule] = Field(default_factory=list)


class AssertionResult(BaseModel):
    """Result of evaluating one assertion rule."""

    rule: AssertionRule
    passed: bool
    message: str


class ExecuteResponse(BaseModel):
    """Structured result returned to the frontend."""

    status_code: int | None = None
    response_time_ms: float | None = None
    headers: dict[str, str] = Field(default_factory=dict)
    body: Any = None
    schema_valid: bool | None = None
    schema_errors: list[str] = Field(default_factory=list)
    assertion_results: list[AssertionResult] = Field(default_factory=list)
    overall_pass: bool = True
    error: str | None = None
