import type { EmailKind } from "@/lib/content/types";

/**
 * The emails as they look (Figma: "Andy Lenárt — Design — Review", Page 4):
 * a black bar, the hand-lettered name and monogram, a big heading, the text,
 * a grey card with the garment, one black button, a closing line and the
 * footer. Built from tables with the styles written on each element, the
 * way mail apps (Gmail, Outlook, Apple Mail) need it. No "server-only": the
 * admin shows the same HTML as a preview.
 */
export type EmailContent = {
  /** "plain": older emails sent again (just the text, in the same frame). */
  kind: EmailKind | "plain";
  /** For "Dear …,". */
  name?: string;
  /** Its full name, e.g. "No. 01 — Born by the Pelican Sculpture". */
  garment?: string;
  /** The main text: paragraphs between blank lines, **words** in medium weight. */
  body?: string;
  /** The lines under the button. */
  note?: string;
  price?: string;
  /** The delivery charge, on its own line under the price (empty: no line). */
  shippingPrice?: string;
  paymentLink?: string;
  trackingNumber?: string;
  trackingLink?: string;
  /** Announcement: the garment's page and photo. */
  link?: string;
  photo?: string;
  /** Announcement: where "Click here to unsubscribe" leads. */
  unsubscribe?: string;
};

const FONT = "'Neue Haas Grotesk Display Pro','Helvetica Neue',Helvetica,Arial,sans-serif";
const GREY = "#777772";
const INK = "#171717";
const CARD = "#ECECE8";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A link written without "https://" still works. */
export const fullLink = (s: string | undefined) => {
  const v = (s ?? "").trim();
  return !v || /^(https?:|mailto:)/i.test(v) ? v : `https://${v}`;
};

/** "1600" → "£1,600"; a price written with its currency stays as it is. */
export const money = (s: string | undefined) => {
  const v = (s ?? "").trim();
  if (/^\d+$/.test(v)) return `£${Number(v).toLocaleString("en-GB")}`;
  return /^[\d.,\s]+$/.test(v) ? `£${v}` : v;
};

/** Text with its line breaks, links and **medium** words. */
function inline(s: string, linkColor: string) {
  return esc(s.trim())
    .replace(/\*\*(.+?)\*\*/g, '<span style="font-weight:500">$1</span>')
    .replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)]/g, (url) => `<a href="${url}" style="color:${linkColor};text-decoration:underline">${url}</a>`)
    .replace(/\n/g, "<br>");
}

const paragraphs = (s: string | undefined) =>
  (s ?? "")
    .trim()
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

type Text = { size: number; line: number; weight: number; color: string; extra?: string };
const font = ({ size, line, weight, color, extra = "" }: Text) =>
  `font-family:${FONT};font-size:${size}px;line-height:${line}px;font-weight:${weight};color:${color};${extra}`;

/** One row of the email, `gap` px below the one before. */
const row = (gap: number, html: string, align: "left" | "center" = "left") =>
  `<tr><td align="${align}" style="padding:${gap}px 0 0;text-align:${align}">${html}</td></tr>`;

const rows = (inner: string, extra = "") =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${extra}">${inner}</table>`;

