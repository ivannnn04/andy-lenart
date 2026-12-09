import type { Metadata } from "next";
import Link from "next/link";
import { UnsubscribeButton } from "./UnsubscribeButton";
import { emailFromToken } from "@/lib/email/unsubscribe";

export const metadata: Metadata = { title: "Unsubscribe · Andy Lenárt", robots: { index: false } };

/**
 * Where "Unsubscribe" in an announcement leads. It asks for one click
 * rather than unsubscribing on opening: mail apps and link checkers open
 * links on their own.
 */
export default async function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  const t = (await searchParams).t;
  const token = typeof t === "string" ? t : "";
  const email = emailFromToken(token);
  return (
    <main className="mx-auto flex min-h-dvh max-w-[520px] flex-col justify-center gap-6 px-6 text-ink">
      <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted">Andy Lenárt</p>
      {email ? (
        <>
          <h1 className="text-[28px] leading-[1.15] font-bold">Stop emails about new pieces?</h1>
          <p className="text-[15px] leading-[1.5]">
            <strong>{email}</strong> will no longer receive emails when the next garment is ready.
          </p>
          <UnsubscribeButton token={token} />
        </>
      ) : (
        <>
          <h1 className="text-[28px] leading-[1.15] font-bold">This link does not work</h1>
          <p className="text-[15px] leading-[1.5]">Please use the link from the latest email, or reply to it and ask to be taken off the list.</p>
        </>
      )}
      <Link href="/" className="text-[14px] underline">
        andylenart.com
      </Link>
    </main>
  );
}
