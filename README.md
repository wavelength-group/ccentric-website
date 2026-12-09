# Ccentric Executive Search - website

Static website for Ccentric, built with [Eleventy](https://www.11ty.dev/) and
edited through [Sveltia CMS](https://sveltiacms.app/). Hosted on Netlify, owned
by the `wavelength-group` GitHub organisation.

## How it works

- **Marketing pages** (homepage, industries, consulting, resources, contact, team,
  track record) are hand-coded HTML in `src/static/` and copied to the site as-is.
- **Job opportunities** are content files in `src/jobs/` (one Markdown file per role).
  Eleventy renders each one into an individual job page and rebuilds the
  `Opportunities` listing automatically. Add, edit or remove a job by changing these
  files - never by editing HTML.
- **Consultants** (`src/consultants/`) are the contacts that can be attached to a role.
  A role with a consultant shows that person's phone and email in "How to Apply";
  a role without one shows the generic Ccentric wording.
- `netlify.toml` tells Netlify to run `npm run build` (Eleventy) and publish `_site/`.

## Editing content

- **Full admin** (marketing): `/admin` - all roles plus the consultant list.
- **Post a job** (Ccentric team): `/post-job` - jobs only.

Both sign in with GitHub. Editors need a GitHub account added to the
`wavelength-group` organisation with write access to this repository.

## Local development

```bash
npm install
npm run build      # outputs to _site/
npm run serve      # local preview at http://localhost:8080
```

## Notes

- No build step touches the marketing pages; they pass through unchanged.
- Images are inlined in the HTML, so there are no external asset files to manage.
- "How to Apply" is generated automatically from the role's consultant - do not
  write it into the role detail.

## Email folder: signature images and builder (permanent addresses)

`src/static/email/` is published at `https://www.ccentricsearch.com/email/`. **Do not move, rename or delete the email folder or anything in it**, and do not add redirects that catch `/email/*`. Staff email signatures, and emails already sent, link to these addresses.

- `https://www.ccentricsearch.com/email/ccentric-signature-logo.png` - signature logo
- `https://www.ccentricsearch.com/email/linkedin-icon.png` - signature LinkedIn icon
- `https://www.ccentricsearch.com/email/ccentric-signature-banner.png` - signature banner ("Leaders who move healthcare forward")
- `https://www.ccentricsearch.com/email/signature/` - the signature builder (`email/signature/index.html`), an internal staff tool. It is not linked from the site's navigation, footer or sitemap, and is kept out of search engines by its noindex meta tag and an `X-Robots-Tag: noindex` header.

**Version numbers:** the builder points to the images with a version number (`LOGO_URL` ends `?v=4`, `LI_URL` ends `?v=2`, `BANNER_URL` ends `?v=1`, near the top of its script) so email apps fetch the current image, not a cached copy. When an image is replaced, bump its number in the builder (e.g. `?v=5`); these two lines are the only edits ever made to the supplied builder.

Files here are added exactly as supplied (no editing, minifying, resizing, compressing or converting). To update an image or the builder, replace the file under the same name. The images are cached for a year (`src/static/_headers`), so a replacement can take time to show in some inboxes; the builder page is not cached long, so updates show straight away.
