import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { refreshOrderEmails, resendOrderEmail } from "@/app/admin/actions";
import { ActionButton } from "@/components/admin/ActionButton";
import { EmailHistory, when } from "@/components/admin/EmailHistory";
import { NotesEditor, OrderEmail, OrderStatusBar } from "@/components/admin/Emails";
import { PageHeader } from "@/components/admin/PageHeader";
import { getRequest, getTemplates } from "@/lib/content/orders";
import { addressLines, ORDER_STATUSES, orderStatus } from "@/lib/content/types";
import { CopyButton } from "@/components/admin/CopyButton";
import { emailConnected, siteUrl } from "@/lib/email/send";
import { payLink, stripeConnected } from "@/lib/stripe";

export const metadata: Metadata = { title: "Order" };

const card = "rounded-xl border border-[#e4e4e0] bg-white p-5";
const DAY = 86_400_000;
/** Whole days since a time (a server page: read once per request). */
const daysSince = (t: number) => Math.floor((Date.now() - t) / DAY);

export default async function OrderPage({ params }: PageProps<"/admin/inbox/[id]">) {
  const { id } = await params;
  const [r, templates] = await Promise.all([getRequest(id), getTemplates()]);
  if (!r) notFound();
  const status = orderStatus(r);
  const step = ORDER_STATUSES.findIndex((s) => s.id === status);
  const at = (s: string) => ORDER_STATUSES.findIndex((x) => x.id === s);
  const offerDays = r.offer?.sentAt ? daysSince(r.offer.sentAt) : null;
  const waiting = r.emails?.some((e) => e.id && (e.status === "sent" || e.status === "delayed"));
  const common = { id: r.id, name: r.name, garment: r.garment, site: siteUrl() };
  const stripe = stripeConnected();
  const pay = stripe ? payLink(r.id) : undefined;
  const ship = r.shipping;

  return (
    <>
      <p className="mb-3 text-[13px]">
        <Link href="/admin/inbox" className="font-semibold text-[#666] underline">
          ← Inbox
        </Link>
      </p>
      <PageHeader title={`${r.name} · ${r.garment}`} intro={`Requested ${when(r.createdAt)}`} />

      {!emailConnected() && (
        <p className="mb-6 rounded-lg border border-[#f0c36d] bg-[#fff8e5] px-4 py-3 text-[13px] leading-[1.5]">
          <strong>Emails can’t be sent yet:</strong> the email service is not connected (see the Dashboard). Statuses and notes
          work already.
        </p>
      )}

      <div className="grid gap-6 pb-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="flex flex-col gap-6">
          <section className={card}>
            <h2 className="mb-3 text-[15px] font-bold">Request</h2>
            <dl className="grid grid-cols-[90px_1fr] gap-y-1.5 text-[13px] leading-[1.5]">
              <dt className="text-[#777]">Name</dt>
              <dd className="font-semibold">{r.name}</dd>
              <dt className="text-[#777]">City</dt>
              <dd>{r.city}</dd>
              <dt className="text-[#777]">Email</dt>
              <dd>
                <a href={`mailto:${r.email}`} className="underline">
                  {r.email}
                </a>
              </dd>
              <dt className="text-[#777]">Piece</dt>
              <dd>{r.garment}</dd>
              {r.offer?.price && (
                <>
                  <dt className="text-[#777]">Offer</dt>
                  <dd>
                    {r.offer.price}
                    {r.offer.shippingPrice && ` + ${r.offer.shippingPrice} shipping`}
                    {offerDays !== null && (
                      <span className="text-[#777]"> · sent {offerDays === 0 ? "today" : `${offerDays} day${offerDays === 1 ? "" : "s"} ago`}</span>
                    )}
                  </dd>
                </>
              )}
              {r.payOpened && !r.payment && (
                <>
                  <dt className="text-[#777]">Payment</dt>
                  <dd className="font-semibold text-[#8a5a00]">
                    Opened the payment page, not paid
                    <span className="font-normal text-[#777]">
                      {" "}
                      · last {when(r.payOpened.last)}
                      {r.payOpened.times > 1 ? ` · ${r.payOpened.times} times` : ""}
                    </span>
                  </dd>
                </>
              )}
              {r.tracking?.number && (
                <>
                  <dt className="text-[#777]">Tracking</dt>
                  <dd>
                    {r.tracking.link ? (
                      <a href={r.tracking.link} target="_blank" rel="noreferrer" className="underline">
                        {r.tracking.number}
                      </a>
                    ) : (
                      r.tracking.number
                    )}
                  </dd>
                </>
              )}
            </dl>
            {r.message && <p className="mt-4 whitespace-pre-wrap border-t border-[#eee] pt-4 text-[14px] leading-[1.5]">{r.message}</p>}
          </section>

          <section className={card}>
            <h2 className="mb-3 text-[15px] font-bold">Status</h2>
            <OrderStatusBar id={r.id} status={status} />
            <p className="mt-3 text-[12px] leading-[1.45] text-[#777]">
              Sending the offer sets “Selected / offer sent”, and the dispatch email sets “Dispatched”.{" "}
              {stripe ? "“Paid” is set on its own when the Stripe payment comes in." : "Set “Paid” once the Stripe payment has come in."}
            </p>
            {r.history?.length ? (
              <ul className="mt-3 flex flex-col gap-0.5 text-[12px] text-[#777]">
                {r.history.map((h, i) => (
                  <li key={i}>
                    {when(h.at)} · {ORDER_STATUSES.find((s) => s.id === h.status)?.label}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          {(r.payment || ship) && (
            <section className={card}>
              <h2 className="mb-3 text-[15px] font-bold">Payment and shipping</h2>
              <dl className="grid grid-cols-[90px_1fr] gap-y-1.5 text-[13px] leading-[1.5]">
                {r.payment && (
                  <>
                    <dt className="text-[#777]">Paid</dt>
                    <dd className="font-semibold">
                      {r.payment.currency === "GBP" ? "£" : `${r.payment.currency} `}
                      {(r.payment.amount / 100).toLocaleString("en-GB", { minimumFractionDigits: 2 })}
                      {Boolean(r.payment.shipping) && (
                        <span className="font-normal text-[#777]">
                          {" "}
                          (incl. £{((r.payment.shipping ?? 0) / 100).toLocaleString("en-GB", { minimumFractionDigits: 2 })} shipping)
                        </span>
                      )}
                      <span className="font-normal text-[#777]"> · {when(r.payment.paidAt)} · Stripe</span>
                    </dd>
                  </>
                )}
                {ship && (
                  <>
                    <dt className="text-[#777]">Ship to</dt>
                    <dd>
                      <span className="block whitespace-pre-line">{addressLines(ship).join("\n")}</span>
                      <span className="mt-2 flex flex-wrap gap-2">
                        <CopyButton text={addressLines(ship).join("\n")} label="Copy address" />
                        {ship.phone && <CopyButton text={ship.phone} label="Copy phone" />}
                        {ship.email && <CopyButton text={ship.email} label="Copy email" />}
                      </span>
                    </dd>
                    {ship.phone && (
                      <>
                        <dt className="text-[#777]">Phone</dt>
                        <dd>
                          <a href={`tel:${ship.phone}`} className="underline">
                            {ship.phone}
                          </a>
                        </dd>
                      </>
                    )}
                  </>
                )}
              </dl>
            </section>
          )}

          <section className={card}>
            <h2 className="mb-3 text-[15px] font-bold">Notes</h2>
            <NotesEditor id={r.id} notes={r.notes ?? ""} />
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <h2 className="text-[15px] font-bold">Emails</h2>
            <OrderEmail
              {...common}
              kind="selected"
              payLink={pay}
              template={templates.selected}
              initial={{ price: r.offer?.price ?? "", shippingPrice: r.offer?.shippingPrice ?? "", paymentLink: r.offer?.paymentLink ?? "" }}
              intro={r.offer ? "Sent" : undefined}
              open={status === "new"}
            />
            <OrderEmail
              {...common}
              kind="reminder"
              payLink={pay}
              template={templates.reminder}
              initial={{ price: r.offer?.price ?? "", shippingPrice: r.offer?.shippingPrice ?? "", paymentLink: r.offer?.paymentLink ?? "" }}
              intro={
                status === "selected" && offerDays !== null
                  ? `Offer sent ${offerDays === 0 ? "today" : `${offerDays} days ago`}, ${r.payOpened && !r.payment ? "payment page opened but " : ""}not paid yet`
                  : undefined
              }
              open={status === "selected" && ((offerDays ?? 0) >= 3 || Boolean(r.payOpened && !r.payment))}
            />
            <OrderEmail
              {...common}
              kind="dispatched"
              template={templates.dispatched}
              initial={{ trackingNumber: r.tracking?.number ?? "", trackingLink: r.tracking?.link ?? "" }}
              intro={r.tracking ? "Sent" : undefined}
              open={step >= at("paid") && step < at("dispatched")}
            />
          </section>

          <section className={card}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] font-bold">Sent</h2>
              {waiting && <ActionButton action={refreshOrderEmails.bind(null, r.id)} label="Check delivery" busyLabel="Checking…" />}
            </div>
            <EmailHistory emails={r.emails ?? []} resend={(i) => resendOrderEmail.bind(null, r.id, i)} />
          </section>
        </div>
      </div>
    </>
  );
}
