import "server-only";
import { withDefaults } from "@/lib/email/templates";
import { getStorage } from "./storage";
import {
  ORDER_STATUSES,
  orderStatus,
  type Announcement,
  type EmailRecord,
  type EmailStatus,
  type EmailTemplates,
  type OrderStatus,
  type PieceRequest,
  type ShippingAddress,
} from "./types";

/**
 * Orders (the requests for a piece, with where each one is and the emails
 * sent about it), "next garment" announcements and the ready-made email
 * templates. Requests live in the inbox list; announcements and templates
 * are single entries in the store.
 */
const REQUESTS = "requests";
const ANNOUNCEMENTS = "announcements";
const TEMPLATES = "email-templates";

export async function getRequest(id: string) {
  return (await getStorage().hGetAll<PieceRequest>(REQUESTS))[id] ?? null;
}

export async function updateRequest(id: string, change: (r: PieceRequest) => PieceRequest) {
  const current = await getRequest(id);
  if (!current) throw new Error("This request no longer exists.");
  const next = change(current);
  await getStorage().hSet(REQUESTS, id, next);
  return next;
}

/** Moves an order to a status (its time is kept in the history). */
export const withStatus = (r: PieceRequest, status: OrderStatus): PieceRequest =>
  orderStatus(r) === status
    ? r
    : { ...r, status, done: status === "completed", history: [...(r.history ?? []), { status, at: Date.now() }] };

/**
 * A Stripe payment for an order: keeps the amount and address, and moves a
 * new or offered order to "Paid" (one further along stays where it is).
 */
export function recordPayment(id: string, payment: NonNullable<PieceRequest["payment"]>, shipping: ShippingAddress | undefined) {
  const at = (s: OrderStatus) => ORDER_STATUSES.findIndex((x) => x.id === s);
  return updateRequest(id, (r) => {
    const next = at(orderStatus(r)) < at("paid") ? withStatus(r, "paid") : r;
    return { ...next, payment, shipping: shipping ?? r.shipping, checkout: undefined };
  });
}

// --- Announcements -----------------------------------------------------------

const savedAnnouncements = async () =>
  ((await getStorage().get<Announcement[]>(ANNOUNCEMENTS)) ?? []).sort((a, b) => b.createdAt - a.createdAt);

/** Each announcement email's delivery news is its own entry, so news about many emails at once never collides. */
type Delivery = { id: string; status: EmailStatus; error?: string; updatedAt: number };
const DELIVERY = "delivery:";
const deliveryKey = (announcement: string, email: string) => `${DELIVERY}${announcement}:${email}`;

const withDeliveries = (a: Announcement, news: Map<string, Delivery>): Announcement => ({
  ...a,
  emails: a.emails.map((e) => {
    const d = e.id ? news.get(e.id) : undefined;
    return d ? settle(e, d.id, d.status, d.error) : e;
  }),
});
const byEmail = (all: Delivery[]) => new Map(all.map((d) => [d.id, d]));

export async function listAnnouncements() {
  const [all, news] = await Promise.all([savedAnnouncements(), getStorage().getPrefix<Delivery>(DELIVERY)]);
  const map = byEmail(news);
  return all.map((a) => withDeliveries(a, map));
}

export async function getAnnouncement(id: string) {
  const a = (await savedAnnouncements()).find((x) => x.id === id);
  if (!a) return null;
  return withDeliveries(a, byEmail(await getStorage().getPrefix<Delivery>(`${DELIVERY}${id}:`)));
}

export async function saveAnnouncement(a: Announcement) {
  const all = await savedAnnouncements();
  const i = all.findIndex((x) => x.id === a.id);
  if (i < 0) all.push(a);
  else all[i] = a;
  await getStorage().set(ANNOUNCEMENTS, all);
}

export async function deleteAnnouncement(id: string) {
  await getStorage().set(
    ANNOUNCEMENTS,
    (await savedAnnouncements()).filter((a) => a.id !== id),
  );
}

// --- Templates ---------------------------------------------------------------

export const getTemplates = async () => withDefaults(await getStorage().get<Partial<EmailTemplates>>(TEMPLATES));
export const saveTemplates = (t: EmailTemplates) => getStorage().set(TEMPLATES, withDefaults(t));

// --- Delivery ----------------------------------------------------------------

/**
 * Whether news about an email replaces what it shows now. News can arrive
 * out of order: "sent" never replaces anything, "delayed" only "sent", and
 * "delivered" never hides a bounce, a failure or a spam report.
 */
const replaces = (now: EmailStatus, news: EmailStatus) =>
  news === "sent"
    ? false
    : news === "delayed"
      ? now === "sent" || now === "delayed"
      : news === "delivered"
        ? now === "sent" || now === "delayed"
        : true;

const settle = (e: EmailRecord, id: string, status: EmailStatus, error?: string): EmailRecord =>
  e.id !== id || !replaces(e.status, status)
    ? e
    : { ...e, status, error: error ?? (status === "delivered" ? undefined : e.error), updatedAt: Date.now() };

/** Finds an email by the email service's id, in the orders or the announcements. */
async function locate(id: string) {
  const storage = getStorage();
  const requests = await storage.hGetAll<PieceRequest>(REQUESTS);
  const r = Object.values(requests).find((x) => x.emails?.some((e) => e.id === id));
  if (r?.emails) {
    const emails = r.emails;
    return { email: emails.find((e) => e.id === id)!, emails, save: (next: EmailRecord[]) => storage.hSet(REQUESTS, r.id, { ...r, emails: next }) };
  }
  const a = (await savedAnnouncements()).find((x) => x.emails.some((e) => e.id === id));
  if (a) {
    const key = deliveryKey(a.id, id);
    const saved = a.emails.find((e) => e.id === id)!;
    const news = await storage.get<Delivery>(key);
    const email = news ? settle(saved, id, news.status, news.error) : saved;
    return {
      email,
      emails: [email],
      save: async (next: EmailRecord[]) => {
        const e = next[0];
        await storage.set<Delivery>(key, { id, status: e.status, error: e.error, updatedAt: Date.now() });
      },
    };
  }
  return null;
}

/** Records what the email service says about an email. Returns false when no such email is recorded (yet). */
export async function applyEmailStatus(id: string, status: EmailStatus, error?: string) {
  const found = await locate(id);
  if (!found) return false;
  if (replaces(found.email.status, status)) await found.save(found.emails.map((e) => settle(e, id, status, error)));
  return true;
}

/** Whether an email shows this news now (two saves at the same moment can overwrite each other). */
export async function emailShows(id: string, status: EmailStatus) {
  const found = await locate(id);
  return !!found && (found.email.status === status || !replaces(found.email.status, status));
}
