"use client";

import { useState, useTransition } from "react";
import { confirmUnsubscribe } from "./actions";

export function UnsubscribeButton({ token }: { token: string }) {
  const [done, setDone] = useState<boolean | null>(null);
  const [pending, start] = useTransition();
  if (done) return <p className="text-[15px] font-semibold" role="status">You are unsubscribed.</p>;
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => setDone(await confirmUnsubscribe(token)))}
        className="w-fit bg-ink px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-white disabled:opacity-60"
      >
        Unsubscribe
      </button>
      {done === false && <p className="text-[13px] text-error">Something went wrong. Please try again.</p>}
    </div>
  );
}
