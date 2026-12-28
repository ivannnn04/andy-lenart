import type { Collage } from "./types";
/**
 * The site's fixed texts: labels, buttons, form wording and the words set in
 * the Listening Room collages. Each one starts as the design's wording and
 * can be changed in the admin panel, next to the part of the site it belongs
 * to (see TEXT_PLACES); an empty field goes back to the design's wording. Single-line texts may use the editor's bold,
 * italic and underline; "lines" texts keep one entry per printed line.
 */

type Item = { key: string; label: string; default: string | string[]; help?: string };
type Group = { title: string; intro?: string; items: readonly Item[] };

export const TEXT_GROUPS = [
  {
    title: "Home page",
    items: [
      { key: "manifestoLine1", label: "Manifesto: label, first line", default: "DEPARTURES 1322" },
      { key: "manifestoLine2", label: "Manifesto: label, second line", default: "COLLECTION 01" },
      { key: "departuresTitle", label: "Departures: big heading", default: "Departures" },
      { key: "collectionLabel", label: "Collection: small label", default: "THE COLLECTION" },
      { key: "collectionTitle", label: "Collection: heading", default: "10 DESIGNS 10 TRACKS" },
      { key: "collectionNote", label: "Collection: line under the heading", default: "MADE TO ORDER: ALLOW 4 - 6 WEEKS" },
      {
        key: "collectionNext",
        label: "Collection: the next garment's card",
        default: "Next release · Notify me",
        help: "Shown by itself on the first card whose page is not out yet; it links to “Hear when the next piece is out”.",
      },
      { key: "stayName", label: "Stay connected: name field", default: "Name" },
      { key: "stayEmail", label: "Stay connected: email field", default: "Email" },
      { key: "stayMessage", label: "Stay connected: message field", default: "Message" },
      { key: "stayButton", label: "Stay connected: button", default: "Stay connected" },
      { key: "stayThanks", label: "Stay connected: after sending", default: "Thank you! You will receive an email when the next garment is ready." },
      { key: "stayNameError", label: "Stay connected: no name given", default: "Please enter your name." },
      { key: "footerLine", label: "Footer", default: "ANDY LENÁRT · LONDON" },
      { key: "footerPrivacy", label: "Footer: privacy link", default: "Privacy policy" },
    ],
  },
  {
    title: "Opening screen and menu",
    items: [
      { key: "soundWord", label: "Opening screen: “SOUND”", default: "SOUND" },
      { key: "soundOn", label: "Opening screen: “ON”", default: "ON" },
      { key: "soundOff", label: "Opening screen: “OFF”", default: "OFF" },
      { key: "menuOpen", label: "Phone menu: button", default: "Public" },
      { key: "menuClose", label: "Phone menu: close", default: "Close" },
    ],
  },
  {
    title: "Garment page",
    items: [
      { key: "garmentBack", label: "Link back to the collection", default: "Collection" },
      { key: "garmentOf", label: "After the number at the top (“No. 01 of 10”)", default: "of 10" },
      { key: "garmentCollection", label: "Collection name at the top", default: "Departures 1322" },
      {
        key: "garmentPreviewNote",
        label: "Under the preview player",
        default: "Preview · 30 seconds. You’ll find the full track in this garment’s Listening Room.",
      },
      { key: "garmentRequest", label: "Request button", default: "Request this piece" },
      { key: "garmentDetailsSoon", label: "Details without text yet", default: "Details coming soon." },
      { key: "garmentConcept", label: "Section label: concept", default: "The concept" },
      { key: "garmentMusic", label: "Section label: music", default: "Music" },
      { key: "garmentInside", label: "Section label: inside the garment", default: "Inside this garment" },
    ],
  },
  {
    title: "Request form",
    intro: "The drawer that opens from “Request this piece”.",
    items: [
      { key: "requestLabel", label: "Small label at the top", default: "Request" },
      { key: "requestSentLabel", label: "Small label at the top, after sending", default: "Request sent" },
      { key: "requestWhy", label: "Message heading", default: "Why this garment?" },
      { key: "requestName", label: "Name field", default: "Name" },
      { key: "requestNamePlaceholder", label: "Name field: hint", default: "Your name" },
      { key: "requestCity", label: "City field", default: "City" },
      { key: "requestCityPlaceholder", label: "City field: hint", default: "London" },
      { key: "requestEmail", label: "Email field", default: "Email" },
      { key: "requestEmailPlaceholder", label: "Email field: hint", default: "you@email.com" },
      { key: "requestMessage", label: "Message field", default: "Message" },
      {
        key: "requestMessagePlaceholder",
        label: "Message field: hint",
        default: "What draws you in? Share why you want to be part of this movement",
      },
      { key: "requestConsent", label: "Checkbox", default: "I understand order approval and payment details are handled via email." },
      { key: "requestSubmit", label: "Send button", default: "Submit request" },
      {
        key: "requestNote",
        label: "Note under the button",
        default: "Each request is read personally. If selected, you will receive an email to complete your purchase.",
      },
      { key: "requestReviewTitle", label: "After sending, step 1: heading", default: "Review" },
      { key: "requestPaymentTitle", label: "After sending, step 2: heading", default: "Payment & production" },
      { key: "requestArrivalTitle", label: "After sending, step 3: heading", default: "Arrival" },
      { key: "requestPayment", label: "After sending, step 2: first line", default: "Completed via private link." },
      { key: "requestMadeToOrder", label: "After sending, step 2: second line", default: "Each piece is made to order in London. Allow\u00a04–\u20606\u00a0weeks." },
      {
        key: "requestIncludes",
        label: "After sending, step 3",
        default: "Includes your garment and access keyword to enter your private Listening Room.",
      },
      { key: "requestSentTitle", label: "After sending: heading", default: "Your request has been received" },
      { key: "requestSentText", label: "After sending, step 1", default: "If selected, you will receive an email with next steps." },
      { key: "requestBack", label: "After sending: link", default: "Back to the collection" },
      { key: "requestNameError", label: "Error: no name", default: "Please enter your name." },
      { key: "requestCityError", label: "Error: no city", default: "Please enter your city." },
      { key: "requestConsentError", label: "Error: box not ticked", default: "Please confirm this to send your request." },
      { key: "requestFailed", label: "Error: could not send", default: "Something went wrong — please try again." },
    ],
  },
  {
    title: "Listening Room entry",
    intro: "The page where owners type the entry word. The instruction above the field is set per garment (Collection → garment → Listening Room).",
    items: [
      { key: "gateLabel", label: "Field label", default: "Entry word" },
      { key: "gateButton", label: "Button", default: "Enter the room" },
      { key: "gateChecking", label: "Button while checking", default: "Checking…" },
      { key: "gateRetry", label: "Button after a wrong word", default: "Try again" },
      { key: "gateLocked", label: "When the room is locked", default: "Maximum attempts reached." },
      {
        key: "gateLockedWait",
        label: "When the room is locked: second line",
        default: "The room is locked; **try again in {minutes}.**",
        help: "{minutes} becomes the time left, e.g. “5 minutes”.",
      },
    ],
  },
  {
    title: "Listening Rooms",
    intro: "Shared by all ten rooms. The room names come from each garment’s title.",
    items: [
      { key: "roomStaircase", label: "Header: link to the Staircase", default: "The Staircase" },
      { key: "roomTouch", label: "Above the tape", default: "TOUCH THE TAPE" },
      { key: "roomCollection", label: "After “No. 01 /”", default: "DEPARTURES 1322" },
      { key: "roomExit", label: "Link at the bottom", default: "Exit to the Staircase" },
    ],
  },
  {
    title: "Room texts",
    intro: "The words set in each room’s collage. One line per line, as they break in the design.",
    items: [
      { key: "paperWallsLettering", label: "Big lettering", default: ["zvuk", "we live in walls"] },
      { key: "paperWallsVerse", label: "Verse", default: ["If I left yesterday,", "would today’s silence", "surprise you?"] },
      { key: "blueprintAbsence", label: "First line", default: "absence met" },
      { key: "blueprintWith", label: "Second line", default: "with" },
      { key: "blueprintIsolation", label: "Struck-through word", default: "isolation" },
      {
        key: "sunsetQuote",
        label: "Quote",
        default: ["‘Let us not falsify words and concepts.", "What is crooked cannot be straight,", "even if we say so a hundred times.’"],
      },
      {
        key: "comfortVerse",
        label: "Verse",
        default: ["Ritualistic simplicity.", "Testing life early.", "**Places designed to design us in return.**"],
      },
      { key: "comfortSmoke", label: "Small line", default: "…with smoke and a few bottles." },
      { key: "symmetricaVerse", label: "Verse", default: ["I TURN LEFT", "AND HERE I AM", "++AGAIN++"] },
      { key: "symmetricaReason", label: "Under the line", default: "line of reason" },
      {
        key: "aliensVerse",
        label: "Verse",
        default: ["Environmental mood-setting objects", "for a collective life that no longer exists."],
      },
      { key: "aliensAbstract", label: "Big word", default: "ABSTRACT" },
      { key: "aliensEnough", label: "After the big word", default: "ENOUGH" },
      { key: "aliensModern", label: "Second line", default: "TO FEEL MODERN" },
      { key: "formFunction", label: "Heading", default: ["FUNCTION", "PROJECTED", "ONTO LIVES"] },
      { key: "formOverlay", label: "Small text", default: ["Emotional life", "as an overlay."] },
      { key: "formConcrete", label: "Underlined text", default: ["Concrete", "planted", "in the ground."] },
      { key: "signaturesHear", label: "Small line", default: "Hear me out…" },
      { key: "signaturesMarking", label: "Heading", default: "MARK-MAKING" },
      { key: "signaturesRaw", label: "Under the heading", default: "RAW HAND AS THE MAIN TOOL" },
      { key: "signaturesSpeaking", label: "“speaking”", default: "speaking" },
      { key: "signaturesInk", label: "“in dripping ink”", default: "in dripping ink" },
      {
        key: "funkceVerse",
        label: "Verse",
        default: ["So you found what was there:", "life as an ordinary, everyday function…"],
      },
      { key: "funkceBold", label: "Bold line", default: "With just a couple million layers in between." },
      { key: "funkceDream", label: "Right-hand text", default: ["UNTIL YOUR NEXT", "UTOPIAN DREAM"] },
    ],
  },
  {
    title: "The Staircase",
    items: [
      { key: "staircaseBack", label: "Header: link back to the room", default: "Listening Room" },
      { key: "staircaseHeadingTop", label: "Heading, first word", default: "THE" },
      { key: "staircaseHeadingBottom", label: "Heading, second word", default: "STAIRCASE" },
      { key: "staircaseTagline", label: "Line under the heading", default: "READ & SHARE THOUGHTS **FREELY.**" },
      { key: "staircaseLeave", label: "Button to leave a mark", default: "+ leave your mark" },
      { key: "staircaseFormTitle", label: "Form heading", default: "Share your thoughts" },
      { key: "staircaseName", label: "Nickname field", default: "Nickname" },
      { key: "staircaseNamePlaceholder", label: "Nickname field: hint", default: "Mira" },
      { key: "staircaseCity", label: "City field", default: "City" },
      { key: "staircaseCityPlaceholder", label: "City field: hint", default: "London" },
      { key: "staircaseThought", label: "Thought field", default: "Thought" },
      { key: "staircaseThoughtPlaceholder", label: "Thought field: hint", default: "Impression, feeling, memory..." },
      {
        key: "staircasePrivacyNote",
        label: "Note above the button",
        default: "Your mark is public: everyone who owns a piece can read it. Use a nickname and don’t share personal details.",
      },
      { key: "staircasePrivacy", label: "Privacy link", default: "Privacy policy" },
      { key: "staircaseSubmit", label: "Send button", default: "Add to the wall" },
      { key: "staircaseReport", label: "Report link", default: "Report" },
      { key: "staircaseReported", label: "After reporting", default: "Reported — thank you" },
      { key: "staircaseReportConfirm", label: "Report: confirmation question", default: "Report this mark as spam or abusive? It will be reviewed." },
      { key: "staircaseNameError", label: "Error: no nickname", default: "Add a nickname." },
      { key: "staircaseCityError", label: "Error: no city", default: "Add your city." },
      { key: "staircaseTextError", label: "Error: no thought", default: "Write a thought first." },
      {
        key: "staircaseTooLong",
        label: "Error: thought too long",
        default: "Keep it under {max} characters.",
        help: "{max} becomes the limit (500).",
      },
      { key: "staircaseReportFailed", label: "Error: report not sent", default: "The report could not be sent — please try again later." },
      { key: "staircaseFailed", label: "Error: could not send", default: "Something went wrong — please try again." },
    ],
  },
] as const satisfies readonly Group[];

