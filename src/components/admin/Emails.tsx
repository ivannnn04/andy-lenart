"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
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
import { emailHtml, type EmailContent } from "@/lib/email/layout";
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

/**
 * The email as it will arrive: the real HTML in a frame 600 px wide (the
 * design's width), scaled down to fit the column.
 */
export function EmailPreview({ html, label = "Preview" }: { html: string; label?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [width, setWidth] = useState(600);
  const [height, setHeight] = useState(900);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const measure = () => {
    const doc = frame.current?.contentDocument;
    if (doc) setHeight(doc.documentElement.scrollHeight);
  };
  const scale = Math.min(1, width / 600);
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[13px] font-semibold text-ink">{label}</span>
      <div ref={box} className="overflow-hidden rounded-lg border border-[#e4e4e0] bg-white" style={{ height: height * scale }}>
        <iframe
          ref={frame}
          title="Email preview"
          srcDoc={html}
          sandbox="allow-same-origin"
          onLoad={() => {
            measure();
            // Again once the fonts have come in.
            setTimeout(measure, 500);
          }}
          className="pointer-events-none block origin-top-left border-0"
          style={{ width: 600, height, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  );
}

const markupHelp = "A blank line starts a new paragraph. **Words between double stars** are set in medium weight.";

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

type OrderFieldKey = "price" | "shippingPrice" | "paymentLink" | "trackingNumber" | "trackingLink";
type OrderField = { key: OrderFieldKey; label: string; placeholder: string; required: boolean };
const OFFER_FIELDS: OrderField[] = [
  { key: "price", label: "Price", placeholder: "£1,600", required: true },
  { key: "shippingPrice", label: "Shipping", placeholder: "£15", required: false },
  { key: "paymentLink", label: "Stripe payment link", placeholder: "https://buy.stripe.com/…", required: true },
];
const ORDER_FIELDS: Record<"selected" | "reminder" | "dispatched", OrderField[]> = {
  selected: OFFER_FIELDS,
  reminder: OFFER_FIELDS,
  dispatched: [
    { key: "trackingNumber", label: "Tracking number", placeholder: "AB123456789GB", required: true },
    { key: "trackingLink", label: "Tracking link", placeholder: "https://…", required: false },
  ],
};

/**
 * One ready-made email for an order: fill in the few details, read (and if
 * needed change) the text, see the email as it will arrive, Send. The text
 * follows the details until it is edited by hand.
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
  site,
  payLink,
}: {
  id: string;
  kind: "selected" | "reminder" | "dispatched";
  template: EmailTemplate;
  name: string;
  garment: string;
  initial: Partial<Record<OrderFieldKey, string>>;
  intro?: string;
  open?: boolean;
  /** The site's address, for the preview's logos and fonts. */
  site: string;
  /** With Stripe connected: the payment page the site makes for this order. */
  payLink?: string;
}) {
  const shown = ORDER_FIELDS[kind].filter((f) => !(payLink && f.key === "paymentLink"));
  const [fields, setFields] = useState<Partial<Record<OrderFieldKey, string>>>(initial);
  const values = { name, garment };
  const auto = { subject: fill(template.subject, values), body: fill(template.body, values), note: fill(template.note, values) };
  const [edited, setEdited] = useState<{ subject?: string; body?: string; note?: string }>({});
  const subject = edited.subject ?? auto.subject;
  const body = edited.body ?? auto.body;
  const note = edited.note ?? auto.note;
  const missing = shown.filter((f) => f.required && !fields[f.key]?.trim()).map((f) => f.label.toLowerCase());
  const left = [...unfilled(`${subject}\n${body}\n${note}`), ...missing];
  const content: EmailContent = { kind, name, garment, body, note, ...fields, ...(payLink && kind !== "dispatched" ? { paymentLink: payLink } : {}) };
  // A string: the preview reloads only when the email changes.
  const html = emailHtml(content, site);
  const { pending, go, note: result } = useAction();
  const send = () => {
    if (!confirm(`Send “${subject}” to ${name}?`)) return;
    const payload: OrderEmailInput = { kind, subject, body, note, ...fields };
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
          {shown.map((f) => (
            <label key={f.key} className="flex flex-col gap-1">
              <span className={label}>
                {f.label}
                {!f.required && <span className="font-normal text-[#999]"> (optional)</span>}
              </span>
              <input
                value={fields[f.key] ?? ""}
                onChange={(e) => setFields({ ...fields, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className={input}
              />
            </label>
          ))}
          {payLink && kind !== "dispatched" && (
            <p className={`${help} sm:col-span-2`}>
              Shipping goes on its own line under the price; leave it empty for none. “Proceed to payment” opens a Stripe page for the price plus shipping; the address and phone are entered there and come back to this order once paid.
            </p>
          )}
        </div>
        <label className="flex flex-col gap-1">
          <span className={label}>Subject</span>
          <input value={subject} onChange={(e) => setEdited({ ...edited, subject: e.target.value })} className={input} />
        </label>
        <label className="flex flex-col gap-1">
          <span className={label}>Text (after “Dear {name},”)</span>
          <textarea value={body} onChange={(e) => setEdited({ ...edited, body: e.target.value })} rows={7} className={`${input} font-[inherit]`} />
        </label>
        <label className="flex flex-col gap-1">
          <span className={label}>Under the button</span>
          <textarea value={note} onChange={(e) => setEdited({ ...edited, note: e.target.value })} rows={4} className={`${input} font-[inherit]`} />
          <span className={help}>{markupHelp}</span>
          {(edited.subject !== undefined || edited.body !== undefined || edited.note !== undefined) && (
            <button type="button" onClick={() => setEdited({})} className={`${smallButton} w-fit`}>
              Back to the template
            </button>
          )}
        </label>
        <EmailPreview html={html} />
        {left.length > 0 && <p className="text-[13px] font-semibold text-[#8a5a00]">Still to fill in: {left.join(", ")}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={pending || left.length > 0} onClick={send} className={primary}>
            {pending ? "Sending…" : `Send to ${name}`}
          </button>
          {result}
        </div>
      </div>
    </details>
  );
}

// --- Announcements -----------------------------------------------------------

export type GarmentChoice = { slug: string; garment: string; link: string; photo?: string };
export type Person = { email: string; name: string; since: number };

/** A "next garment" email: pick the garment, read the text, tick who gets it, send. */
export function AnnouncementEditor({
  id,
  draft,
  template,
  garments,
  people,
  site,
}: {
  id: string;
  draft: AnnouncementDraft;
  template: EmailTemplate;
  garments: GarmentChoice[];
  people: Person[];
  site: string;
}) {
  const [garment, setGarment] = useState(draft.garment);
  const [subject, setSubject] = useState(draft.subject);
  // Its text is the line under the button.
  const [body, setBody] = useState(draft.body || template.note);
  const [picked, setPicked] = useState(() => new Set(draft.recipients.map((r) => r.email)));
  const { pending, go, note } = useAction();
  const chosen = garments.find((x) => x.slug === garment);

  const choose = (slug: string) => {
    setGarment(slug);
    const g = garments.find((x) => x.slug === slug);
    if (!g) return;
    setSubject(fill(template.subject, { garment: g.garment }));
    setBody((b) => fill(b, { garment: g.garment }));
  };
  const recipients = useMemo(() => people.filter((p) => picked.has(p.email)).map(({ email, name }) => ({ email, name })), [people, picked]);
  const current: AnnouncementDraft = { garment, subject, body, recipients };
  const left = unfilled(`${subject}\n${body}`);
  const all = people.length > 0 && picked.size === people.length;
  const toggle = (email: string) => {
    const next = new Set(picked);
    if (next.has(email)) next.delete(email);
    else next.add(email);
    setPicked(next);
  };
  const html = useMemo(
    () =>
      emailHtml(
        { kind: "announcement", garment: chosen?.garment, link: chosen?.link ?? `${site}/collection`, photo: chosen?.photo, note: body, unsubscribe: `${site}/unsubscribe` },
        site,
      ),
    [chosen, body, site],
  );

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
          <span className={help}>Its photo and a button to its page go in the email.</span>
        </label>
        <label className="flex flex-col gap-1">
          <span className={label}>Subject</span>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} className={input} />
        </label>
        <label className="flex flex-col gap-1">
          <span className={label}>Under the button</span>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} className={input} />
          <span className={help}>{markupHelp} An unsubscribe link is added at the bottom.</span>
        </label>
        <EmailPreview html={html} />
        {!garment && <p className="text-[13px] font-semibold text-[#8a5a00]">Choose the garment.</p>}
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
          disabled={pending || !picked.size || left.length > 0 || !subject.trim() || !garment}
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

/** What the templates page shows in its previews. */
export type TemplateSample = { name: string; garment: string; link: string; photo?: string };

export function TemplatesEditor({ templates, site, sample }: { templates: EmailTemplates; site: string; sample: TemplateSample }) {
  const [value, setValue] = useState(templates);
  const { pending, go, note } = useAction();
  const kinds = Object.keys(TEMPLATE_INFO) as EmailKind[];
  const set = (kind: EmailKind, key: keyof EmailTemplate, text: string) => setValue({ ...value, [kind]: { ...value[kind], [key]: text } });
  const preview = (kind: EmailKind) => {
    const t = value[kind];
    const values = { name: sample.name, garment: sample.garment };
    const content: EmailContent =
      kind === "announcement"
        ? { kind, garment: sample.garment, link: sample.link, photo: sample.photo, note: fill(t.note, values), unsubscribe: `${site}/unsubscribe` }
        : {
            kind,
            name: sample.name,
            garment: sample.garment,
            body: fill(t.body, values),
            note: fill(t.note, values),
            ...(kind === "dispatched"
              ? { trackingNumber: "AB123456789GB", trackingLink: "https://www.royalmail.com/track-your-item" }
              : { price: "1,600", shippingPrice: "15", paymentLink: "https://buy.stripe.com/" }),
          };
    return emailHtml(content, site);
  };
  return (
    <div className="flex flex-col gap-6 pb-12">
      {kinds.map((kind) => (
        <section key={kind} className="grid gap-5 rounded-xl border border-[#e4e4e0] bg-white p-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-3">
            <div>
              <h2 className="text-[15px] font-bold">{TEMPLATE_INFO[kind].label}</h2>
              <p className={help}>
                {TEMPLATE_INFO[kind].help} Blanks: {TEMPLATE_INFO[kind].blanks.map((b) => `{${b}}`).join(", ")}.
              </p>
            </div>
            <label className="flex flex-col gap-1">
              <span className={label}>Subject</span>
              <input value={value[kind].subject} onChange={(e) => set(kind, "subject", e.target.value)} className={input} />
            </label>
            {kind !== "announcement" && (
              <label className="flex flex-col gap-1">
                <span className={label}>Text (after “Dear {"{name}"},”)</span>
                <textarea value={value[kind].body} onChange={(e) => set(kind, "body", e.target.value)} rows={7} className={input} />
              </label>
            )}
            <label className="flex flex-col gap-1">
              <span className={label}>Under the button</span>
              <textarea value={value[kind].note} onChange={(e) => set(kind, "note", e.target.value)} rows={4} className={input} />
              <span className={help}>{markupHelp}</span>
            </label>
          </div>
          <EmailPreview html={preview(kind)} label={`Preview (with ${sample.name} and ${sample.garment})`} />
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
