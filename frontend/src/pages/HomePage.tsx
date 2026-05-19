import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getWorks } from "../api/client";
import type { CatalogMode, WorkSummary } from "../api/types";
import { SegmentSwitch } from "../components/SegmentSwitch";
import { TagFilter } from "../components/TagFilter";
import { WorkCard } from "../components/WorkCard";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { Header } from "../components/Header";

const PAGE_SIZE = 12;

function detectMode(raw: string | null): CatalogMode {
  return raw === "comics" ? "comics" : "novels";
}

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = detectMode(searchParams.get("mode"));
  const tag = searchParams.get("tag") ?? "";
  const q = searchParams.get("q") ?? "";
  const [inputValue, setInputValue] = useState(q);
  const debouncedKeyword = useDebouncedValue(inputValue, 250);

  const [items, setItems] = useState<WorkSummary[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);

  useEffect(() => {
    setInputValue(q);
  }, [q]);

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (debouncedKeyword) {
      next.set("q", debouncedKeyword);
    } else {
      next.delete("q");
    }
    if (!next.get("mode")) {
      next.set("mode", mode);
    }
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [debouncedKeyword, mode, searchParams, setSearchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getWorks(mode, { q, tag, page: 1, pageSize: PAGE_SIZE })
      .then((payload) => {
        if (!active) {
          return;
        }
        setItems(payload.items);
        setTotal(payload.total);
        setAvailableTags(payload.availableTags);
      })
      .catch((err: Error) => {
        if (!active) {
          return;
        }
        setError(err.message || "加载失败，请稍后重试。");
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [mode, q, tag]);

  const heroSubtitle = useMemo(
    () => (mode === "novels" ? "小说书架" : "漫画陈列"),
    [mode]
  );

  const setMode = (nextMode: CatalogMode) => {
    const next = new URLSearchParams(searchParams);
    next.set("mode", nextMode);
    next.delete("tag");
    setSearchParams(next);
  };

  const setTag = (nextTag: string) => {
    const next = new URLSearchParams(searchParams);
    if (nextTag) {
      next.set("tag", nextTag);
    } else {
      next.delete("tag");
    }
    setSearchParams(next);
  };

  const displayedItems = useMemo(() => {
    if (!showOnlyFavorites) {
      return items;
    }
    const currentUser = localStorage.getItem("nc_currentUser");
    if (!currentUser) return [];
    const favs = JSON.parse(localStorage.getItem(`nc_favorites_${currentUser}`) || "[]");
    return items.filter((item) => favs.includes(item.slug));
  }, [items, showOnlyFavorites]);

  return (
    <>
      <Header
        onFavoritesToggle={setShowOnlyFavorites}
        isShowingFavorites={showOnlyFavorites}
      />
      <main className="page home-page">
        <section className="hero">
          <p>NC / novel and comic</p>
          <h1>创作档案馆</h1>
          <h2>{heroSubtitle}</h2>
        </section>

        <section className="toolbar">
          <SegmentSwitch value={mode} onChange={setMode} />
          <label className="search-box">
            <span>搜索</span>
            <input
              placeholder="输入标题、作者、标签关键词"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
            />
          </label>
        </section>

        <TagFilter tags={availableTags} activeTag={tag} onSelect={setTag} />

        <section className="status-row">
          <strong>{showOnlyFavorites ? displayedItems.length : total}</strong>
          <span>个作品{showOnlyFavorites ? "（已收藏）" : ""}</span>
        </section>

        {loading ? <p className="feedback">加载中...</p> : null}
        {error ? <p className="feedback error">{error}</p> : null}

        {!loading && !error ? (
          <section className="work-grid">
            {displayedItems.map((item) => (
              <WorkCard key={`${item.type}:${item.slug}`} item={item} />
            ))}
            {!displayedItems.length ? (
              <p className="feedback">
                {showOnlyFavorites ? "您的收藏夹还是空的，快去收藏作品吧！" : "当前没有可展示内容。"}
              </p>
            ) : null}
          </section>
        ) : null}
      </main>
    </>
  );
}

