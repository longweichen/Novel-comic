import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "../App";

const comicDetail = {
  slug: "moon-market",
  type: "comic",
  title: "Moon Market",
  author: "Author",
  summary: "Summary",
  tags: ["urban"],
  updatedAt: "2026-04-23T00:00:00Z",
  coverUrl: null,
  chapterCount: 2,
  chapters: [
    { id: "001-opening", title: "Opening", order: 1, updatedAt: "2026-04-23T00:00:00Z", pageCount: 2 },
    { id: "002-night", title: "Night", order: 2, updatedAt: "2026-04-23T00:00:00Z", pageCount: 2 },
  ],
};

const currentChapter = {
  slug: "moon-market",
  chapterId: "001-opening",
  title: "Opening",
  imageUrls: ["/media/comics/moon-market/chapters/001-opening/001.png"],
  updatedAt: "2026-04-23T00:00:00Z",
  prevChapterId: null,
  nextChapterId: "002-night",
};

const nextChapter = {
  slug: "moon-market",
  chapterId: "002-night",
  title: "Night",
  imageUrls: ["/media/comics/moon-market/chapters/002-night/001.png"],
  updatedAt: "2026-04-23T00:00:00Z",
  prevChapterId: "001-opening",
  nextChapterId: null,
};

describe("Comic reader", () => {
  it("renders lazy images with retry path", async () => {
    globalThis.fetch = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/data/comics/moon-market/chapters/001-opening.json")) {
        return Promise.resolve(new Response(JSON.stringify(currentChapter), { status: 200 }));
      }
      if (url.includes("/data/comics/moon-market/chapters/002-night.json")) {
        return Promise.resolve(new Response(JSON.stringify(nextChapter), { status: 200 }));
      }
      if (url.includes("/data/comics/moon-market/detail.json")) {
        return Promise.resolve(new Response(JSON.stringify(comicDetail), { status: 200 }));
      }
      return Promise.resolve(new Response("{}", { status: 404 }));
    }) as unknown as typeof fetch;

    render(
      <MemoryRouter initialEntries={["/comics/moon-market/001-opening"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Opening" })).toBeInTheDocument();
    });

    const image = screen.getByRole("img", { name: "Opening 第1页" });
    expect(image).toHaveAttribute("loading", "lazy");

    fireEvent.error(image);
    expect(screen.getByRole("button", { name: "图片加载失败，点击重试" })).toBeInTheDocument();
  });
});
