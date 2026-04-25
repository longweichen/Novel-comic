import { Navigate, Route, Routes } from "react-router-dom";
import { ComicDetailPage } from "./pages/ComicDetailPage";
import { ComicReaderPage } from "./pages/ComicReaderPage";
import { HomePage } from "./pages/HomePage";
import { NovelDetailPage } from "./pages/NovelDetailPage";
import { NovelReaderPage } from "./pages/NovelReaderPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/novels/:slug" element={<NovelDetailPage />} />
      <Route path="/novels/:slug/:chapterId" element={<NovelReaderPage />} />
      <Route path="/comics/:slug" element={<ComicDetailPage />} />
      <Route path="/comics/:slug/:chapterId" element={<ComicReaderPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
