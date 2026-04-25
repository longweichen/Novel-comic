from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, Optional, Union

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.staticfiles import StaticFiles

from .content_service import ContentError, ContentService
from .schemas import ComicChapterResponse, NovelChapterResponse, WorkDetail, WorkListResponse


def create_app(content_root: Optional[Union[str, Path]] = None) -> FastAPI:
    resolved_content_root = Path(content_root) if content_root else Path(__file__).resolve().parents[2] / "content"
    resolved_content_root.mkdir(parents=True, exist_ok=True)

    service = ContentService(resolved_content_root)
    app = FastAPI(
        title="NC Novel & Comic API",
        version="0.1.0",
        description="File-driven reading API for novels and comics.",
    )

    def get_service() -> ContentService:
        service.refresh()
        return service

    @app.get("/api/health")
    def health(svc: ContentService = Depends(get_service)) -> Dict[str, str]:
        return {"status": "ok", "contentRoot": str(svc.content_root)}

    @app.get("/api/novels", response_model=WorkListResponse)
    def list_novels(
        q: Optional[str] = Query(default=None),
        tag: Optional[str] = Query(default=None),
        page: int = Query(default=1, ge=1),
        page_size: int = Query(default=12, ge=1, le=100, alias="pageSize"),
        svc: ContentService = Depends(get_service),
    ) -> Dict[str, Any]:
        return svc.list_works("novel", q=q, tag=tag, page=page, page_size=page_size)

    @app.get("/api/comics", response_model=WorkListResponse)
    def list_comics(
        q: Optional[str] = Query(default=None),
        tag: Optional[str] = Query(default=None),
        page: int = Query(default=1, ge=1),
        page_size: int = Query(default=12, ge=1, le=100, alias="pageSize"),
        svc: ContentService = Depends(get_service),
    ) -> Dict[str, Any]:
        return svc.list_works("comic", q=q, tag=tag, page=page, page_size=page_size)

    @app.get("/api/novels/{slug}", response_model=WorkDetail)
    def novel_detail(slug: str, svc: ContentService = Depends(get_service)) -> Dict[str, Any]:
        return svc.get_work_detail("novel", slug)

    @app.get("/api/comics/{slug}", response_model=WorkDetail)
    def comic_detail(slug: str, svc: ContentService = Depends(get_service)) -> Dict[str, Any]:
        return svc.get_work_detail("comic", slug)

    @app.get("/api/novels/{slug}/chapters/{chapter_id}", response_model=NovelChapterResponse)
    def novel_chapter(slug: str, chapter_id: str, svc: ContentService = Depends(get_service)) -> Dict[str, Any]:
        return svc.get_novel_chapter(slug, chapter_id)

    @app.get("/api/comics/{slug}/chapters/{chapter_id}", response_model=ComicChapterResponse)
    def comic_chapter(slug: str, chapter_id: str, svc: ContentService = Depends(get_service)) -> Dict[str, Any]:
        return svc.get_comic_chapter(slug, chapter_id)

    @app.exception_handler(ContentError)
    async def content_error_handler(_, exc: ContentError):  # type: ignore[no-untyped-def]
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    app.mount("/media", StaticFiles(directory=resolved_content_root, check_dir=False), name="media")
    return app


app = create_app()
