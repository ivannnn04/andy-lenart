import { emailFromToken, unsubscribe } from "@/lib/email/unsubscribe";

/** One-click unsubscribe from the mail app (the List-Unsubscribe-Post header). */
export async function POST(request: Request) {
  const email = emailFromToken(new URL(request.url).searchParams.get("t"));
  if (!email) return new Response("Invalid link", { status: 400 });
  await unsubscribe(email);
  return new Response("Unsubscribed");
}
