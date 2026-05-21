import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getComicChapter, getWorkDetail } from "../api/client";
import type { ComicChapter, WorkDetail } from "../api/types";
import { ChapterDrawer } from "../components/ChapterDrawer";
import { useTranslation } from "../i18n";

interface ReaderImageProps {
  src: string;
  alt: string;
  t: (key: any) => string;
}

function ReaderImage({ src, alt, t }: ReaderImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [keySeed, setKeySeed] = useState(0);

  return (
    <figure className="comic-image-frame">
      {!loaded && !error ? <div className="image-skeleton">{t("loading")}</div> : null}
      {error ? (
        <button
          type="button"
          className="image-retry"
          onClick={() => {
            setError(false);
            setLoaded(false);
            setKeySeed((prev) => prev + 1);
          }}
        >
          {t("image_retry")}
        </button>
      ) : (
        <img
          key={keySeed}
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          style={{ opacity: loaded ? 1 : 0 }}
        />
      )}
    </figure>
  );
}

export function ComicReaderPage() {
  const { t, lang } = useTranslation();
  const navigate = useNavigate();
  const { slug = "", chapterId = "" } = useParams();
  const [detail, setDetail] = useState<WorkDetail | null>(null);
  const [chapter, setChapter] = useState<ComicChapter | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getWorkDetail("comics", slug), getComicChapter(slug, chapterId)])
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
    if (!chapter?.nextChapterId) {
      return;
    }
    getComicChapter(slug, chapter.nextChapterId)
      .then((nextChapter) => {
        const nextCover = nextChapter.imageUrls[0];
        if (!nextCover) {
          return;
        }
        const img = new Image();
        img.src = nextCover;
      })
      .catch(() => {
        return;
      });
  }, [chapter?.nextChapterId, slug]);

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
    <main className="page reader-page comic-reader-page">
      <header className="reader-header">
        <button type="button" onClick={() => navigate(`/comics/${slug}`)}>
          {t("back")}
        </button>
        <button type="button" onClick={() => setDrawerOpen(true)}>
          {t("toc")}
        </button>
        <span>{chapterIndexLabel}</span>
      </header>

      <section className="comic-page-stack">
        <h1>{chapter.title}</h1>
        {chapter.imageUrls.map((url, index) => (
          <ReaderImage
            key={`${url}:${index}`}
            src={url}
            alt={lang === "zh" ? `${chapter.title} 第${index + 1}页` : `${chapter.title} - Page ${index + 1}`}
            t={t}
          />
        ))}
      </section>

      <footer className="reader-nav">
        {chapter.prevChapterId ? (
          <Link to={`/comics/${slug}/${chapter.prevChapterId}`}>{t("prev_chapter")}</Link>
        ) : (
          <span className="disabled">{t("is_first_chapter")}</span>
        )}
        {chapter.nextChapterId ? (
          <Link to={`/comics/${slug}/${chapter.nextChapterId}`}>{t("next_chapter")}</Link>
        ) : (
          <span className="disabled">{t("is_last_chapter")}</span>
        )}
      </footer>

      <ChapterDrawer
        mode="comics"
        slug={slug}
        currentChapterId={chapter.chapterId}
        chapters={detail.chapters}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </main>
  );
}
