"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdmin, checkPassword, SESSION_COOKIE, sessionMaxAge, sessionValue, setPassword } from "@/lib/admin/auth";
import { deleteMedia as removeMediaFile } from "@/lib/admin/media";
import { moveToSupabase, type MoveReport } from "@/lib/admin/move-to-supabase";
import { deleteRequest, deleteSubscriber, setRequestDone, withinLimit } from "@/lib/content/inbox";
import { deleteMark, restoreMark, updateMark } from "@/lib/content/marks";
import * as normalize from "@/lib/content/normalize";
import { CONTENT_TAG, getContentFresh, saveContent } from "@/lib/content/store";
import { mergeTexts } from "@/lib/content/texts";
import { randomUUID } from "node:crypto";
import { MIN_PENCE, payLink, pence, stripeConnected } from "@/lib/stripe";
import {
  applyEmailStatus,
  deleteAnnouncement,
  getAnnouncement,
  getRequest,
  saveAnnouncement,
  saveTemplates,
  updateRequest,
  withStatus,
} from "@/lib/content/orders";
import {
  DEFAULT_GATE_TEXT,
  ORDER_STATUSES,
  type Announcement,
  type EmailKind,
  type EmailRecord,
  type EmailTemplates,
  type Garment,
  type OrderEmailContent,
  type OrderStatus,
  type PieceRequest,
  type SiteContent,
} from "@/lib/content/types";
import { announcementGarment } from "@/lib/email/garment";
import { emailHtml, emailText, type EmailContent } from "@/lib/email/layout";
import { checkStatus, emailConnected, NOT_CONNECTED, sendMany, sendOne, sender, siteUrl } from "@/lib/email/send";
import { unfilled } from "@/lib/email/templates";
import { unsubscribeLink } from "@/lib/email/unsubscribe";

export type ActionResult = { ok: true; slug?: string } | { ok: false; error: string };

async function run(work: () => Promise<{ slug?: string } | void>): Promise<ActionResult> {
  try {
    await assertAdmin();
    const result = await work();
    return { ok: true, ...(result ?? {}) };
  } catch (error) {
    return { ok: false, error: (error as Error).message || "Could not save." };
  }
}

// --- Sign in / out -----------------------------------------------------------

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!(await withinLimit("login", ip, 10))) return "Too many attempts — try again in an hour.";
  const ok = await checkPassword(String(form.get("password") ?? "")).catch(() => null);
  if (ok === null) return "The password could not be checked (the database did not answer) — try again in a minute.";
  if (!ok) return "Wrong password.";
  await startSession();
  redirect("/admin");
}

async function startSession() {
  (await cookies()).set(SESSION_COOKIE, await sessionValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionMaxAge,
  });
}

export type PasswordState = { ok: boolean; message: string } | null;

/** Admin → Settings → Password: the current password, then the new one twice. */
export async function changePassword(_: PasswordState, form: FormData): Promise<PasswordState> {
  try {
    await assertAdmin();
  } catch {
    return { ok: false, message: "Your session has ended — sign in again." };
  }
  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!(await withinLimit("password", ip, 10))) return { ok: false, message: "Too many attempts — try again in an hour." };
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const repeat = String(form.get("repeat") ?? "");
  if (!(await checkPassword(current).catch(() => false))) return { ok: false, message: "The current password is wrong." };
  if (next.length < 10) return { ok: false, message: "The new password needs at least 10 characters." };
  if (next.length > 200) return { ok: false, message: "The new password is too long (200 characters at most)." };
  if (next !== repeat) return { ok: false, message: "The two new passwords are not the same." };
  if (next === current) return { ok: false, message: "The new password is the same as the current one." };
  try {
    await setPassword(next);
  } catch {
    return { ok: false, message: "The new password could not be saved — nothing was changed. Try again." };
  }
  // Every other signed-in browser is signed out; this one stays in.
  await startSession();
  return { ok: true, message: "Password changed. Use the new one from now on; other devices have been signed out." };
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

// --- Content -----------------------------------------------------------------

