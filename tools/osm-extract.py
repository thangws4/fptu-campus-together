#!/usr/bin/env python3
"""Tải dữ liệu OpenStreetMap quanh Đại học FPT Hà Nội và chiếu về mét cục bộ.

Đầu ra:
  reference/osm/raw.json      dữ liệu gốc từ OSM API (ODbL)
  reference/osm/campus.json   footprint đã chiếu: x = đông (m), z = nam (m),
                              gốc = trọng tâm polygon khuôn viên (way 800878327)
  reference/osm/summary.md    bảng kích thước (hộp bao xoay nhỏ nhất)

Chạy: python3 tools/osm-extract.py [--offline]
"""
import json
import math
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "reference" / "osm"
BBOX = (105.5150, 21.0070, 105.5330, 21.0200)  # min lon, min lat, max lon, max lat
CAMPUS_WAY = 800878327
R = 6378137.0
KEEP_RANGE = (-450, 450, -350, 450)  # x min/max, z min/max quanh gốc


def fetch():
    url = "https://api.openstreetmap.org/api/0.6/map.json?bbox=%s,%s,%s,%s" % BBOX
    req = urllib.request.Request(url, headers={"User-Agent": "fptu-campus-game/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)


def shoelace(p):
    return abs(sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p)))) / 2


def convex_hull(points):
    """Monotone chain, bỏ các điểm nằm thẳng hàng giữa hai đỉnh."""
    ordered = sorted(set(points))

    def chain(sequence):
        hull = []
        for point in sequence:
            while len(hull) >= 2:
                ax, az = hull[-2]
                bx, bz = hull[-1]
                x, z = point
                if (bx - ax) * (z - az) > (bz - az) * (x - ax):
                    break
                hull.pop()
            hull.append(point)
        return hull

    return chain(ordered)[:-1] + chain(reversed(ordered))[:-1] if len(ordered) > 1 else ordered


def min_obb(p):
    """Hộp bao xoay nhỏ nhất: (dài theo cạnh, rộng, góc độ, tâm)."""
    hull = convex_hull(p)
    if len(hull) == 1:
        return 0, 0, 0, hull[0]
    best = None
    for i in range(len(hull)):
        (ax, az), (bx, bz) = hull[i - 1], hull[i]
        ang = math.atan2(bz - az, bx - ax)
        c, s = math.cos(-ang), math.sin(-ang)
        rx = [x * c - z * s for x, z in hull]
        rz = [x * s + z * c for x, z in hull]
        w, h = max(rx) - min(rx), max(rz) - min(rz)
        if best is None or w * h < best[0]:
            mx, mz = (max(rx) + min(rx)) / 2, (max(rz) + min(rz)) / 2
            c2, s2 = math.cos(ang), math.sin(ang)
            best = (w * h, w, h, math.degrees(ang), (mx * c2 - mz * s2, mx * s2 + mz * c2))
    return best[1:]


