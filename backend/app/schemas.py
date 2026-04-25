from __future__ import annotations

from typing import List, Literal, Optional

from pydantic import BaseModel, Field


WorkType = Literal["novel", "comic"]


class ChapterSummary(BaseModel):
    id: str
    title: str
    order: int
    updatedAt: str
    pageCount: Optional[int] = None
    wordCount: Optional[int] = None


class WorkSummary(BaseModel):
    slug: str
    type: WorkType
    title: str
    author: str = ""
    summary: str = ""
    tags: List[str] = Field(default_factory=list)
    updatedAt: str
    coverUrl: Optional[str] = None
    chapterCount: int


class WorkListResponse(BaseModel):
    items: List[WorkSummary]
    total: int
    page: int
    pageSize: int
    availableTags: List[str] = Field(default_factory=list)


class WorkDetail(WorkSummary):
    chapters: List[ChapterSummary] = Field(default_factory=list)


class NovelChapterResponse(BaseModel):
    slug: str
    chapterId: str
    title: str
    html: str
    updatedAt: str
    prevChapterId: Optional[str] = None
    nextChapterId: Optional[str] = None


class ComicChapterResponse(BaseModel):
    slug: str
    chapterId: str
    title: str
    imageUrls: List[str] = Field(default_factory=list)
    updatedAt: str
    prevChapterId: Optional[str] = None
    nextChapterId: Optional[str] = None
