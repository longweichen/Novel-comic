import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "../App";

const novelsPayload = {
  items: [
    {
      slug: "silent-city",
      type: "novel",
      title: "Silent City",
      author: "Author",
      summary: "A mystery city.",
      tags: ["mystery", "scifi"],
      updatedAt: "2026-04-23T00:00:00Z",
      coverUrl: null,
      chapterCount: 2,
    },
  ],
  availableTags: ["mystery", "scifi"],
};

const comicsPayload = {
  items: [],
  availableTags: [],
};

describe("Home page", () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/data/novels/index.json")) {
        return Promise.resolve(new Response(JSON.stringify(novelsPayload), { status: 200 }));
      }
      return Promise.resolve(new Response(JSON.stringify(comicsPayload), { status: 200 }));
    }) as unknown as typeof fetch;
  });
  it("renders works and updates filters", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Silent City")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText("输入标题、作者、标签关键词"), {
      target: { value: "silent" },
    });

    await waitFor(() => {
      const calls = (globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mock.calls;
      expect(calls.length).toBeGreaterThan(1);
    });

    fireEvent.click(screen.getByRole("tab", { name: "漫画" }));
    await waitFor(() => {
      const calls = (globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mock.calls;
      const lastCall = calls[calls.length - 1];
      expect(String(lastCall?.[0])).toContain("/data/comics/index.json");
    });
  });
});
