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
import { CONTENT_TAG, saveContent } from "@/lib/content/store";
import { mergeTexts } from "@/lib/content/texts";
import { DEFAULT_GATE_TEXT, type Garment, type SiteContent } from "@/lib/content/types";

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
