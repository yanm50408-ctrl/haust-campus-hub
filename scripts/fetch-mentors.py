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

# mode:
#   linked - 名录页内每位导师是指向个人主页的超链接（info/N/N.htm / content.jsp / detail*.jsp）
#   table  - 名录页是纯文字姓名表格（<td>姓名</td>），无个人主页，卡片跳转到名录页本身
#   titled - 名录页是「张三教授、李四副教授」形式的纯文本，姓名 + 职称一起解析
# degree: 若来源页本身已区分博导/硕导则直接指定，否则按上下文/个人主页推断
COLLEGES = [
    {"id": "jd", "name": "机电工程学院", "shortName": "机电学院", "group": "工科", "listUrl": "https://jd.haust.edu.cn/szdw/dsml.htm"},
    {"id": "cl", "name": "材料科学与工程学院", "shortName": "材料学院", "group": "工科", "listUrl": "https://cl.haust.edu.cn/szdw/dsml.htm"},
    {"id": "cd", "name": "车辆与交通工程学院", "shortName": "车辆学院", "group": "工科", "listUrl": "https://cd.haust.edu.cn/szdw/dsml.htm"},
    {"id": "dx", "name": "信息工程学院", "shortName": "信息学院", "group": "工科", "listUrl": "https://dx.haust.edu.cn/szdw/dsml.htm", "mode": "table"},
    {"id": "hgzy", "name": "化学化工学院", "shortName": "化工学院", "group": "工科", "listUrl": "https://hgzy.haust.edu.cn/yjsjy/yjsds/bsyjsds.htm", "mode": "table"},
    {"id": "spsw", "name": "食品与生物工程学院", "shortName": "食品学院", "group": "农生", "listUrl": "https://spsw.haust.edu.cn/szdw/dsml.htm"},
    {"id": "dk", "name": "动物科技学院", "shortName": "动科学院", "group": "农生", "listUrl": "https://dk.haust.edu.cn/yjsjy/dsjj/cmxhcm.htm",
     "sources": [{"url": f"https://dk.haust.edu.cn/yjsjy/dsjj/{p}.htm"} for p in ("cmxhcm", "syxhsy", "swx", "nyyzy", "yyfz")]},
    {"id": "yg", "name": "医学技术与工程学院", "shortName": "医技学院", "group": "医学", "listUrl": "https://yg.haust.edu.cn/szdw1/yjsds1.htm"},
    {"id": "zs", "name": "马克思主义学院", "shortName": "马院", "group": "经管文", "listUrl": "https://zs.haust.edu.cn/yjsjy/dsdw1.htm", "mode": "titled",
     "sources": [{"url": "https://zs.haust.edu.cn/yjsjy/dsdw1.htm", "degree": "硕导"}]},
    {"id": "yssj", "name": "艺术与设计学院", "shortName": "艺设学院", "group": "经管文", "listUrl": "https://yssj.haust.edu.cn/szdw/dsml.htm"},
]

PERSON_HREF_RE = re.compile(
    r'href=["\']([^"\']*(?:info/\d+/\d+\.htm|content\.jsp\?[^"\']*wbnewsid=\d+|detail\d*\.jsp\?[^"\']*wbnewsid=\d+))["\']([^>]*)>(.*?)</a>',
    re.I | re.S,
)
NAME_RE = re.compile(r"[\u4e00-\u9fa5·]{2,4}")
STOP_NAMES = {
    "资料下载", "更多", "查看详情", "通知公告", "学院简介", "师资概况", "导师名录", "教授", "副教授", "讲师",
    "研究员", "副研究员", "姓名", "职称", "性别", "学科", "专业", "序号", "备注", "研究方向", "博士生导师",
    "硕士生导师", "学术学位", "专业学位", "首页", "当前位置", "返回顶部", "学院概况", "师资队伍",
}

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


def clean_name(raw: str) -> str:
    return re.sub(r"[\s\u3000\xa0]+", "", strip_html(raw))


def main_content(body: str) -> str:
    """尽量截取「当前位置」之后到页脚之前的正文，避免导航/友情链接噪声。"""
    start = body.find("当前位置")
    if start < 0:
        return body
    end = len(body)
    for marker in ("版权所有", "Copyright", "copyright", 'class="footer', "id=\"footer"):
        idx = body.find(marker, start)
        if idx > 0:
            end = min(end, idx)
    return body[start:end]


def degree_from_context(segment: str, pos: int, window: int = 2400) -> str:
    ctx_before = segment[max(0, pos - window):pos] if window else segment[:pos]
    last_bo = ctx_before.rfind("博士")
    last_shuo = ctx_before.rfind("硕士")
    if last_bo > last_shuo and last_bo != -1:
        return "博导"
    if last_shuo != -1:
        return "硕导"
    return ""


