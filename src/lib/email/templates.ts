import type { EmailKind, EmailTemplates } from "@/lib/content/types";

/** What each ready-made email is for, and the blanks it can use. */
export const TEMPLATE_INFO: Record<EmailKind, { label: string; help: string; blanks: string[] }> = {
  announcement: {
    label: "Next garment announcement",
    help: "Sent to the people you pick from your list: the garment's photo and a button to its page. An unsubscribe link is added at the bottom.",
    blanks: ["garment"],
  },
  selected: {
    label: "Request selected (offer)",
    help: "Sent from an order: tells them they have been selected, with the price and a button to pay.",
    blanks: ["name", "garment"],
  },
  reminder: {
    label: "Payment reminder",
    help: "Sent from an order that has an offer but is not paid yet.",
    blanks: ["name", "garment"],
  },
  dispatched: {
    label: "Garment dispatched",
    help: "Sent from an order once it ships, with the tracking number (and a button to follow it, if there is a link).",
    blanks: ["name", "garment"],
  },
};

/** The words from the design (Figma, Page 4). The headings, card and buttons are part of the design itself. */
export const DEFAULT_TEMPLATES: EmailTemplates = {
  announcement: {
    subject: "A new garment is ready: {garment}",
    body: "",
    note: "Each garment holds a different track from an unreleased album.",
  },
  selected: {
    subject: "Your request for {garment} has been selected",
    body: [
      "Thank you for your interest in this garment.",
      "Each design is produced in limited quantities, allowing me to remain closely involved in the making of each piece and keep the private world surrounding the collection intimate and personal.",
      "I am pleased to offer you the opportunity to make this piece yours.",
    ].join("\n\n"),
    note: [
      "Following payment, please reply with your full shipping address & contact telephone number for delivery.",
      "We will begin making your garment once your details have been received.",
    ].join("\n\n"),
  },
  reminder: {
    subject: "Regarding your garment request: {garment}",
    body: [
      "This is a brief follow-up regarding your selected request for {garment}.",
      "Your garment is awaiting completion of payment. If you would still like to proceed with this purchase, you can access the payment page below.",
    ].join("\n\n"),
    note: "If you have already completed payment, please disregard this email.",
  },
  dispatched: {
    subject: "Your garment is on its way",
    body: [
      "Your garment has been made & dispatched.",
      "Inside the packaging, you will find a newspaper designed for this collection.\n**It includes instructions on how to access your private Listening Room.**",
    ].join("\n\n"),
    note: ["Thank you for becoming part of this work.", "I hope the garment finds its place in your everyday life."].join("\n\n"),
  },
};

/**
 * The templates as saved in the admin, any missing ones from the defaults.
 * Ones saved before the emails had their design (no "note") are dropped:
 * their text held the price, links and greeting the design now shows itself.
 */
export function withDefaults(saved: Partial<EmailTemplates> | null | undefined): EmailTemplates {
  const out = { ...DEFAULT_TEMPLATES };
  for (const kind of Object.keys(DEFAULT_TEMPLATES) as EmailKind[]) {
    const t = saved?.[kind];
    if (t && typeof t.subject === "string" && typeof t.body === "string" && typeof t.note === "string")
      out[kind] = { subject: t.subject, body: t.body, note: t.note };
  }
  return out;
}

/** "{name}" → the value; blanks with no value are left as they are, so they stand out. */
export const fill = (text: string, values: Record<string, string | undefined>) =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => (values[key] ? values[key] : all));

/** Blanks still unfilled in a text ("{price}"), to warn before sending. */
export const unfilled = (text: string) => [...new Set(text.match(/\{\w+\}/g) ?? [])];
