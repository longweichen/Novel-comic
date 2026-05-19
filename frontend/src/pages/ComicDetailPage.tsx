import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getWorkDetail } from "../api/client";
import type { WorkDetail } from "../api/types";
import { Header } from "../components/Header";

export function ComicDetailPage() {
  const { slug = "" } = useParams();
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
      alert("请先登录以收藏作品！");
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
    return <p className="feedback">加载中...</p>;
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
              {isFavorited ? "❤️ 已加入书架" : "🤍 收藏本书"}
            </button>
          </div>
          <p>{detail.summary || "暂无简介。"}</p>
        </header>

        <section className="detail-meta">
          <span>作者：{detail.author || "匿名作者"}</span>
          <span>章节：{detail.chapterCount}</span>
          <span>更新时间：{new Date(detail.updatedAt).toLocaleDateString("zh-CN")}</span>
        </section>

        <section className="chapter-list">
          {detail.chapters.map((chapter) => (
            <Link key={chapter.id} to={`/comics/${detail.slug}/${chapter.id}`}>
              <span>{chapter.order.toString().padStart(2, "0")}</span>
              <strong>{chapter.title}</strong>
              <small>{chapter.pageCount ?? 0} 页</small>
            </Link>
          ))}
        </section>
      </main>
    </>
  );
}