def kind_of(t):
    for key in ("building", "leisure", "natural", "amenity", "landuse", "highway", "area:highway", "barrier"):
        if key in t:
            k = f"{key}:{t[key]}"
            return k + (f":{t['sport']}" if "sport" in t else "")
    return None


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    raw_path = OUT / "raw.json"
    if "--offline" in sys.argv and raw_path.exists():
        data = json.loads(raw_path.read_text())
    else:
        data = fetch()
        raw_path.write_text(json.dumps(data))

    nodes = {e["id"]: (e["lat"], e["lon"]) for e in data["elements"] if e["type"] == "node"}
    ways = {e["id"]: e for e in data["elements"] if e["type"] == "way"}
    camp = [nodes[n] for n in ways[CAMPUS_WAY]["nodes"][:-1]]
    lat0 = sum(p[0] for p in camp) / len(camp)
    lon0 = sum(p[1] for p in camp) / len(camp)
    # Differential east/south scales from the WGS84 ellipsoid at the campus origin.
    phi = math.radians(lat0)
    e2 = 6.6943799901413165e-3
    w = math.sqrt(1 - e2 * math.sin(phi) ** 2)
    prime_vertical = R / w
    meridional = R * (1 - e2) / w ** 3
    kx = math.pi / 180 * prime_vertical * math.cos(phi)
    kz = math.pi / 180 * meridional

    def xy(n):
        lat, lon = nodes[n]
        return ((lon - lon0) * kx, -(lat - lat0) * kz)

    def describe(fid, ftype, tags, ring_ids, inner=()):
        pts = [xy(n) for n in ring_ids if n in nodes]
        if not pts:
            return None
        cx = sum(p[0] for p in pts) / len(pts)
        cz = sum(p[1] for p in pts) / len(pts)
        x0, x1, z0, z1 = KEEP_RANGE
        if not (x0 < cx < x1 and z0 < cz < z1):
            return None
        closed = ring_ids[0] == ring_ids[-1]
        f = {"osm": f"{ftype}/{fid}", "kind": kind_of(tags), "name": tags.get("name", ""), "tags": tags,
             "closed": closed, "points": [[round(x, 2), round(z, 2)] for x, z in pts]}
        if closed and len(pts) >= 4:
            ring = pts[:-1]
            length, width, ang, c = min_obb(ring)
            if width > length:
                length, width, ang = width, length, ang + 90
            ang = (ang + 90) % 180 - 90
            f.update(center=[round(c[0], 1), round(c[1], 1)], length=round(length, 1), width=round(width, 1),
                     angleDeg=round(ang, 1), areaM2=round(shoelace(ring)))
        if inner:
            f["holes"] = [[[round(v, 2) for v in xy(n)] for n in ways[i]["nodes"] if n in nodes] for i in inner]
        return f

    feats = []
    for w in ways.values():
        t = w.get("tags", {})
        if kind_of(t):
            f = describe(w["id"], "way", t, w["nodes"])
            if f:
                feats.append(f)
    for r in (e for e in data["elements"] if e["type"] == "relation"):
        t = r.get("tags", {})
        if t.get("type") != "multipolygon" or not kind_of(t):
            continue
        outers = [m["ref"] for m in r["members"] if m["role"] == "outer" and m["ref"] in ways]
        inners = [m["ref"] for m in r["members"] if m["role"] == "inner" and m["ref"] in ways]
        if len(outers) == 1:
            f = describe(r["id"], "relation", t, ways[outers[0]]["nodes"], inners)
            if f:
                feats.append(f)

    meta = {"source": "© OpenStreetMap contributors, ODbL 1.0", "origin": {"lat": lat0, "lon": lon0},
            "axes": "x = đông (m), z = nam (m); angleDeg = góc cạnh dài so với trục +x, chiều kim đồng hồ khi nhìn từ trên xuống",
            "features": feats}
    (OUT / "campus.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1))

    rows = [f for f in feats if f.get("center") and not f["kind"].startswith(("highway", "barrier"))]
    rows.sort(key=lambda f: (f["kind"], f["name"]))
    lines = ["# Kích thước từ OpenStreetMap", "",
             f"Nguồn: © OpenStreetMap contributors (ODbL). Gốc: lat {lat0:.6f}, lon {lon0:.6f}. x = đông, z = nam (m).", "",
             "| OSM | Loại | Tên | Tâm (x,z) | Dài × rộng (m) | Góc (°) | Diện tích (m²) |", "|---|---|---|---|---|---|---|"]
    for f in rows:
        lines.append(f"| {f['osm']} | {f['kind']} | {f['name']} | ({f['center'][0]}, {f['center'][1]}) | "
                     f"{f['length']} × {f['width']} | {f['angleDeg']} | {f['areaM2']} |")
    (OUT / "summary.md").write_text("\n".join(lines) + "\n")
    print(f"{len(feats)} features, {len(rows)} có kích thước -> {OUT}")


if __name__ == "__main__":
    main()
