def find_held_at_place(event: dict):
    rels = event.get("relations") or []
    if not isinstance(rels, list):
        return None

    for rel in rels:
        if not isinstance(rel, dict):
            continue
        if rel.get("type") == "held at" and rel.get("target-type") == "place":
            place = rel.get("place")
            if isinstance(place, dict):
                return place
    return None


def extract_lat_lng(place: dict):
    if not place:
        return None, None
    coords = place.get("coordinates")
    if not isinstance(coords, dict):
        return None, None
    lat = coords.get("latitude")
    lng = coords.get("longitude")
    if lat is None or lng is None:
        return None, None
    try:
        return round(float(lat), 5), round(float(lng), 5)
    except (TypeError, ValueError):
        return None, None


def extract_city_country(place: dict):
    city = None
    country = None

    area = place.get("area")
    if isinstance(area, dict):
        city = area.get("name")

        iso1 = area.get("iso-3166-1-codes")
        if isinstance(iso1, list) and iso1:
            country = iso1[0]

        if not country:
            iso2 = area.get("iso-3166-2-codes")
            if isinstance(iso2, list) and iso2:
                country = iso2[0]

    return city, country