type AllItems = (typeof TEXT_GROUPS)[number]["items"][number];
export type TextKey = AllItems["key"];
/** Keys whose text is one entry per line. */
type LinesKey = Extract<AllItems, { default: readonly string[] }>["key"];

export type SiteTexts = { [K in TextKey]: K extends LinesKey ? string[] : string };

const ITEMS: readonly Item[] = TEXT_GROUPS.flatMap((g) => g.items as readonly Item[]);

export const DEFAULT_TEXTS = Object.fromEntries(
  ITEMS.map((i) => [i.key, Array.isArray(i.default) ? [...i.default] : i.default]),
) as SiteTexts;

/** The stored texts checked: known keys only, and the design's wording where a text is empty. */
export function normalizeTexts(v: unknown): SiteTexts {
  const o = v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  const clean = (s: unknown) => (typeof s === "string" ? s.trim().slice(0, 2000) : "");
  return Object.fromEntries(
    ITEMS.map((i) => {
      if (Array.isArray(i.default)) {
        const lines = Array.isArray(o[i.key]) ? (o[i.key] as unknown[]).map(clean).filter(Boolean).slice(0, 12) : [];
        return [i.key, lines.length ? lines : [...i.default]];
      }
      return [i.key, clean(o[i.key]) || i.default];
    }),
  ) as SiteTexts;
}

