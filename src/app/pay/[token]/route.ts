import { getRequest, updateRequest } from "@/lib/content/orders";
import { siteUrl } from "@/lib/email/send";
import { createCheckout, MIN_PENCE, orderFromPayToken, pence, stripeConnected } from "@/lib/stripe";

/**
 * "Proceed to payment" in the offer email. Sends the customer to a Stripe
 * payment page for the order: the one already open if there is one (so a
 * link opened twice never makes two payments), else a new one.
 */
export async function GET(_request: Request, { params }: RouteContext<"/pay/[token]">) {
  const { token } = await params;
  const site = siteUrl();
  const id = orderFromPayToken(token);
  const r = id ? await getRequest(id) : null;
  const go = (path: string) => Response.redirect(`${site}${path}`, 303);
  if (!id || !r) return go("/pay/unavailable?reason=link");
  if (r.payment) return go(`/pay/${token}/thank-you`);
  // For the order page: opened the payment page but has not paid (yet).
  await updateRequest(id, (current) => {
    const now = Date.now();
    const seen = current.payOpened;
    return { ...current, payOpened: { first: seen?.first ?? now, last: now, times: (seen?.times ?? 0) + 1 } };
  }).catch(() => {});
  const amount = pence(r.offer?.price);
  // Shipping: none when the offer left it empty (or wrote 0).
  const shipping = r.offer?.shippingPrice?.trim() ? pence(r.offer.shippingPrice) : 0;
  if (!stripeConnected() || !amount || amount < MIN_PENCE || shipping === null) return go("/pay/unavailable");

  const open = r.checkout;
  if (open && open.amount === amount && (open.shipping ?? 0) === shipping && open.expiresAt > Date.now() + 10 * 60_000) return Response.redirect(open.url, 303);
  try {
    const checkout = await createCheckout({ orderId: id, token, garment: r.garment, email: r.email, amount, shipping });
    await updateRequest(id, (current) => ({ ...current, checkout }));
    return Response.redirect(checkout.url, 303);
  } catch (error) {
    console.error("Stripe checkout:", error);
    return go("/pay/unavailable");
  }
}
