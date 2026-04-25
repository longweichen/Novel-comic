from __future__ import annotations

import json
import re
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import bleach
import markdown


SLUG_PATTERN = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MARKDOWN_EXTENSIONS = ["extra", "nl2br", "sane_lists"]
ALLOWED_TAGS = [
    "a",
    "b",
    "blockquote",
    "br",
    "code",
    "em",
    "h1",
    "h2",
    "h3",
    "h4",
    "hr",
    "i",
    "li",
    "ol",
    "p",
    "pre",
    "strong",
    "ul",
]
ALLOWED_ATTRIBUTES = {
    "a": ["href", "title", "rel", "target"],
}


class ContentError(Exception):
    def __init__(self, status_code: int, message: str) -> None:
        self.status_code = status_code
        self.message = message
        super().__init__(message)


@dataclass
class ChapterRecord:
    id: str
    title: str
    order: int
    updated_at: str
    updated_ts: float
    source_path: Path
    word_count: int | None = None
    page_count: int | None = None
    images: list[Path] | None = None

    def as_summary(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "title": self.title,
            "order": self.order,
            "updatedAt": self.updated_at,
            "wordCount": self.word_count,
            "pageCount": self.page_count,
        }


@dataclass
class WorkRecord:
    slug: str
    type: str
    title: str
    author: str
    summary: str
    tags: list[str]
    updated_at: str
    updated_ts: float
    cover_url: str | None
    chapters: list[ChapterRecord]

    def as_summary(self) -> dict[str, Any]:
        return {
            "slug": self.slug,
            "type": self.type,
            "title": self.title,
            "author": self.author,
            "summary": self.summary,
            "tags": self.tags,
            "updatedAt": self.updated_at,
            "coverUrl": self.cover_url,
            "chapterCount": len(self.chapters),
        }

    def as_detail(self) -> dict[str, Any]:
        data = self.as_summary()
        data["chapters"] = [chapter.as_summary() for chapter in self.chapters]
        return data


def validate_slug(slug: str) -> None:
    if not SLUG_PATTERN.fullmatch(slug):
        raise ContentError(400, "Invalid slug format.")


def to_iso_from_ts(timestamp: float) -> str:
    return datetime.fromtimestamp(timestamp, tz=timezone.utc).isoformat().replace("+00:00", "Z")


def first_heading(markdown_text: str, fallback: str) -> str:
    for raw_line in markdown_text.splitlines():
        line = raw_line.strip()
        if line.startswith("#"):
            cleaned = line.lstrip("#").strip()
            if cleaned:
                return cleaned
    return fallback


def normalize_chapter_title(raw_name: str) -> str:
    without_prefix = re.sub(r"^\d+[-_\s]*", "", raw_name).strip()
    return without_prefix or raw_name


def render_safe_markdown(raw_text: str) -> str:
    html = markdown.markdown(raw_text, extensions=MARKDOWN_EXTENSIONS)
    return bleach.clean(html, tags=ALLOWED_TAGS, attributes=ALLOWED_ATTRIBUTES, strip=True)


