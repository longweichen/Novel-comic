interface TagFilterProps {
  tags: string[];
  activeTag: string;
  onSelect: (tag: string) => void;
}

export function TagFilter({ tags, activeTag, onSelect }: TagFilterProps) {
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
        全部
      </button>
      {tags.map((tag) => (
        <button
          key={tag}
          type="button"
          className={tag === activeTag ? "active" : ""}
          onClick={() => onSelect(tag)}
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