def parse_source(college: dict, url: str, mode: str, fixed_degree: str) -> list[dict]:
    """返回 [{name, degreeType, title, homepageUrl}]"""
    body = fetch(url, timeout=12)
    seg = body if mode == "linked" else main_content(body)
    found: list[dict] = []
    if mode == "linked":
        for m in PERSON_HREF_RE.finditer(seg):
            attrs = m.group(2) or ""
            name = clean_name(m.group(3))
            if not NAME_RE.fullmatch(name):
                tm = re.search(r'title=["\']([^"\']+)["\']', attrs)
                name = clean_name(tm.group(1)) if tm else name
            if not NAME_RE.fullmatch(name) or name in STOP_NAMES:
                continue
            found.append({
                "name": name,
                "degreeType": fixed_degree or degree_from_context(seg, m.start()),
                "title": "",
                "homepageUrl": urllib.parse.urljoin(url, m.group(1)),
            })
    elif mode == "table":
        for m in re.finditer(r"<td[^>]*>(.*?)</td>", seg, re.I | re.S):
            name = clean_name(m.group(1))
            if not NAME_RE.fullmatch(name) or name in STOP_NAMES or TITLE_RE.fullmatch(name):
                continue
            found.append({
                "name": name,
                "degreeType": fixed_degree or degree_from_context(seg, m.start(), window=0),
                "title": "",
                "homepageUrl": url,
            })
    elif mode == "titled":
        # 形如 <td>马克思主义基本原理</td><td>彭富明教授、孙舒景教授、王茜副教授</td>
        for cell in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>|<p[^>]*>(.*?)</p>", seg, re.I | re.S):
            text = re.sub(r"[\s\u3000\xa0]+", "", strip_html(cell[0] or cell[1]))
            for piece in re.split(r"[、，,；;。]", text):
                pm = re.fullmatch(r"([\u4e00-\u9fa5]{2,3}?)(副教授|教授|副研究员|研究员|讲师)", piece)
                if pm and pm.group(1) not in STOP_NAMES:
                    found.append({"name": pm.group(1), "degreeType": fixed_degree, "title": pm.group(2), "homepageUrl": url})
    return found


def extract_mentor_links(college: dict) -> list[dict]:
    mode = college.get("mode", "linked")
    sources = college.get("sources") or [{"url": college["listUrl"]}]
    mentors: list[dict] = []
    seen = set()
    for src in sources:
        try:
            items = parse_source(college, src["url"], src.get("mode", mode), src.get("degree", ""))
        except Exception as e:  # 单个子页失败不影响整个学院
            print(f"    source failed {src['url']}: {e}")
            continue
        for it in items:
            # linked 模式按主页 URL 去重（保持与旧版一致的 id 顺序，收藏不丢失）；
            # 纯姓名模式按姓名去重（同一人通常同时出现在博导/硕导表，保留首次出现的博导标记）
            key = it["homepageUrl"] if it["homepageUrl"] != src["url"] else f"name:{it['name']}"
            # 多个子栏目（如动科按学科分页）时，同一导师常在多个学科重复出现，按姓名合并
            if key in seen or (len(sources) > 1 and f"name:{it['name']}" in seen):
                continue
            seen.add(key)
            seen.add(f"name:{it['name']}")
            mentors.append({
                "id": f"{college['id']}-{len(mentors) + 1}",
                "name": it["name"],
                "collegeId": college["id"],
                "collegeName": college["name"],
                "collegeShort": college["shortName"],
                "title": it["title"],
                "degreeType": it["degreeType"],
                "directions": [],
                "email": "",
                "homepageUrl": it["homepageUrl"],
                "hasProfile": it["homepageUrl"] != src["url"],
            })
    return mentors


def enrich_mentor(item: dict) -> dict:
    if not item.get("hasProfile", True):
        return item
    try:
        raw = fetch(item["homepageUrl"], timeout=8)
        text = strip_html(raw)
        # Title
        t_match = TITLE_RE.search(text[:2500])
        if t_match and not item["title"]:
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
    out_path = os.path.join(os.path.dirname(__file__), "..", "src", "data", "mentors.json")
    previous: dict = {}
    if os.path.exists(out_path):
        try:
            with open(out_path, encoding="utf-8") as f:
                previous = json.load(f)
        except Exception:
            previous = {}
    prev_by_college: dict[str, list] = {}
    for m in previous.get("mentors", []):
        prev_by_college.setdefault(m.get("collegeId"), []).append(m)

    all_mentors = []
    fallback: list[dict] = []
    for c in COLLEGES:
        print(f"Fetching list for {c['name']} ({c['listUrl']})...")
        try:
            items = extract_mentor_links(c)
        except Exception as e:
            print(f"  ERROR: {e}")
            items = []
        old = prev_by_college.get(c["id"], [])
        # 官网临时不可达 / 改版导致骤降时，保留上一版数据，避免定时任务把数据清空
        if old and len(items) < max(3, int(len(old) * 0.5)):
            print(f"  only {len(items)} found (prev {len(old)}), keep previous data")
            fallback.extend(old)
            continue
        print(f"  found {len(items)} mentors")
        all_mentors.extend(items)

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

    order = {c["id"]: i for i, c in enumerate(COLLEGES)}
    enriched = sorted(enriched + fallback, key=lambda m: order.get(m["collegeId"], 999))
    for c in COLLEGES:
        print(f"  {c['shortName']}: {sum(1 for m in enriched if m['collegeId'] == c['id'])}")
    if not enriched:
        raise SystemExit("no mentors fetched, abort without overwriting")

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    changed = enriched != previous.get("mentors") or len(COLLEGES) != len(previous.get("colleges", []))
    payload = {
        "updatedAt": time.strftime("%Y-%m-%d") if changed else previous.get("updatedAt", time.strftime("%Y-%m-%d")),
        "colleges": [{"id": c["id"], "name": c["name"], "shortName": c["shortName"], "group": c["group"], "listUrl": c["listUrl"]} for c in COLLEGES],
        "mentors": enriched,
    }
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"Saved -> {out_path} ({os.path.getsize(out_path)} bytes)")


if __name__ == "__main__":
    main()
