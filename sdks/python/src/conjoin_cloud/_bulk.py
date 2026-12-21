from __future__ import annotations

import json
from collections.abc import Mapping, Sequence
from dataclasses import replace
from typing import Literal

from conjoin_cloud._errors import ConjoinConfigurationError
from conjoin_cloud._idempotency import generate_idempotency_key, validate_idempotency_key
from conjoin_cloud._request_options import RequestOptions, coerce_request_options

Plan = Literal["build", "pro", "business", "enterprise"]
_LIMITS = {
    "to": {"build": 50, "pro": 100, "business": 500, "enterprise": 1000},
    "tasks": {"build": 10, "pro": 100, "business": 1000, "enterprise": 5000},
}
_MAX_BYTES = 500 * 1024


def _size(value: object) -> int:
    return len(
        json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode()
    )


def split_requests(
    body: Mapping[str, object],
    field: Literal["to", "tasks"],
    batch_size: int | None,
    plan: Plan | None,
    request_options: RequestOptions | Mapping[str, object] | None,
) -> list[tuple[dict[str, object], RequestOptions]]:
    limits = _LIMITS[field]
    maximum = limits.get(plan if plan is not None else "enterprise", 0)
    size = (
        batch_size
        if batch_size is not None
        else limits.get(plan if plan is not None else "build", 0)
    )
    if type(size) is not int or not 1 <= size <= maximum:
        raise ConjoinConfigurationError("Choose a positive batch size within the plan limit.")
    items = body.get(field)
    if not isinstance(items, Sequence) or isinstance(items, (str, bytes)) or not items:
        raise ConjoinConfigurationError("Supply at least one item.")
    if field == "to" and (body.get("cc") or body.get("bcc")):
        raise ConjoinConfigurationError("Use send for email with Cc or Bcc recipients.")
    options = coerce_request_options(request_options)
    key = validate_idempotency_key(
        options.idempotency_key
        if options.idempotency_key is not None
        else generate_idempotency_key()
    )
    overhead = _size({**body, field: []})
    used = overhead
    batches: list[list[object]] = []
    batch: list[object] = []
    for item in items:
        length = _size(item)
        if length + overhead > _MAX_BYTES:
            raise ConjoinConfigurationError("A single item exceeds the request size limit.")
        if batch and (len(batch) == size or used + 1 + length > _MAX_BYTES):
            batches.append(batch)
            batch = []
            used = overhead
        used += length + int(bool(batch))
        batch.append(item)
    batches.append(batch)
    return [
        (
            {**body, field: part},
            replace(options, idempotency_key=validate_idempotency_key(f"{key}:{index}")),
        )
        for index, part in enumerate(batches)
    ]