export async function saveSettings(value: unknown) {
  return run(async () => {
    // The Staircase's own settings are saved from its page (saveStaircase).
    await saveContent((c) => ({
      ...c,
      settings: normalize.settings({ ...(value as object), markReports: c.settings.markReports, filterWords: c.settings.filterWords }),
      texts: mergeTexts(c.texts, (value as Record<string, unknown>)?.texts),
    }));
  });
}

/** The Staircase's moderation settings (kept with the site settings). */
export async function saveStaircase(value: unknown) {
  return run(async () => {
    const o = (value ?? {}) as Record<string, unknown>;
    await saveContent((c) => ({
      ...c,
      settings: normalize.settings({ ...c.settings, markReports: o.markReports, filterWords: o.filterWords }),
      texts: mergeTexts(c.texts, o.texts),
    }));
  });
}

export async function saveHome(value: unknown) {
  return run(async () => {
    await saveContent((c) => ({ ...c, home: normalize.home(value), texts: mergeTexts(c.texts, (value as Record<string, unknown>)?.texts) }));
  });
}

export async function savePrivacy(value: unknown) {
  return run(async () => {
    await saveContent((c) => ({ ...c, privacy: normalize.privacy(value) }));
  });
}

/** Saves under `slug` (the address it had), so renaming the address moves it. */
export async function saveGarment(slug: string, value: unknown) {
  return run(async () => {
    const garment = normalize.garment(value);
    await saveContent((c) => {
      if (garment.slug !== slug && c.garments.some((g) => g.slug === garment.slug))
        throw new Error(`Another garment already uses the address “${garment.slug}”.`);
      const at = c.garments.findIndex((g) => g.slug === slug);
      const garments = at < 0 ? [...c.garments, garment] : c.garments.map((g, i) => (i === at ? garment : g));
      // The page's shared texts sit at the top; the room's (entry, labels, collage words) under room.
      const o = (value ?? {}) as { texts?: unknown; room?: { texts?: unknown } };
      return { ...c, garments, texts: mergeTexts(mergeTexts(c.texts, o.texts), o.room?.texts) };
    });
    return { slug: garment.slug };
  });
}

export async function deleteGarment(slug: string) {
  return run(async () => {
    await saveContent((c) => ({ ...c, garments: c.garments.filter((g) => g.slug !== slug) }));
  });
}

/** Shows or hides the garment's card on the home page. */
export async function setGarmentHidden(slug: string, hidden: boolean) {
  return run(async () => {
    await saveContent((c) => ({
      ...c,
      garments: c.garments.map((g) => (g.slug === slug ? { ...g, hidden: hidden || undefined } : g)),
    }));
  });
}

/** Moves a garment up (-1) or down (1) in the collection's order. */
export async function moveGarment(slug: string, by: -1 | 1) {
  return run(async () => {
    await saveContent((c) => {
      const from = c.garments.findIndex((g) => g.slug === slug);
      const to = from + by;
      if (from < 0 || to < 0 || to >= c.garments.length) return c;
      const garments = [...c.garments];
      [garments[from], garments[to]] = [garments[to], garments[from]];
      return { ...c, garments };
    });
  });
}

export async function createGarment() {
  return run(async () => {
    let slug = "";
    await saveContent((c: SiteContent) => {
      slug = "new-garment";
      for (let n = 2; c.garments.some((g) => g.slug === slug); n++) slug = `new-garment-${n}`;
      const blank: Garment = {
        slug,
        no: String(c.garments.length + 1).padStart(2, "0"),
        titleLines: ["New garment"],
        hidden: true,
        status: "Coming soon",
        tagline: "Not yet released",
        price: "",
        preview: { duration: "0:30" },
        page: false,
        availability: "",
        remaining: "",
        size: "One size",
        gallery: [],
        requestPhoto: 0,
        details: [{ title: "Fabric & Making" }, { title: "Sizing" }, { title: "Shipping" }],
        concept: { paragraphs: [], image: { alt: "", width: 1836, height: 1056 }, quote: "" },
        credits: [],
        inside: { title: [], paragraphs: [], image: { alt: "", width: 560, height: 360 } },
        room: { enabled: false, keyword: "", gate: DEFAULT_GATE_TEXT, lyrics: [], verse: [], collage: "pelican" },
      };
      return { ...c, garments: [...c.garments, blank] };
    });
    return { slug };
  });
}

