"use client";

import { useId, useState, type FormEvent } from "react";
import { fs, sp } from "@/lib/design";
import { subscribe } from "@/app/actions";
import { emailError } from "@/lib/validate";
import { useTexts } from "@/components/TextsProvider";
import { inline, plainText } from "@/lib/inline";

// Labels come from Admin → Texts.
const FIELDS = [
  { name: "name", text: "stayName", type: "text", autoComplete: "name", required: true },
  { name: "email", text: "stayEmail", type: "email", autoComplete: "email", required: true },
  { name: "message", text: "stayMessage", type: "text", autoComplete: "off", required: false },
] as const;

type Errors = Partial<Record<"name" | "email", string>>;

function validate(data: FormData, nameError: string): Errors {
  const value = (name: string) => String(data.get(name) ?? "").trim();
  const errors: Errors = {};
  if (!value("name")) errors.name = nameError;
  const email = emailError(value("email"));
  if (email) errors.email = email;
  return errors;
}

const fieldText = "font-normal uppercase leading-none";

/**
 * Sign-ups go to the admin inbox; without a store connected, submitting
 * opens the visitor's mail client with a pre-filled message instead. Validation is
 * our own (not the browser's bubbles): messages appear under the fields after
 * the first submit and update as the visitor types.
 */
export function StayConnectedForm({ email }: { email: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ done?: boolean; error?: string }>({});
  const id = useId();
  const t = useTexts();

  function handleChange(event: FormEvent<HTMLFormElement>) {
    if (attempted) setErrors(validate(new FormData(event.currentTarget), plainText(t.stayNameError)));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const found = validate(data, plainText(t.stayNameError));
    setAttempted(true);
    setErrors(found);
    const first = FIELDS.find((f) => f.name in found);
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus();
      return;
    }
    setSending(true);
    const result = await subscribe({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      message: String(data.get("message") ?? ""),
    }).catch(() => ({ ok: false as const, error: "Something went wrong — please try again." }));
    setSending(false);
    if (!result.ok) {
      setStatus({ error: result.error });
      return;
    }
    if (result.stored) {
      form.reset();
      setStatus({ done: true });
      return;
    }
    const body = [
      `Name: ${data.get("name")}`,
      `Email: ${data.get("email")}`,
      "",
      String(data.get("message") ?? ""),
    ].join("\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(
      plainText(t.stayButton),
    )}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onChange={handleChange}
      className="flex w-full flex-col md:w-[calc(700*var(--u))]"
      style={{ marginTop: sp(109, 49), gap: sp(88, 64), fontSize: fs(40, 20) }}
    >
      <div className="flex flex-col" style={{ gap: sp(40, 32) }}>
        {FIELDS.map((field) => {
          const error = errors[field.name as keyof Errors];
          const errorId = `${id}-${field.name}-error`;
          return (
            <div key={field.name} className="flex flex-col gap-2">
              <label className={`block border-b-2 ${error ? "border-error" : "border-black"}`}>
                <span className="sr-only">{plainText(t[field.text])}</span>
                {field.name === "message" ? (
                  // The message box is taller (phone design: 104px between its
                  // line and the email line, against 78 between the others) and
                  // takes several lines; the text starts where the label sits.
                  <textarea
                    name={field.name}
                    autoComplete={field.autoComplete}
                    placeholder={plainText(t[field.text])}
                    rows={2}
                    className={`${fieldText} block w-full resize-none bg-transparent [field-sizing:content] px-2 leading-[1.2]! outline-none placeholder:text-black/50 focus-visible:placeholder:text-black/30`}
                    // Grows with what's typed (where field-sizing is supported), up to a cap.
                    style={{ minHeight: sp(160, 69), maxHeight: sp(360, 180), paddingTop: sp(40, 18), paddingBottom: sp(14, 10) }}
                  />
                ) : (
                  <input
                    name={field.name}
                    type={field.type}
                    autoComplete={field.autoComplete}
                    required={field.required}
                    placeholder={plainText(t[field.text])}
                    aria-invalid={!!error || undefined}
                    aria-describedby={error ? errorId : undefined}
                    className={`${fieldText} w-full bg-transparent px-2 outline-none placeholder:text-black/50 focus-visible:placeholder:text-black/30`}
                    // Fixed box height: browsers won't honour a line-height below
                    // `normal` on inputs, so padding alone overshoots the design.
                    style={{ height: sp(102, 46) }}
                  />
                )}
              </label>
              {error && (
                <span id={errorId} className="px-2 text-[14px] leading-[1.4] text-error md:text-[15px]">
                  {error}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {(status.done || status.error) && (
        <p role="status" className={`text-[16px] leading-[1.4] normal-case md:text-[18px] ${status.error ? "text-error" : ""}`}>
          {status.error ?? inline(t.stayThanks)}
        </p>
      )}
      <button
        type="submit"
        disabled={sending}
        className={`${fieldText} disabled:opacity-60 bg-black px-4 whitespace-nowrap text-white md:px-16 shadow-[inset_0_0_0_2px_#000] transition-colors duration-300 hover:bg-white hover:text-black motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black`}
        style={{ paddingBlock: sp(32, 13.5) }}
      >
        {inline(t.stayButton, "font-bold", { links: false })}
      </button>
    </form>
  );
}