/** Where each text is edited in the admin panel, next to what it belongs to. */
export const TEXT_PLACES = {
  preloader: ["soundWord", "soundOn", "soundOff"],
  manifesto: ["manifestoLine1", "manifestoLine2"],
  departures: ["departuresTitle"],
  collection: ["collectionLabel", "collectionTitle", "collectionNote", "collectionNext"],
  stayConnected: ["stayName", "stayEmail", "stayMessage", "stayButton", "stayThanks", "stayNameError"],
  footer: ["footerLine", "footerPrivacy"],
  menu: ["menuOpen", "menuClose"],
  garmentPage: [
    "garmentBack",
    "garmentOf",
    "garmentCollection",
    "garmentPreviewNote",
    "garmentRequest",
    "garmentDetailsSoon",
    "garmentConcept",
    "garmentMusic",
    "garmentInside",
  ],
  requestForm: ITEMS.filter((i) => i.key.startsWith("request")).map((i) => i.key),
  roomEntry: ITEMS.filter((i) => i.key.startsWith("gate")).map((i) => i.key),
  room: ["roomStaircase", "roomTouch", "roomCollection", "roomExit"],
  staircase: ITEMS.filter((i) => i.key.startsWith("staircase")).map((i) => i.key),
} as Record<string, TextKey[]>;

