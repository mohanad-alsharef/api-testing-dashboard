"""Tests for assertion rule evaluation."""

from app.models import AssertionRule, AssertionType
from app.services.assertions import evaluate_assertions, overall_pass


def test_status_equals_pass() -> None:
    """status_equals passes on match."""
    rules = [
        AssertionRule(type=AssertionType.STATUS_EQUALS, value=200),
    ]
    results = evaluate_assertions(rules, 200, 100.0, {})
    assert results[0].passed is True


def test_status_equals_fail() -> None:
    """status_equals fails on mismatch."""
    rules = [AssertionRule(type=AssertionType.STATUS_EQUALS, value=200)]
    results = evaluate_assertions(rules, 404, 100.0, {})
    assert results[0].passed is False


def test_response_time_lt() -> None:
    """response_time_lt compares milliseconds."""
    rules = [AssertionRule(type=AssertionType.RESPONSE_TIME_LT, value=500)]
    results = evaluate_assertions(rules, 200, 120.5, {})
    assert results[0].passed is True
    results_fail = evaluate_assertions(rules, 200, 600.0, {})
    assert results_fail[0].passed is False


def test_body_contains() -> None:
    """body_contains searches serialized body."""
    rules = [AssertionRule(type=AssertionType.BODY_CONTAINS, value="success")]
    results = evaluate_assertions(rules, 200, 50.0, {"message": "success"})
    assert results[0].passed is True


def test_json_path_equals() -> None:
    """json_path_equals reads nested field."""
    rules = [
        AssertionRule(
            type=AssertionType.JSON_PATH_EQUALS,
            value={"path": "$.user.id", "expected": 42},
        )
    ]
    results = evaluate_assertions(rules, 200, 10.0, {"user": {"id": 42}})
    assert results[0].passed is True


def test_overall_pass_empty_rules() -> None:
    """No assertions means pass when no error."""
    assert overall_pass([], had_error=False) is True
    assert overall_pass([], had_error=True) is False
