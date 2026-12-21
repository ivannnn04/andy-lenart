import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  refreshAnnouncementEmails,
  removeAnnouncement,
  resendAnnouncementFailed,
  setAnnouncementDone,
} from "@/app/admin/actions";
import { ActionButton } from "@/components/admin/ActionButton";
import { EmailBadge, isProblem, when } from "@/components/admin/EmailHistory";
import { AnnouncementEditor, EmailPreview } from "@/components/admin/Emails";
import { PageHeader } from "@/components/admin/PageHeader";
import { listSubscribers } from "@/lib/content/inbox";
import { getAnnouncement, getTemplates } from "@/lib/content/orders";
import { getContentFresh } from "@/lib/content/store";
import { announcementGarment } from "@/lib/email/garment";
import { emailHtml } from "@/lib/email/layout";
import { siteUrl } from "@/lib/email/send";

export const metadata: Metadata = { title: "Announcement" };

export default async function AnnouncementPage({ params }: PageProps<"/admin/emails/[id]">) {
  const { id } = await params;
  const [a, templates, content, subscribers] = await Promise.all([
    getAnnouncement(id),
    getTemplates(),
    getContentFresh(),
    listSubscribers(),
  ]);
  if (!a) notFound();
  const site = siteUrl();

  const back = (
    <p className="mb-3 text-[13px]">
      <Link href="/admin/emails" className="font-semibold text-[#666] underline">
        ← Emails
      </Link>
    </p>
  );

  if (a.status === "draft") {
    const garments = content.garments.map((g) => ({ slug: g.slug, ...announcementGarment(g, site) }));
    // One line per address (the newest sign-up's name).
    const seen = new Set<string>();
    const people = subscribers
      .filter((s) => {
        const key = s.email.trim().toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((s) => ({ email: s.email.trim(), name: s.name, since: s.createdAt }));
    return (
      <>
        {back}
        <PageHeader
          title="New announcement"
          actions={<ActionButton tone="danger" action={removeAnnouncement.bind(null, a.id)} goTo="/admin/emails" label="Delete draft" confirmText="Delete this draft?" />}
        />
        <AnnouncementEditor
          id={a.id}
          draft={{ garment: a.garment, subject: a.subject, body: a.body, recipients: a.recipients }}
          template={templates.announcement}
          garments={garments}
          people={people}
          site={site}
        />
      </>
    );
  }

  const sentGarment = content.garments.find((g) => g.slug === a.garment);
  const problems = a.emails.filter((e) => isProblem(e.status));
  const waiting = a.emails.some((e) => e.id && (e.status === "sent" || e.status === "delayed"));
  return (
    <>
      {back}
      <PageHeader
        title={a.subject}
        intro={`Sent ${a.sentAt ? when(a.sentAt) : ""} to ${a.emails.length} ${a.emails.length === 1 ? "person" : "people"}.`}
        actions={
          <>
            {waiting && <ActionButton action={refreshAnnouncementEmails.bind(null, a.id)} label="Check delivery" busyLabel="Checking…" />}
            <ActionButton
              action={setAnnouncementDone.bind(null, a.id, a.status !== "done")}
              label={a.status === "done" ? "Mark as not done" : "Mark as done"}
            />
          </>
        }
      />
      <div className="grid gap-6 pb-12 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="rounded-xl border border-[#e4e4e0] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee] px-5 py-3">
            <h2 className="text-[15px] font-bold">Recipients</h2>
            {problems.length > 0 && (
              <ActionButton action={resendAnnouncementFailed.bind(null, a.id)} label={`Send again to ${problems.length} that did not arrive`} busyLabel="Sending…" />
            )}
          </div>
          <ul className="divide-y divide-[#f0f0f0]">
            {a.emails.map((e) => (
              <li key={e.to} className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-[13px]">
                <span>
                  <span className="font-semibold">{a.recipients.find((x) => x.email === e.to)?.name}</span>{" "}
                  <span className="text-[#555]">{e.to}</span>
                  {e.error && <span className="block font-semibold text-error">{e.error}</span>}
                </span>
                <EmailBadge status={e.status} />
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border border-[#e4e4e0] bg-white p-5">
          <h2 className="mb-3 text-[15px] font-bold">The email</h2>
          <p className="mb-3 text-[13px] font-semibold">{a.subject}</p>
          {sentGarment ? (
            <EmailPreview
              label="As it was sent"
              html={emailHtml({ kind: "announcement", ...announcementGarment(sentGarment, site), note: a.body, unsubscribe: `${site}/unsubscribe` }, site)}
            />
          ) : (
            <p className="whitespace-pre-wrap text-[13px] leading-[1.5] text-[#333]">{a.body}</p>
          )}
        </section>
      </div>
    </>
  );
}
