import "server-only";
import type { EmailStatus } from "@/lib/content/types";

/**
 * Sending email through Resend (resend.com). Set RESEND_API_KEY in the
 * deployment's environment; EMAIL_FROM (e.g. "Andy Lenárt <connect@andylenart.com>")
 * is optional, the contact address from Settings is used otherwise. The
 * sending domain has to be verified in Resend first (2–3 DNS records).
 */
const api = () => (process.env.RESEND_API_URL ?? "https://api.resend.com").replace(/\/+$/, "");

/** The live site's address (for links in emails). */
export const siteUrl = () =>
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const emailConnected = () => Boolean(process.env.RESEND_API_KEY);

export const NOT_CONNECTED =
  "The email service is not connected yet: add RESEND_API_KEY in Vercel → Settings → Environment Variables (see the Dashboard).";

export type Outgoing = {
  to: string;
  subject: string;
  /** The designed email (see layout.ts) and the same as plain text. */
  html: string;
  text: string;
  /** Announcements: where "Unsubscribe" leads (also offered by mail apps' own button). */
  unsubscribe?: string;
};

export type Sent = { id?: string; error?: string };

async function call(path: string, init: RequestInit) {
  const res = await fetch(`${api()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new Error(String(json.message ?? json.error ?? `The email service answered ${res.status}.`));
  return json;
}

const message = (m: Outgoing, from: string, replyTo: string) => ({
  from,
  to: [m.to],
  reply_to: replyTo,
  subject: m.subject,
  html: m.html,
  text: m.text,
  ...(m.unsubscribe
    ? {
        // Mail apps' own "Unsubscribe" button posts to this address (one click, no page).
        headers: {
          "List-Unsubscribe": `<${m.unsubscribe.replace("/unsubscribe?", "/api/unsubscribe?")}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      }
    : {}),
});

/** Who the emails come from, and where replies go. */
export const sender = (contactEmail: string) => ({
  from: process.env.EMAIL_FROM || `Andy Lenárt <${contactEmail}>`,
  replyTo: contactEmail,
});

/** One email. Never throws: the result says what went wrong. */
export async function sendOne(m: Outgoing, from: { from: string; replyTo: string }): Promise<Sent> {
  if (!emailConnected()) return { error: NOT_CONNECTED };
  try {
    const json = await call("/emails", { method: "POST", body: JSON.stringify(message(m, from.from, from.replyTo)) });
    return { id: String(json.id) };
  } catch (error) {
    return { error: (error as Error).message };
  }
}

/** Many emails (one per recipient, so nobody sees the others' addresses), up to 100 per request. */
export async function sendMany(list: Outgoing[], from: { from: string; replyTo: string }): Promise<Sent[]> {
  if (!emailConnected()) return list.map(() => ({ error: NOT_CONNECTED }));
  const out: Sent[] = [];
  for (let i = 0; i < list.length; i += 100) {
    const chunk = list.slice(i, i + 100);
    try {
      const json = await call("/emails/batch", {
        method: "POST",
        body: JSON.stringify(chunk.map((m) => message(m, from.from, from.replyTo))),
      });
      const ids = (json.data as { id: string }[] | undefined) ?? [];
      chunk.forEach((_, j) => out.push(ids[j]?.id ? { id: ids[j].id } : { error: "The email service did not take this email." }));
    } catch (error) {
      chunk.forEach(() => out.push({ error: (error as Error).message }));
    }
  }
  return out;
}

/** The email service's event names, as our statuses. */
export function statusFromEvent(event: string): EmailStatus | null {
  const e = event.replace(/^email\./, "");
  if (e === "delivered") return "delivered";
  if (e === "bounced") return "bounced";
  if (e === "complained") return "complained";
  if (e === "delivery_delayed") return "delayed";
  if (e === "failed" || e === "canceled") return "failed";
  if (e === "sent" || e === "queued" || e === "scheduled") return "sent";
  return null;
}

/** Asks the email service where an email stands now. */
export async function checkStatus(id: string): Promise<EmailStatus | null> {
  if (!emailConnected()) return null;
  const json = await call(`/emails/${encodeURIComponent(id)}`, { method: "GET" });
  return statusFromEvent(String(json.last_event ?? ""));
}
