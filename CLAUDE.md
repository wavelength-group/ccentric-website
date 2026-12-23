# Ccentric website - house rules for Claude

Read this before making any change. README.md explains how the site is built.

## Workflow

- Run `npm run build` before every commit. Do not push if it fails.
- For anything visual (layout, sizes, colours, spacing, images), take Playwright screenshots at desktop (1280–1440px) and mobile (390px) widths and check them before pushing.
- Commit with a clear message and push to `main`. Netlify deploys automatically.
- For large changes (new pages, redesigns, navigation changes), ask whether to use a separate branch and pull request so John can review first.
- After pushing, tell the user what changed, the commit hash, and anything you could not verify.

## Site structure gotchas

- **Homepage:** `src/static/index.html`, served at `/`. All logo and home links point to `/`. The old duplicate homepage was deleted; `src/static/_redirects` sends its old address to `/`.
- Marketing pages in `src/static/` are hand-coded HTML. Each one has its own copy of the header and footer, so footer and navigation changes must be made in every file, plus `src/_includes/page.njk`, `src/_includes/job.njk` and `src/opportunities.njk`. Use grep to find every occurrence.
- Pages in `src/pages/` use `page.njk`. `title` sets the browser tab; the optional `heading` overrides the on-page H1.
- **Primary domain: ccentricsearch.com** (www.ccentricsearch.com). Use it in all copy, structured data and policies. The site is live there (Netlify primary domain; ccentricsearch.com and ccentric-website.netlify.app also serve it). The old domain ccentric.com.au redirects to the new homepage via `src/static/_redirects` once it is added to Netlify as a domain alias.

## Jobs (`src/jobs/`)

- Jobs are added and updated by asking Claude in a session (pasted ad text), not through the `/admin` or `/post-job` CMS screens, which are currently unused. Their configs stay in place but are not maintained day to day.
- Copy the frontmatter format of an existing job. References run in sequence (CC-1059 was the last used). Consultants must match a file in `src/consultants/`.
- Do NOT add a "How to Apply" section: it is generated from the consultant.
- For a role with two consultants, add `coConsultant: "Name"` (must also match a file in `src/consultants/`). Apply Now goes to the lead `consultant` and also CCs the co-consultant; How to Apply lists both, and the co-consultant's email opens a pre-filled email addressed to them.
- Apply Now buttons email the role's consultant and CC alyssa@ccentricsearch.com and john@ccentricsearch.com, with the subject "Application for [Title] (CC-xxxx)" (set in `src/_includes/job.njk`). The consultant's email link in How to Apply, and any link to the consultant's email in the ad text, open the same pre-filled email. Write the consultant's address in ads as a link (`<kim@ccentricsearch.com>`), not plain text, so this applies.The two CC addresses are separated by a semicolon (`%3B`), because comma-separated CCs failed in testing in Outlook.
- When a role is filled, set `published: false`, and add its old address to the "Filled or withdrawn roles" block in `src/static/_redirects` (to `/ccentric-opportunities`) so shared links do not hit the 404 page. Do not delete the file unless asked.
- Ask for the location and consultant if the ad does not state them. Do not guess.
- Fix obvious typos in pasted ads and tell the user what you changed.

## Insights articles (`src/articles/`)

- Articles are drafted and approved in Jason's Ccentric Jobs Editor. `.github/workflows/insights.yml` collects the approved ones every hour with `tools/sync-insights.mjs`, checks them, and commits them to `main`.
- Do not edit files in `src/articles/`: the next collection overwrites them. Ask for the change in the editor instead.
- To stop collection, disable the "Collect Insights articles" workflow under Actions. Articles already published stay up.
- Page layouts are `src/insights.njk` and `src/_includes/article.njk`, styled by `src/static/insights.css`.

## Brand facts (keep consistent everywhere)

