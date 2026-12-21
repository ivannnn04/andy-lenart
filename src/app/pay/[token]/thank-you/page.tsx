import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Thank you · Andy Lenárt", robots: { index: false } };

/** Where Stripe brings the customer back after paying. */
export default function ThankYou() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[520px] flex-col justify-center gap-6 px-6 text-ink">
      <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted">Andy Lenárt</p>
      <h1 className="text-[28px] leading-[1.15] font-bold">Thank you. Your payment has been received.</h1>
      <p className="text-[15px] leading-[1.5]">
        You will receive an email with the tracking details once your garment is on its way.
      </p>
      <Link href="/" className="text-[14px] underline">
        andylenart.com
      </Link>
    </main>
  );
}
