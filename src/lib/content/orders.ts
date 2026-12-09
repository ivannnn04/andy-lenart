import "server-only";
import { withDefaults } from "@/lib/email/templates";
import { getStorage } from "./storage";
import {
  orderStatus,
  type Announcement,
  type EmailRecord,
  type EmailStatus,
  type EmailTemplates,
  type OrderStatus,
  type PieceRequest,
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

// --- Announcements -----------------------------------------------------------

export async function listAnnouncements() {
  const all = (await getStorage().get<Announcement[]>(ANNOUNCEMENTS)) ?? [];
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getAnnouncement(id: string) {
  return (await listAnnouncements()).find((a) => a.id === id) ?? null;
}

export async function saveAnnouncement(a: Announcement) {
  const all = await listAnnouncements();
  const i = all.findIndex((x) => x.id === a.id);
  if (i < 0) all.push(a);
  else all[i] = a;
  await getStorage().set(ANNOUNCEMENTS, all);
}

export async function deleteAnnouncement(id: string) {
  await getStorage().set(
    ANNOUNCEMENTS,
    (await listAnnouncements()).filter((a) => a.id !== id),
  );
}

// --- Templates ---------------------------------------------------------------

export const getTemplates = async () => withDefaults(await getStorage().get<Partial<EmailTemplates>>(TEMPLATES));
export const saveTemplates = (t: EmailTemplates) => getStorage().set(TEMPLATES, withDefaults(t));

// --- Delivery ----------------------------------------------------------------

const settle = (e: EmailRecord, id: string, status: EmailStatus, error?: string): EmailRecord => {
  if (e.id !== id) return e;
  // "Delivered" never goes back to "sent" or "delayed" when events arrive out of order.
  if ((status === "sent" || status === "delayed") && e.status === "delivered") return e;
  return { ...e, status, error: error ?? (status === "delivered" ? undefined : e.error), updatedAt: Date.now() };
};

/** Records what the email service says about an email (wherever it was sent from). Returns whether it was found. */
export async function applyEmailStatus(id: string, status: EmailStatus, error?: string) {
  const storage = getStorage();
  const requests = await storage.hGetAll<PieceRequest>(REQUESTS);
  for (const r of Object.values(requests)) {
    if (r.emails?.some((e) => e.id === id)) {
      await storage.hSet(REQUESTS, r.id, { ...r, emails: r.emails.map((e) => settle(e, id, status, error)) });
      return true;
    }
  }
  const all = await listAnnouncements();
  const a = all.find((x) => x.emails.some((e) => e.id === id));
  if (a) {
    await saveAnnouncement({ ...a, emails: a.emails.map((e) => settle(e, id, status, error)) });
    return true;
  }
  return false;
}
