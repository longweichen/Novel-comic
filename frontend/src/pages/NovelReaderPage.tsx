import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getNovelChapter, getWorkDetail } from "../api/client";
import type { NovelChapter, WorkDetail } from "../api/types";
import { ChapterDrawer } from "../components/ChapterDrawer";
import { useTranslation } from "../i18n";

export function NovelReaderPage() {
  const { t } = useTranslation();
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
          setError(err.message || t("chapter_load_error"));
        }
      });
    return () => {
      active = false;
    };
  }, [slug, chapterId, t]);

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

  useEffect(() => {
    if (drawerOpen) {
      return;
    }

    const scrollPageBy = (delta: number) => {
      document.documentElement.scrollTop += delta;
      document.body.scrollTop += delta;
    };

    const onWheel = (event: WheelEvent) => {
      if (event.target instanceof Element && event.target.closest(".chapter-drawer")) {
        return;
      }
      event.preventDefault();
      scrollPageBy(event.deltaY);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) {
        return;
      }
      const pageStep = Math.max(240, window.innerHeight * 0.82);
      const lineStep = 80;
      const keySteps: Record<string, number> = {
        ArrowDown: lineStep,
        ArrowUp: -lineStep,
        PageDown: pageStep,
        PageUp: -pageStep,
        " ": event.shiftKey ? -pageStep : pageStep,
      };
      const delta = keySteps[event.key];
      if (delta === undefined) {
        return;
      }
      event.preventDefault();
      scrollPageBy(delta);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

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
    return <p className="feedback">{t("loading")}</p>;
  }

  return (
    <main className="page reader-page">
      <div className="reader-progress" style={{ transform: `scaleX(${progress})` }} />
      <header className="reader-header">
        <button type="button" onClick={() => navigate(`/novels/${slug}`)}>
          {t("back")}
        </button>
        <button type="button" onClick={() => setDrawerOpen(true)}>
          {t("toc")}
        </button>
        <span>{chapterIndexLabel}</span>
      </header>

      <article className="novel-body">
        <div dangerouslySetInnerHTML={{ __html: chapter.html }} />
      </article>

      <footer className="reader-nav">
        {chapter.prevChapterId ? (
          <Link to={`/novels/${slug}/${chapter.prevChapterId}`}>{t("prev_chapter")}</Link>
        ) : (
          <span className="disabled">{t("is_first_chapter")}</span>
        )}
        {chapter.nextChapterId ? (
          <Link to={`/novels/${slug}/${chapter.nextChapterId}`}>{t("next_chapter")}</Link>
        ) : (
          <span className="disabled">{t("is_last_chapter")}</span>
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
