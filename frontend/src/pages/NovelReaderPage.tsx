import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getNovelChapter, getWorkDetail } from "../api/client";
import type { NovelChapter, WorkDetail } from "../api/types";
import { ChapterDrawer } from "../components/ChapterDrawer";

export function NovelReaderPage() {
  const navigate = useNavigate();
  const { slug = "", chapterId = "" } = useParams();
  const [detail, setDetail] = useState<WorkDetail | null>(null);
  const [chapter, setChapter] = useState<NovelChapter | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getWorkDetail("novels", slug), getNovelChapter(slug, chapterId)])
      .then(([detailPayload, chapterPayload]) => {
        if (!active) {
          return;
        }
        setDetail(detailPayload);
        setChapter(chapterPayload);
        window.scrollTo({ top: 0 });
      })
      .catch((err: Error) => {
        if (active) {
          setError(err.message || "章节加载失败");
        }
      });
    return () => {
      active = false;
    };
  }, [slug, chapterId]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, doc.scrollTop / max)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const chapterIndexLabel = useMemo(() => {
    if (!detail || !chapter) {
      return "";
    }
    const index = detail.chapters.findIndex((item) => item.id === chapter.chapterId);
    if (index < 0) {
      return "";
    }
    return `${index + 1} / ${detail.chapters.length}`;
  }, [detail, chapter]);

  if (error) {
    return <p className="feedback error">{error}</p>;
  }
  if (!detail || !chapter) {
    return <p className="feedback">加载中...</p>;
  }

  return (
    <main className="page reader-page">
      <div className="reader-progress" style={{ transform: `scaleX(${progress})` }} />
      <header className="reader-header">
        <button type="button" onClick={() => navigate(`/novels/${slug}`)}>
          返回
        </button>
        <button type="button" onClick={() => setDrawerOpen(true)}>
          目录
        </button>
        <span>{chapterIndexLabel}</span>
      </header>

      <article className="novel-body">
        <h1>{chapter.title}</h1>
        <div dangerouslySetInnerHTML={{ __html: chapter.html }} />
      </article>

      <footer className="reader-nav">
        {chapter.prevChapterId ? (
          <Link to={`/novels/${slug}/${chapter.prevChapterId}`}>上一章</Link>
        ) : (
          <span className="disabled">已经是第一章</span>
        )}
        {chapter.nextChapterId ? (
          <Link to={`/novels/${slug}/${chapter.nextChapterId}`}>下一章</Link>
        ) : (
          <span className="disabled">已经是最后一章</span>
        )}
      </footer>

      <ChapterDrawer
        mode="novels"
        slug={slug}
        currentChapterId={chapter.chapterId}
        chapters={detail.chapters}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </main>
  );
}