/** The words set in each room's collage (the first room's verse is part of the room itself). */
export const COLLAGE_TEXTS: Record<Collage, TextKey[]> = {
  pelican: [],
  "paper-walls": ["paperWallsLettering", "paperWallsVerse"],
  blueprint: ["blueprintAbsence", "blueprintWith", "blueprintIsolation"],
  "soviet-sunset": ["sunsetQuote"],
  "stations-of-comfort": ["comfortVerse", "comfortSmoke"],
  symmetrica: ["symmetricaVerse", "symmetricaReason"],
  "aliens-and-herons": ["aliensVerse", "aliensAbstract", "aliensEnough", "aliensModern"],
  "philosophy-of-form": ["formFunction", "formOverlay", "formConcrete"],
  "the-signatures": ["signaturesHear", "signaturesMarking", "signaturesRaw", "signaturesSpeaking", "signaturesInk"],
  funkce: ["funkceVerse", "funkceBold", "funkceDream"],
};

/** A text's label, design wording and note, for the admin's fields. */
export const textItem = (key: TextKey) => ITEMS.find((i) => i.key === key)!;

/** Only the given texts (what one admin editor shows and saves). */
export const pickTexts = (texts: SiteTexts, keys: readonly TextKey[]) =>
  Object.fromEntries(keys.map((k) => [k, texts[k]])) as Partial<SiteTexts>;

/** Stored texts with an editor's changes laid over them (only known keys count). */
export const mergeTexts = (texts: SiteTexts, changes: unknown) =>
  changes && typeof changes === "object" && !Array.isArray(changes) ? normalizeTexts({ ...texts, ...changes }) : texts;
