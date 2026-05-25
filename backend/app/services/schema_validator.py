"""JSON Schema validation for API response bodies."""

from typing import Any

from jsonschema import Draft7Validator
from jsonschema.exceptions import SchemaError, ValidationError
from jsonschema.exceptions import UnknownType


def validate_json_schema(
    data: Any, schema: dict[str, Any] | None
) -> tuple[bool | None, list[str]]:
    """
    Validate data against a JSON Schema.

    Returns:
        (None, []) if schema is None/empty (skipped).
        (True, []) if valid.
        (False, errors) if invalid or schema is malformed.
    """
    if not schema:
        return None, []

    try:
        validator = Draft7Validator(schema)
    except SchemaError as exc:
        return False, [f"Invalid JSON Schema: {exc.message}"]

    try:
        errors = sorted(validator.iter_errors(data), key=lambda e: e.path)
    except (UnknownType, ValidationError, TypeError) as exc:
        return False, [f"Invalid JSON Schema: {exc}"]
    if not errors:
        return True, []

    messages = [
        f"{'/'.join(str(p) for p in err.path) or 'root'}: {err.message}"
        for err in errors[:20]
    ]
    return False, messages
