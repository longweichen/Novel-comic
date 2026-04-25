import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "../App";

const novelDetail = {
  slug: "silent-city",
  type: "novel",
  title: "Silent City",
  author: "Author",
  summary: "Summary",
  tags: ["scifi"],
  updatedAt: "2026-04-23T00:00:00Z",
  coverUrl: null,
  chapterCount: 2,
  chapters: [
    { id: "001-prologue", title: "Chapter 1", order: 1, updatedAt: "2026-04-23T00:00:00Z", wordCount: 20 },
    { id: "002-rain-track", title: "Chapter 2", order: 2, updatedAt: "2026-04-23T00:00:00Z", wordCount: 20 },
  ],
};

const novelChapter = {
  slug: "silent-city",
  chapterId: "001-prologue",
  title: "Chapter 1",
  html: "<h1>Chapter 1</h1><p>Test content.</p>",
  updatedAt: "2026-04-23T00:00:00Z",
  prevChapterId: null,
  nextChapterId: "002-rain-track",
};

describe("Route rendering", () => {
  it("renders deep novel chapter route", async () => {
    globalThis.fetch = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/data/novels/silent-city/chapters/001-prologue.json")) {
        return Promise.resolve(new Response(JSON.stringify(novelChapter), { status: 200 }));
      }
      if (url.includes("/data/novels/silent-city/detail.json")) {
        return Promise.resolve(new Response(JSON.stringify(novelDetail), { status: 200 }));
      }
      return Promise.resolve(new Response("{}", { status: 404 }));
    }) as unknown as typeof fetch;

    render(
      <MemoryRouter initialEntries={["/novels/silent-city/001-prologue"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Test content.")).toBeInTheDocument();
    });
    expect(screen.getByText("Test content.")).toBeInTheDocument();
  });
});