// --- The Staircase -----------------------------------------------------------

export async function setMarkHidden(id: string, hidden: boolean) {
  return run(() => updateMark(id, { hidden }));
}

/** A reported mark back on the wall, its reports cleared. */
export async function restoreReportedMark(id: string) {
  return run(() => restoreMark(id));
}

export async function removeMark(id: string) {
  return run(() => deleteMark(id));
}

// --- Inbox -------------------------------------------------------------------

export async function markRequestDone(id: string, done: boolean) {
  return run(() => setRequestDone(id, done));
}

export async function removeRequest(id: string) {
  return run(() => deleteRequest(id));
}

export async function removeSubscriber(id: string) {
  return run(() => deleteSubscriber(id));
}

// --- Media -------------------------------------------------------------------

export async function removeMedia(url: string) {
  return run(() => removeMediaFile(url));
}

// --- Moving to Supabase ------------------------------------------------------

export async function copyToSupabase(): Promise<{ ok: true; report: MoveReport } | { ok: false; error: string }> {
  try {
    await assertAdmin();
    const report = await moveToSupabase();
    revalidateTag(CONTENT_TAG, { expire: 0 });
    revalidatePath("/", "layout");
    return { ok: true, report };
  } catch (error) {
    return { ok: false, error: (error as Error).message || "Could not copy." };
  }
}

// --- Orders and emails -------------------------------------------------------

const RECORD_BODY_LIMIT = 20_000;

/** Sends one email about an order and keeps it in the order's history (failed ones too, with the reason). */
async function emailOrder(r: PieceRequest, kind: EmailKind, subject: string, email: EmailContent) {
  const left = unfilled([subject, email.body, email.note].join("\n"));
  if (left.length) throw new Error(`Fill in ${left.join(", ")} first.`);
  if (!emailConnected()) throw new Error(NOT_CONNECTED);
  const { settings } = await getContentFresh();
  const site = siteUrl();
  const text = emailText(email, site);
  const sent = await sendOne({ to: r.email, subject, html: emailHtml(email, site), text }, sender(settings.contactEmail));
  const record: EmailRecord = {
    id: sent.id,
    kind,
    to: r.email,
    subject: subject.slice(0, 300),
    body: text.slice(0, RECORD_BODY_LIMIT),
    sentAt: Date.now(),
    status: sent.id ? "sent" : "failed",
    error: sent.error,
    content: email.kind === "plain" ? undefined : orderContent(email),
  };
  return { record, error: sent.error };
}

const orderContent = (e: EmailContent): OrderEmailContent => ({
  name: e.name ?? "",
  garment: e.garment ?? "",
  body: e.body ?? "",
  note: e.note ?? "",
  price: e.price,
  shippingPrice: e.shippingPrice,
  paymentLink: e.paymentLink,
  trackingNumber: e.trackingNumber,
  trackingLink: e.trackingLink,
});

export async function setOrderStatus(id: string, status: OrderStatus) {
  return run(async () => {
    if (!ORDER_STATUSES.some((s) => s.id === status)) throw new Error("Unknown status.");
    await updateRequest(id, (r) => withStatus(r, status));
  });
}

export async function saveOrderNotes(id: string, notes: string) {
  return run(async () => {
    await updateRequest(id, (r) => ({ ...r, notes: String(notes).slice(0, 10_000) }));
  });
}

export type OrderEmailInput = {
  kind: "selected" | "reminder" | "dispatched";
  subject: string;
  /** The main text and the lines under the button (see the templates). */
  body: string;
  note: string;
  price?: string;
  shippingPrice?: string;
  paymentLink?: string;
  trackingNumber?: string;
  trackingLink?: string;
};

const field = (v: unknown, max = 2_000) => String(v ?? "").trim().slice(0, max);