const line = (color: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="height:0;font-size:0;line-height:0;border-top:1px solid ${color}">&nbsp;</td></tr></table>`;

const p = (text: string, style: Text, extra = "") => `<p style="margin:0;${font(style)}${extra}">${text}</p>`;

/** Paragraphs `gap` px apart. */
const block = (list: string[], style: Text, gap: number, align: "left" | "center" = "left", first?: Text) =>
  list
    .map((t, i) => p(inline(t, style.color), i === 0 && first ? first : style, `${i ? `padding-top:${gap}px;` : ""}text-align:${align};`))
    .join("");

/** The black button: a link that fills its box (works in Outlook too). */
const button = (label: string, href: string, width: number) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto"><tr><td bgcolor="${INK}" style="background:${INK};width:${width}px;max-width:100%">` +
  `<a href="${esc(href)}" target="_blank" style="display:block;width:${width}px;max-width:100%;${font({ size: 13, line: 48, weight: 700, color: "#ffffff" })}text-align:center;text-decoration:none;letter-spacing:0">${esc(label)}</a>` +
  `</td></tr></table>`;

type Look = {
  /** Small grey line under the header. */
  label?: string;
  kicker: string;
  headline: string[];
  headlineSize: number;
  /** Gaps (px) above each part, from the design. */
  gaps: { label?: number; kicker: number; headline: number; greeting: number; body: number; card: number; note: number; end: number };
  body: Text & { gap: number };
  note: { first: Text; rest: Text; gap: number };
};

const light13: Text = { size: 13, line: 16, weight: 300, color: INK };

const LOOKS: Record<EmailKind | "plain", Look> = {
  announcement: {
    kicker: "A NEW GARMENT",
    headline: ["IS READY."],
    headlineSize: 54,
    gaps: { kicker: 33, headline: 0, greeting: 0, body: 0, card: 29, note: 27, end: 28 },
    body: { ...light13, gap: 16 },
    note: { first: { size: 13, line: 16, weight: 300, color: "#111111" }, rest: { size: 13, line: 16, weight: 300, color: "#111111" }, gap: 12 },
  },
  selected: {
    label: "GARMENT REQUEST / SELECTION NOTICE",
    kicker: "YOUR REQUEST",
    headline: ["HAS BEEN", "SELECTED"],
    headlineSize: 40,
    gaps: { label: 35, kicker: 34, headline: 2, greeting: 18, body: 11, card: 24, note: 25, end: 34 },
    body: { ...light13, gap: 16 },
    note: {
      first: { size: 20, line: 24, weight: 500, color: "#111111" },
      rest: { size: 13, line: 16, weight: 400, color: "#000000" },
      gap: 15,
    },
  },
  reminder: {
    label: "GARMENT REQUEST / FOLLOW-UP",
    kicker: "REGARDING YOUR",
    headline: ["GARMENT REQUEST"],
    headlineSize: 40,
    gaps: { label: 35, kicker: 47, headline: 3, greeting: 49, body: 24, card: 36, note: 42, end: 85 },
    body: { ...light13, gap: 12 },
    note: { first: { size: 14, line: 17, weight: 500, color: INK }, rest: { size: 13, line: 16, weight: 400, color: INK }, gap: 12 },
  },
  dispatched: {
    label: "ORDER CORRESPONDENCE / DISPATCH",
    kicker: "YOUR GARMENT IS",
    headline: ["ON ITS WAY"],
    headlineSize: 40,
    gaps: { label: 33, kicker: 34, headline: 2, greeting: 28, body: 13, card: 29, note: 68, end: 44 },
    body: { size: 14, line: 17, weight: 400, color: INK, gap: 17 },
    note: {
      first: { size: 16, line: 19, weight: 500, color: INK, extra: "text-transform:uppercase;" },
      rest: { size: 14, line: 17, weight: 400, color: INK },
      gap: 6,
    },
  },
  plain: {
    kicker: "",
    headline: [],
    headlineSize: 40,
    gaps: { kicker: 0, headline: 0, greeting: 33, body: 13, card: 0, note: 0, end: 34 },
    body: { size: 14, line: 20, weight: 300, color: INK, gap: 14 },
    note: { first: light13, rest: light13, gap: 12 },
  },
};

/** The line shown after the subject in the inbox list. */
function preheader(c: EmailContent) {
  const g = c.garment ?? "your garment";
  switch (c.kind) {
    case "announcement":
      return `${g}: requests are now open.`;
    case "selected":
      return `Your request for ${g} has been selected.`;
    case "reminder":
      return `A brief follow-up regarding ${g}.`;
    case "dispatched":
      return `${g} has been made and dispatched.`;
    default:
      return "";
  }
}

const label9 = (text: string, weight = 700) => p(esc(text), { size: 9, line: 11, weight, color: GREY });

function header(site: string) {
  const img = (src: string, width: number, height: number, alt: string) =>
    `<img src="${site}${src}" width="${width}" height="${height}" alt="${alt}" style="display:block;border:0;outline:none;width:${width}px;max-width:100%;height:auto">`;
  return (
    rows(
      `<tr>` +
        `<td width="43.4%" valign="top" style="width:43.4%;padding:24px 0 0">${img("/email/wordmark.png", 175, 39, "Andy Lenárt")}</td>` +
        `<td width="13.2%" valign="top" align="center" style="width:13.2%"><div style="width:68px;max-width:100%;margin:0 auto">${img("/images/logo-mark.png", 68, 58, "")}</div></td>` +
        `<td width="43.4%" valign="top" align="right" style="width:43.4%;padding:34px 0 0;text-align:right">` +
        p("LONDON / 2027", { size: 10, line: 12, weight: 300, color: GREY }) +
        p("01 / DEPARTURES 1322", { size: 10, line: 12, weight: 500, color: "#111111" }) +
        `</td></tr>`,
    ) +
    `<div style="height:6px;line-height:6px;font-size:0">&nbsp;</div>` +
    line("#262626")
  );
}

function footer(site: string, unsubscribe?: string) {
  const grey = (size: number, weight: number, extra = "") => ({ size, line: size + 2, weight, color: GREY, extra });
  const right = unsubscribe
    ? p("This message is part of the correspondence of Andy Lenárt.", grey(9, 300), "text-align:right;") +
      p(`<a href="${esc(unsubscribe)}" style="color:${GREY};text-decoration:underline">CLICK HERE TO UNSUBSCRIBE</a>`, grey(9, 300), "padding-top:5px;text-align:right;")
    : p("This message is part of the correspondence of Andy Lenárt.", grey(9, 300), "text-align:right;");
  return (
    line("#262626") +
    rows(
      `<tr><td valign="bottom" style="padding:25px 12px 27px 0">` +
        p("INDEPENDENT ARTIST / LONDON", { size: 9, line: 11, weight: 700, color: GREY }, "white-space:nowrap;") +
        p(`<a href="${site}" style="color:${GREY};text-decoration:none">ANDYLENART.COM</a>`, grey(11, 300), "padding-top:3px;") +
        `</td><td valign="bottom" align="right" style="padding:25px 0 28px;text-align:right">${right}</td></tr>`,
    )
  );
}

/** The grey card: the garment, then the price or the tracking number. */
function card(c: EmailContent) {
  const greyLabel = (t: string, size = 9) => p(esc(t), { size, line: size + 2, weight: 500, color: GREY });
  if (c.kind === "dispatched") {
    const tracking = c.trackingLink ? row(26, button("TRACK YOUR DELIVERY", fullLink(c.trackingLink), 230), "center") : "";
    return rows(
      `<tr><td bgcolor="${CARD}" style="background:${CARD};padding:28px 20px 31px">` +
        rows(
          row(0, greyLabel("DISPATCH RECORD")) +
            row(18, p(esc(c.garment ?? ""), { size: 23, line: 28, weight: 300, color: INK })) +
            row(17, line("#A8A8A2")) +
            row(24, greyLabel("TRACKING NUMBER")) +
            row(13, p(esc(c.trackingNumber ?? ""), { size: 16, line: 19, weight: 300, color: INK })) +
            tracking,
        ) +
        `</td></tr>`,
    );
  }
  return rows(
    `<tr><td bgcolor="${CARD}" style="background:${CARD};padding:22px 20px 30px">` +
      rows(
        row(0, greyLabel("GARMENT / DEPARTURES 1322")) +
          row(15, p(esc(c.garment ?? ""), { size: 21, line: 25, weight: 400, color: INK })) +
          row(16, line("#A8A8A2")) +
          `<tr><td style="padding:20px 0 0">` +
          rows(
            `<tr><td valign="top" style="padding:9px 12px 0 0">${greyLabel("PURCHASE PRICE", 10)}</td>` +
              `<td valign="top" align="right" style="text-align:right;padding:0 2px 0 0">${p(esc(money(c.price)), { size: 15, line: 18, weight: 300, color: INK }, "text-align:right;white-space:nowrap;")}</td></tr>` +
              (c.shippingPrice?.trim()
                ? `<tr><td valign="top" style="padding:19px 12px 0 0">${greyLabel("SHIPPING", 10)}</td>` +
                  `<td valign="top" align="right" style="text-align:right;padding:10px 2px 0 0">${p(esc(money(c.shippingPrice)), { size: 15, line: 18, weight: 300, color: INK }, "text-align:right;white-space:nowrap;")}</td></tr>`
                : ""),
          ) +
          `</td></tr>`,
      ) +
      `</td></tr>`,
  );
}

/** The photo box of an announcement (grey until the photo loads). */
function photo(c: EmailContent) {
  const inner = c.photo
    ? `<img src="${esc(c.photo)}" width="337" height="425" alt="${esc(c.garment ?? "The garment")}" style="display:block;border:0;width:337px;max-width:100%;height:auto">`
    : `<div style="width:337px;max-width:100%;height:425px"></div>`;
  const img = c.link ? `<a href="${esc(c.link)}" target="_blank" style="display:block">${inner}</a>` : inner;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto"><tr><td bgcolor="${CARD}" style="background:${CARD}">${img}</td></tr></table>`;
}

/** The email as HTML. `site` is the site's address (for the logos and links). */
export function emailHtml(c: EmailContent, site: string) {
  const look = LOOKS[c.kind];
  const g = look.gaps;
  const parts: string[] = [];

  if (look.label) parts.push(row(g.label ?? 0, label9(look.label)));
  if (look.kicker) parts.push(row(g.kicker, p(look.kicker, { size: 16, line: 19, weight: 700, color: "#000000" })));
  if (look.headline.length) {
    const size = look.headlineSize;
    parts.push(
      row(
        g.headline,
        `<h1 class="al-h1" style="margin:0;${font({ size, line: Math.round(size * 1.2), weight: 700, color: "#111111", extra: "letter-spacing:-0.01em;" })}">${look.headline.join("<br>")}</h1>`,
      ),
    );
  }

  if (c.kind === "announcement") {
    parts.push(row(0, p("REQUESTS ARE NOW OPEN", { size: 12, line: 14, weight: 400, color: "#111111" })));
    parts.push(row(g.card, photo(c), "center"));
    if (c.link) parts.push(row(27, button("VIEW THE GARMENT", c.link, 210), "center"));
  } else {
    if (c.name !== undefined) parts.push(row(g.greeting, p(`Dear ${esc(c.name || "friend")},`, { size: 14, line: 17, weight: 300, color: INK })));
    const body = paragraphs(c.body);
    if (body.length) parts.push(row(c.name !== undefined ? g.body : g.greeting, block(body, look.body, look.body.gap)));
    if (c.kind === "selected" || c.kind === "reminder") {
      parts.push(row(g.card, card(c)));
      if (c.paymentLink) parts.push(row(c.kind === "selected" ? 22 : 30, button("PROCEED TO PAYMENT", fullLink(c.paymentLink), 250), "center"));
    }
    if (c.kind === "dispatched") parts.push(row(g.card, card(c)));
  }

  const note = paragraphs(c.note);
  if (note.length) parts.push(row(g.note, block(note, look.note.rest, look.note.gap, "center", look.note.first), "center"));

  const pre = preheader(c);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light">
<style>
${[
  ["Light", 300],
  ["Roman", 400],
  ["Medium", 500],
  ["Bold", 700],
]
  .map(
    ([name, weight]) =>
      `@font-face{font-family:'Neue Haas Grotesk Display Pro';font-weight:${weight};font-style:normal;src:url(${site}/email/fonts/NeueHaasDisplay-${name}.woff2) format('woff2')}`,
  )
  .join("\n")}
body{margin:0;padding:0;background:#ffffff}
a{color:inherit}
@media (max-width:480px){
.al-px{padding-left:20px!important;padding-right:20px!important}
.al-h1{font-size:36px!important;line-height:42px!important}
}
</style></head>
<body style="margin:0;padding:0;background:#ffffff;-webkit-text-size-adjust:100%">
${pre ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#ffffff">${esc(pre)}${"&#8199;&#847;".repeat(60)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff">
<tr><td bgcolor="${INK}" style="background:${INK};height:8px;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td class="al-px" style="padding:11px 42px 0">
${header(site)}
${rows(parts.join("\n"))}
<div style="height:${g.end}px;line-height:${g.end}px;font-size:0">&nbsp;</div>
${footer(site, c.unsubscribe)}
</td></tr></table>
</td></tr></table>
</body></html>`;
}

/** The same email as plain text (for mail apps that show no HTML, and the admin's record). */
export function emailText(c: EmailContent, site: string) {
  const look = LOOKS[c.kind];
  const out: string[] = [];
  const heading = [look.kicker, ...look.headline].filter(Boolean).join(" ");
  if (heading) out.push(heading);
  if (c.kind === "announcement") {
    out.push("Requests are now open.");
    if (c.garment) out.push(c.garment);
    if (c.link) out.push(`View the garment: ${c.link}`);
  } else {
    if (c.name !== undefined) out.push(`Dear ${c.name || "friend"},`);
    out.push(...paragraphs(c.body));
    if (c.kind === "selected" || c.kind === "reminder") {
      out.push(`${c.garment ?? ""}\nPurchase price: ${money(c.price)}${c.shippingPrice?.trim() ? `\nShipping: ${money(c.shippingPrice)}` : ""}`);
      if (c.paymentLink) out.push(`Proceed to payment: ${fullLink(c.paymentLink)}`);
    }
    if (c.kind === "dispatched") {
      out.push(`${c.garment ?? ""}\nTracking number: ${c.trackingNumber ?? ""}${c.trackingLink ? `\nTrack your delivery: ${fullLink(c.trackingLink)}` : ""}`);
    }
  }
  out.push(...paragraphs(c.note));
  out.push(`—\nAndy Lenárt · Independent artist / London\n${site}`);
  if (c.unsubscribe) out.push(`Unsubscribe: ${c.unsubscribe}`);
  return out.join("\n\n").replace(/\*\*(.+?)\*\*/g, "$1");
}
