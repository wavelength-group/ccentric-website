// Automatic reply to people who submit the Contact form.
//
// Netlify runs this function automatically after every verified (non-spam)
// Netlify Forms submission ("submission-created" event). It sends a thank-you
// email to the enquirer through Mailgun. The team's own notification email is
// unchanged (set in the Netlify dashboard).
//
// Settings, added in Netlify > Site configuration > Environment variables
// (never in this file):
//   MAILGUN_API_KEY   Mailgun sending API key (required)
//   MAILGUN_DOMAIN    sending domain verified in Mailgun, e.g. mg.ccentricsearch.com (required)
//   MAILGUN_REGION    "eu" if the Mailgun account is in the EU region; otherwise leave unset (US)
//   MAILGUN_FROM      optional sender, default "Ccentric <enquiries@MAILGUN_DOMAIN>"
//   AUTO_REPLY_TO     optional reply-to address, default enquiries@ccentricsearch.com
//
// If the required settings are missing, the function does nothing, so the form
// keeps working exactly as before.

const PHONE = "+61 2 8422 5300";
const SITE = "https://www.ccentricsearch.com";
const PRIVACY = SITE + "/ccentric-privacy";

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function firstName(name) {
  const n = String(name || "").trim().split(/\s+/)[0] || "";
  // Keep names that look like names; otherwise use a neutral greeting.
  return /^[\p{L}][\p{L}'.-]{0,39}$/u.test(n) ? n : "";
}

function buildEmail(name, enquiringAs) {
  const fn = firstName(name);
  const greeting = fn ? `Hello ${fn},` : "Hello,";
  const isCandidate = /candidate/i.test(enquiringAs || "");

  const textLines = [
    greeting,
    "",
    "Thank you for getting in touch with Ccentric. We have received your enquiry and a member of our team will be in contact within two business days.",
    "",
    `If your enquiry is urgent, please call us on ${PHONE}.`,
  ];
  if (isCandidate) {
    textLines.push("", `You are welcome to send your CV to enquiries@ccentricsearch.com, and you can view our current roles at ${SITE}/ccentric-opportunities.`);
  }
  textLines.push("", "Kind regards,", "The Ccentric team", "Ccentric Executive Search | A Wavelength Group Company", SITE.replace("https://", ""), "", `We will use the details you provided to respond to your enquiry. Our Privacy Policy explains how we collect, use, store and protect personal information: ${PRIVACY}`);

  const p = (t) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#4A5957;">${t}</p>`;
  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#F4F2ED;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F2ED;padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;font-family:Arial,Helvetica,sans-serif;">
<tr><td style="background:#001F1E;padding:22px 32px;font-size:22px;font-weight:bold;letter-spacing:1px;color:#ffffff;">CCENTRIC<span style="display:block;font-size:11px;letter-spacing:2px;color:#7FD6D2;font-weight:bold;margin-top:4px;">A WAVELENGTH GROUP COMPANY</span></td></tr>
<tr><td style="padding:32px;">
${p(escapeHtml(greeting))}
${p("Thank you for getting in touch with Ccentric. We have received your enquiry and a member of our team will be in contact within two business days.")}
${p(`If your enquiry is urgent, please call us on <a href="tel:+61284225300" style="color:#00706C;">${PHONE}</a>.`)}
${isCandidate ? p(`You are welcome to send your CV to <a href="mailto:enquiries@ccentricsearch.com" style="color:#00706C;">enquiries@ccentricsearch.com</a>, and you can view our <a href="${SITE}/ccentric-opportunities" style="color:#00706C;">current roles</a>.`) : ""}
${p("Kind regards,<br><strong style=\"color:#004F4E;\">The Ccentric team</strong>")}
</td></tr>
<tr><td style="border-top:3px solid #00B9B5;padding:18px 32px;font-size:12px;line-height:1.6;color:#8A9A98;">Ccentric Executive Search | <a href="${SITE}" style="color:#00706C;">ccentricsearch.com</a> | ${PHONE}<br>You are receiving this email because you submitted an enquiry on our website. We will use the details you provided to respond to your enquiry. Our <a href="${PRIVACY}" style="color:#00706C;">Privacy Policy</a> explains how we collect, use, store and protect personal information.</td></tr>
</table></td></tr></table></body></html>`;

  return { subject: "Thank you for contacting Ccentric", text: textLines.join("\n"), html };
}

exports.buildEmail = buildEmail;

exports.handler = async (event) => {
  let payload;
  try {
    payload = JSON.parse(event.body || "{}").payload || {};
  } catch {
    return { statusCode: 200, body: "ignored: bad body" };
  }
  const data = payload.data || {};
  if ((payload.form_name || data["form-name"]) !== "contact") return { statusCode: 200, body: "ignored: other form" };
  if (data["bot-field"]) return { statusCode: 200, body: "ignored: honeypot" };

  const email = String(data.email || "").trim();
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) || email.length > 254) {
    return { statusCode: 200, body: "ignored: no valid email" };
  }

  const key = process.env.MAILGUN_API_KEY;
  const domain = process.env.MAILGUN_DOMAIN;
  if (!key || !domain) {
    console.log("Auto-reply skipped: MAILGUN_API_KEY or MAILGUN_DOMAIN not set");
    return { statusCode: 200, body: "skipped: not configured" };
  }
  const host = (process.env.MAILGUN_REGION || "").toLowerCase() === "eu" ? "api.eu.mailgun.net" : "api.mailgun.net";
  const from = process.env.MAILGUN_FROM || `Ccentric <enquiries@${domain}>`;
  const replyTo = process.env.AUTO_REPLY_TO || "enquiries@ccentricsearch.com";

  const msg = buildEmail(data.name, data["enquiring-as"]);
  const form = new URLSearchParams({ from, to: email, subject: msg.subject, text: msg.text, html: msg.html, "h:Reply-To": replyTo });

  try {
    const res = await fetch(`https://${host}/v3/${encodeURIComponent(domain)}/messages`, {
      method: "POST",
      headers: { Authorization: "Basic " + Buffer.from("api:" + key).toString("base64") },
      body: form,
    });
    if (!res.ok) {
      console.error("Mailgun error", res.status, (await res.text()).slice(0, 300));
      return { statusCode: 200, body: "auto-reply failed" };
    }
    console.log("Auto-reply sent");
    return { statusCode: 200, body: "auto-reply sent" };
  } catch (err) {
    console.error("Mailgun request failed", err && err.message);
    return { statusCode: 200, body: "auto-reply failed" };
  }
};
