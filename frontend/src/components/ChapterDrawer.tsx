import { Link } from "react-router-dom";
import type { CatalogMode, ChapterSummary } from "../api/types";

interface ChapterDrawerProps {
  mode: CatalogMode;
  slug: string;
  currentChapterId: string;
  chapters: ChapterSummary[];
  open: boolean;
  onClose: () => void;
}

export function ChapterDrawer({ mode, slug, currentChapterId, chapters, open, onClose }: ChapterDrawerProps) {
  return (
    <>
      {open ? <button type="button" className="drawer-backdrop" onClick={onClose} aria-label="关闭目录" /> : null}
      <aside className={`chapter-drawer ${open ? "open" : ""}`} aria-hidden={!open}>
        <header>
          <h3>章节目录</h3>
          <button type="button" onClick={onClose} aria-label="关闭章节目录">
            ×
          </button>
        </header>
        <nav>
          {chapters.map((chapter) => {
            const to = `/${mode}/${slug}/${chapter.id}`;
            return (
              <Link
                key={chapter.id}
                to={to}
                className={chapter.id === currentChapterId ? "active" : ""}
                onClick={onClose}
              >
                <span>{chapter.order}</span>
                <strong>{chapter.title}</strong>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