- Legal name: Ccentric International Pty Ltd (ABN 89 629 975 775), wholly owned by Wavelength International Pty Ltd ("part of the Wavelength Group"). In the footer, "Wavelength Group" links to https://www.wavepeople.com.
- Years in business: "Since 2001". In running text say "over two decades"; in stats and figures use **25+ years**.
- Stats row: 25+ YEARS · 55% ♀ APPOINTMENTS · 800+ PLACEMENTS · 10 COUNTRIES.
- Sector list, always in full and in this order: healthcare, academia, digital health, life sciences, aged care, not-for-profit and private equity.
- Main phone line: +61 2 8422 5300 (Sydney). It is used for all offices.
- Offices: Sydney (67-77 Flinders St, Surry Hills NSW 2010), Melbourne (Level 3, 11-19 Bank Place, Melbourne VIC 3000), Brisbane (76-84 Brunswick St, Fortitude Valley QLD 4006), Gold Coast (Level 2, Robina Town Centre, 19 Robina Town Centre Drive, Robina QLD 4226).
- Contact page email shows and emails enquiries@ccentricsearch.com only (John receives enquiries@ mail, so do not add john@ to it).
- General enquiries and CVs go to enquiries@ccentricsearch.com (Candidates page link; Contact form notifications are set in the Netlify dashboard).
- Every page has a canonical tag pointing at https://www.ccentricsearch.com/<page> (no .html). Add one to any new page.
- Every page also has social sharing tags (og:* and twitter:card) using its title, description, canonical URL and src/static/og-image.jpg. Copy them to any new hand-coded page.
- sitemap.xml is generated by src/sitemap.njk (hand-coded pages via src/_data/staticPages.js, plus template pages and published jobs). robots.txt is in src/static.
- `src/static/404.html` is the branded "page not found" page (Netlify serves it for any unknown address). It uses `<base href="/">` so its relative links and images resolve from the site root at any address depth, it has `noindex`, no canonical or social tags, and it is excluded from the sitemap. Copy header/footer changes to it too.
- `src/static/ccentric-thank-you.html` is shown after the Contact form is sent (a script on the Contact page posts the form to Netlify at `/` and opens this page only once Netlify confirms receipt; do not set the form action to this page, as that stopped submissions being recorded). Same setup as the 404 page: `<base href="/">`, `noindex`, no canonical or social tags, excluded from the sitemap. Copy header/footer changes to it too.
- Contact form auto-reply: `netlify/functions/submission-created.js` emails a thank-you to the enquirer through Mailgun after each verified Contact form submission. Settings (MAILGUN_API_KEY, MAILGUN_DOMAIN, optional MAILGUN_REGION, MAILGUN_FROM, AUTO_REPLY_TO) live in Netlify environment variables, never in code. Without them it does nothing. Wording changes go in that file.
- Security headers are set for every page in `netlify.toml` (no full Content-Security-Policy, because of inline scripts, Google Analytics, Google Fonts and the CMS).
- `src/static/email/` (served at `/email/`) holds the staff email-signature images `ccentric-signature-logo.png`, `linkedin-icon.png` and `ccentric-signature-banner.png`, and the signature builder `email/signature/index.html` (an internal staff tool at `/email/signature/`: never link it from navigation, footer or sitemap). These addresses are permanent: never move, rename or delete the email folder or its files, never edit, resize, compress or convert them (replace files exactly as supplied), and never add redirects that catch `/email/*`. `src/static/_headers` gives the three PNGs a one-year cache and `/email/signature/*` an `X-Robots-Tag: noindex` header; the builder HTML is not long-cached. The builder's `LOGO_URL`, `LI_URL` and `BANNER_URL` carry version numbers (`?v=4`, `?v=2`, `?v=1`): when an image is replaced, bump its number there. See README.md.
- Group migration business: **Wavelength Migration Services (WMS)**. Never "RMS" or "Regulatory & Migration Services".
- Privacy contact: privacy@ccentricsearch.com (Privacy Officer, +61 2 8422 5300). Privacy policy based on Wavelength Group policy WAV 1.20.23; Ccentric data is in its own database, not Wavelength's.

## LinkedIn graphics

- Templates for job-ad and appointment graphics live in `design/linkedin/` (see its README). They are not published. Use them so new graphics match existing ones. Headshots default to tight framing: the head sits close to the top of the circle.

## Writing style

- **Never use em dashes anywhere on the site**, including copy, titles and CMS text. Use a spaced hyphen ( - ) instead. Exception: the decorative em-dash list markers in CSS (`li::before{content:"—"}`) stay. Pasted text (job ads, policies) must be converted too.
- Australian spelling (organisation, specialising, licence).
- Plain, confident and specific. No hype, no exclamation marks.
- The Wavelength Group statement on the About page (more than 25 years, group offices) is about Wavelength, not Ccentric. Do not change it when updating Ccentric figures.

## Ask John before changing

- The Privacy Policy or Website Terms of Use (`src/pages/privacy.md`). These are legal text.
- `netlify.toml`, `admin/`, `post-job/`, `.eleventy.js` or `package.json`.
- Brand facts above, unless the user gives the new figure.
- Deleting pages or jobs.
