import type { Metadata } from "next";
import Link from "next/link";
import { createAnnouncement } from "@/app/admin/actions";
import { ActionButton } from "@/components/admin/ActionButton";
import { isProblem, when } from "@/components/admin/EmailHistory";
import { PageHeader } from "@/components/admin/PageHeader";
import { listAnnouncements } from "@/lib/content/orders";
import { emailConnected } from "@/lib/email/send";

export const metadata: Metadata = { title: "Emails" };

const STATUS = { draft: "Draft", sent: "Sent", done: "Done" } as const;

export default async function Emails() {
  const announcements = await listAnnouncements();
  return (
    <>
      <PageHeader
        title="Emails"
        intro="“Next garment” announcements to the people who signed up. The emails about an order are sent from the order (Inbox)."
        actions={
          <>
            <Link href="/admin/emails/templates" className="rounded-md border border-[#d4d4d0] bg-white px-4 py-2 text-[13px] font-semibold">
              Templates
            </Link>
            <ActionButton big action={createAnnouncement} goTo="/admin/emails/{slug}" label="New announcement" busyLabel="…" />
          </>
        }
      />
      {!emailConnected() && (
        <p className="mb-6 rounded-lg border border-[#f0c36d] bg-[#fff8e5] px-4 py-3 text-[13px] leading-[1.5]">
          <strong>Emails can’t be sent yet:</strong> the email service is not connected (see the Dashboard). Drafts can be
          written and saved already.
        </p>
      )}
      <ul className="flex flex-col gap-3 pb-12">
        {announcements.map((a) => {
          const delivered = a.emails.filter((e) => e.status === "delivered").length;
          const problems = a.emails.filter((e) => isProblem(e.status)).length;
          return (
            <li key={a.id}>
              <Link
                href={`/admin/emails/${a.id}`}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e4e4e0] bg-white p-4 hover:border-ink ${a.status === "done" ? "opacity-60" : ""}`}
              >
                <div className="text-[13px] leading-[1.5]">
                  <p className="text-[15px] font-bold">{a.subject || "Untitled announcement"}</p>
                  <p className="text-[#777]">
                    {a.sentAt ? `Sent ${when(a.sentAt)} to ${a.emails.length}` : `Started ${when(a.createdAt)}`}
                    {a.sentAt ? ` · ${delivered} delivered` : ""}
                  </p>
                  {problems > 0 && <p className="font-semibold text-error">{problems} did not arrive</p>}
                </div>
                <span className="rounded-full bg-[#f0f0ec] px-2.5 py-1 text-[12px] font-bold">{STATUS[a.status]}</span>
              </Link>
            </li>
          );
        })}
        {!announcements.length && <li className="text-[14px] text-[#777]">No announcements yet.</li>}
      </ul>
    </>
  );
}
