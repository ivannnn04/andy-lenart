import type { EmailRecord, EmailStatus } from "@/lib/content/types";
import type { ActionResult } from "@/app/admin/actions";
import { TEMPLATE_INFO } from "@/lib/email/templates";
import { ActionButton } from "./ActionButton";

export const when = (t: number) =>
  new Date(t).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London" });

const LOOK: Record<EmailStatus, { label: string; className: string; help: string }> = {
  sent: { label: "Sent", className: "bg-[#eef1f6] text-[#3b4b66]", help: "The email service took it; waiting to hear that it arrived." },
  delivered: { label: "Delivered", className: "bg-[#e7f4e8] text-[#2e7d32]", help: "Their mail server accepted it." },
  delayed: { label: "Delayed", className: "bg-[#fff4dc] text-[#8a5a00]", help: "Their mail server is slow to accept it; the service keeps trying." },
  bounced: { label: "Not delivered", className: "bg-[#fde8e8] text-error", help: "Their mail server refused it." },
  failed: { label: "Not sent", className: "bg-[#fde8e8] text-error", help: "It never left." },
  complained: { label: "Marked as spam", className: "bg-[#fde8e8] text-error", help: "They marked it as spam." },
};

export const isProblem = (s: EmailStatus) => s === "bounced" || s === "failed" || s === "complained";

export function EmailBadge({ status }: { status: EmailStatus }) {
  const look = LOOK[status];
  return (
    <span title={look.help} className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${look.className}`}>
      {look.label}
    </span>
  );
}

/** The emails sent about an order, newest first, with what became of each. */
export function EmailHistory({
  emails,
  resend,
}: {
  emails: EmailRecord[];
  /** "Send again" for an email that did not arrive (by its index in `emails`). */
  resend: (index: number) => () => Promise<ActionResult>;
}) {
  if (!emails.length) return <p className="text-[13px] text-[#777]">No emails sent yet.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {emails
        .map((e, i) => ({ e, i }))
        .reverse()
        .map(({ e, i }) => (
          <li
            key={i}
            className={`rounded-lg border p-3 text-[13px] leading-[1.45] ${isProblem(e.status) ? "border-error/40 bg-[#fff7f7]" : "border-[#eee] bg-white"}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">
                {TEMPLATE_INFO[e.kind].label} <span className="font-normal text-[#777]">· {when(e.sentAt)}</span>
              </p>
              <EmailBadge status={e.status} />
            </div>
            <p className="text-[#555]">{e.subject}</p>
            {e.error && <p className="mt-1 font-semibold text-error">{e.error}</p>}
            {isProblem(e.status) && (
              <div className="mt-2">
                <ActionButton action={resend(i)} label="Send again" busyLabel="Sending…" />
              </div>
            )}
            {e.body && (
              <details className="mt-1.5">
                <summary className="cursor-pointer text-[12px] text-[#777]">Show the email</summary>
                <p className="mt-2 whitespace-pre-wrap text-[#333]">{e.body}</p>
              </details>
            )}
          </li>
        ))}
    </ul>
  );
}
