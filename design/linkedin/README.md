# LinkedIn graphic templates (not part of the website build)

1200 x 1200 graphics in the Ccentric style: dark contour background fading left to right,
taken from the homepage. Nothing in this folder is published (Eleventy builds from `src/`).

| Script | Makes | Example |
|---|---|---|
| `jobad.py` | Job ad: "Leadership Opportunity", title, subtitle, client logo top right, consultant photo bottom right | Forensicare, Asthma Australia, Bendigo Health |
| `appointment.py` | Appointment: corner circle photo top right with outer ring, client logo, "Appointment" + "Ccentric partnered with [client] to appoint [name] as [role]" | Mark Whitty (HCA), Kayla Draper (The Bays) |
| (option) `shape` in an appointment config | Faint background silhouette at the bottom right, e.g. a map of the region for an international role (`shape_w`, `shape_opacity`, `shape_right`, `shape_bottom` adjust it) | Elke Liebe (Europe) |
| `prep_photo.py` | Black-and-white headshot. Default adds only 30px of plain headroom (keep it tight: head close to the top of the circle) | |
| `shot.js` | Renders an HTML file to PNG with Playwright | |

Usage: write a small JSON config (see the keys each script reads), then
`python3 jobad.py <scratch> <repo> cfg.json` or `python3 appointment.py <scratch> <repo> cfg.json`,
then `node shot.js out.html out.png`.

Client logos go on dark backgrounds, so convert dark text in them to white; keep coloured marks
in their original colours where they sit on their own light badge (e.g. The Bays).
Consultant photos for job ads are taken from `src/static/ccentric-team.html` by name.
