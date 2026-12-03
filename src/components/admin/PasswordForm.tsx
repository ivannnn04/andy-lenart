"use client";

import { useActionState, useRef, useEffect } from "react";
import { changePassword, type PasswordState } from "@/app/admin/actions";
import { input } from "./fields";

const label = "flex flex-col gap-1.5 text-[13px] font-semibold text-ink";

/** Admin → Settings: change the admin password (the current one first). */
export function PasswordForm({ changedAt }: { changedAt?: number }) {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, null);
  const form = useRef<HTMLFormElement>(null);

  // A changed password leaves the fields empty again.
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);

  return (
    <section className="mt-10 rounded-xl border border-[#e4e4e0] bg-white p-6" aria-labelledby="password-title">
      <h2 id="password-title" className="text-[16px] font-bold">
        Password
      </h2>
      <p className="mt-1 text-[13px] leading-[1.5] text-[#666]">
        The admin panel has one password and no user name.{" "}
        {changedAt
          ? `Last changed here on ${new Date(changedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`
          : "It is still the one set as ADMIN_PASSWORD in Vercel."}{" "}
        A new password signs out every other device. If it is ever forgotten, delete the “admin-password” row in Supabase
        (Table editor → content) and sign in with ADMIN_PASSWORD again.
      </p>
      <form ref={form} action={action} className="mt-5 grid max-w-md gap-4">
        <label className={label}>
          Current password
          <input name="current" type="password" autoComplete="current-password" required className={input} />
        </label>
        <label className={label}>
          New password
          <input name="next" type="password" autoComplete="new-password" required minLength={10} className={input} />
          <span className="text-[12px] font-normal text-[#777]">At least 10 characters.</span>
        </label>
        <label className={label}>
          New password again
          <input name="repeat" type="password" autoComplete="new-password" required minLength={10} className={input} />
        </label>
        {state && (
          <p role={state.ok ? "status" : "alert"} className={`text-[13px] ${state.ok ? "text-[#1a7f37]" : "text-[#c0392b]"}`}>
            {state.message}
          </p>
        )}
        <div>
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-ink px-5 py-2.5 text-[13px] font-semibold text-white transition-opacity disabled:opacity-40"
          >
            {pending ? "Saving…" : "Change password"}
          </button>
        </div>
      </form>
    </section>
  );
}
