// Insights articles are collected by tools/sync-insights.mjs. Do not edit them here.
const label = new Intl.DateTimeFormat("en-AU", { dateStyle: "long", timeZone: "UTC" });

module.exports = {
  layout: "article.njk",
  tags: "articles",
  eleventyComputed: {
    intro: (data) => data.summary,
    dateLabel: (data) => label.format(new Date(data.postedDate)),
    permalink: (data) => `ccentric-insight-${data.page.fileSlug}.html`,
  },
};
