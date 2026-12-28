import { plainText } from "@/lib/markup";
import type { SiteTexts } from "./texts";
/**
 * Everything the admin panel edits. The whole site's content is one
 * `SiteContent` document; Staircase marks and inbox entries are kept apart
 * (see marks.ts / inbox.ts) because visitors add to them.
 *
 * Text fields may use **double asterisks** for bold (see lib/inline.tsx).
 */

export type GarmentImage = {
  src?: string;
  alt: string;
  /** Intrinsic size of the file (or of the design frame for placeholders). */
  width: number;
  height: number;
};

/**
 * One line of a song. `time` is when it starts; `end`, when the voice stops
 * (optional); `words`, when each word of `text` starts (optional, one per
 * word) — the karaoke follows them when they are there.
 */
export type Lyric = { time: number; text: string; end?: number; words?: number[] };

/** The words of a lyric line, as `Lyric.words` counts them. */
/** The words of a lyric line (bold and other marks are not part of them). */
export const lyricWords = (text: string) => plainText(text).trim().split(/\s+/).filter(Boolean);

/** The 30-second clip on the cards and the garment page. */
export type Preview = {
  src?: string;
  duration: string;
  /**
   * Bar heights (px, 4–33) measured from the clip — RMS loudness of 48
   * equal slices in dB, the top 12 dB spread over the range. The admin
   * computes it when a clip is uploaded.
   */
  waveform?: number[];
};

/** The hand-placed collages in components/room/ListeningRoom.tsx. */
export const COLLAGES = [
  "pelican",
  "paper-walls",
  "blueprint",
  "soviet-sunset",
  "stations-of-comfort",
  "symmetrica",
  "aliens-and-herons",
  "philosophy-of-form",
  "the-signatures",
  "funkce",
] as const;
export type Collage = (typeof COLLAGES)[number];

/** A garment's private Listening Room at /room/<garment slug>. */
/** What the room's entry page says; `**double asterisks**` for bold. */
export type RoomGateText = {
  /** The instruction above the field. */
  text: string;
  /** The small capitals line under it. */
  note: string;
  /** Shown after a wrong word. */
  error: string;
};

export const DEFAULT_GATE_TEXT: RoomGateText = {
  text: "Enter the **third word** of the concept text, found inside your garment.",
  note: "(Excludes title & collection name)",
  error: "Incorrect word. Check the **concept text** printed inside the garment and try again, following the guide above.",
};

export type RoomContent = {
  /** Off: the room's address shows "not found". */
  enabled: boolean;
  /** Entry word. Case and punctuation are ignored. */
  keyword: string;
  /** Texts of the entry page (the built-in ones when left empty). */
  gate: RoomGateText;
  /** Shown beside the gate on desktop. */
  photo?: GarmentImage;
  /** The full track the tape plays. */
  track?: string;
  /** Each line with the time (seconds into the track) it starts. */
  lyrics: Lyric[];
  /** Fixed text printed in the collage (the first room's design only). */
  verse: string[];
  collage: Collage;
};

/**
 * One piece of the collection: its card on the home page, its page at
 * /collection/<slug> (once released) and its Listening Room at /room/<slug>.
 */
export type Garment = {
  slug: string;
  no: string;
  /** Title as it breaks in the design (page and room). */
  titleLines: string[];

  // The card on the home page
  /** Off: the card is not shown on the home page. */
  hidden?: boolean;
  /** Card title when it differs from the title, e.g. with a translation. */
  cardTitle?: string;
  /** Card title size in px (default 22). */
  titleSize?: number;
  /** Status line, e.g. "Available · 12 left" or "Coming soon". */
  status: string;
  /** Makes the status line a link, e.g. #stay-connected. */
  statusHref?: string;
  /** Card photo; without one the card shows its number. */
  cardImage?: { src: string; alt: string };
  /** Chapters further out are shown faded. */
  dimmed?: boolean;
  /** Whether the card's 30-second preview plays on the home page (set per garment in the admin). */
  previewOnHome?: boolean;

  // Shared by the card and the page
  /** Card text and the page's tagline. */
  tagline: string;
  price: string;
  preview: Preview;

  // The garment page
  /** Off: no page yet (the card does not link anywhere). */
  page: boolean;
  availability: string;
  /** Stock line in the request drawer, e.g. "12 remaining". */
  remaining: string;
  size: string;
  gallery: GarmentImage[];
  /** Gallery index of the photo shown beside the request drawer. */
  requestPhoto: number;
  details: { title: string; body?: string }[];
  concept: { paragraphs: string[]; image: GarmentImage; quote: string };
  credits: { name: string; role: string }[];
  inside: { title: string[]; paragraphs: string[]; image: GarmentImage };

  room: RoomContent;
};

