from __future__ import annotations

import json
from pathlib import Path

from app.content_service import ContentService


def test_pagination(sample_content: Path) -> None:
    service = ContentService(sample_content)
    data = service.list_works("novel", q=None, tag=None, page=1, page_size=1)
    assert data["total"] == 1
    assert len(data["items"]) == 1
    assert data["pageSize"] == 1


def test_search_matches_summary(sample_content: Path) -> None:
    service = ContentService(sample_content)
    data = service.list_works("comic", q="重写街道", tag=None, page=1, page_size=20)
    assert data["total"] == 1
    assert data["items"][0]["slug"] == "ink-city"


def test_tag_filter(sample_content: Path) -> None:
    service = ContentService(sample_content)
    data = service.list_works("novel", q=None, tag="冒险", page=1, page_size=20)
    assert data["total"] == 1
    assert data["items"][0]["slug"] == "shadow-lake"


def test_refresh_rebuilds_index(sample_content: Path) -> None:
    service = ContentService(sample_content)
    detail_before = service.get_work_detail("novel", "shadow-lake")
    assert detail_before["chapterCount"] == 2

    chapter = sample_content / "novels" / "shadow-lake" / "chapters" / "003-new-fire.md"
    chapter.write_text("# 第三章 新火\n\n这一章后来加入。", encoding="utf-8")

    service.refresh(force=True)
    detail_after = service.get_work_detail("novel", "shadow-lake")
    assert detail_after["chapterCount"] == 3


def test_missing_meta_title_skips_work(tmp_path: Path) -> None:
    content_root = tmp_path / "content"
    broken_meta = content_root / "novels" / "bad-work" / "meta.json"
    broken_meta.parent.mkdir(parents=True, exist_ok=True)
    broken_meta.write_text(json.dumps({"author": "Nobody"}), encoding="utf-8")

    service = ContentService(content_root)
    data = service.list_works("novel", q=None, tag=None, page=1, page_size=20)
    assert data["total"] == 0
