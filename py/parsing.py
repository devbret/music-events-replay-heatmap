import json
import re

MONTH_RE = re.compile(r"^(\d{4}-(?:0[1-9]|1[0-2]))")


def parse_month(date_str: str):
    if not date_str:
        return None

    match = MONTH_RE.match(date_str)
    return match.group(1) if match else None


def iter_ndjson(path: str):
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                yield json.loads(line)
            except json.JSONDecodeError:
                continue