/** A Listening Room as the room pages use it (from its garment). */
export type Room = Omit<RoomContent, "enabled"> & { slug: string; garmentNo: string; titleLines: string[] };

export type NavItem = { label: string; href: string };

export type HomeContent = {
  heroLines: string[];
  heroTagline: string;
  /** The manifesto quote; each entry is a line on desktop. */
  manifesto: string[];
  owners: {
    label: string;
    title: string;
    steps: { title: string; body: string }[];
    statement: string;
    statementBold: string;
  };
  stayConnected: { title: string; subtitle: string };
  /** The opening screen: a line of text while the page loads, and the track behind "Sound on / off". */
  preloader: { lines: string[]; track: string };
};

export type Settings = {
  siteTitle: string;
  siteDescription: string;
  contactEmail: string;
  nav: NavItem[];
  /** Wrong entry words in a row before a Listening Room pauses; 0 never pauses. */
  roomAttempts: number;
  /** How long that pause lasts, in minutes. */
  roomLockMinutes: number;
  /** Most tries at a room's word from one visitor in an hour, whatever the pause. */
  roomHourlyTries: number;
  /** Reports that take a Staircase mark off the wall until the admin looks at it. */
  markReports: number;
  /** Words and phrases refused on the Staircase (starts as the built-in list; edited in the admin). */
  filterWords: string[];
};

/** The privacy policy page (/privacy). */
export type Privacy = {
  title: string;
  /** Shown as "Last updated …". */
  updated: string;
  /** Paragraphs split by blank lines; "## " headings, "- " list items, **bold**. */
  body: string;
};

export type SiteContent = {
  settings: Settings;
  home: HomeContent;
  privacy: Privacy;
  /** The collection, in the order of the home page. */
  garments: Garment[];
  /** Labels, buttons, form wording and the rooms' collage words (see texts.ts). */
  texts: SiteTexts;
};

/** Longest thought a visitor can leave on the Staircase. */
export const MAX_MARK_LENGTH = 500;

export type Mark = {
  id: string;
  text: string;
  name: string;
  city: string;
  /** Number of the garment its author owns. */
  no: string;
  /** Room it was left from (empty for the starter marks). */
  room?: string;
  createdAt: number;
  hidden?: boolean;
  /** Visitors who reported it (hashed, one per visitor); cleared when the admin restores it. */
  reports?: string[];
  /** Taken off the wall by reports, waiting for the admin. */
  reported?: boolean;
};

/** A mark as the wall shows it (who reported it stays on the server). */
export type PublicMark = Omit<Mark, "reports" | "reported">;

