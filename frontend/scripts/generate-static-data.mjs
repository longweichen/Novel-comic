import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(scriptDir, "..");
const repoRoot = path.resolve(frontendRoot, "..");
const contentRoot = path.join(repoRoot, "content");
const publicRoot = path.join(frontendRoot, "public");
const dataRoot = path.join(publicRoot, "data");
const mediaRoot = path.join(publicRoot, "media");

const slugPattern = /^[a-z0-9][a-z0-9-]{0,63}$/;
const imageExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function toIsoFromMtime(mtimeMs) {
  return new Date(mtimeMs).toISOString();
}

function normalizeChapterTitle(rawName) {
  const withoutPrefix = rawName.replace(/^\d+[-_\s]*/, "").trim();
  return withoutPrefix || rawName;
}

function firstHeading(markdownText, fallback) {
  for (const rawLine of markdownText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("#")) {
      const cleaned = line.replace(/^#+/, "").trim();
      if (cleaned) {
        return cleaned;
      }
    }
  }
  return fallback;
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderInlineMarkdown(value) {
  return escapeHtml(value)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function renderSafeMarkdown(markdownText) {
  const blocks = [];
  let paragraph = [];
  let list = [];

  const flushParagraph = () => {
    if (!paragraph.length) {
      return;
    }
    blocks.push(`<p>${renderInlineMarkdown(paragraph.join(" "))}</p>`);
    paragraph = [];
  };

  const flushList = () => {
    if (!list.length) {
      return;
    }
    blocks.push(`<ul>${list.map((item) => `<li>${renderInlineMarkdown(item)}</li>`).join("")}</ul>`);
    list = [];
  };

  for (const rawLine of markdownText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = /^(#{1,4})\s+(.+)$/.exec(line);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push(`<h${heading[1].length}>${renderInlineMarkdown(heading[2])}</h${heading[1].length}>`);
      continue;
    }

    if (line.startsWith(">")) {
      flushParagraph();
      flushList();
      blocks.push(`<blockquote>${renderInlineMarkdown(line.replace(/^>\s?/, ""))}</blockquote>`);
      continue;
    }

    const unordered = /^[-*]\s+(.+)$/.exec(line);
    if (unordered) {
      flushParagraph();
      list.push(unordered[1]);
      continue;
    }

    paragraph.push(line);
  }

  flushParagraph();
  flushList();
  return blocks.join("\n");
}

async function exists(filePath) {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

async function writeJson(filePath, payload) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

function mediaUrlFor(sourcePath) {
  return `/media/${path.relative(contentRoot, sourcePath).split(path.sep).join("/")}`;
}

async function copyMediaFile(sourcePath) {
  const targetPath = path.join(mediaRoot, path.relative(contentRoot, sourcePath));
  await mkdir(path.dirname(targetPath), { recursive: true });
  await copyFile(sourcePath, targetPath);
}

async function resolveCoverUrl(workDir, coverValue) {
  if (!coverValue) {
    return null;
  }

  const cover = String(coverValue).trim();
  if (!cover) {
    return null;
  }
  if (cover.startsWith("http://") || cover.startsWith("https://") || cover.startsWith("/media/")) {
    return cover;
  }

  const coverPath = path.join(workDir, cover);
  if (!(await exists(coverPath))) {
    return null;
  }

  await copyMediaFile(coverPath);
  return mediaUrlFor(coverPath);
}

async function loadNovelChapters(workDir) {
  const chaptersDir = path.join(workDir, "chapters");
  if (!(await exists(chaptersDir))) {
    return { summaries: [], chapters: [] };
  }

  const entries = (await readdir(chaptersDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && path.extname(entry.name).toLowerCase() === ".md")
    .sort((a, b) => a.name.localeCompare(b.name));

  const summaries = [];
  const chapters = [];

  for (const [index, entry] of entries.entries()) {
    const sourcePath = path.join(chaptersDir, entry.name);
    const rawText = await readFile(sourcePath, "utf8");
    const chapterId = path.basename(entry.name, ".md");
    const sourceStat = await stat(sourcePath);
    const title = firstHeading(rawText, normalizeChapterTitle(chapterId));

    summaries.push({
      id: chapterId,
      title,
      order: index + 1,
      updatedAt: toIsoFromMtime(sourceStat.mtimeMs),
      wordCount: rawText.split(/\s+/).filter(Boolean).length,
      pageCount: null,
    });
    chapters.push({
      slug: path.basename(workDir),
      chapterId,
      title,
      html: renderSafeMarkdown(rawText),
      updatedAt: toIsoFromMtime(sourceStat.mtimeMs),
      prevChapterId: null,
      nextChapterId: null,
    });
  }

  chapters.forEach((chapter, index) => {
    chapter.prevChapterId = index > 0 ? chapters[index - 1].chapterId : null;
    chapter.nextChapterId = index < chapters.length - 1 ? chapters[index + 1].chapterId : null;
  });

  return { summaries, chapters };
}

async function loadComicChapters(workDir) {
  const chaptersDir = path.join(workDir, "chapters");
  if (!(await exists(chaptersDir))) {
    return { summaries: [], chapters: [] };
  }

  const entries = (await readdir(chaptersDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  const summaries = [];
  const chapters = [];

  for (const [index, entry] of entries.entries()) {
    const chapterDir = path.join(chaptersDir, entry.name);
    const imageEntries = (await readdir(chapterDir, { withFileTypes: true }))
      .filter((imageEntry) => imageEntry.isFile() && imageExtensions.has(path.extname(imageEntry.name).toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));

    if (!imageEntries.length) {
      continue;
    }

    const imagePaths = imageEntries.map((imageEntry) => path.join(chapterDir, imageEntry.name));
    await Promise.all(imagePaths.map(copyMediaFile));
    const mtimes = await Promise.all(imagePaths.map(async (imagePath) => (await stat(imagePath)).mtimeMs));
    const updatedAt = toIsoFromMtime(Math.max(...mtimes));

    summaries.push({
      id: entry.name,
      title: normalizeChapterTitle(entry.name),
      order: index + 1,
      updatedAt,
      wordCount: null,
      pageCount: imagePaths.length,
    });
    chapters.push({
      slug: path.basename(workDir),
      chapterId: entry.name,
      title: normalizeChapterTitle(entry.name),
      imageUrls: imagePaths.map(mediaUrlFor),
      updatedAt,
      prevChapterId: null,
      nextChapterId: null,
    });
  }

  chapters.forEach((chapter, index) => {
    chapter.prevChapterId = index > 0 ? chapters[index - 1].chapterId : null;
    chapter.nextChapterId = index < chapters.length - 1 ? chapters[index + 1].chapterId : null;
  });

  return { summaries, chapters };
}

async function loadWorks(collection, type) {
  const root = path.join(contentRoot, collection);
  if (!(await exists(root))) {
    return [];
  }

  const entries = (await readdir(root, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && slugPattern.test(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name));

  const works = [];

  for (const entry of entries) {
    const workDir = path.join(root, entry.name);
    const metaPath = path.join(workDir, "meta.json");
    if (!(await exists(metaPath))) {
      continue;
    }

    let meta;
    try {
      meta = await readJson(metaPath);
    } catch {
      continue;
    }

    const title = String(meta.title ?? "").trim();
    if (!title) {
      continue;
    }

    const chapterData = type === "novel" ? await loadNovelChapters(workDir) : await loadComicChapters(workDir);
    const chapterUpdatedTimes = chapterData.summaries.map((chapter) => new Date(chapter.updatedAt).valueOf());
    const metaStat = await stat(metaPath);
    const updatedTs = Math.max(metaStat.mtimeMs, ...chapterUpdatedTimes, 0);

    const detail = {
      slug: entry.name,
      type,
      title,
      author: String(meta.author ?? "").trim(),
      summary: String(meta.summary ?? "").trim(),
      tags: Array.isArray(meta.tags) ? meta.tags.map((tag) => String(tag).trim()).filter(Boolean) : [],
      updatedAt: toIsoFromMtime(updatedTs),
      coverUrl: await resolveCoverUrl(workDir, meta.cover),
      chapterCount: chapterData.summaries.length,
      chapters: chapterData.summaries,
    };

    works.push({ detail, chapters: chapterData.chapters, updatedTs });
  }

  return works.sort((a, b) => b.updatedTs - a.updatedTs);
}

async function emitCollection(collection, type) {
  const works = await loadWorks(collection, type);
  const availableTags = [...new Set(works.flatMap((work) => work.detail.tags))].sort((a, b) =>
    a.localeCompare(b),
  );

  await writeJson(path.join(dataRoot, collection, "index.json"), {
    items: works.map((work) => {
      const { chapters, ...summary } = work.detail;
      return summary;
    }),
    availableTags,
  });

  for (const work of works) {
    await writeJson(path.join(dataRoot, collection, work.detail.slug, "detail.json"), work.detail);
    for (const chapter of work.chapters) {
      await writeJson(
        path.join(dataRoot, collection, work.detail.slug, "chapters", `${chapter.chapterId}.json`),
        chapter,
      );
    }
  }
}

async function main() {
  await rm(dataRoot, { recursive: true, force: true });
  await rm(mediaRoot, { recursive: true, force: true });
  await mkdir(dataRoot, { recursive: true });
  await mkdir(mediaRoot, { recursive: true });

  await emitCollection("novels", "novel");
  await emitCollection("comics", "comic");

  console.log("Static content generated.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
