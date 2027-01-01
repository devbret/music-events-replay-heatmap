from collections import defaultdict

from .extraction import extract_city_country, extract_lat_lng, find_held_at_place
from .parsing import iter_ndjson, parse_month


def collect_events(path: str):
    timeline = defaultdict(list)
    total_processed = 0
    total_skipped = 0
    total_read = 0

    for event in iter_ndjson(path):
        total_read += 1

        if not isinstance(event, dict):
            total_skipped += 1
            continue

        event_id = event.get("id")
        name = event.get("name")

        life_span = event.get("life-span") or {}
        begin_date = life_span.get("begin")
        month_key = parse_month(begin_date)

        if not month_key:
            total_skipped += 1
            continue

        place = find_held_at_place(event)
        lat, lng = extract_lat_lng(place or {})
        if lat is None or lng is None:
            total_skipped += 1
            continue

        city, country = extract_city_country(place or {})
        venue = (place or {}).get("name")

        timeline[month_key].append({
            "id": event_id,
            "name": name,
            "lat": lat,
            "lng": lng,
            "city": city,
            "country": country,
            "venue": venue,
            "date": begin_date[:10] if isinstance(begin_date, str) else None,
        })

        total_processed += 1

    return timeline, total_processed, total_skipped, total_read


def build_output(timeline, total_processed: int, total_skipped: int, total_read: int):
    sorted_months = sorted(timeline.keys())

    return {
        "meta": {
            "total_lines_read": total_read,
            "total_events": total_processed,
            "total_months": len(sorted_months),
            "start_month": sorted_months[0] if sorted_months else None,
            "end_month": sorted_months[-1] if sorted_months else None,
            "skipped": total_skipped,
        },
        "timeline": [{"month": m, "events": timeline[m]} for m in sorted_months],
    }