/** "Send" on an order: the offer, a payment reminder or the dispatch email. */
export async function sendOrderEmail(id: string, input: OrderEmailInput): Promise<ActionResult> {
  return run(async () => {
    const r = await getRequest(id);
    if (!r) throw new Error("This request no longer exists.");
    if (!["selected", "reminder", "dispatched"].includes(input.kind)) throw new Error("Unknown email.");
    const offer = input.kind !== "dispatched";
    const email: EmailContent = {
      kind: input.kind,
      name: r.name,
      garment: r.garment,
      body: field(input.body, RECORD_BODY_LIMIT),
      note: field(input.note, RECORD_BODY_LIMIT),
      ...(offer
        ? {
            price: field(input.price, 100),
            shippingPrice: field(input.shippingPrice, 100),
            // With Stripe connected the site makes the payment page itself.
            paymentLink: stripeConnected() ? payLink(id) : field(input.paymentLink),
          }
        : { trackingNumber: field(input.trackingNumber, 200), trackingLink: field(input.trackingLink) }),
    };
    if (offer && stripeConnected()) {
      const amount = pence(email.price);
      if (!amount || amount < MIN_PENCE) throw new Error("Fill in the price as a number of pounds, e.g. 1600.");
      if (email.shippingPrice && pence(email.shippingPrice) === null) throw new Error("Fill in the shipping as a number of pounds, e.g. 15 (or leave it empty).");
    }
    if (offer && (!email.price || !email.paymentLink)) throw new Error("Fill in the price and the payment link first.");
    if (!offer && !email.trackingNumber) throw new Error("Fill in the tracking number first.");
    const { record, error } = await emailOrder(r, input.kind, field(input.subject, 300), email);
    await updateRequest(id, (current) => {
      let next: PieceRequest = { ...current, emails: [...(current.emails ?? []), record] };
      if (!error && input.kind === "selected") {
        next = withStatus(next, "selected");
        next.offer = { price: email.price ?? "", shippingPrice: email.shippingPrice ?? "", paymentLink: email.paymentLink ?? "", sentAt: record.sentAt };
      }
      // A reminder with a new price or shipping: the payment page asks for those.
      if (!error && input.kind === "reminder") {
        next.offer = { sentAt: record.sentAt, ...next.offer, price: email.price ?? "", shippingPrice: email.shippingPrice ?? "", paymentLink: email.paymentLink ?? "" };
      }
      if (!error && input.kind === "dispatched") {
        next = withStatus(next, "dispatched");
        next.tracking = { number: email.trackingNumber ?? "", link: email.trackingLink ?? "" };
      }
      return next;
    });
    if (error) throw new Error(`Not sent: ${error}`);
  });
}

/** Sends a failed or bounced email about an order again, as it was. */
export async function resendOrderEmail(id: string, index: number) {
  return run(async () => {
    const r = await getRequest(id);
    const old = r?.emails?.[index];
    if (!r || !old) throw new Error("This email no longer exists.");
    // Emails from before the design: their text, in the new frame.
    const email: EmailContent = old.content ? { kind: old.kind, ...old.content } : { kind: "plain", body: old.body };
    const { record, error } = await emailOrder(r, old.kind, old.subject, email);
    await updateRequest(id, (current) => ({ ...current, emails: [...(current.emails ?? []), record] }));
    if (error) throw new Error(`Not sent: ${error}`);
  });
}

/** Asks the email service whether the emails still "sent" have arrived. */
async function refresh(emails: EmailRecord[]) {
  for (const e of emails) {
    if (!e.id || (e.status !== "sent" && e.status !== "delayed")) continue;
    const status = await checkStatus(e.id).catch(() => null);
    if (status && status !== e.status) await applyEmailStatus(e.id, status);
  }
}

export async function refreshOrderEmails(id: string) {
  return run(async () => {
    await refresh((await getRequest(id))?.emails ?? []);
  });
}

export async function createAnnouncement() {
  return run(async () => {
    const id = randomUUID();
    await saveAnnouncement({
      id,
      createdAt: Date.now(),
      status: "draft",
      garment: "",
      subject: "",
      body: "",
      recipients: [],
      emails: [],
    });
    return { slug: id };
  });
}

export type AnnouncementDraft = Pick<Announcement, "garment" | "subject" | "body" | "recipients">;

const cleanDraft = (d: AnnouncementDraft): AnnouncementDraft => ({
  garment: String(d.garment ?? "").slice(0, 200),
  subject: String(d.subject ?? "").slice(0, 300),
  body: String(d.body ?? "").slice(0, RECORD_BODY_LIMIT),
  recipients: (Array.isArray(d.recipients) ? d.recipients : [])
    .map((x) => ({ email: String(x.email ?? "").trim(), name: String(x.name ?? "").trim() }))
    .filter((x) => x.email),
});

