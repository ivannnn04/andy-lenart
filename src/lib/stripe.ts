import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { sign, unsign } from "@/lib/rooms";
import { siteUrl } from "@/lib/email/send";

/**
 * Payments through Stripe Checkout. Set STRIPE_SECRET_KEY (a restricted key
 * with "Checkout Sessions: Write" is enough) and, for "Paid" to be set on
 * its own, a webhook to /api/stripe-events with its secret in
 * STRIPE_WEBHOOK_SECRET.
 *
 * The offer email links to /pay/<signed order id> on this site. Opening it
 * makes a Stripe payment page for the order's price there and then, so the
 * link never expires; the customer enters the shipping address and phone
 * number on Stripe's page, and both come back to the order once paid.
 */
const api = () => (process.env.STRIPE_API_URL ?? "https://api.stripe.com").replace(/\/+$/, "");

export const stripeConnected = () => Boolean(process.env.STRIPE_SECRET_KEY);

/** Where the offer and reminder emails send the customer to pay. */
export const payLink = (orderId: string) => `${siteUrl()}/pay/${encodeURIComponent(sign(`pay:${orderId}`))}`;

/** The order a /pay link is for, or null if the link was tampered with. */
export function orderFromPayToken(token: string) {
  let value: string | null = null;
  try {
    value = unsign(decodeURIComponent(token));
  } catch {
    return null;
  }
  return value?.startsWith("pay:") ? value.slice(4) : null;
}

/** "£1,600" / "1600" / "1,600.50" → pence; null when it is not a price. */
export function pence(price: string | undefined) {
  const v = (price ?? "").replace(/[£,\s]/g, "").replace(/^GBP/i, "");
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return null;
  return Math.round(Number(v) * 100);
}

/** Stripe's smallest payment in pounds. */
export const MIN_PENCE = 30;

/**
 * Countries a shipping address can be in: every country Stripe takes
 * (ISO codes; Stripe does not ship to a few territories and sanctioned
 * countries, left out here).
 */
export const SHIPPING_COUNTRIES = (
  "AD AE AF AG AI AL AM AO AQ AR AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
  "CA CD CF CG CH CI CK CL CM CN CO CR CV CW CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FO FR " +
  "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MK ML MM MN MO MQ MR MS MT MU MV MW MX MY MZ " +
  "NA NC NE NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PY QA RE RO RS RU RW " +
  "SA SB SC SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ " +
  "UA UG US UY UZ VA VC VE VG VN VU WF WS XK YE YT ZA ZM ZW"
).split(" ");

/** Stripe's form encoding, nested keys included (a[b][0]=c). */
function form(data: Record<string, unknown>, prefix = "", out = new URLSearchParams()) {
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue;
    const name = prefix ? `${prefix}[${key}]` : key;
    if (typeof value === "object") form(value as Record<string, unknown>, name, out);
    else out.append(name, String(value));
  }
  return out;
}

async function call(path: string, data: Record<string, unknown>) {
  const res = await fetch(`${api()}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form(data),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as { error?: { message?: string } } & Record<string, unknown>;
  if (!res.ok) throw new Error(`Stripe: ${json.error?.message ?? res.status}`);
  return json;
}

export type Checkout = { id: string; url: string; expiresAt: number; amount: number; shipping?: number };

/**
 * A Stripe payment page for one garment (open for 23 hours). Shipping, when
 * there is any, is Stripe's own shipping line under the garment, so the page,
 * the receipt and the dashboard show it apart from the price.
 */
export async function createCheckout(o: { orderId: string; token: string; garment: string; email: string; amount: number; shipping?: number }): Promise<Checkout> {
  const site = siteUrl();
  const expiresAt = Math.floor(Date.now() / 1000) + 23 * 3600;
  const json = await call("/v1/checkout/sessions", {
    mode: "payment",
    client_reference_id: o.orderId,
    customer_email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email) ? o.email : undefined,
    line_items: [{ quantity: 1, price_data: { currency: "gbp", unit_amount: o.amount, product_data: { name: o.garment } } }],
    shipping_address_collection: { allowed_countries: SHIPPING_COUNTRIES },
    shipping_options: o.shipping
      ? [{ shipping_rate_data: { type: "fixed_amount", display_name: "Tracked delivery", fixed_amount: { amount: o.shipping, currency: "gbp" } } }]
      : undefined,
    phone_number_collection: { enabled: true },
    metadata: { order: o.orderId },
    payment_intent_data: { metadata: { order: o.orderId } },
    expires_at: expiresAt,
    success_url: `${site}/pay/${o.token}/thank-you`,
    cancel_url: `${site}/`,
  });
  return { id: String(json.id), url: String(json.url), expiresAt: expiresAt * 1000, amount: o.amount, shipping: o.shipping || undefined };
}

/**
 * Checks the Stripe-Signature header: "t=<time>,v1=<HMAC-SHA256 of
 * 'time.body' with the webhook secret, hex>", at most 5 minutes old.
 */
export function stripeSignatureOk(header: string | null, body: string, secret: string) {
  const parts = (header ?? "").split(",").map((p) => p.trim());
  const t = parts.find((p) => p.startsWith("t="))?.slice(2) ?? "";
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.${body}`).digest("hex"));
  return parts.filter((p) => p.startsWith("v1=")).some((p) => {
    const given = Buffer.from(p.slice(3));
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
