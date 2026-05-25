"""Evaluate user-defined assertion rules against an API response."""

import json
from typing import Any

from app.models import AssertionResult, AssertionRule, AssertionType


def _get_json_path(data: Any, path: str) -> Any:
    """
    Resolve a simple JSON path like $.user.id or user.id.

    Supports dot-separated keys on dicts and integer indices on lists.
    """
    clean = path.strip()
    if clean.startswith("$."):
        clean = clean[2:]
    elif clean.startswith("$"):
        clean = clean[1:].lstrip(".")

    if not clean:
        return data

    current = data
    for part in clean.split("."):
        if part == "":
            continue
        if isinstance(current, dict):
            if part not in current:
                raise KeyError(part)
            current = current[part]
        elif isinstance(current, list):
            try:
                idx = int(part)
                current = current[idx]
            except (ValueError, IndexError) as exc:
                raise KeyError(part) from exc
        else:
            raise KeyError(part)
    return current


def evaluate_assertions(
    rules: list[AssertionRule],
    status_code: int | None,
    response_time_ms: float | None,
    body: Any,
) -> list[AssertionResult]:
    """Run all assertion rules and return per-rule pass/fail results."""
    results: list[AssertionResult] = []

    for rule in rules:
        passed = False
        message = ""

        try:
            if rule.type == AssertionType.STATUS_EQUALS:
                expected = int(rule.value)
                passed = status_code == expected
                message = f"Status {status_code} == {expected}" if passed else (
                    f"Expected status {expected}, got {status_code}"
                )

            elif rule.type == AssertionType.STATUS_IN:
                expected_list = [int(x) for x in rule.value]
                passed = status_code in expected_list
                message = (
                    f"Status {status_code} in {expected_list}"
                    if passed
                    else f"Expected status in {expected_list}, got {status_code}"
                )

            elif rule.type == AssertionType.RESPONSE_TIME_LT:
                limit = float(rule.value)
                rt = response_time_ms or 0
                passed = rt < limit
                message = (
                    f"Response time {rt}ms < {limit}ms"
                    if passed
                    else f"Response time {rt}ms >= {limit}ms"
                )

            elif rule.type == AssertionType.BODY_CONTAINS:
                needle = str(rule.value)
                text = (
                    json.dumps(body) if isinstance(body, (dict, list)) else str(body or "")
                )
                passed = needle in text
                message = (
                    f"Body contains '{needle}'"
                    if passed
                    else f"Body does not contain '{needle}'"
                )

            elif rule.type == AssertionType.JSON_PATH_EQUALS:
                spec = rule.value
                if not isinstance(spec, dict):
                    raise ValueError("json_path_equals value must be {path, expected}")
                path = str(spec.get("path", ""))
                expected = spec.get("expected")
                actual = _get_json_path(body, path)
                passed = actual == expected
                message = (
                    f"{path} == {expected!r} (got {actual!r})"
                    if passed
                    else f"{path}: expected {expected!r}, got {actual!r}"
                )

            else:
                message = f"Unknown assertion type: {rule.type}"
                passed = False

        except Exception as exc:
            passed = False
            message = str(exc)

        results.append(
            AssertionResult(rule=rule, passed=passed, message=message)
        )

    return results


def overall_pass(results: list[AssertionResult], had_error: bool) -> bool:
    """True when no transport error and all assertions passed (vacuous if none)."""
    if had_error:
        return False
    if not results:
        return True
    return all(r.passed for r in results)
