import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getWorks } from "../api/client";
import type { CatalogMode, WorkSummary } from "../api/types";
import { SegmentSwitch } from "../components/SegmentSwitch";
import { TagFilter } from "../components/TagFilter";
import { WorkCard } from "../components/WorkCard";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { Header } from "../components/Header";
import { useTranslation } from "../i18n";

const PAGE_SIZE = 12;

function detectMode(raw: string | null): CatalogMode {
  return raw === "comics" ? "comics" : "novels";
}

export function HomePage() {
  const { t } = useTranslation();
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
    () => (mode === "novels" ? t("hero_sub_novels") : t("hero_sub_comics")),
    [mode, t]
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
          <h1>{t("hero_title")}</h1>
          <h2>{heroSubtitle}</h2>
        </section>

        <section className="toolbar">
          <SegmentSwitch value={mode} onChange={setMode} />
          <label className="search-box">
            <span>{t("search_label")}</span>
            <input
              placeholder={t("search_placeholder")}
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
            />
          </label>
        </section>

        <TagFilter tags={availableTags} activeTag={tag} onSelect={setTag} />

        <section className="status-row">
          <strong>{showOnlyFavorites ? displayedItems.length : total}</strong>
          <span>{t("works_count")}{showOnlyFavorites ? t("works_count_fav") : ""}</span>
        </section>

        {loading ? <p className="feedback">{t("loading")}</p> : null}
        {error ? <p className="feedback error">{error}</p> : null}

        {!loading && !error ? (
          <section className="work-grid">
            {displayedItems.map((item) => (
              <WorkCard key={`${item.type}:${item.slug}`} item={item} />
            ))}
            {!displayedItems.length ? (
              <p className="feedback">
                {showOnlyFavorites ? t("empty_favs") : t("empty_list")}
              </p>
            ) : null}
          </section>
        ) : null}
      </main>
    </>
  );
}

