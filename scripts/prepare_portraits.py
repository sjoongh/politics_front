"""제22대 국회의원 사진 묶음 갱신. Python 3.11+, requests, Pillow, ASSEMBLY_API_KEY 사용.

국회사무처 국회의원 정보 통합 API (공공누리 제1유형, 출처표시)
https://open.assembly.go.kr/portal/data/service/selectServicePage.do/OOWY4R001216HX11439
기존 사진은 유지하고 전원 검증 후 목록과 축소본만 교체한다.
"""
import json
import os
import re
import shutil
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory

import requests
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
MEMBERS = "https://sjoongh.github.io/politics_backend/v1/members-400.json"
PHOTO_ROOT = "https://www.assembly.go.kr/static/portal/img/openassm/"


def assembly_rows():
    key = os.environ["ASSEMBLY_API_KEY"]
    for page in range(1, 11):
        try:
            result = requests.get("https://open.assembly.go.kr/portal/openapi/ALLNAMEMBER",
                                  params={"KEY": key, "Type": "json", "pIndex": page, "pSize": 1000},
                                  timeout=60, allow_redirects=False)
            result.raise_for_status()
            rows = next(block["row"] for block in result.json()["ALLNAMEMBER"] if "row" in block)
        except (requests.RequestException, KeyError, StopIteration, ValueError):
            raise RuntimeError("국회의원 정보 통합 API 조회 실패") from None
        yield from rows
        if len(rows) < 1000:
            break


def match_profiles(members, rows):
    names = {m["id"]: m["name"] for m in members}
    urls = {}
    for row in rows:
        key = row.get("NAAS_CD")
        if key not in names or row.get("NAAS_NM") != names[key] or "제22대" not in (row.get("GTELT_ERACO") or ""):
            continue
        url = row.get("NAAS_PIC") or ""
        path = url.removeprefix(PHOTO_ROOT)
        if (key in urls or not re.fullmatch("[A-Z0-9]{8}", key) or not url.startswith(PHOTO_ROOT)
                or not re.fullmatch(rf"(?:new/[0-9a-fA-F]{{32}}|{key})\.(?:jpg|JPG|png)", path)):
            raise ValueError(f"사진 주소 또는 중복 코드 확인 필요 {key}")
        urls[key] = url
    if not names or set(names) != set(urls) or len(set(urls.values())) != len(members):
        raise ValueError("의원 명단과 사진이 일치하지 않아 기존 파일을 유지합니다.")
    return names, urls


def thumbnail(raw, dest):
    with Image.open(BytesIO(raw)) as image:
        if image.format not in ("JPEG", "PNG") or max(image.size) >= 16000:
            raise ValueError("사진 형식 또는 크기 확인 필요")
        image.draft("RGB", (320, 420))
        oriented = ImageOps.exif_transpose(image)
        oriented.thumbnail((156, 212), Image.Resampling.LANCZOS)
        canvas = Image.new("RGB", oriented.size, "white")
        canvas.paste(oriented, mask=oriented.getchannel("A") if "A" in oriented.getbands() else None)
        canvas.save(dest, quality=84, method=5)


def main():
    roster = requests.get(MEMBERS, timeout=30).json()["body"]["data"]["members"]
    names, urls = match_profiles(roster, assembly_rows())
    with TemporaryDirectory() as tmp:
        def fetch(key):
            r = requests.get(urls[key], timeout=120, allow_redirects=False)
            r.raise_for_status()
            thumbnail(r.content, Path(tmp) / f"{key}.webp")

        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(fetch, names))
        shutil.copytree(tmp, ROOT / "public/portraits", dirs_exist_ok=True)
        (ROOT / "src/member/portraits.json").write_text(
            json.dumps(names, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(f"의원 사진 {len(names)}건 준비 완료")


if __name__ == "__main__":
    main()
