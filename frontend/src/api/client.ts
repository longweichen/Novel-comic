import type { CatalogMode, ComicChapter, NovelChapter, WorkDetail, WorkListResponse } from "./types";

interface QueryOptions {
  q?: string;
  tag?: string;
  page?: number;
  pageSize?: number;
}

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body?.detail ?? `Request failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

interface StaticWorkIndex {
  items: WorkListResponse["items"];
  availableTags: string[];
}

export async function getWorks(mode: CatalogMode, query: QueryOptions): Promise<WorkListResponse> {
  const payload = await fetchJson<StaticWorkIndex>(`/data/${mode}/index.json`);
  const keyword = (query.q ?? "").trim().toLowerCase();
  const targetTag = (query.tag ?? "").trim().toLowerCase();
  let filtered = payload.items;

  if (keyword) {
    filtered = filtered.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.summary.toLowerCase().includes(keyword) ||
        item.author.toLowerCase().includes(keyword) ||
        item.tags.some((tag) => tag.toLowerCase().includes(keyword)),
    );
  }

  if (targetTag) {
    filtered = filtered.filter((item) => item.tags.some((tag) => tag.toLowerCase() === targetTag));
  }

  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 12;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;

  return {
    items: filtered.slice(start, end),
    total: filtered.length,
    page,
    pageSize,
    availableTags: payload.availableTags,
  };
}

export function getWorkDetail(mode: CatalogMode, slug: string): Promise<WorkDetail> {
  return fetchJson<WorkDetail>(`/data/${mode}/${slug}/detail.json`);
}

export function getNovelChapter(slug: string, chapterId: string): Promise<NovelChapter> {
  return fetchJson<NovelChapter>(`/data/novels/${slug}/chapters/${chapterId}.json`);
}

export function getComicChapter(slug: string, chapterId: string): Promise<ComicChapter> {
  return fetchJson<ComicChapter>(`/data/comics/${slug}/chapters/${chapterId}.json`);
}
