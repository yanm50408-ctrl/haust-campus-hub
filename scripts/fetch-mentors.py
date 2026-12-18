#!/usr/bin/env python3
"""
Fetch public mentor directories (导师名录) from HAUST college websites
and generate structured JSON for the native MentorsPage in haust-campus-hub.

Only publicly listed faculty info (name, college, title, degreeType,
directions, public email, official homepage URL) is collected.
"""
import concurrent.futures
import html
import json
import os
import re
import ssl
import time
import urllib.parse
import urllib.request

CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = ssl.CERT_NONE

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    )
}

COLLEGES = [
    {"id": "jd", "name": "机电工程学院", "shortName": "机电学院", "group": "工科", "listUrl": "https://jd.haust.edu.cn/szdw/dsml.htm"},
    {"id": "cl", "name": "材料科学与工程学院", "shortName": "材料学院", "group": "工科", "listUrl": "https://cl.haust.edu.cn/szdw/dsml.htm"},
    {"id": "cd", "name": "车辆与交通工程学院", "shortName": "车辆学院", "group": "工科", "listUrl": "https://cd.haust.edu.cn/szdw/dsml.htm"},
]

TITLE_RE = re.compile(r"(教授|副教授|研究员|副研究员|高级工程师|高级实验师|讲师|实验师)")
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")
DIR_RE = re.compile(
    r"(?:主要研究方向|研究方向|研究领域|学科方向|从事)[：:\s]*([^\n。；;]{3,90})"
)


def fetch(url: str, timeout: int = 10) -> str:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout, context=CTX) as r:
        raw = r.read()
        for enc in ("utf-8", "gb18030", "gbk"):
            try:
                return raw.decode(enc)
            except UnicodeDecodeError:
                continue
        return raw.decode("utf-8", "ignore")


def strip_html(raw: str) -> str:
    cleaned = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", raw, flags=re.I | re.S)
    cleaned = re.sub(r"<br\s*/?>|</p>|</div>|</tr>|</li>", "\n", cleaned, flags=re.I)
    cleaned = re.sub(r"<[^>]+>", " ", cleaned)
    cleaned = html.unescape(cleaned)
    cleaned = cleaned.replace("\xa0", " ")
    cleaned = re.sub(r"[ \t]+", " ", cleaned)
    cleaned = re.sub(r"\n{2,}", "\n", cleaned)
    return cleaned.strip()


def extract_mentor_links(college: dict) -> list[dict]:
    body = fetch(college["listUrl"], timeout=12)
    # Try to narrow to main content to avoid nav/footer noise
    seen_urls = set()
    mentors = []
    # Check section markers for 博士生导师 / 硕士生导师
    for m in re.finditer(r'href=["\']([^"\']*info/\d+/\d+\.htm)["\'][^>]*>(.*?)</a>', body, re.I | re.S):
        href = m.group(1)
        raw_name = strip_html(m.group(2))
        name = re.sub(r"[\s\u3000]+", "", raw_name)
        # Filter out non-person links like "资料下载", dates, etc.
        if not re.fullmatch(r"[\u4e00-\u9fa5·]{2,4}", name):
            continue
        if name in {"资料下载", "更多", "查看详情", "通知公告", "学院简介", "师资概况", "导师名录"}:
            continue
        full_url = urllib.parse.urljoin(college["listUrl"], href)
        if full_url in seen_urls:
            continue
        seen_urls.add(full_url)
        # Determine nearby section context (博导/硕导)
        pos = m.start()
        ctx_before = body[max(0, pos - 2400):pos]
        last_bo = ctx_before.rfind("博士")
        last_shuo = ctx_before.rfind("硕士")
        degree_type = ""
        if last_bo > last_shuo and last_bo != -1:
            degree_type = "博导"
        elif last_shuo != -1:
            degree_type = "硕导"
        mentors.append({
            "id": f"{college['id']}-{len(mentors) + 1}",
            "name": name,
            "collegeId": college["id"],
            "collegeName": college["name"],
            "collegeShort": college["shortName"],
            "title": "",
            "degreeType": degree_type,
            "directions": [],
            "email": "",
            "homepageUrl": full_url,
        })
    return mentors


def enrich_mentor(item: dict) -> dict:
    try:
        raw = fetch(item["homepageUrl"], timeout=8)
        text = strip_html(raw)
        # Title
        t_match = TITLE_RE.search(text[:2500])
        if t_match:
            item["title"] = t_match.group(1)
        # Refine degreeType from profile text
        if "博士生导师" in text or "博导" in text:
            item["degreeType"] = "博导"
        elif "硕士生导师" in text or "硕导" in text:
            item["degreeType"] = item["degreeType"] or "硕导"
        # Email (skip generic site emails if any)
        for em in EMAIL_RE.findall(text):
            low = em.lower()
            if not any(bad in low for bad in ("webmaster", "admin@", "example", "xxx")):
                item["email"] = em
                break
        # Research directions
        d_match = DIR_RE.search(text)
        if d_match:
            raw_dir = d_match.group(1).strip(" ：:，,、；;。")
            raw_dir = re.sub(r"^(?:主要)?研究(?:方向|领域)(?:为|是|包括|集中在)?[：:\s]*", "", raw_dir)
            parts = [p.strip(" 。；;，,") for p in re.split(r"[，,、；;/]+", raw_dir) if 2 <= len(p.strip(" 。；;，,")) <= 24]
            item["directions"] = parts[:4]
    except Exception:
        pass
    return item


def main():
    all_mentors = []
    for c in COLLEGES:
        print(f"Fetching list for {c['name']} ({c['listUrl']})...")
        try:
            items = extract_mentor_links(c)
            print(f"  found {len(items)} mentors")
            all_mentors.extend(items)
        except Exception as e:
            print(f"  ERROR: {e}")

    print(f"Enriching {len(all_mentors)} mentor profiles (max_workers=10)...")
    t0 = time.time()
    enriched = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        for res in ex.map(enrich_mentor, all_mentors):
            enriched.append(res)
    elapsed = time.time() - t0
    with_dir = sum(1 for m in enriched if m["directions"])
    with_title = sum(1 for m in enriched if m["title"])
    with_email = sum(1 for m in enriched if m["email"])
    print(f"Done in {elapsed:.1f}s | total={len(enriched)} | title={with_title} | directions={with_dir} | email={with_email}")

    out_path = os.path.join(os.path.dirname(__file__), "..", "src", "data", "mentors.json")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    payload = {
        "updatedAt": time.strftime("%Y-%m-%d"),
        "colleges": [{"id": c["id"], "name": c["name"], "shortName": c["shortName"], "listUrl": c["listUrl"]} for c in COLLEGES],
        "mentors": enriched,
    }
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"Saved -> {out_path} ({os.path.getsize(out_path)} bytes)")


if __name__ == "__main__":
    main()
