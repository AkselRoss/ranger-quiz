"""Download one image per quiz card from Wikipedia into img/<id>.jpg.

Run:  python3 fetch_images.py          (skips images that already exist)
      python3 fetch_images.py --force  (re-downloads everything)
"""
import json, re, subprocess, sys, time, urllib.parse
from pathlib import Path

ROOT = Path(__file__).parent
IMG = ROOT / "img"
IMG.mkdir(exist_ok=True)
UA = {"User-Agent": "family-quiz-image-fetcher/1.0"}
force = "--force" in sys.argv

src = (ROOT / "questions.js").read_text(encoding="utf-8")
pairs = re.findall(r'\{\s*id:\s*"([^"]+)"[^{}]*?wiki:\s*"([^"]+)"', src)


def get(url, tries=6):
    # curl uses the Mac's own certificates (python.org Python often lacks them).
    # Wikipedia rate-limits fast requests, so wait and retry.
    for attempt in range(tries):
        time.sleep(1.5 + attempt * 4)
        r = subprocess.run(["curl", "-sL", "--max-time", "30", "-A", UA["User-Agent"],
                            "-w", "\n%{http_code}", url], capture_output=True)
        body, _, code = r.stdout.rpartition(b"\n")
        if code == b"200":
            return body
    raise RuntimeError(f"HTTP {code.decode()} for {url}")


def thumb(file_url, width=960):
    """Turn any Wikimedia image URL into a standard-size thumbnail URL."""
    m = re.search(r"/commons/(?:thumb/)?([0-9a-f])/([0-9a-f]{2})/([^/?]+)", file_url)
    if not m:
        return file_url
    a, ab, name = m.groups()
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{a}/{ab}/{name}/{width}px-{name}"


def commons_search(query):
    """First JPEG photo on Wikimedia Commons matching the search words."""
    q = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search",
                                "gsrnamespace": 6, "gsrlimit": 15, "gsrsearch": query,
                                "prop": "imageinfo", "iiprop": "url|mime", "iiurlwidth": 960})
    pages = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q)).get("query", {}).get("pages", {})
    for p in sorted(pages.values(), key=lambda p: p.get("index", 99)):
        info = (p.get("imageinfo") or [{}])[0]
        if info.get("mime") == "image/jpeg":
            return info.get("thumburl") or info["url"]
    raise ValueError("no photo found on Commons")


def pick_image(title):
    """search:<words> -> Commons photo search. file:<name> -> that Commons file. Otherwise:
    """
    if title.startswith("search:"):
        return commons_search(title[7:])
    if title.startswith("file:"):  # an exact Wikimedia Commons file name
        return "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(title[5:]) + "?width=960"
    """Lead image of the article, unless it is a logo/map (SVG) - then first photo in the article."""
    meta = json.loads(get("https://en.wikipedia.org/api/rest_v1/page/summary/" + urllib.parse.quote(title)))
    lead = (meta.get("originalimage") or {}).get("source", "").split("?")[0]
    if lead and not lead.lower().endswith((".svg", ".png", ".svg.png")) and "/commons/" in lead:
        return thumb(lead)
    if "/wikipedia/en/" in lead and lead.lower().endswith((".jpg", ".jpeg")):
        return lead  # e.g. film posters - small originals, no thumbnails needed
    media = json.loads(get("https://en.wikipedia.org/api/rest_v1/page/media-list/" + urllib.parse.quote(title)))
    for it in media.get("items", []):
        t = it.get("title", "")
        if it.get("type") == "image" and t.lower().endswith((".jpg", ".jpeg")) and "logo" not in t.lower():
            src = (it.get("srcset") or [{}])[0].get("src", "").split("?")[0]
            if "/commons/" in src:
                return thumb("https:" + src if src.startswith("//") else src)
    if lead:
        return lead
    raise ValueError("no usable image")


failed = []
for item_id, title in pairs:
    out = IMG / f"{item_id}.jpg"
    if out.exists() and not force:
        continue
    try:
        url = pick_image(title)
        tmp = IMG / f"{item_id}.download"
        tmp.write_bytes(get(url))
        subprocess.run(["sips", "-s", "format", "jpeg", "-Z", "1000", str(tmp), "--out", str(out)],
                       check=True, capture_output=True)
        tmp.unlink()
        print(f"ok   {item_id:14} <- {title}")
    except Exception as e:  # keep going, report at the end
        failed.append((item_id, title, str(e)))
        print(f"FAIL {item_id:14} <- {title}: {e}")

print(f"\n{len(pairs) - len(failed)}/{len(pairs)} images ready")
