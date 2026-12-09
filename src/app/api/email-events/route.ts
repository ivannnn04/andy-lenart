import { createHmac, timingSafeEqual } from "node:crypto";
import { applyEmailStatus } from "@/lib/content/orders";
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
    data?: { email_id?: string; bounce?: { message?: string; subType?: string; type?: string }; failed?: { reason?: string } };
  };
  const status = statusFromEvent(event.type ?? "");
  const emailId = event.data?.email_id;
  if (status && emailId) {
    const reason =
      event.data?.bounce?.message ??
      event.data?.failed?.reason ??
      (status === "complained" ? "The recipient marked it as spam." : undefined);
    await applyEmailStatus(emailId, status, reason);
  }
  return new Response("ok");
}
