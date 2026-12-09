"use server";

import { emailFromToken, unsubscribe } from "@/lib/email/unsubscribe";

export async function confirmUnsubscribe(token: string): Promise<boolean> {
  const email = emailFromToken(token);
  if (!email) return false;
  await unsubscribe(email);
  return true;
}
