"""Tests for JSON Schema validation service."""

from app.services.schema_validator import validate_json_schema


def test_validate_skipped_when_no_schema() -> None:
    """None schema returns None valid flag."""
    valid, errors = validate_json_schema({"a": 1}, None)
    assert valid is None
    assert errors == []


def test_validate_valid_payload() -> None:
    """Matching payload passes validation."""
    schema = {
        "type": "object",
        "properties": {"id": {"type": "integer"}, "name": {"type": "string"}},
        "required": ["id"],
    }
    valid, errors = validate_json_schema({"id": 1, "name": "x"}, schema)
    assert valid is True
    assert errors == []


def test_validate_invalid_payload() -> None:
    """Wrong types produce error messages."""
    schema = {"type": "object", "properties": {"id": {"type": "integer"}}}
    valid, errors = validate_json_schema({"id": "not-int"}, schema)
    assert valid is False
    assert len(errors) >= 1


def test_validate_malformed_schema() -> None:
    """Invalid schema definition returns schema error."""
    valid, errors = validate_json_schema({}, {"type": 123})
    assert valid is False
    assert any("Invalid JSON Schema" in e for e in errors)
