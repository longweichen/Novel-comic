import { Link } from "react-router-dom";
import type { WorkSummary } from "../api/types";

interface WorkCardProps {
  item: WorkSummary;
}

function formatDate(input: string): string {
  const date = new Date(input);
  if (Number.isNaN(date.valueOf())) {
    return input;
  }
  return new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium" }).format(date);
}

export function WorkCard({ item }: WorkCardProps) {
  const target = item.type === "novel" ? `/novels/${item.slug}` : `/comics/${item.slug}`;

  return (
    <article className="work-card">
      <Link className="work-card__link" to={target}>
        <div className="work-card__cover">
          {item.coverUrl ? (
            <img src={item.coverUrl} alt={`${item.title} 封面`} />
          ) : (
            <div className="cover-fallback">{item.type === "novel" ? "Novel" : "Comic"}</div>
          )}
        </div>
        <div className="work-card__content">
          <h3>{item.title}</h3>
          <p>{item.summary || "暂无简介。"}</p>
          <div className="work-card__meta">
            <span>{item.author || "匿名作者"}</span>
            <span>{item.chapterCount} 章</span>
            <span>{formatDate(item.updatedAt)}</span>
          </div>
          <div className="work-card__tags">
            {item.tags.slice(0, 3).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      </Link>
    </article>
  );
}
