"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  saveAnnouncementDraft,
  saveEmailTemplates,
  saveOrderNotes,
  sendAnnouncement,
  sendOrderEmail,
  setOrderStatus,
  type ActionResult,
  type AnnouncementDraft,
  type OrderEmailInput,
} from "@/app/admin/actions";
import { ORDER_STATUSES, type EmailKind, type EmailTemplate, type EmailTemplates, type OrderStatus } from "@/lib/content/types";
import { fill, TEMPLATE_INFO, unfilled } from "@/lib/email/templates";
import { input, smallButton } from "./fields";

const primary = "rounded-md bg-ink px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-50";
const label = "text-[13px] font-semibold text-ink";
const help = "text-[12px] leading-[1.45] text-[#777]";

/** Runs an action, shows its error (or a short "done"), then refreshes the page either way. */
function useAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const go = (action: () => Promise<ActionResult>, done = "Saved.") =>
    start(async () => {
      setMessage(null);
      const result = await action();
      setMessage(result.ok ? { ok: true, text: done } : { ok: false, text: result.error });
      router.refresh();
    });
  const note = message && (
    <p role={message.ok ? "status" : "alert"} className={`text-[13px] font-semibold ${message.ok ? "text-[#2e7d32]" : "text-error"}`}>
      {message.text}
    </p>
  );
  return { pending, go, note };
}

// --- Orders ------------------------------------------------------------------

