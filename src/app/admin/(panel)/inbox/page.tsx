import type { Metadata } from "next";
import Link from "next/link";
import { removeRequest, removeSubscriber } from "@/app/admin/actions";
import { ActionButton } from "@/components/admin/ActionButton";
import { EmailBadge, isProblem } from "@/components/admin/EmailHistory";
import { PageHeader } from "@/components/admin/PageHeader";
import { listRequests, listSubscribers } from "@/lib/content/inbox";
import { countryName, ORDER_STATUSES, orderStatus, type OrderStatus } from "@/lib/content/types";

export const metadata: Metadata = { title: "Inbox" };

const date = (t: number) => new Date(t).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const exportLink = "rounded-md border border-[#d4d4d0] bg-white px-3 py-1.5 text-[12px] font-semibold hover:bg-[#f0f0ec]";

const chip = (active: boolean) =>
  `rounded-full border px-3 py-1 text-[12px] font-semibold whitespace-nowrap ${
    active ? "border-ink bg-ink text-white" : "border-[#d4d4d0] bg-white text-[#444] hover:border-ink"
  }`;

export default async function Inbox({ searchParams }: PageProps<"/admin/inbox">) {
  const [all, subscribers] = await Promise.all([listRequests(), listSubscribers()]);
  const wanted = (await searchParams).status;
  const filter = ORDER_STATUSES.find((s) => s.id === wanted)?.id as OrderStatus | undefined;
  const requests = filter ? all.filter((r) => orderStatus(r) === filter) : all;
  const count = (id: OrderStatus) => all.filter((r) => orderStatus(r) === id).length;
  return (
    <>
      <PageHeader
        title="Inbox"
        intro="Requests for a piece (each one is an order: open it to change its status and send the emails) and sign-ups from “Hear when the next piece is out”."
      />

      <section aria-labelledby="requests" className="mb-10">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="requests" className="text-[17px] font-bold">
            Requests <span className="text-[#999]">({requests.length})</span>
          </h2>
          {/* A file download (a route handler), not a page. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/admin/inbox/export?kind=requests" className={exportLink}>
            Download CSV
          </a>
        </div>
        <nav aria-label="Filter by status" className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
          <Link href="/admin/inbox" className={chip(!filter)}>
            All <span className="opacity-60">{all.length}</span>
          </Link>
          {ORDER_STATUSES.map((st) => (
            <Link key={st.id} href={`/admin/inbox?status=${st.id}`} className={chip(filter === st.id)}>
              {st.label} <span className="opacity-60">{count(st.id)}</span>
            </Link>
          ))}
        </nav>
        <ul className="flex flex-col gap-3">
          {requests.map((r) => {
            const status = ORDER_STATUSES.find((st) => st.id === orderStatus(r))!;
            const last = r.emails?.at(-1);
            return (
              <li key={r.id} className={`rounded-xl border border-[#e4e4e0] bg-white p-4 ${status.id === "completed" ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <Link href={`/admin/inbox/${r.id}`} className="group text-[13px] leading-[1.5]">
                    <p className="text-[15px] font-bold group-hover:underline">
                      {r.name} <span className="font-normal text-[#777]">· {r.city}</span>
                    </p>
                    <p>{r.email}</p>
                    <p className="text-[#777]">
                      {r.garment} · {date(r.createdAt)}
                    </p>
                    {r.shipping && (
                      <p className="text-[#777]">
                        Ships to {r.shipping.city}, {countryName(r.shipping.country)}
                      </p>
                    )}
                  </Link>
                  <div className="flex flex-col items-end gap-2">
                    <span className="rounded-full bg-[#f0f0ec] px-2.5 py-1 text-[12px] font-bold">{status.label}</span>
                    {r.payment ? (
                      <span className="rounded-full bg-[#e3f4e8] px-2.5 py-1 text-[12px] font-bold text-[#1d6b37]">
                        Paid £{(r.payment.amount / 100).toLocaleString("en-GB")} · {date(r.payment.paidAt)}
                      </span>
                    ) : (
                      r.payOpened && (
                        <span className="rounded-full bg-[#fff3d6] px-2.5 py-1 text-[12px] font-bold text-[#8a5a00]">
                          Opened payment, not paid · {date(r.payOpened.last)}
                        </span>
                      )
                    )}
                    {last && (
                      <span className="flex items-center gap-1.5 text-[12px] text-[#777]">
                        Last email <EmailBadge status={last.status} />
                      </span>
                    )}
                  </div>
                </div>
                {r.emails?.some((e) => isProblem(e.status)) && (
                  <p className="mt-2 text-[13px] font-semibold text-error">An email did not arrive: open the order to see why.</p>
                )}
                {r.message && <p className="mt-3 line-clamp-3 whitespace-pre-wrap border-t border-[#eee] pt-3 text-[14px] leading-[1.5]">{r.message}</p>}
                <div className="mt-3 flex gap-2">
                  <Link href={`/admin/inbox/${r.id}`} className="rounded-md bg-ink px-3 py-1.5 text-[12px] font-semibold text-white">
                    Open order
                  </Link>
                  <ActionButton tone="danger" action={removeRequest.bind(null, r.id)} label="Delete" confirmText="Delete this request?" />
                </div>
              </li>
            );
          })}
          {!requests.length && <li className="text-[14px] text-[#777]">{filter ? "None with this status." : "No requests yet."}</li>}
        </ul>
      </section>

      <section aria-labelledby="subscribers-title" id="subscribers" className="pb-12">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="subscribers-title" className="text-[17px] font-bold">
            Subscribers <span className="text-[#999]">({subscribers.length})</span>
          </h2>
          {/* A file download (a route handler), not a page. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/admin/inbox/export?kind=subscribers" className={exportLink}>
            Download CSV
          </a>
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#e4e4e0] bg-white">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#eee] text-[11px] font-bold uppercase tracking-[0.08em] text-[#888]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f0f0]">
              {subscribers.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-semibold">{s.name}</td>
                  <td className="px-4 py-3">{s.email}</td>
                  <td className="max-w-[320px] px-4 py-3 text-[#555]">{s.message}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-[#777]">{date(s.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <ActionButton tone="danger" action={removeSubscriber.bind(null, s.id)} label="Delete" confirmText={`Remove ${s.email}?`} />
                  </td>
                </tr>
              ))}
              {!subscribers.length && (
                <tr>
                  <td colSpan={5} className="px-4 py-4 text-[#777]">
                    No subscribers yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
