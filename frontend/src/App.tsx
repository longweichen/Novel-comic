import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ComicDetailPage } from "./pages/ComicDetailPage";
import { ComicReaderPage } from "./pages/ComicReaderPage";
import { HomePage } from "./pages/HomePage";
import { NovelDetailPage } from "./pages/NovelDetailPage";
import { NovelReaderPage } from "./pages/NovelReaderPage";
import { HelpPage } from "./pages/HelpPage";

export function AppRoutes() {
  useEffect(() => {
    const bg = localStorage.getItem("nc_bg_preference") || "none";
    if (bg !== "none") {
      document.body.style.setProperty("--bg-image", `url('/backgrounds/${bg}.png')`);
      document.body.classList.add("has-bg-image");
    }

    const savedColor = localStorage.getItem("nc_color_preference") || "default";
    const COLORS: Record<string, { bg: string, grad: string }> = {
      "green": { bg: "#f0fdf4", grad: "#dcfce7" },
      "pink": { bg: "#fdf2f8", grad: "#fce7f3" },
      "gray": { bg: "#f8fafc", grad: "#f1f5f9" },
      "blue": { bg: "#eff6ff", grad: "#dbeafe" }
    };
    
    if (savedColor !== "default" && COLORS[savedColor]) {
      document.documentElement.style.setProperty('--bg', COLORS[savedColor].bg);
      document.documentElement.style.setProperty('--bg-grad-1', COLORS[savedColor].grad);
    }
  }, []);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/help" element={<HelpPage />} />
      <Route path="/novels/:slug" element={<NovelDetailPage />} />
      <Route path="/novels/:slug/:chapterId" element={<NovelReaderPage />} />
      <Route path="/comics/:slug" element={<ComicDetailPage />} />
      <Route path="/comics/:slug/:chapterId" element={<ComicReaderPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

