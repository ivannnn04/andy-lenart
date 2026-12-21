import { createHmac, timingSafeEqual } from "node:crypto";
import { applyEmailStatus, emailShows } from "@/lib/content/orders";
import { statusFromEvent } from "@/lib/email/send";

/**
 * Delivery news from Resend (a webhook: Resend → Webhooks → add
 * https://www.andylenart.com/api/email-events with the email events, then
 * put its signing secret in RESEND_WEBHOOK_SECRET). Marks each email as
 * delivered, bounced (with the reason) or reported as spam, so the admin
 * shows when an email did not arrive.
 */
export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook secret not set", { status: 503 });
  const body = await request.text();
  const id = request.headers.get("svix-id") ?? "";
  const timestamp = request.headers.get("svix-timestamp") ?? "";
  const signatures = request.headers.get("svix-signature") ?? "";
  // Signed by Svix: HMAC-SHA256 of "id.timestamp.body" with the secret after "whsec_", in base64.
  if (!id || !timestamp || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) {
    return new Response("Bad signature", { status: 401 });
  }
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = Buffer.from(createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest("base64"));
  const ok = signatures.split(" ").some((part) => {
    const given = Buffer.from(part.split(",")[1] ?? "");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
  if (!ok) return new Response("Bad signature", { status: 401 });

  const event = JSON.parse(body) as {
    type?: string;
    data?: {
      email_id?: string;
      created_at?: string;
      bounce?: { message?: string; subType?: string; type?: string };
      failed?: { reason?: string };
    };
  };
  const status = statusFromEvent(event.type ?? "");
  const emailId = event.data?.email_id;
  if (status && emailId) {
    const reason =
      event.data?.bounce?.message ??
      event.data?.failed?.reason ??
      (status === "complained" ? "The recipient marked it as spam." : undefined);
    // The news can come within a second of sending, before the site has
    // recorded the email: wait a moment, then have Resend try again (it
    // retries after 5 seconds, then 5 minutes) while the email is new.
    let found = await applyEmailStatus(emailId, status, reason);
    if (!found) {
      await wait(2500);
      found = await applyEmailStatus(emailId, status, reason);
    }
    if (!found) {
      const age = Date.now() - Date.parse(event.data?.created_at ?? "");
      return age < 15 * 60_000 ? new Response("Not recorded yet", { status: 409 }) : new Response("Unknown email");
    }
    // An announcement gets news about all its emails at once, and two saves
    // at the same moment can overwrite each other: check, and if this news
    // was lost, have Resend send it again.
    await wait(400 + Math.random() * 800);
    if (!(await emailShows(emailId, status))) return new Response("Overwritten, try again", { status: 409 });
  }
  return new Response("ok");
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
