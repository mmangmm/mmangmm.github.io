"""유튜브 채널의 최신 영상 6개를 links/videos.json에 적는다 (RSS, 키 없이)."""
import json, pathlib, urllib.request, xml.etree.ElementTree as ET

CHANNEL = "UCkLZOQXOVI6u0gMCb3Lc8Xg"  # @somangvideo
COUNT = 6
OUT = pathlib.Path(__file__).resolve().parents[2] / "links" / "videos.json"
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}

feed = urllib.request.urlopen(f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL}", timeout=30).read()
videos = []
for e in ET.fromstring(feed).findall("a:entry", NS)[:COUNT]:
    vid = e.find("yt:videoId", NS).text
    url = e.find("a:link", NS).get("href")
    short = "/shorts/" in url
    videos.append({
        "id": vid,
        "title": e.find("a:title", NS).text,
        "url": url,
        # 쇼츠는 세로 원본 그림, 긴 영상은 16:9 큰 그림 — 둘 다 페이지에서 가운데를 1:1로 자른다
        "thumb": f"https://i.ytimg.com/vi/{vid}/{'oardefault' if short else 'hq720'}.jpg",
        "published": e.find("a:published", NS).text[:10],
    })
if not videos:
    raise SystemExit("영상이 없음 — 파일을 그대로 둔다")
OUT.write_text(json.dumps(videos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"{len(videos)}개 → {OUT}")