/** The order's steps as buttons; the current one is black. */
export function OrderStatusBar({ id, status }: { id: string; status: OrderStatus }) {
  const { pending, go, note } = useAction();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Order status">
        {ORDER_STATUSES.map((s) => (
          <button
            key={s.id}
            type="button"
            disabled={pending}
            aria-pressed={s.id === status}
            onClick={() => s.id !== status && go(() => setOrderStatus(id, s.id), `Status: ${s.label}.`)}
            className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors disabled:opacity-60 ${
              s.id === status ? "border-ink bg-ink text-white" : "border-[#d4d4d0] bg-white text-[#444] hover:border-ink"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      {note}
    </div>
  );
}

export function NotesEditor({ id, notes }: { id: string; notes: string }) {
  const [value, setValue] = useState(notes);
  const { pending, go, note } = useAction();
  return (
    <div className="flex flex-col gap-2">
      <textarea
        aria-label="Notes"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={3}
        placeholder="Size, address, anything to remember…"
        className={input}
      />
      <div className="flex items-center gap-3">
        <button type="button" disabled={pending || value === notes} onClick={() => go(() => saveOrderNotes(id, value))} className={smallButton}>
          Save notes
        </button>
        {note}
      </div>
    </div>
  );
}

type OrderFieldKey = "price" | "paymentLink" | "trackingNumber" | "trackingLink";
const ORDER_FIELDS: Record<"selected" | "reminder" | "dispatched", { key: OrderFieldKey; label: string; placeholder: string }[]> = {
  selected: [
    { key: "price", label: "Price", placeholder: "£1,600" },
    { key: "paymentLink", label: "Stripe payment link", placeholder: "https://buy.stripe.com/…" },
  ],
  reminder: [
    { key: "price", label: "Price", placeholder: "£1,600" },
    { key: "paymentLink", label: "Stripe payment link", placeholder: "https://buy.stripe.com/…" },
  ],
  dispatched: [
    { key: "trackingNumber", label: "Tracking number", placeholder: "AB123456789GB" },
    { key: "trackingLink", label: "Tracking link", placeholder: "https://…" },
  ],
};

/**
 * One ready-made email for an order: fill in the few details, read (and if
 * needed change) the text, Send. The text follows the details until it is
 * edited by hand.
 */
export function OrderEmail({
  id,
  kind,
  template,
  name,
  garment,
  initial,
  intro,
  open,
}: {
  id: string;
  kind: "selected" | "reminder" | "dispatched";
  template: EmailTemplate;
  name: string;
  garment: string;
  initial: Partial<Record<OrderFieldKey, string>>;
  intro?: string;
  open?: boolean;
}) {
  const [fields, setFields] = useState<Partial<Record<OrderFieldKey, string>>>(initial);
  const values = { name, garment, ...fields };
  const auto = { subject: fill(template.subject, values), body: fill(template.body, values) };
  const [edited, setEdited] = useState<{ subject?: string; body?: string }>({});
  const subject = edited.subject ?? auto.subject;
  const body = edited.body ?? auto.body;
  const left = unfilled(`${subject}\n${body}`);
  const { pending, go, note } = useAction();
  const send = () => {
    if (!confirm(`Send “${subject}” to ${name}?`)) return;
    const payload: OrderEmailInput = { kind, subject, body, ...fields };
    go(() => sendOrderEmail(id, payload), "Sent.");
  };
  return (
    <details open={open} className="group rounded-xl border border-[#e4e4e0] bg-white">
      <summary className="cursor-pointer list-none px-4 py-3 text-[14px] font-bold">
        <span className="mr-2 inline-block transition-transform group-open:rotate-90">›</span>
        {TEMPLATE_INFO[kind].label}
        {intro && <span className="ml-2 text-[12px] font-normal text-[#777]">{intro}</span>}
      </summary>
      <div className="flex flex-col gap-4 border-t border-[#eee] p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {ORDER_FIELDS[kind].map((f) => (
            <label key={f.key} className="flex flex-col gap-1">
              <span className={label}>{f.label}</span>
              <input
                value={fields[f.key] ?? ""}
                onChange={(e) => setFields({ ...fields, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className={input}
              />
            </label>
          ))}
        </div>
        <label className="flex flex-col gap-1">
          <span className={label}>Subject</span>
          <input value={subject} onChange={(e) => setEdited({ ...edited, subject: e.target.value })} className={input} />
        </label>
        <label className="flex flex-col gap-1">
          <span className={label}>Email</span>
          <textarea value={body} onChange={(e) => setEdited({ ...edited, body: e.target.value })} rows={12} className={`${input} font-[inherit]`} />
          {(edited.subject !== undefined || edited.body !== undefined) && (
            <button type="button" onClick={() => setEdited({})} className={`${smallButton} w-fit`}>
              Back to the template
            </button>
          )}
        </label>
        {left.length > 0 && <p className="text-[13px] font-semibold text-[#8a5a00]">Still to fill in: {left.join(", ")}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={pending || left.length > 0} onClick={send} className={primary}>
            {pending ? "Sending…" : `Send to ${name}`}
          </button>
          {note}
        </div>
      </div>
    </details>
  );
}

// --- Announcements -----------------------------------------------------------

export type GarmentChoice = { slug: string; garment: string; description: string; link: string };
export type Person = { email: string; name: string; since: number };

/** A "next garment" email: pick the garment, read the text, tick who gets it, send. */
export function AnnouncementEditor({
  id,
  draft,
  template,
  garments,
  people,
}: {
  id: string;
  draft: AnnouncementDraft;
  template: EmailTemplate;
  garments: GarmentChoice[];
  people: Person[];
}) {
  const [garment, setGarment] = useState(draft.garment);
  const [subject, setSubject] = useState(draft.subject);
  const [body, setBody] = useState(draft.body);
  const [picked, setPicked] = useState(() => new Set(draft.recipients.map((r) => r.email)));
  const { pending, go, note } = useAction();

  const choose = (slug: string) => {
    setGarment(slug);
    const g = garments.find((x) => x.slug === slug);
    if (!g) return;
    // {name} stays: it is filled in for each person when sending.
    const values = { garment: g.garment, description: g.description, link: g.link };
    setSubject(fill(template.subject, values));
    setBody(fill(template.body, values));
  };
  const recipients = useMemo(() => people.filter((p) => picked.has(p.email)).map(({ email, name }) => ({ email, name })), [people, picked]);
  const current: AnnouncementDraft = { garment, subject, body, recipients };
  const left = unfilled(`${subject}\n${body}`).filter((b) => b !== "{name}");
  const all = people.length > 0 && picked.size === people.length;
  const toggle = (email: string) => {
    const next = new Set(picked);
    if (next.has(email)) next.delete(email);
    else next.add(email);
    setPicked(next);
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <section className="flex flex-col gap-4 rounded-xl border border-[#e4e4e0] bg-white p-5">
        <label className="flex flex-col gap-1">
          <span className={label}>Garment</span>
          <select value={garment} onChange={(e) => choose(e.target.value)} className={input}>
            <option value="">Choose the garment…</option>
            {garments.map((g) => (
              <option key={g.slug} value={g.slug}>
                {g.garment}
              </option>
            ))}
          </select>
          <span className={help}>Fills in its name, text and link. You can change the email below.</span>
        </label>
        <label className="flex flex-col gap-1">
          <span className={label}>Subject</span>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} className={input} />
        </label>
        <label className="flex flex-col gap-1">
          <span className={label}>Email</span>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={12} className={input} />
          <span className={help}>
            {"{name}"} becomes each person’s name. An unsubscribe link is added at the bottom.
          </span>
        </label>
        {left.length > 0 && <p className="text-[13px] font-semibold text-[#8a5a00]">Still to fill in: {left.join(", ")}</p>}
      </section>

      <section className="rounded-xl border border-[#e4e4e0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee] px-5 py-3">
          <h2 className="text-[15px] font-bold">
            Send to <span className="text-[#999]">({picked.size} of {people.length})</span>
          </h2>
          <label className="flex items-center gap-2 text-[13px] font-semibold">
            <input
              type="checkbox"
              checked={all}
              onChange={() => setPicked(all ? new Set() : new Set(people.map((p) => p.email)))}
              className="size-4 accent-black"
            />
            Select all
          </label>
        </div>
        {people.length ? (
          <ul className="max-h-[420px] divide-y divide-[#f0f0f0] overflow-y-auto">
            {people.map((p) => (
              <li key={p.email}>
                <label className="flex cursor-pointer items-center gap-3 px-5 py-2.5 text-[13px] hover:bg-[#fafaf8]">
                  <input type="checkbox" checked={picked.has(p.email)} onChange={() => toggle(p.email)} className="size-4 accent-black" />
                  <span className="font-semibold">{p.name || "—"}</span>
                  <span className="text-[#555]">{p.email}</span>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-4 text-[13px] text-[#777]">Nobody has signed up yet.</p>
        )}
        <p className={`${help} border-t border-[#eee] px-5 py-3`}>
          The people who signed up for “Hear when the next piece is out”. Each gets their own email: nobody sees the others’ addresses.
        </p>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={pending} onClick={() => go(() => saveAnnouncementDraft(id, current), "Draft saved.")} className={smallButton}>
          Save draft
        </button>
        <button
          type="button"
          disabled={pending || !picked.size || left.length > 0 || !subject.trim()}
          onClick={() => confirm(`Send “${subject}” to ${picked.size} ${picked.size === 1 ? "person" : "people"}?`) && go(() => sendAnnouncement(id, current), "Sent.")}
          className={primary}
        >
          {pending ? "Sending…" : `Send to selected (${picked.size})`}
        </button>
        {note}
      </div>
    </div>
  );
}

// --- Templates ---------------------------------------------------------------

export function TemplatesEditor({ templates }: { templates: EmailTemplates }) {
  const [value, setValue] = useState(templates);
  const { pending, go, note } = useAction();
  const kinds = Object.keys(TEMPLATE_INFO) as EmailKind[];
  return (
    <div className="flex flex-col gap-6 pb-12">
      {kinds.map((kind) => (
        <section key={kind} className="flex flex-col gap-3 rounded-xl border border-[#e4e4e0] bg-white p-5">
          <div>
            <h2 className="text-[15px] font-bold">{TEMPLATE_INFO[kind].label}</h2>
            <p className={help}>
              {TEMPLATE_INFO[kind].help} Blanks: {TEMPLATE_INFO[kind].blanks.map((b) => `{${b}}`).join(", ")}.
            </p>
          </div>
          <label className="flex flex-col gap-1">
            <span className={label}>Subject</span>
            <input
              value={value[kind].subject}
              onChange={(e) => setValue({ ...value, [kind]: { ...value[kind], subject: e.target.value } })}
              className={input}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className={label}>Email</span>
            <textarea
              value={value[kind].body}
              onChange={(e) => setValue({ ...value, [kind]: { ...value[kind], body: e.target.value } })}
              rows={10}
              className={input}
            />
          </label>
        </section>
      ))}
      <div className="flex items-center gap-3">
        <button type="button" disabled={pending} onClick={() => go(() => saveEmailTemplates(value))} className={primary}>
          Save templates
        </button>
        {note}
      </div>
    </div>
  );
}
