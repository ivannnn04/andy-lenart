"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Arrow } from "@/components/Arrow";
import type { GarmentImage } from "@/lib/content/types";
import { sendRequest } from "@/app/actions";
import { emailError } from "@/lib/validate";
import { inline, plainText } from "@/lib/inline";
import { useTexts } from "@/components/TextsProvider";
import type { SiteTexts } from "@/lib/content/texts";

const buttonClass =
  "flex w-full items-center justify-center bg-ink px-7 py-[18px] text-[13px] font-medium uppercase tracking-[0.08em] whitespace-nowrap text-white shadow-[inset_0_0_0_1px_#1a1a1a] transition-colors duration-300 hover:bg-white hover:text-ink motion-reduce:transition-none";
const fieldLabel = "text-[14px] leading-[normal] font-medium uppercase tracking-[0.1em] text-[#595959] md:font-semibold";
const fieldInput =
  "w-full rounded-none border border-[#4d4d4d] bg-white p-4 text-[15px] leading-[normal] text-ink placeholder:text-[#999] max-md:tracking-[0.03em] focus:border-ink focus:shadow-[inset_0_0_0_1px_#1a1a1a] focus:outline-none aria-invalid:border-error aria-invalid:focus:shadow-[inset_0_0_0_1px_var(--color-error)]";
const outlineButtonClass =
  "flex w-full items-center justify-center border border-ink px-7 py-[18px] text-[13px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap text-ink transition-colors duration-300 hover:bg-ink hover:text-white motion-reduce:transition-none";

// What happens after a request is sent (Figma "06 — Inquiry sent"); the wording is in Admin → Texts.
const nextSteps = (t: SiteTexts): { title: string; lines: string[] }[] => [
  { title: t.requestReviewTitle, lines: [t.requestSentText] },
  { title: t.requestPaymentTitle, lines: [t.requestPayment, t.requestMadeToOrder] },
  { title: t.requestArrivalTitle, lines: [t.requestIncludes] },
];

const errorText = "text-[13px] leading-[1.4] text-error";

type Field = "name" | "city" | "email" | "consent";
type Errors = Partial<Record<Field, string>>;

function validate(data: FormData, t: SiteTexts): Errors {
  const value = (name: string) => String(data.get(name) ?? "").trim();
  const errors: Errors = {};
  if (!value("name")) errors.name = plainText(t.requestNameError);
  if (!value("city")) errors.city = plainText(t.requestCityError);
  errors.email = emailError(value("email"));
  if (!data.get("consent")) errors.consent = plainText(t.requestConsentError);
  return errors;
}

/**
 * "Request this piece" button and the inquiry window it opens (after Figma
 * "05 — Inquiry (drawer)", made smaller than the design's full-screen
 * version: a window, not a takeover). A native modal <dialog>: focus stays inside,
 * Esc closes it and the page behind is inert. Requests go to the admin
 * inbox; without a store connected, they are composed as an email instead.
 */