export async function saveAnnouncementDraft(id: string, draft: AnnouncementDraft) {
  return run(async () => {
    const a = await getAnnouncement(id);
    if (!a) throw new Error("This announcement no longer exists.");
    if (a.status !== "draft") throw new Error("Already sent.");
    await saveAnnouncement({ ...a, ...cleanDraft(draft) });
  });
}

/**
 * Sends the announcement to `recipients` (all of the draft's, or the failed
 * ones again). Its `body` is the line under the button; the garment's name,
 * photo and link come from the collection.
 */
async function deliver(a: Announcement, recipients: { email: string; name: string }[]) {
  const left = unfilled(`${a.subject}\n${a.body}`);
  if (left.length) throw new Error(`Fill in ${left.join(", ")} first.`);
  if (!recipients.length) throw new Error("Pick at least one person to send it to.");
  if (!emailConnected()) throw new Error(NOT_CONNECTED);
  const { settings, garments } = await getContentFresh();
  const g = garments.find((x) => x.slug === a.garment);
  if (!g) throw new Error("Choose the garment first.");
  const site = siteUrl();
  const shown = announcementGarment(g, site);
  const personal = recipients.map((x) => {
    const unsubscribe = unsubscribeLink(x.email);
    const email: EmailContent = { kind: "announcement", ...shown, note: a.body, unsubscribe };
    return { to: x.email, subject: a.subject, html: emailHtml(email, site), text: emailText(email, site), unsubscribe };
  });
  const results = await sendMany(personal, sender(settings.contactEmail));
  const now = Date.now();
  const records: EmailRecord[] = personal.map((m, i) => ({
    id: results[i].id,
    kind: "announcement",
    to: m.to,
    subject: m.subject,
    body: "",
    sentAt: now,
    status: results[i].id ? "sent" : "failed",
    error: results[i].error,
  }));
  return records;
}

export async function sendAnnouncement(id: string, draft: AnnouncementDraft) {
  return run(async () => {
    const a = await getAnnouncement(id);
    if (!a) throw new Error("This announcement no longer exists.");
    if (a.status !== "draft") throw new Error("Already sent.");
    const ready = { ...a, ...cleanDraft(draft) };
    const records = await deliver(ready, ready.recipients);
    const anySent = records.some((r) => r.id);
    await saveAnnouncement({ ...ready, emails: records, status: anySent ? "sent" : "draft", sentAt: anySent ? Date.now() : undefined });
    if (!anySent) throw new Error(`Not sent: ${records[0]?.error ?? "unknown error"}`);
  });
}

/** Sends again to the people it did not reach. */
export async function resendAnnouncementFailed(id: string) {
  return run(async () => {
    const a = await getAnnouncement(id);
    if (!a) throw new Error("This announcement no longer exists.");
    const failed = new Set(a.emails.filter((e) => e.status === "failed" || e.status === "bounced").map((e) => e.to));
    const records = await deliver(a, a.recipients.filter((x) => failed.has(x.email)));
    const again = new Set(records.map((r) => r.to));
    // Read it again: delivery news may have come in while sending.
    const now = (await getAnnouncement(id)) ?? a;
    await saveAnnouncement({ ...now, emails: [...now.emails.filter((e) => !again.has(e.to)), ...records] });
  });
}

export async function setAnnouncementDone(id: string, done: boolean) {
  return run(async () => {
    const a = await getAnnouncement(id);
    if (!a) throw new Error("This announcement no longer exists.");
    if (a.status === "draft") throw new Error("Send it first.");
    await saveAnnouncement({ ...a, status: done ? "done" : "sent" });
  });
}

export async function removeAnnouncement(id: string) {
  return run(() => deleteAnnouncement(id));
}

export async function refreshAnnouncementEmails(id: string) {
  return run(async () => {
    await refresh((await getAnnouncement(id))?.emails ?? []);
  });
}

export async function saveEmailTemplates(value: EmailTemplates) {
  return run(() => saveTemplates(value));
}
