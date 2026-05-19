import { useTranslation } from "../i18n";

interface TagFilterProps {
  tags: string[];
  activeTag: string;
  onSelect: (tag: string) => void;
}

export function TagFilter({ tags, activeTag, onSelect }: TagFilterProps) {
  const { t, tTag } = useTranslation();

  if (!tags.length) {
    return null;
  }

  return (
    <div className="tag-filter">
      <button
        type="button"
        className={activeTag ? "" : "active"}
        onClick={() => onSelect("")}
      >
        {t("all_category")}
      </button>
      {tags.map((tag) => (
        <button
          key={tag}
          type="button"
          className={tag === activeTag ? "active" : ""}
          onClick={() => onSelect(tag)}
        >
          {tTag(tag)}
        </button>
      ))}
    </div>
  );
}