export function RequestDrawer({
  no,
  title,
  summary,
  photo,
  email,
}: {
  no: string;
  title: string;
  /** e.g. "ONE SIZE · £1,500 · 12 remaining" */
  summary: string;
  photo?: GarmentImage;
  /** The studio address, for the email fallback. */
  email: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [sent, setSent] = useState(false);
  // Errors show after the first submit attempt, then update as the visitor types.
  const [errors, setErrors] = useState<Errors>({});
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const id = useId();
  const t = useTexts();

  const [shown, setShown] = useState(false);

  const open = () => {
    setSent(false);
    setFailure(null);
    setErrors({});
    setAttempted(false);
    dialog.current?.showModal();
    setShown(true);
  };
  const close = () => dialog.current?.close();

  // While the window is open it covers exactly the part of the screen the
  // visitor sees. On iPhones the keyboard does not shrink the page: Safari
  // slides the view up instead, and a window pinned to the page's edges
  // went with it, half off the screen. Following window.visualViewport
  // keeps the form above the keyboard; the page goes back where it was on close.
  useEffect(() => {
    const el = dialog.current;
    const vv = window.visualViewport;
    if (!shown || !el) return;
    const scrollY = window.scrollY;
    const fit = () => {
      if (!vv) return;
      el.style.top = `${vv.offsetTop}px`;
      el.style.bottom = "auto";
      el.style.height = `${vv.height}px`;
    };
    const closed = () => setShown(false);
    fit();
    vv?.addEventListener("resize", fit);
    vv?.addEventListener("scroll", fit);
    el.addEventListener("close", closed);
    return () => {
      vv?.removeEventListener("resize", fit);
      vv?.removeEventListener("scroll", fit);
      el.removeEventListener("close", closed);
      el.style.top = el.style.bottom = el.style.height = "";
      if (window.scrollY !== scrollY) window.scrollTo(0, scrollY);
    };
  }, [shown]);

  const recheck = (e: FormEvent<HTMLFormElement>) => {
    if (attempted) setErrors(validate(new FormData(e.currentTarget), t));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const found = validate(data, t);
    setAttempted(true);
    setErrors(found);
    const first = (["name", "city", "email", "consent"] as const).find((f) => found[f]);
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const field = (name: string) => String(data.get(name) ?? "").trim();
    setSending(true);
    setFailure(null);
    const result = await sendRequest({
      garment: `No. ${no} — ${title}`,
      name: field("name"),
      city: field("city"),
      email: field("email"),
      message: field("message"),
    }).catch(() => ({ ok: false as const, error: plainText(t.requestFailed) }));
    setSending(false);
    if (!result.ok) {
      setFailure(result.error);
      return;
    }
    if (result.stored) {
      setSent(true);
      return;
    }
    const body = [
      `Piece: No. ${no} — ${title}`,
      `Name: ${field("name")}`,
      `City: ${field("city")}`,
      `Email: ${field("email")}`,
      "",
      field("message") || "(no message)",
    ].join("\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(
      `Request: No. ${no} ${title}`,
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <>
      <button type="button" onClick={open} aria-haspopup="dialog" className={`${buttonClass} max-md:h-[51px] max-md:py-0`}>
        {inline(t.garmentRequest, "font-bold", { links: false })}
        <Arrow className="ml-[0.65em]" />
      </button>

      <dialog ref={dialog} aria-labelledby={`${id}-title`} className="drawer">
        {/*
          A window in the middle of the screen (from md); on phones it fills
          the screen (Figma 3007:270), rising from the bottom. A click beside
          the window closes it.
        */}
        <div
          className="absolute inset-0 flex items-end justify-center md:items-center md:p-6"
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <div className="drawer-sheet flex h-full w-full overflow-hidden bg-white md:h-auto md:max-h-[min(780px,calc(100dvh-48px))] md:max-w-[960px]">
            {photo?.src && (
              <div aria-hidden className="relative w-[40%] shrink-0 max-md:hidden">
                {/* Eager, so the photo is ready by the time the window opens. */}
                <Image
                  src={photo.src}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 384px, 1px"
                  loading="eager"
                  className="object-cover object-[50%_25%]"
                />
              </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain pt-6 pr-[31px] pb-10 pl-[26px] text-ink md:gap-6 md:px-12 md:py-10">
            <div className="flex items-start justify-between">
              <p className="text-[12px] leading-[normal] font-medium uppercase tracking-[0.12em] text-muted md:font-semibold">
                {inline(sent ? t.requestSentLabel : t.requestLabel)}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label={plainText(t.menuClose)}
                className="-m-2 p-2 transition-opacity hover:opacity-60 focus-visible:outline-2 focus-visible:outline-black"
              >
                <svg aria-hidden viewBox="0 0 14 14" className="size-[15px] md:size-3.5" stroke="currentColor" strokeWidth="1.4">
                  <path d="M1 1l12 12M13 1 1 13" />
                </svg>
              </button>
            </div>

            {!sent && (
            <div className="flex flex-col gap-1 border-y border-[#d9d9d9] pt-3 pb-[11px] leading-[normal] max-md:mt-[22px] max-md:-mr-[3px] max-md:-ml-1 max-md:px-1 md:py-4">
              <p className="text-[15px] font-bold md:font-semibold">
                No. {no} — <span className="uppercase">{title}</span>
              </p>
              <p className="text-[13px] text-muted">{inline(summary)}</p>
            </div>
            )}

            {sent ? (
              <div className="mt-4 flex flex-col gap-6 max-md:mt-8" role="status">
                <h2 id={`${id}-title`} className="text-[32px] leading-[1.2] font-semibold">
                  {inline(t.requestSentTitle, "font-bold")}
                </h2>
                <ol className="flex flex-col gap-6">
                  {nextSteps(t).map((step, i) => (
                    <li key={step.title} className="flex items-start gap-5 border-t border-[#d9d9d9] pt-4">
                      <span aria-hidden className="w-[1ch] text-[28px] leading-[normal] font-bold text-[#bfbfbf]">
                        {i + 1}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <p className="text-[17px] leading-[normal] font-semibold">{inline(step.title, "font-bold")}</p>
                        <p className="text-[14px] leading-[1.5] text-muted">
                          {step.lines.map((line, j) => (
                            <span key={j} className="block">
                              {inline(line)}
                            </span>
                          ))}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
                <Link href="/#collection" onClick={close} className={`${outlineButtonClass} mt-3.5`}>
                  {inline(t.requestBack, "font-bold", { links: false })}
                </Link>
              </div>
            ) : (
              <>
                <h2 id={`${id}-title`} className="text-[28px] leading-[normal] font-bold max-md:mt-[39px] md:font-semibold">
                  {inline(t.requestWhy, "font-bold")}
                </h2>

                <form
                  noValidate
                  onSubmit={submit}
                  onChange={recheck}
                  className="flex flex-col gap-[35px] max-md:mt-[25px] md:gap-6"
                >
                  {/* Side by side on phones too, as in the design (170 : 144). */}
                  <div className="grid grid-cols-[170fr_144fr] gap-[18px] md:grid-cols-2 md:gap-4">
                    <label className="flex min-w-0 flex-col gap-2">
                      <span className={fieldLabel}>{inline(t.requestName)}</span>
                      <input
                        name="name"
                        required
                        autoComplete="name"
                        placeholder={plainText(t.requestNamePlaceholder)}
                        aria-invalid={!!errors.name || undefined}
                        aria-describedby={errors.name ? `${id}-name-error` : undefined}
                        className={fieldInput}
                      />
                      {errors.name && (
                        <span id={`${id}-name-error`} className={errorText}>
                          {errors.name}
                        </span>
                      )}
                    </label>
                    <label className="flex min-w-0 flex-col gap-2">
                      <span className={fieldLabel}>{inline(t.requestCity)}</span>
                      <input
                        name="city"
                        required
                        autoComplete="address-level2"
                        placeholder={plainText(t.requestCityPlaceholder)}
                        aria-invalid={!!errors.city || undefined}
                        aria-describedby={errors.city ? `${id}-city-error` : undefined}
                        className={fieldInput}
                      />
                      {errors.city && (
                        <span id={`${id}-city-error`} className={errorText}>
                          {errors.city}
                        </span>
                      )}
                    </label>
                  </div>
                  <label className="flex flex-col gap-2">
                    <span className={fieldLabel}>{inline(t.requestEmail)}</span>
                    <input
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder={plainText(t.requestEmailPlaceholder)}
                      aria-invalid={!!errors.email || undefined}
                      aria-describedby={errors.email ? `${id}-email-error` : undefined}
                      className={fieldInput}
                    />
                    {errors.email && (
                      <span id={`${id}-email-error`} className={errorText}>
                        {errors.email}
                      </span>
                    )}
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className={fieldLabel}>{inline(t.requestMessage)}</span>
                    <textarea
                      name="message"
                      rows={3}
                      placeholder={plainText(t.requestMessagePlaceholder)}
                      className={`${fieldInput} min-h-[114px] resize-y max-md:resize-none max-md:text-[13px]`}
                    />
                  </label>

                  <div className="flex flex-col gap-2 max-md:-mt-[5px]">
                    <label className="flex cursor-pointer items-start gap-3 text-[12px] leading-[18px] text-[#595959] md:text-[13px]">
                      <span className="relative flex size-[18px] shrink-0">
                        <input
                          type="checkbox"
                          name="consent"
                          required
                          aria-invalid={!!errors.consent || undefined}
                          aria-describedby={errors.consent ? `${id}-consent-error` : undefined}
                          className="peer size-full cursor-pointer appearance-none rounded-none border border-ink bg-white checked:bg-ink aria-invalid:border-error focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                        />
                        <svg
                          aria-hidden
                          viewBox="0 0 18 18"
                          className="pointer-events-none absolute inset-0 hidden text-white peer-checked:block"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                        >
                          <path d="M4.5 9.5l3 3 6-7" />
                        </svg>
                      </span>
                      <span>{inline(t.requestConsent)}</span>
                    </label>
                    {errors.consent && (
                      <span id={`${id}-consent-error`} className={`${errorText} pl-[30px]`}>
                        {errors.consent}
                      </span>
                    )}
                  </div>

                  {failure && (
                    <p role="alert" className={errorText}>
                      {failure}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={sending}
                    className={`${buttonClass} disabled:opacity-60 max-md:-mt-[5px] max-md:h-[44px] max-md:py-0`}
                  >
                    {inline(t.requestSubmit, "font-bold", { links: false })}
                    <Arrow className="ml-[0.65em]" />
                  </button>
                </form>

                {/* One line in the design (Light, 13px); where it has to wrap (narrow windows), the lines are evened out so no word is left alone.
                    Phones (12px): the first sentence in Medium on a line of its own. */}
                <p className="text-[12px] leading-[normal] font-normal text-muted max-md:mt-3.5 md:text-[13px] md:leading-[1.4] md:font-light md:text-balance lg:tracking-[-0.012em] lg:whitespace-nowrap">
                  <FirstSentence text={t.requestNote} />
                </p>
              </>
            )}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}

/** The note under the button; on phones its first sentence is Medium, on a line of its own. */
function FirstSentence({ text }: { text: string }) {
  const split = text.match(/^([^.!?]*[.!?])\s+([\s\S]+)$/);
  if (!split) return inline(text, "font-medium");
  return (
    <>
      <span className="max-md:block max-md:font-medium">{inline(split[1], "font-medium")}</span>{" "}
      {inline(split[2], "font-medium")}
    </>
  );
}
