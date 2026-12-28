import { getContentFresh } from "@/lib/content/store";
import { getRequest, recordPayment } from "@/lib/content/orders";
import { addressLines, type ShippingAddress } from "@/lib/content/types";
import { emailHtml, emailText } from "@/lib/email/layout";
import { emailConnected, sender, sendOne, siteUrl } from "@/lib/email/send";
import { stripeSignatureOk } from "@/lib/stripe";

type Address = { line1?: string | null; line2?: string | null; city?: string | null; state?: string | null; postal_code?: string | null; country?: string | null };
type Session = {
  id: string;
  client_reference_id?: string | null;
  metadata?: Record<string, string> | null;
  payment_status?: string;
  amount_total?: number | null;
  shipping_cost?: { amount_total?: number | null } | null;
  currency?: string | null;
  customer_details?: { name?: string | null; email?: string | null; phone?: string | null; address?: Address | null } | null;
  shipping_details?: { name?: string | null; address?: Address | null } | null;
  collected_information?: { shipping_details?: { name?: string | null; address?: Address | null } | null } | null;
};

/**
 * Payment news from Stripe (Stripe → Developers → Webhooks: this address
 * with "checkout.session.completed" and "checkout.session.async_payment_succeeded";
 * its signing secret in STRIPE_WEBHOOK_SECRET). A paid order becomes "Paid"
 * with the shipping address and phone entered on Stripe's page, and the
 * contact address gets an email about it.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook secret not set", { status: 503 });
  const body = await request.text();
  if (!stripeSignatureOk(request.headers.get("stripe-signature"), body, secret)) return new Response("Bad signature", { status: 401 });

  const event = JSON.parse(body) as { type?: string; data?: { object?: Session } };
  const s = event.data?.object;
  const paidEvent = event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded";
  if (!paidEvent || !s || s.payment_status !== "paid") return new Response("ok");

  const id = s.client_reference_id || s.metadata?.order;
  const before = id ? await getRequest(id) : null;
  // Not one of the site's orders (another payment on the same Stripe account).
  if (!id || !before) return new Response("Not an order");
  if (before.payment?.session === s.id) return new Response("Already recorded");

  const ship = s.collected_information?.shipping_details ?? s.shipping_details;
  const a = ship?.address ?? s.customer_details?.address;
  const shipping: ShippingAddress | undefined = a?.line1
    ? {
        name: ship?.name || s.customer_details?.name || before.name,
        phone: s.customer_details?.phone ?? "",
        email: s.customer_details?.email ?? before.email,
        line1: a.line1,
        line2: a.line2 || undefined,
        city: a.city ?? "",
        state: a.state || undefined,
        postalCode: a.postal_code ?? "",
        country: a.country ?? "",
      }
    : undefined;
  const r = await recordPayment(
    id,
    { amount: s.amount_total ?? 0, shipping: s.shipping_cost?.amount_total || undefined, currency: (s.currency ?? "gbp").toUpperCase(), paidAt: Date.now(), session: s.id },
    shipping,
  );
  await tellAndy(r.id, r.name, r.garment, s.amount_total ?? 0, s.shipping_cost?.amount_total ?? 0, shipping).catch((e) => console.error("Paid email:", e));
  return new Response("ok");
}

/** A short email to the contact address: who paid, how much, where it goes. */
async function tellAndy(id: string, name: string, garment: string, amount: number, shippingCost: number, shipping: ShippingAddress | undefined) {
  const pounds = (p: number) => `£${(p / 100).toLocaleString("en-GB", { minimumFractionDigits: 2 })}`;
  if (!emailConnected()) return;
  const { settings } = await getContentFresh();
  const site = siteUrl();
  const where = shipping
    ? [...addressLines(shipping), shipping.phone].filter(Boolean).join("\n")
    : "No address was entered.";
  const body = [
    `${name} has paid ${pounds(amount)}${shippingCost ? ` (incl. ${pounds(shippingCost)} shipping)` : ""} for ${garment}.`,
    `Ship to:\n${where}`,
    `The order: ${site}/admin/inbox/${id}`,
  ].join("\n\n");
  const email = { kind: "plain" as const, body };
  await sendOne(
    { to: settings.contactEmail, subject: `Paid: ${garment} (${name})`, html: emailHtml(email, site), text: emailText(email, site) },
    sender(settings.contactEmail),
  );
}
