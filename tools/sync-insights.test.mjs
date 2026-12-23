// Run with: node --test tools/sync-insights.test.mjs
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";
import { syncInsights } from "./sync-insights.mjs";

const article = (slug, changes = {}) => ({
  slug, revision: "a".repeat(64), postedDate: "2026-12-01", title: "Fixture: a \"title\"", summary: "Summary.",
  metaDescription: "Description.", author: "john-bethell", sectors: ["healthcare"],
  sources: [{ title: "Report", url: "https://example.com/" }],
  body: "See [our team](/ccentric-team.html) and [services](/ccentric-services.html).", ...changes,
});

async function site(t) {
  const directory = await mkdtemp(join(tmpdir(), "insights-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  for (const [path, contents] of [["src/consultants/john-bethell.md", ""], ["src/static/ccentric-team.html", ""], ["src/pages/about.md", ""]]) {
    await mkdir(join(directory, path, ".."), { recursive: true });
    await writeFile(join(directory, path), contents);
  }
  const folder = join(directory, "src/articles");
  return {
    folder,
    files: async () => (await readdir(folder).catch(() => [])).sort(),
    sync: (articles, status = 200) => syncInsights({
      root: pathToFileURL(`${directory}/`), fetcher: async () => Response.json({ version: 1, articles }, { status }),
    }),
  };
}

test("saves, updates and removes articles, and unlinks pages this site does not have", async (t) => {
  const { folder, files, sync } = await site(t);
  assert.deepEqual(await sync([article("one"), article("two")]), { saved: ["one", "two"], removed: [] });
  const source = await readFile(join(folder, "one.md"), "utf8");
  assert.match(source, /title: "Fixture: a \\"title\\""/);
  assert.match(source, /See \[our team\]\(\/ccentric-team\.html\) and services\./);
  assert.deepEqual(await sync([article("one"), article("two")]), { saved: [], removed: [] });
  assert.deepEqual(await sync([article("one", { title: "New title" })]), { saved: ["one"], removed: ["two"] });
  assert.deepEqual(await files(), ["one.md"]);
});

test("changes nothing when the feed fails or an article is not as expected", async (t) => {
  const { files, sync } = await site(t);
  await sync([article("one"), article("two")]);
  await assert.rejects(sync([], 503), /answered 503/);
  await assert.rejects(sync([]), /missing 2 published articles/);
  for (const [changes, reason] of [
    [{ slug: "../escape" }, /invalid address/], [{ author: "nobody" }, /not in src\/consultants/],
    [{ body: "<script>alert(1)</script>" }, /contains HTML/], [{ body: "[x](javascript:alert(1))" }, /unsafe link/],
    [{ body: "One — two" }, /em dash/], [{ sources: [{ title: "x", url: "http://example.com" }] }, /https/],
    [{ postedDate: "soon" }, /invalid date/],
  ]) await assert.rejects(sync([article("one"), article("two"), article("three", changes)]), reason);
  assert.deepEqual(await files(), ["one.md", "two.md"]);
});
