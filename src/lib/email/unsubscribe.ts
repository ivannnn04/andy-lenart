import "server-only";
import { deleteSubscriber, listSubscribers } from "@/lib/content/inbox";
import { sign, unsign } from "@/lib/rooms";
import { siteUrl } from "./send";

/** A signed link that takes this address off the "next piece" list. */
export const unsubscribeLink = (email: string) =>
  `${siteUrl()}/unsubscribe?t=${encodeURIComponent(sign(Buffer.from(email.trim().toLowerCase()).toString("base64url")))}`;

/** The address in a link's token, or null if the token was tampered with. */
export function emailFromToken(token: string | undefined | null) {
  const value = unsign(token ?? undefined);
  return value ? Buffer.from(value, "base64url").toString("utf8") : null;
}

/** Removes every sign-up with this address. */
export async function unsubscribe(email: string) {
  const matches = (await listSubscribers()).filter((s) => s.email.trim().toLowerCase() === email);
  await Promise.all(matches.map((s) => deleteSubscriber(s.id)));
  return matches.length;
}
