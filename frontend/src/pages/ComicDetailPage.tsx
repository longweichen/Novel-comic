import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getWorkDetail } from "../api/client";
import type { WorkDetail } from "../api/types";

export function ComicDetailPage() {
  const { slug = "" } = useParams();
  const [detail, setDetail] = useState<WorkDetail | null>(null);
  const [error, setError] = useState("");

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

  if (error) {
    return <p className="feedback error">{error}</p>;
  }
  if (!detail) {
    return <p className="feedback">加载中...</p>;
  }

  return (
    <main className="page detail-page">
      <header>
        <Link className="back-link" to="/?mode=comics">
          返回书架
        </Link>
        <h1>{detail.title}</h1>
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
  );
}
