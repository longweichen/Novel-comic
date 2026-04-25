from __future__ import annotations

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


def _write_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


@pytest.fixture
def sample_content(tmp_path: Path) -> Path:
    content_root = tmp_path / "content"

    _write_json(
        content_root / "novels" / "shadow-lake" / "meta.json",
        {
            "title": "影湖档案",
            "author": "陈洛",
            "summary": "调查队在被雾吞没的湖区寻找失踪者。",
            "tags": ["悬疑", "冒险"],
        },
    )
    novel_chapter_dir = content_root / "novels" / "shadow-lake" / "chapters"
    novel_chapter_dir.mkdir(parents=True, exist_ok=True)
    (novel_chapter_dir / "001-awake.md").write_text(
        "# 第一章 醒来\n\n雾气没有边界。\n\n<script>alert('x')</script>",
        encoding="utf-8",
    )
    (novel_chapter_dir / "002-night-watch.md").write_text(
        "# 第二章 夜巡\n\n巡逻记录显示，第七码头在凌晨发光。",
        encoding="utf-8",
    )

    _write_json(
        content_root / "comics" / "ink-city" / "meta.json",
        {
            "title": "墨城夜巡",
            "author": "河图",
            "summary": "旧城每晚都在重写街道。",
            "tags": ["都市", "奇幻"],
        },
    )
    comic_chapter_dir = content_root / "comics" / "ink-city" / "chapters" / "001-prologue"
    comic_chapter_dir.mkdir(parents=True, exist_ok=True)
    (comic_chapter_dir / "001.png").write_bytes(b"fake-png-1")
    (comic_chapter_dir / "002.png").write_bytes(b"fake-png-2")

    return content_root


@pytest.fixture
def client(sample_content: Path) -> TestClient:
    app = create_app(content_root=sample_content)
    return TestClient(app)
