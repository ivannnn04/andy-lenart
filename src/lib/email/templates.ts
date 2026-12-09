import type { EmailKind, EmailTemplates } from "@/lib/content/types";

/** What each ready-made email is for, and the blanks it can use. */
export const TEMPLATE_INFO: Record<EmailKind, { label: string; help: string; blanks: string[] }> = {
  announcement: {
    label: "Next garment announcement",
    help: "Sent to the people you pick from your list. An unsubscribe link is added at the bottom.",
    blanks: ["name", "garment", "description", "link"],
  },
  selected: {
    label: "Request selected (offer)",
    help: "Sent from an order: tells them they have been selected and how to pay.",
    blanks: ["name", "garment", "price", "paymentLink"],
  },
  reminder: {
    label: "Payment reminder",
    help: "Sent from an order that has an offer but is not paid yet.",
    blanks: ["name", "garment", "price", "paymentLink"],
  },
  dispatched: {
    label: "Garment dispatched",
    help: "Sent from an order once it ships.",
    blanks: ["name", "garment", "trackingNumber", "trackingLink"],
  },
};

export const DEFAULT_TEMPLATES: EmailTemplates = {
  announcement: {
    subject: "New piece: {garment}",
    body: [
      "Dear {name},",
      "A new garment is ready: {garment}.",
      "{description}",
      "See it here: {link}",
      "Andy Lenárt",
    ].join("\n\n"),
  },
  selected: {
    subject: "Your request for {garment}: you have been selected",
    body: [
      "Dear {name},",
      "Thank you for your request for {garment}. I am happy to tell you that you have been selected to own this piece.",
      "Price: {price}\nTo complete your purchase, please pay through this secure Stripe link:\n{paymentLink}",
      "Once you have paid, please reply to this email with your full shipping address and a phone number for the courier.",
      "Each garment is made to order. I will write again when yours is on its way.",
      "With gratitude,\nAndy Lenárt",
    ].join("\n\n"),
  },
  reminder: {
    subject: "Reminder: {garment} is waiting for you",
    body: [
      "Dear {name},",
      "A gentle reminder that {garment} is reserved for you.",
      "Price: {price}\nTo complete your purchase, please pay through this secure Stripe link:\n{paymentLink}",
      "If you have already paid, thank you, and please ignore this email. If you have any questions, simply reply.",
      "Andy Lenárt",
    ].join("\n\n"),
  },
  dispatched: {
    subject: "{garment} is on its way",
    body: [
      "Dear {name},",
      "Your {garment} is on its way.",
      "Tracking number: {trackingNumber}\nTrack your parcel: {trackingLink}",
      "Thank you for being part of this collection.",
      "Andy Lenárt",
    ].join("\n\n"),
  },
};

/** The templates as saved in the admin, any missing ones from the defaults. */
export function withDefaults(saved: Partial<EmailTemplates> | null | undefined): EmailTemplates {
  const out = { ...DEFAULT_TEMPLATES };
  for (const kind of Object.keys(DEFAULT_TEMPLATES) as EmailKind[]) {
    const t = saved?.[kind];
    if (t && typeof t.subject === "string" && typeof t.body === "string") out[kind] = { subject: t.subject, body: t.body };
  }
  return out;
}

/** "{name}" → the value; blanks with no value are left as they are, so they stand out. */
export const fill = (text: string, values: Record<string, string | undefined>) =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => (values[key] ? values[key] : all));

/** Blanks still unfilled in a text ("{price}"), to warn before sending. */
export const unfilled = (text: string) => [...new Set(text.match(/\{\w+\}/g) ?? [])];
