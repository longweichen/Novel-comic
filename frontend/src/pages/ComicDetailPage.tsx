import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getWorkDetail } from "../api/client";
import type { WorkDetail } from "../api/types";
import { Header } from "../components/Header";
import { useTranslation, Language } from "../i18n";

function formatDate(input: string, lang: Language): string {
  const date = new Date(input);
  if (Number.isNaN(date.valueOf())) {
    return input;
  }
  const locales = {
    zh: "zh-CN",
    en: "en-US",
    ja: "ja-JP"
  };
  return new Intl.DateTimeFormat(locales[lang], { dateStyle: "medium" }).format(date);
}

export function ComicDetailPage() {
  const { slug = "" } = useParams();
  const { t, lang } = useTranslation();
  const [detail, setDetail] = useState<WorkDetail | null>(null);
  const [error, setError] = useState("");
  const [isFavorited, setIsFavorited] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getWorkDetail("comics", slug)
      .then((payload) => {
        if (active) {
          setDetail(payload);
        }
      })
      .catch((err: Error) => {
        if (active) {
          setError(err.message || "加载失败");
        }
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const user = localStorage.getItem("nc_currentUser");
    setCurrentUser(user);
    if (user) {
      const favs = JSON.parse(localStorage.getItem(`nc_favorites_${user}`) || "[]");
      setIsFavorited(favs.includes(slug));
    }
  }, [slug]);

  const handleFavoriteToggle = () => {
    if (!currentUser) {
      alert(t("login_alert"));
      return;
    }
    const favs = JSON.parse(localStorage.getItem(`nc_favorites_${currentUser}`) || "[]");
    let nextFavs;
    if (isFavorited) {
      nextFavs = favs.filter((s: string) => s !== slug);
      setIsFavorited(false);
    } else {
      nextFavs = [...favs, slug];
      setIsFavorited(true);
    }
    localStorage.setItem(`nc_favorites_${currentUser}`, JSON.stringify(nextFavs));
  };

  if (error) {
    return <p className="feedback error">{error}</p>;
  }
  if (!detail) {
    return <p className="feedback">{t("loading")}</p>;
  }

  return (
    <>
      <Header showBack={true} backTarget="/?mode=comics" />
      <main className="page detail-page">
        <header>
          <div className="detail-title-row">
            <h1>{detail.title}</h1>
            <button
              onClick={handleFavoriteToggle}
              className={`fav-btn-action ${isFavorited ? "favorited" : ""}`}
            >
              {isFavorited ? t("favorite_remove") : t("favorite_add")}
            </button>
          </div>
          <p>{detail.summary || t("summary_empty")}</p>
        </header>

        <section className="detail-meta">
          <span>{t("author")}：{detail.author || t("author")}</span>
          <span>{t("chapters")}：{detail.chapterCount}</span>
          <span>{t("updated")}：{formatDate(detail.updatedAt, lang)}</span>
        </section>

        <section className="chapter-list">
          {detail.chapters.map((chapter) => (
            <Link key={chapter.id} to={`/comics/${detail.slug}/${chapter.id}`}>
              <span>{chapter.order.toString().padStart(2, "0")}</span>
              <strong>{chapter.title}</strong>
              <small>{chapter.pageCount ?? 0} {t("page_count")}</small>
            </Link>
          ))}
        </section>
      </main>
    </>
  );
}
