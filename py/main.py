import json

from .config import INPUT_FILE, OUTPUT_FILE
from .timeline import build_output, collect_events


def main():
    timeline, total_processed, total_skipped, total_read = collect_events(INPUT_FILE)
    output = build_output(timeline, total_processed, total_skipped, total_read)

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(output, f, separators=(",", ":"))

    print(f"Read lines: {total_read}")
    print(f"Processed events: {total_processed}")
    print(f"Skipped events: {total_skipped}")
    print(f"Wrote: {OUTPUT_FILE}")