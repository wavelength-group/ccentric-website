// Collects approved Insights articles and saves them in src/articles/.
// Run by .github/workflows/insights.yml. Needs no password: the feed holds only articles that are already public.
// Usage: node tools/sync-insights.mjs [feed address]
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const feedUrl = "https://ccentric-website.vercel.app/api/insights?route=export";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const maxBytes = 4 * 1024 * 1024;

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function text(value, name, max) {
  check(typeof value === "string" && value.trim() && value.length <= max, `${name} is missing or too long.`);
  check(!value.includes("—"), `${name} contains an em dash.`);
  return value.trim();
}

// Turns one feed entry into a Markdown file, or stops if anything is not as expected.
export function articleSource(entry, { authors, pages }) {
  const { slug } = entry;
  check(typeof slug === "string" && slug.length <= 180 && slugPattern.test(slug), "An article has an invalid address.");
  check(/^[a-f0-9]{64}$/.test(entry.revision), `${slug}: invalid revision.`);
  check(/^\d{4}-\d{2}-\d{2}$/.test(entry.postedDate) && !Number.isNaN(Date.parse(entry.postedDate)), `${slug}: invalid date.`);
  check(authors.has(entry.author), `${slug}: ${entry.author} is not in src/consultants/.`);
  check(Array.isArray(entry.sectors) && entry.sectors.every((key) => slugPattern.test(key)), `${slug}: invalid sectors.`);
  check(Array.isArray(entry.sources) && entry.sources.length <= 20, `${slug}: invalid sources.`);
  const sources = entry.sources.map(({ title, url, publisher }) => {
    check(typeof url === "string" && new URL(url).protocol === "https:", `${slug}: a source is not an https address.`);
    return { title: text(title, `${slug} source`, 300), url, ...(publisher ? { publisher: text(publisher, `${slug} source`, 200) } : {}) };
  });

  let body = text(entry.body, `${slug} text`, 100_000);
  const withoutAutolinks = body.replace(/<(?:https?:|mailto:)[^>\s]+>|<[^>\s@]+@[^>\s]+>/g, "");
  check(!/<\/?[a-z!][^>]*>/i.test(withoutAutolinks), `${slug}: contains HTML.`);
  check(!/\]\(\s*<?\s*(?:javascript|data|vbscript):/i.test(body), `${slug}: contains an unsafe link.`);
  // Keep the words but drop the link when a page is not on this website.
  body = body.replace(/(?<!!)\[([^\]]+)\]\(\/([a-z0-9-]*)(?:\.html)?(?:#[^)\s]*)?\)/g, (link, words, page) => (pages.has(page) ? link : words));

  const fields = {
    title: text(entry.title, `${slug} title`, 200),
    summary: text(entry.summary, `${slug} summary`, 400),
    metaDescription: text(entry.metaDescription, `${slug} description`, 400),
    author: entry.author, sectors: entry.sectors, sources, postedDate: entry.postedDate, revision: entry.revision,
  };
  // JSON values are valid YAML, so nothing in the text can add a field.
  return `---\n${Object.entries(fields).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join("\n")}\n---\n\n${body}\n`;
}

const names = async (directory, extension) => (await readdir(directory))
  .filter((file) => file.endsWith(extension)).map((file) => file.slice(0, -extension.length));

export async function syncInsights({ root, url = feedUrl, fetcher = fetch }) {
  const response = await fetcher(url, { redirect: "error", signal: AbortSignal.timeout(20_000) });
  check(response.ok, `The article feed answered ${response.status}. Nothing was changed.`);
  const raw = await response.text();
  check(raw.length <= maxBytes, "The article feed is too large. Nothing was changed.");
  const feed = JSON.parse(raw);
  check(feed.version === 1 && Array.isArray(feed.articles) && feed.articles.length <= 500, "The article feed is not in the expected format. Nothing was changed.");

  const folder = new URL("src/articles/", root);
  const known = {
    authors: new Set(await names(new URL("src/consultants/", root), ".md")),
    pages: new Set(["", "ccentric-insights", "ccentric-opportunities",
      ...await names(new URL("src/static/", root), ".html"),
      ...(await names(new URL("src/pages/", root), ".md")).map((name) => `ccentric-${name}`),
      ...feed.articles.map(({ slug }) => `ccentric-insight-${slug}`)]),
  };
  // Every article is checked before any file is written.
  const wanted = new Map(feed.articles.map((entry) => [entry.slug, articleSource(entry, known)]));
  await mkdir(folder, { recursive: true });
  const existing = await names(folder, ".md");
  const removed = existing.filter((slug) => !wanted.has(slug));
  check(removed.length <= 1, `The feed is missing ${removed.length} published articles. Nothing was changed. Delete the files by hand if this is right.`);

  const saved = [];
  for (const [slug, source] of wanted) {
    const file = new URL(`${slug}.md`, folder);
    if (existing.includes(slug) && await readFile(file, "utf8") === source) continue;
    await writeFile(file, source);
    saved.push(slug);
  }
  for (const slug of removed) await rm(new URL(`${slug}.md`, folder));
  return { saved, removed };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { saved, removed } = await syncInsights({ root: new URL("../", import.meta.url), url: process.argv[2] });
  console.log(saved.length || removed.length ? `Saved: ${saved.join(", ") || "none"}. Removed: ${removed.join(", ") || "none"}.` : "No changes.");
}
