import "server-only";
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getStorage } from "@/lib/content/storage";

/**
 * Admin sign-in: one password and a signed, httpOnly session cookie.
 * Changing the password signs every other session out.
 *
 * The password starts as ADMIN_PASSWORD (Vercel's environment variables).
 * Once it is changed in Admin → Settings, the new one is stored (as a salted
 * scrypt hash, never the password itself) under "admin-password" in the
 * content store and replaces ADMIN_PASSWORD. Deleting that row (Supabase →
 * Table editor → content) goes back to ADMIN_PASSWORD, e.g. if it is forgotten.
 *
 * In local development the password defaults to "admin"; in production the
 * panel stays locked until ADMIN_PASSWORD is set.
 */
export const SESSION_COOKIE = "admin_session";
const SESSION_DAYS = 14;

export function adminPassword(): string | undefined {
  return process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== "production" ? "admin" : undefined);
}

const PASSWORD_KEY = "admin-password";
type StoredPassword = { salt: string; hash: string; changedAt: number };

const scryptAsync = promisify(scrypt) as (password: string, salt: string, length: number) => Promise<Buffer>;
const hashPassword = async (password: string, salt: string) => (await scryptAsync(password, salt, 32)).toString("base64url");

/**
 * The password set in the admin panel, or null when none was (read once per
 * request). A store that can't be read throws, so an outage never lets the
 * older password back in.
 */
const storedPassword = cache(async (): Promise<StoredPassword | null> => {
  const storage = getStorage();
  if (!storage.writable) return null;
  const value = await storage.get<StoredPassword>(PASSWORD_KEY);
  return value?.salt && value.hash ? value : null;
});

/** When the password was last changed in the admin panel (undefined: still ADMIN_PASSWORD). */
export async function passwordChangedAt() {
  return (await storedPassword().catch(() => null))?.changedAt;
}

/** Stores a new password; the caller then gives this browser a fresh session. */
export async function setPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  await getStorage().set<StoredPassword>(PASSWORD_KEY, { salt, hash: await hashPassword(password, salt), changedAt: Date.now() });
}

const secret = () =>
  process.env.ADMIN_SECRET ?? process.env.ROOM_SECRET ?? `andy-lenart-dev-admin:${adminPassword() ?? ""}`;

const hmac = (value: string) => createHmac("sha256", secret()).update(value).digest("base64url");
/** Changes with the password, so a new one signs older sessions out. */
async function passwordTag() {
  const stored = await storedPassword();
  return stored
    ? createHash("sha256").update(stored.hash).digest("base64url").slice(0, 12)
    : createHash("sha256").update(adminPassword() ?? "").digest("base64url").slice(0, 12);
}

const equal = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export async function checkPassword(attempt: string) {
  const stored = await storedPassword();
  if (stored) return equal(await hashPassword(attempt, stored.salt), stored.hash);
  const password = adminPassword();
  if (!password) return false;
  // Compare digests so the timing does not depend on the password's length.
  const digest = (s: string) => createHash("sha256").update(s).digest("base64url");
  return equal(digest(attempt), digest(password));
}

export async function sessionValue() {
  const value = `${Date.now() + SESSION_DAYS * 86_400_000}.${await passwordTag()}`;
  return `${value}.${hmac(value)}`;
}

export const sessionMaxAge = SESSION_DAYS * 86_400;

export async function isValidSession(cookie: string | undefined) {
  if (!cookie) return false;
  const dot = cookie.lastIndexOf(".");
  if (dot < 0) return false;
  const value = cookie.slice(0, dot);
  if (!equal(cookie.slice(dot + 1), hmac(value))) return false;
  const [expires, tag] = value.split(".");
  if (!(Number(expires) > Date.now())) return false;
  const stored = await storedPassword().catch(() => undefined);
  // The store could not be read: no admin access until it can.
  if (stored === undefined) return false;
  if (!stored && !adminPassword()) return false;
  return tag === (await passwordTag());
}

export async function isAdmin() {
  return isValidSession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** For admin pages: back to the sign-in page when not signed in. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

/** For admin actions and routes: throws when not signed in. */
export async function assertAdmin() {
  if (!(await isAdmin())) throw new Error("Not signed in.");
}
