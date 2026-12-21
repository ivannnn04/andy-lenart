import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Payment · Andy Lenárt", robots: { index: false } };

/** A payment link that cannot be used (tampered with, or payments not set up). */
export default async function Unavailable({ searchParams }: PageProps<"/pay/unavailable">) {
  const badLink = (await searchParams).reason === "link";
  return (
    <main className="mx-auto flex min-h-dvh max-w-[520px] flex-col justify-center gap-6 px-6 text-ink">
      <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted">Andy Lenárt</p>
      <h1 className="text-[28px] leading-[1.15] font-bold">{badLink ? "This link does not work" : "Payment is not available right now"}</h1>
      <p className="text-[15px] leading-[1.5]">
        {badLink
          ? "Please use the link from the latest email."
          : "Please try again a little later, or reply to the email and the payment will be arranged with you."}
      </p>
      <Link href="/" className="text-[14px] underline">
        andylenart.com
      </Link>
    </main>
  );
}