export type PieceRequest = {
  id: string;
  createdAt: number;
  garment: string;
  name: string;
  city: string;
  email: string;
  message: string;
  /** Before order statuses: "done" reads as Completed. */
  done?: boolean;
  /** Where the order is (see ORDER_STATUSES); none yet means a new request. */
  status?: OrderStatus;
  /** When each status was set, oldest first. */
  history?: { status: OrderStatus; at: number }[];
  /** Andy's own notes on the order. */
  notes?: string;
  /** The offer from the "selected" email, reused by the payment reminder. */
  offer?: { price: string; shippingPrice?: string; paymentLink: string; sentAt?: number };
  /** From the dispatch email. */
  tracking?: { number: string; link: string };
  /** The Stripe payment page last made for it (reused while open, so one link never makes two payments). */
  checkout?: { id: string; url: string; expiresAt: number; amount: number; shipping?: number };
  /** When the customer opened "Proceed to payment" (the /pay link), however it ended. */
  payOpened?: { first: number; last: number; times: number };
  /** Paid through Stripe (amounts in pence; amount is the total, shipping included). */
  payment?: { amount: number; shipping?: number; currency: string; paidAt: number; session: string };
  /** Where it goes, as entered when paying. */
  shipping?: ShippingAddress;
  /** Every email sent about this order, oldest first. */
  emails?: EmailRecord[];
};

export type ShippingAddress = {
  name: string;
  phone: string;
  email: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  /** ISO code, e.g. "GB". */
  country: string;
};

/** An order's steps, in order (Admin → Inbox). */
export const ORDER_STATUSES = [
  { id: "new", label: "New request" },
  { id: "selected", label: "Selected / offer sent" },
  { id: "paid", label: "Paid" },
  { id: "production", label: "In production" },
  { id: "ready", label: "Ready to dispatch" },
  { id: "dispatched", label: "Dispatched" },
  { id: "completed", label: "Completed" },
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number]["id"];

export const orderStatus = (r: Pick<PieceRequest, "status" | "done">): OrderStatus =>
  r.status ?? (r.done ? "completed" : "new");

/**
 * Where an email stands. "sent": the email service took it; "delivered":
 * the recipient's mail server accepted it; "bounced" / "failed" /
 * "complained" (marked as spam): it did not reach them.
 */
export type EmailStatus = "sent" | "delivered" | "delayed" | "bounced" | "failed" | "complained";

export type EmailKind = "announcement" | "selected" | "reminder" | "dispatched";

export type EmailRecord = {
  /** The email service's id (to follow its delivery), when it took the email. */
  id?: string;
  kind: EmailKind;
  to: string;
  subject: string;
  body: string;
  sentAt: number;
  status: EmailStatus;
  /** Why it did not arrive, in the email service's words. */
  error?: string;
  updatedAt?: number;
  /** What an order email was made from (to send it again exactly as it was). */
  content?: OrderEmailContent;
};

/** The parts of an order email that change from one to the next (the rest is the design). */
export type OrderEmailContent = {
  name: string;
  garment: string;
  body: string;
  note: string;
  price?: string;
  /** The delivery charge, written under the price (empty: no line). */
  shippingPrice?: string;
  paymentLink?: string;
  trackingNumber?: string;
  trackingLink?: string;
};

/** "Next garment announcement" emails (Admin → Emails). */
export type Announcement = {
  id: string;
  createdAt: number;
  status: "draft" | "sent" | "done";
  /** The garment it announces (fills the text in). */
  garment: string;
  subject: string;
  body: string;
  /** Who it is (or was) sent to. */
  recipients: { email: string; name: string }[];
  /** One per recipient, once sent. */
  emails: EmailRecord[];
  sentAt?: number;
};

/** The ready-made emails; {name}, {garment} and the rest are filled in when sending. */
export type EmailTemplate = {
  subject: string;
  /** The main text, after "Dear …," (announcements have none). */
  body: string;
  /** The lines under the button. */
  note: string;
};
export type EmailTemplates = Record<EmailKind, EmailTemplate>;

export type Subscriber = {
  id: string;
  createdAt: number;
  name: string;
  email: string;
  message: string;
};

/** "GB" → "United Kingdom" (left as it is when unknown). */
export function countryName(code: string) {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** An address as it is written on a parcel, one line each (no phone). */
export const addressLines = (s: ShippingAddress) =>
  [s.name, s.line1, s.line2, s.city, [s.state, s.postalCode].filter(Boolean).join(" "), s.country && countryName(s.country)].filter(
    (l): l is string => Boolean(l),
  );
