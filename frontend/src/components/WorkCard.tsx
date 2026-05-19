import { Link } from "react-router-dom";
import type { WorkSummary } from "../api/types";
import { useTranslation, Language } from "../i18n";

interface WorkCardProps {
  item: WorkSummary;
}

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

export function WorkCard({ item }: WorkCardProps) {
  const { t, tTag, lang } = useTranslation();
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
          <p>{item.summary || t("summary_empty")}</p>
          <div className="work-card__meta">
            <span>{item.author || t("author")}</span>
            <span>{item.chapterCount} {t("chapters")}</span>
            <span>{formatDate(item.updatedAt, lang)}</span>
          </div>
          <div className="work-card__tags">
            {item.tags.slice(0, 3).map((tag) => (
              <span key={tag}>{tTag(tag)}</span>
            ))}
          </div>
        </div>
      </Link>
    </article>
  );
}