class ContentService:
    def __init__(self, content_root: Path) -> None:
        self.content_root = content_root
        self.novel_root = self.content_root / "novels"
        self.comic_root = self.content_root / "comics"
        self._fingerprint = -1.0
        self._indexed = False
        self._novels: dict[str, WorkRecord] = {}
        self._comics: dict[str, WorkRecord] = {}
        self._novel_list: list[WorkRecord] = []
        self._comic_list: list[WorkRecord] = []
        self.refresh(force=True)

    def refresh(self, force: bool = False) -> None:
        fingerprint = self._compute_fingerprint()
        if not force and self._indexed and fingerprint <= self._fingerprint:
            return

        self._novels = self._load_novels()
        self._comics = self._load_comics()
        self._novel_list = sorted(self._novels.values(), key=lambda item: item.updated_ts, reverse=True)
        self._comic_list = sorted(self._comics.values(), key=lambda item: item.updated_ts, reverse=True)
        self._fingerprint = fingerprint
        self._indexed = True

    def _compute_fingerprint(self) -> float:
        if not self.content_root.exists():
            return 0.0

        newest = 0.0
        for entry in self.content_root.rglob("*"):
            try:
                mtime = entry.stat().st_mtime
            except OSError:
                continue
            if mtime > newest:
                newest = mtime
        return newest

    def _load_novels(self) -> dict[str, WorkRecord]:
        return self._load_work_records(self.novel_root, "novel")

    def _load_comics(self) -> dict[str, WorkRecord]:
        return self._load_work_records(self.comic_root, "comic")

    def _load_work_records(self, root: Path, work_type: str) -> dict[str, WorkRecord]:
        records: dict[str, WorkRecord] = {}
        if not root.exists():
            return records

        for work_dir in sorted(root.iterdir()):
            if not work_dir.is_dir():
                continue
            slug = work_dir.name
            if not SLUG_PATTERN.fullmatch(slug):
                continue

            meta_path = work_dir / "meta.json"
            if not meta_path.exists():
                continue

            try:
                meta = json.loads(meta_path.read_text(encoding="utf-8"))
            except (json.JSONDecodeError, OSError):
                continue

            title = str(meta.get("title", "")).strip()
            if not title:
                continue

            author = str(meta.get("author", "")).strip()
            summary = str(meta.get("summary", "")).strip()
            tags = [str(tag).strip() for tag in meta.get("tags", []) if str(tag).strip()]
            cover_url = self._resolve_cover_url(work_dir, meta.get("cover"))

            chapters = self._load_chapters(work_dir, work_type)
            newest_chapter_ts = max((chapter.updated_ts for chapter in chapters), default=0.0)
            newest_meta_ts = meta_path.stat().st_mtime
            newest_ts = max(newest_chapter_ts, newest_meta_ts)
            updated_at = to_iso_from_ts(newest_ts)

            records[slug] = WorkRecord(
                slug=slug,
                type=work_type,
                title=title,
                author=author,
                summary=summary,
                tags=tags,
                updated_at=updated_at,
                updated_ts=newest_ts,
                cover_url=cover_url,
                chapters=chapters,
            )
        return records

    def _resolve_cover_url(self, work_dir: Path, cover_value: Any) -> str | None:
        if not cover_value:
            return None
        cover = str(cover_value).strip()
        if not cover:
            return None
        if cover.startswith("http://") or cover.startswith("https://") or cover.startswith("/media/"):
            return cover

        cover_path = work_dir / cover
        if not cover_path.exists():
            return None
        return self._to_media_url(cover_path)

    def _load_chapters(self, work_dir: Path, work_type: str) -> list[ChapterRecord]:
        if work_type == "novel":
            return self._load_novel_chapters(work_dir / "chapters")
        return self._load_comic_chapters(work_dir / "chapters")

    def _load_novel_chapters(self, chapters_dir: Path) -> list[ChapterRecord]:
        if not chapters_dir.exists():
            return []

        records: list[ChapterRecord] = []
        chapter_files = sorted(path for path in chapters_dir.iterdir() if path.is_file() and path.suffix.lower() == ".md")
        for order, chapter_file in enumerate(chapter_files, start=1):
            try:
                raw_text = chapter_file.read_text(encoding="utf-8")
            except OSError:
                continue

            chapter_id = chapter_file.stem
            title = first_heading(raw_text, normalize_chapter_title(chapter_id))
            stat = chapter_file.stat()
            records.append(
                ChapterRecord(
                    id=chapter_id,
                    title=title,
                    order=order,
                    updated_at=to_iso_from_ts(stat.st_mtime),
                    updated_ts=stat.st_mtime,
                    source_path=chapter_file,
                    word_count=len(raw_text.split()),
                )
            )
        return records

    def _load_comic_chapters(self, chapters_dir: Path) -> list[ChapterRecord]:
        if not chapters_dir.exists():
            return []

        records: list[ChapterRecord] = []
        chapter_dirs = sorted(path for path in chapters_dir.iterdir() if path.is_dir())
        for order, chapter_dir in enumerate(chapter_dirs, start=1):
            chapter_id = chapter_dir.name
            image_files = sorted(
                path for path in chapter_dir.iterdir() if path.is_file() and path.suffix.lower() in IMAGE_EXTENSIONS
            )
            if not image_files:
                continue
            newest_ts = max(path.stat().st_mtime for path in image_files)
            records.append(
                ChapterRecord(
                    id=chapter_id,
                    title=normalize_chapter_title(chapter_id),
                    order=order,
                    updated_at=to_iso_from_ts(newest_ts),
                    updated_ts=newest_ts,
                    source_path=chapter_dir,
                    page_count=len(image_files),
                    images=image_files,
                )
            )
        return records

    def _to_media_url(self, path: Path) -> str:
        relative_path = path.relative_to(self.content_root)
        return "/media/" + relative_path.as_posix()

    def _select_records(self, work_type: str) -> list[WorkRecord]:
        if work_type == "novel":
            return self._novel_list
        if work_type == "comic":
            return self._comic_list
        raise ContentError(400, "Unknown work type.")

    def list_works(
        self,
        work_type: str,
        q: str | None,
        tag: str | None,
        page: int,
        page_size: int,
    ) -> dict[str, Any]:
        self.refresh()
        records = self._select_records(work_type)

        query = (q or "").strip().lower()
        target_tag = (tag or "").strip().lower()
        filtered = records

        if query:
            filtered = [
                item
                for item in filtered
                if query in item.title.lower()
                or query in item.summary.lower()
                or query in item.author.lower()
                or any(query in value.lower() for value in item.tags)
            ]
        if target_tag:
            filtered = [
                item
                for item in filtered
                if any(target_tag == existing.lower() for existing in item.tags)
            ]

        start = (page - 1) * page_size
        end = start + page_size
        page_items = filtered[start:end]
        available_tags = sorted({tag_item for item in records for tag_item in item.tags}, key=str.lower)
        return {
            "items": [item.as_summary() for item in page_items],
            "total": len(filtered),
            "page": page,
            "pageSize": page_size,
            "availableTags": available_tags,
        }

    def get_work_detail(self, work_type: str, slug: str) -> dict[str, Any]:
        self.refresh()
        validate_slug(slug)
        mapping = self._novels if work_type == "novel" else self._comics
        record = mapping.get(slug)
        if not record:
            raise ContentError(404, "Work not found.")
        return record.as_detail()

    def get_novel_chapter(self, slug: str, chapter_id: str) -> dict[str, Any]:
        self.refresh()
        validate_slug(slug)
        record = self._novels.get(slug)
        if not record:
            raise ContentError(404, "Novel not found.")

        chapter = next((item for item in record.chapters if item.id == chapter_id), None)
        if not chapter:
            raise ContentError(404, "Novel chapter not found.")

        raw_text = chapter.source_path.read_text(encoding="utf-8")
        html = render_safe_markdown(raw_text)
        idx = next(index for index, item in enumerate(record.chapters) if item.id == chapter_id)
        prev_id = record.chapters[idx - 1].id if idx > 0 else None
        next_id = record.chapters[idx + 1].id if idx < len(record.chapters) - 1 else None
        return {
            "slug": slug,
            "chapterId": chapter.id,
            "title": chapter.title,
            "html": html,
            "updatedAt": chapter.updated_at,
            "prevChapterId": prev_id,
            "nextChapterId": next_id,
        }

    def get_comic_chapter(self, slug: str, chapter_id: str) -> dict[str, Any]:
        self.refresh()
        validate_slug(slug)
        record = self._comics.get(slug)
        if not record:
            raise ContentError(404, "Comic not found.")

        chapter = next((item for item in record.chapters if item.id == chapter_id), None)
        if not chapter:
            raise ContentError(404, "Comic chapter not found.")
        if not chapter.images:
            raise ContentError(404, "Comic chapter images not found.")

        idx = next(index for index, item in enumerate(record.chapters) if item.id == chapter_id)
        prev_id = record.chapters[idx - 1].id if idx > 0 else None
        next_id = record.chapters[idx + 1].id if idx < len(record.chapters) - 1 else None
        return {
            "slug": slug,
            "chapterId": chapter.id,
            "title": chapter.title,
            "imageUrls": [self._to_media_url(path) for path in chapter.images],
            "updatedAt": chapter.updated_at,
            "prevChapterId": prev_id,
            "nextChapterId": next_id,
        }
