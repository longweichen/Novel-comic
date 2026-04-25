export type CatalogMode = "novels" | "comics";
export type WorkType = "novel" | "comic";

export interface ChapterSummary {
  id: string;
  title: string;
  order: number;
  updatedAt: string;
  pageCount?: number | null;
  wordCount?: number | null;
}

export interface WorkSummary {
  slug: string;
  type: WorkType;
  title: string;
  author: string;
  summary: string;
  tags: string[];
  updatedAt: string;
  coverUrl?: string | null;
  chapterCount: number;
}

export interface WorkListResponse {
  items: WorkSummary[];
  total: number;
  page: number;
  pageSize: number;
  availableTags: string[];
}

export interface WorkDetail extends WorkSummary {
  chapters: ChapterSummary[];
}

export interface NovelChapter {
  slug: string;
  chapterId: string;
  title: string;
  html: string;
  updatedAt: string;
  prevChapterId?: string | null;
  nextChapterId?: string | null;
}

export interface ComicChapter {
  slug: string;
  chapterId: string;
  title: string;
  imageUrls: string[];
  updatedAt: string;
  prevChapterId?: string | null;
  nextChapterId?: string | null;
}
