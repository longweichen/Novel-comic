import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getComicChapter, getWorkDetail } from "../api/client";
import type { ComicChapter, WorkDetail } from "../api/types";
import { ChapterDrawer } from "../components/ChapterDrawer";

interface ReaderImageProps {
  src: string;
  alt: string;
}

function ReaderImage({ src, alt }: ReaderImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [keySeed, setKeySeed] = useState(0);

  return (
    <figure className="comic-image-frame">
      {!loaded && !error ? <div className="image-skeleton">加载中...</div> : null}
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
          图片加载失败，点击重试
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
          setError(err.message || "章节加载失败");
        }
      });
    return () => {
      active = false;
    };
  }, [slug, chapterId]);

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
    <main className="page reader-page comic-reader-page">
      <header className="reader-header">
        <button type="button" onClick={() => navigate(`/comics/${slug}`)}>
          返回
        </button>
        <button type="button" onClick={() => setDrawerOpen(true)}>
          目录
        </button>
        <span>{chapterIndexLabel}</span>
      </header>

      <section className="comic-page-stack">
        <h1>{chapter.title}</h1>
        {chapter.imageUrls.map((url, index) => (
          <ReaderImage key={`${url}:${index}`} src={url} alt={`${chapter.title} 第${index + 1}页`} />
        ))}
      </section>

      <footer className="reader-nav">
        {chapter.prevChapterId ? (
          <Link to={`/comics/${slug}/${chapter.prevChapterId}`}>上一章</Link>
        ) : (
          <span className="disabled">已经是第一章</span>
        )}
        {chapter.nextChapterId ? (
          <Link to={`/comics/${slug}/${chapter.nextChapterId}`}>下一章</Link>
        ) : (
          <span className="disabled">已经是最后一章</span>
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
