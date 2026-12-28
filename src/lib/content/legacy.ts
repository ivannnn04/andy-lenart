import { createHash } from "node:crypto";
import { DEFAULT_CONTENT } from "./defaults";
import type { Garment, Privacy } from "./types";

type Raw = Record<string, unknown>;
const list = (v: unknown): Raw[] => (Array.isArray(v) ? v.filter((x): x is Raw => Boolean(x) && typeof x === "object") : []);
const key = (s: unknown) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "");

/**
 * Content saved before cards, garment pages and rooms became one garment
 * kept them in three lists (`collection`, `garments`, `rooms`). Folds them
 * into the built-in garments so nothing edited back then is lost; the
 * result is normalized by the caller and stored in the new shape on the
 * next save.
 */
export function fromLegacy(stored: Raw): unknown[] {
  const pages = list(stored.garments);
  const rooms = list(stored.rooms);
  const cards = list(stored.collection);
  const garments: Raw[] = DEFAULT_CONTENT.garments.map((g) => ({ ...g, room: { ...g.room } }));
  const find = (slug: unknown) => garments.find((g) => g.slug === slug);

  for (const p of pages) {
    const { slug } = p;
    const g = find(slug);
    if (g) Object.assign(g, p, { page: true, room: g.room });
    else garments.push({ ...p, page: true, room: { enabled: false } });
  }
  for (const r of rooms) {
    const { slug, garmentNo, titleLines, ...room } = r;
    void garmentNo;
    const g = find(slug);
    if (g) g.room = { ...(g.room as Raw), ...room, enabled: true };
    else garments.push({ ...(DEFAULT_CONTENT.garments[0] as Garment), slug, titleLines, page: false, room: { ...room, enabled: true } });
  }

  // Cards: match by the page they linked to, else by title; their order is the collection's order.
  const ordered: Raw[] = [];
  for (const c of cards) {
    const g =
      find(c.garmentSlug) ??
      garments.find((g) => [g.cardTitle, (g.titleLines as string[]).join(" ")].some((t) => t && key(t) === key(c.title)));
    if (!g || ordered.includes(g)) continue;
    Object.assign(g, {
      hidden: c.hidden,
      status: c.status ?? g.status,
      statusHref: c.statusHref,
      price: c.price || g.price,
      preview: c.preview ? { ...(g.preview as Raw), ...(c.preview as Raw) } : g.preview,
      cardImage: c.image,
      dimmed: c.dimmed,
      titleSize: c.titleSize,
      tagline: (g.page ? g.tagline : c.description) || g.tagline,
    });
    ordered.push(g);
  }
  return [...ordered, ...garments.filter((g) => !ordered.includes(g))];
}

/**
 * Lyrics the site once shipped with (a placeholder, the machine
 * transcriptions, then earlier timings of the corrected texts), by a hash
 * of the list. A garment saved while it still had them gets the current built-in lyrics; lyrics
 * edited in the admin are left alone.
 */
const REPLACED_LYRICS: Record<string, string[]> = {
  "born-by-the-pelican-sculpture": ["dc5c912c18a54791", "02bc606ab22dc7b7", "a24360cb8355d197", "2d17b6064f385197", "3c2dd6060f97c527"],
  "paper-walls": ["293f1758c3e06cbe", "453ab96fdce3f5c5", "8685fdebb79d7ca8", "c28a0f7a3ccda905", "c19db239f4197859", "31efde9178d7d3b0"],
  symmetrica: ["61db855a231e118c", "d38aa7bef152970b"],
  "aliens-and-herons": ["b5426c8af9574a42", "5dfc16333b6a61e1", "cf6a80fe53dcc050"],
  "soviet-sunset": ["cbe4a2d37bd6540d", "1f45cfe1f519f65c", "ecb8c1c2d1ac71b1", "24d1e3425ae7a159"],
  "stations-of-comfort": ["4496b8534a7fcd4a", "b22055092e71efff", "3af70522effced07", "6b3e5fce03d0350a", "f97b1917552e2283"],
  "philosophy-of-form": ["82f2566b848fef8b", "8d62605bf1cf95c7", "95bf2cc76d403c27", "f529c1012cb30254"],
  "the-blueprint": ["3fa5ab8731eea11d", "cc7fb1797af59b55"],
  "the-signatures": ["9aff5db6a3ab0c5f", "77da473e1df4bd26", "31daca72e6381096", "ea5774f3ee632494", "f8ebdebf3dd0a5ac", "6a166301462d1556", "9382f73db7f92327", "12bfa9822147617b", "4dcc69296691369d", "455992ebce561bbe", "9fc3dfddaa53b3d4"],
  funkce: ["6bf97d67526de514", "d8f936445835245c", "7977832bf5acc8c5", "d98f97eaad22db64", "b124288f523a139c", "15450c980c1d0f51", "731c38bc226b2268"],
};

function withCurrentLyrics(garment: Garment): Garment {
  const old = REPLACED_LYRICS[garment.slug];
  if (!old?.includes(createHash("sha256").update(JSON.stringify(garment.room.lyrics)).digest("hex").slice(0, 16)))
    return garment;
  const lyrics = DEFAULT_CONTENT.garments.find((g) => g.slug === garment.slug)?.room.lyrics ?? garment.room.lyrics;
  return { ...garment, room: { ...garment.room, lyrics } };
}

/** Prices the site once shipped with: a garment still saved with one shows the current built-in price. */
const REPLACED_PRICES: Record<string, string[]> = {
  "born-by-the-pelican-sculpture": ["£1,500"],
};

function withCurrentPrice(garment: Garment): Garment {
  if (!REPLACED_PRICES[garment.slug]?.includes(garment.price)) return garment;
  const price = DEFAULT_CONTENT.garments.find((g) => g.slug === garment.slug)?.price;
  return price ? { ...garment, price } : garment;
}

/** Galleries the site once shipped with, by their photos in order. */
const REPLACED_GALLERIES: Record<string, string[]> = {
  "born-by-the-pelican-sculpture": [
    "/images/garment-01.webp",
    "/images/garment-01-2.webp",
    "/images/garment-01-3.webp",
    "/images/garment-01-4.webp",
    "/images/garment-01-5.webp",
  ],
};

function withCurrentGallery(garment: Garment): Garment {
  const old = REPLACED_GALLERIES[garment.slug];
  if (!old || garment.gallery.map((i) => i.src).join() !== old.join()) return garment;
  const fresh = DEFAULT_CONTENT.garments.find((g) => g.slug === garment.slug);
  if (!fresh) return garment;
  // The photo beside the request form stays the same photo.
  const requestSrc = garment.gallery[garment.requestPhoto]?.src;
  const requestPhoto = fresh.gallery.findIndex((i) => i.src === requestSrc);
  return { ...garment, gallery: fresh.gallery, requestPhoto: requestPhoto < 0 ? fresh.requestPhoto : requestPhoto };
}

/** Photos re-exported from Figma at high resolution as WebP; the PNGs are gone. */
const REPLACED_PNGS = new Set([
  "room-photo-road",
  "room-photo-sledges",
  "room-photo-tortoise",
  "room-photo-pelican",
  "room-02-photo-paper-walls",
  "room-02-photo-decanter",
  "room-02-photo-sofa",
  "room-03-photo-family",
  "room-03-photo-tv",
  "room-03-photo-kitchen",
  "room-04-photo-square",
  "room-04-photo-protest",
  "room-05-photo-tower",
  "room-05-photo-bench",
  "room-05-photo-sculpture",
  "room-05-photo-doorway",
  "room-05-photo-fruit",
  "room-06-photo-blocks",
  "room-06-photo-tower",
  "room-06-photo-terraces",
  "room-07-photo-hand",
  "room-07-photo-sculpture",
  "room-08-photo-shadows",
  "room-08-photo-vase",
  "room-09-graffiti",
  "room-09-photo-flats",
  "room-10-photo-building",
  "room-10-photo-flats",
  "room-10-photo-bird",
  "room-10-photo-family",
]);

const currentFile = <T extends { src?: string }>(image: T): T => {
  const name = image.src?.match(/^\/images\/(.+)\.png$/)?.[1];
  return name && REPLACED_PNGS.has(name) ? { ...image, src: `/images/${name}.webp` } : image;
};

/**
 * Room photos beside the entry form that now show the copy from the room
 * itself: room 10's family, with the white lines over their faces.
 */
const CENSORED_PHOTOS: Record<string, { src: string; alt: string }> = {
  "/images/room-10-photo-family.webp": {
    src: "/images/room-10-photo-family-d.webp",
    alt: "Faded colour photo of a family around a coffee table with bottles and fruit, white lines drawn over their faces",
  },
};

const censoredPhoto = <T extends { src?: string; alt?: string }>(image: T): T => {
  const to = image.src ? CENSORED_PHOTOS[image.src] : undefined;
  return to ? { ...image, ...to } : image;
};

function withCurrentFiles(garment: Garment): Garment {
  return {
    ...garment,
    cardImage: garment.cardImage && currentFile(garment.cardImage),
    gallery: garment.gallery.map(currentFile),
    concept: { ...garment.concept, image: currentFile(garment.concept.image) },
    inside: { ...garment.inside, image: currentFile(garment.inside.image) },
    room: { ...garment.room, photo: garment.room.photo && censoredPhoto(currentFile(garment.room.photo)) },
  };
}

/** "Inside this garment" was an empty placeholder; it now shows a blurred glimpse of the room. */
function withRoomGlimpse(garment: Garment): Garment {
  if (garment.inside.image.src) return garment;
  const image = DEFAULT_CONTENT.garments.find((g) => g.slug === garment.slug)?.inside.image;
  return image?.src ? { ...garment, inside: { ...garment.inside, image } } : garment;
}

/** Built-in content that has since been corrected, brought up to date in a saved garment. */
/** The first room's printed verse as it once shipped (before it followed the design: "fragments of us"). */
const REPLACED_VERSES: Record<string, string[][]> = {
  "born-by-the-pelican-sculpture": [
    [
      "I look for truth in the early 2000s.",
      "I look for reimagined fragments of me,",
      "and the rest of you, in the simplicity of early technology.",
      "I pull the white noise closer to me, hoping it will take me along.",
    ],
  ],
};

function withCurrentVerse(garment: Garment): Garment {
  const old = REPLACED_VERSES[garment.slug];
  if (!old?.some((v) => v.join("\n") === garment.room.verse.join("\n"))) return garment;
  const verse = DEFAULT_CONTENT.garments.find((g) => g.slug === garment.slug)?.room.verse;
  return verse ? { ...garment, room: { ...garment.room, verse } } : garment;
}

/**
 * The first concept paragraph as it once shipped, before the phone design
 * underlined its words (++return++, ++depart++, ++reach++).
 */
const REPLACED_CONCEPT: Record<string, string> = {
  "born-by-the-pelican-sculpture":
    "To return is always, in some way, to depart. We carry the concept of home like a subtle, persistent weight. Opening this collection, the first piece explores our pull towards places we can no longer reach, and why certain environments, objects, and felt stillness hold onto us even after we’ve let go.",
};

function withCurrentConcept(garment: Garment): Garment {
  const [first, ...rest] = garment.concept.paragraphs;
  if (!first || REPLACED_CONCEPT[garment.slug] !== first) return garment;
  const current = DEFAULT_CONTENT.garments.find((g) => g.slug === garment.slug)?.concept.paragraphs[0];
  return current ? { ...garment, concept: { ...garment.concept, paragraphs: [current, ...rest] } } : garment;
}

/**
 * Lyric lines since retimed to the voice, with every [start, end] they once
 * shipped with (end null: none). A saved line still on one of those built-in
 * timings takes the current one, line by line, so the new timing arrives even
 * when the saved list as a whole matches no known version. A line whose time
 * was changed in the admin is left alone.
 */
const RETIMED_LINES: Record<string, Record<string, [number, number | null][]>> = {
  "born-by-the-pelican-sculpture": {
    "And you might have been right all along": [[198.9, 200.89], [198.9, 201.25], [198.9, 201.38], [198.9, null]],
    "A možná jsi měl celou dobu pravdu": [[202.88, 204.35], [202.4, 204.35], [202.52, 205.03], [202.52, null]],
    "I am guiding you home": [[159.41, 162.69], [159.41, null]],
    "Já vedu tě domů": [[162.9, null]],
    "Where the world is open": [[165.17, 168.45], [165.17, null]],
    "Kde svět je otevřen": [[168.6, null]],
    "There are four walls": [[171.96, 174.2], [171.96, null]],
    "Jsou tam čtyři stěny": [[174.2, 176.67], [174.2, null]],
    "Where you will find": [[177.24, 179.52], [177.24, null]],
    "Kde najdeš": [[179.8, null]],
    "Your endless time": [[183, 185], [183, null]],
    "Tvůj nekonečný čas": [[185, 187], [185, null]],
    "In one moment": [[187, 189.2], [187, null]],
    "V jednom momentu": [[189.2, null]],
    "The one you never believed was yours": [[191.6, 195.23], [191.6, null]],
    "Ten, co jsi nikdy nevěřil, že ti patřil": [[195.5, null]],
    "Vytvořeni z betonu,": [[57.33, null]],
    "nevinnost uzavřena v blocích.": [[60.31, null]],
    "The cave that held you at your arrival.": [[70.68, null]],
    "The one you aimed for when falling endlessly,": [[76.18, null]],
    "coming back persistently.": [[82.77, null]],
    "Recognition and the weight of places.": [[87.28, null]],
    "Život vás všech": [[95.03, null]],
    "v částech nás samých.": [[97.56, null]],
    "V kruzích.": [[100.72, null]],
    "The circles of livelihood": [[108.6, null]],
    "nad námi proudí.": [[111.38, null]],
    "S životem v rukou,": [[114.39, null]],
    "we are reaching for unity.": [[116.88, null]],
    "Lying in squares made out of concrete.": [[120.37, null]],
    "You are feeling the warmth of your own echo.": [[127.86, null]],
    "Tváře, co tě zformovaly.": [[132.88, null]],
    "My endless mirrors that could not feel more distant.": [[136.88, null]],
    "Yet it is me, it is us.": [[141.59, null]],
  },
  "paper-walls": {
    "the sound of your crying,": [[75.93, 77.05], [76.34, null]],
    "Sdíleni se stěnami.": [[26.77, 27.94], [26.77, null]],
    "My life overlapping with yours.": [[30.04, 34.6], [30.04, null]],
    "Your life travels so far,": [[39.6, 41.79], [39.6, null]],
    "I can hear its story.": [[42.87, null]],
    "Whilst apart…": [[64.5, 70.9], [64.5, null]],
    "The sound of your laugh,": [[71.48, 73.57], [71.48, null]],
    "the sound of your exchange.": [[79.16, 82.37], [79.16, null]],
    "…and you always trusting them.": [[128.21, 132.99], [128.21, null]],
    "And when the sun touches the concrete walls,": [[138.64, 143.36], [138.64, null]],
    "you know it’s the morning.": [[143.76, 147.91], [143.76, null]],
    "About you, with you whilst apart.": [[58.8, null]],
    "The beautiful dance of voices.": [[34.9, null]],
    "Spojeni linkami zvuku,": [[48.08, null]],
    "zamotáni v pavučině osudů druhých.": [[52.02, null]],
    "Kde můj život začíná a kde končí tvůj.": [[84.37, null]],
    "Where my life ends and yours begins.": [[88.95, null]],
    "Cizinci vesmíru,": [[94, null]],
    "sousedé lidstva.": [[95.8, null]],
    "Šum mého života.": [[99.64, null]],
    "Your eyes reflecting in my window.": [[104.18, null]],
    "Transparent walls holding your hopes.": [[110.23, null]],
    "Every layer with every little story": [[116.28, null]],
    "and you always trusting them…": [[121.78, null]],
  },
  "the-blueprint": {
    "The music played, the dance began,": [[134.45, 140.9], [136.84, 142.2], [134.45, 140.45]],
    "The iron grip, the lack of choice,": [[171, 177.2], [171.5, 179.4], [171, 177.65]],
    "The hidden voices, the silenced noise.": [[177.35, 183.5], [179.91, 183.45], [177.65, 183.5]],
    "Community, joyous land,": [[141, 146.2], [142.7, 147.5], [141.64, 146.2]],
    "Dívají-li se však nepředpojatýma očima,": [[24.36, 27.42]],
    "nenaleznou stopy po nezaměstnanosti,": [[27.42, 30.25]],
    "podvyživených dětech či beznadějném stáří.": [[30.3, 33.08]],
    "The culture rich, the spirit high,": [[148.04, 153.04], [146.3, 152.3]],
    "A chance to forget about asking why.": [[153.57, 159], [152.5, 158.6]],
    "But deep within, the truth did hide,": [[159.5, 165.2], [159, 164.8]],
    "The cost of progress, the loss of pride,": [[165.7, 171.2], [164.95, 170.8]],
    "…růžový oblak kouře zrozen z našich hodnot.": [[213.86, 218.61]],
    "The beauty of life stored in the idea of living.": [[219.8, 227]],
    "And the laughter of all of us": [[233.67, 237.26]],
    "with the hope in our hearts carried us through.": [[237.26, 243.09]],
    "Nekonečná naděje a nekonečná láska.": [[243.35, 253.84]],
    "Materiál změny.": [[258.29, 261.5]],
    "Ta látka, co hýbe světem.": [[262.3, 269.43]],
  },
  "soviet-sunset": {
    "on the other side,": [[87.06, 88.45], [87.06, null]],
    "frozen in patterns.": [[111.67, 114.85], [111.67, null]],
    "ve slibech a naději.": [[134.64, 135.94], [134.64, null]],
    "Ve slibech a naději.": [[141.5, null], [174.1, 180.6]],
    "Použitím věžových domů": [[160.66, 163.35], [160.66, null]],
    "ztratilo sídliště uniformní vzhled, stalo se vzdušnějším": [[163.35, 167.45], [163.35, null]],
    "a otevřelo pohled do krajiny.": [[167.45, 171.78], [167.45, null]],
    "Ve slibech a naději.#2": [[175.19, 179.17], [175.19, null], [183.1, 188.9]],
    "Ve slibech a naději.#3": [[183.09, 188.29], [183.09, null], [190.9, 196.3]],
    "Ve slibech a naději.#4": [[191.03, 196.03], [191.03, null], [213.2, 217.6]],
    "Ve slibech a naději…": [[196.66, 199.3], [196.66, null], [196.9, 203.5]],
    "…a naději.": [[209.46, 210.72], [209.46, null], [205.2, 212.3]],
    "...a naděj.": [[197, 200.6], [197, null]],
    "Architektonická tvorba není nikdy plně svobodná,": [[47.54, null]],
    "je to tvorba kolektivní.": [[54.42, null]],
    "Standing": [[81.2, null]],
    "Frozen in moments,": [[103.35, null]],
    "Vždy byli jsme spolu,": [[120.85, null]],
    "v řadách,": [[128.53, null]],
  },
  "stations-of-comfort": {
    "otisk nás všech.": [[67.67, 69.67], [67.67, null]],
    "Melodie vstupu a odchodu.": [[37.97, 40.35], [37.97, null]],
    "finding symbols of your trust.": [[108.5, 113.2], [108.5, 113.47], [108.5, null]],
    "Místo ztvárněno jen pro nás,": [[113.3, 116.3], [113.3, 118], [116.34, 119.17], [116.34, null]],
    "čas setkání znovu a zas,": [[117.9, 120.9], [118.3, 123.71], [121.11, 123.71], [121.11, null]],
    "bound to the rituals,": [[122.2, 124.6], [124.88, 127.9], [124.88, null]],
    "we are bound to the rituals.": [[124.88, 129], [127.9, 130.69], [127.9, null]],
    "the years that passed,": [[173.68, 176.42], [145.46, null]],
    "Through changing times,#2": [[186, 189.95], [155.3, null]],
    "the years that passed,#2": [[190.45, 195], [160.28, null]],
    "In the shadows of long night,": [[95.44, 97.15], [95.44, null]],
    "glass bottles following your path,": [[101.3, 104.13], [101.3, null]],
    "Through changing times,": [[140.98, 143.36], [140.98, null]],
    "I am the temple with the neon signs.": [[151.03, null]],
    "I am the temple with the neon signs.#2": [[163.44, null]],
    "Your beloved objects on display.": [[7.12, null]],
    "Čas a naše léta vystavena ve vitrínách.": [[11.86, null]],
    "The space of sweetness,": [[18.87, null]],
    "the streets with stations of comfort.": [[21.33, null]],
    "Roses with sounds, my faded colours.": [[26.61, null]],
    "Noc provází ty zvuky zvonku.": [[32.82, null]],
    "The melody of entering and leaving.": [[43.38, null]],
    "Vypili jsme příliš mnoho času": [[50.07, null]],
    "nad sklenicí života.": [[55.67, null]],
    "Vůně starých budov,": [[60.92, null]],
    "We’ve drunk too much time": [[72.79, null]],
    "over the glass of life.": [[79.44, null]],
    "The smell of old buildings,": [[85.04, null]],
    "the imprint of all of us.": [[91.51, null]],
    "between walls, between us,": [[104.53, null]],
  },
  "aliens-and-herons": {
    "…your windows.": [[199.9, 200.9], [199.6, null]],
    "engraved in the familiarity of stone.": [[123.38, 128], [123.38, null]],
    "like the last day I saw you.": [[138.71, null]],
    "falling to the ground.": [[155.99, 157.51], [155.99, null]],
    "Němá tvář s anonymní tváří,": [[171.38, 175.4], [171.38, null]],
    "showing a fragile face in solidity.": [[175.4, 180.58], [175.4, null]],
    "Placed in stillness, surrounding blocks and land,": [[181.56, 185.73], [181.56, null]],
    "our monumental art.": [[186.6, null]],
    "With roots, facing blocks and your windows…": [[192.9, 198.63], [192.9, null]],
    "Creating imagery,": [[90.45, null]],
    "I am leaving your silhouette.": [[95.4, null]],
    "In the black and white tone,": [[100.72, null]],
    "I am exposing all light.": [[105.75, null]],
    "V náručí včerejších dnů,": [[110.61, null]],
    "bez pohybu,": [[113.27, null]],
    "duch doby.": [[115.86, null]],
    "V sochařské expresi,": [[118.2, null]],
    "I see my days": [[120.79, null]],
    "In the crystal form,": [[133.46, null]],
    "Zvuk ticha odráží se,": [[143.44, null]],
    "na zem klesá.": [[148.6, null]],
    "The sound of silence echoes,": [[151.06, null]],
    "Objekty kamene,": [[163.76, null]],
    "tvar dětství,": [[166.68, null]],
    "space to hide.": [[168.79, null]],
  },
  "philosophy-of-form": {
    "město z panelu.": [[50.9, 52.87], [50.9, null]],
    "with voices in the mirror line.": [[106.1, 108.29], [106.1, null]],
    "linear perfection.": [[116.88, 119.3], [116.88, null]],
    "In the space of design": [[119.3, 122.02], [119.3, null]],
    "lies a system where visions escape.": [[125, 131.3], [125, 127.52], [125, null]],
    "The multifaceted tapestry of urban existence.#2": [[181.81, 185.86], [181.81, null]],
    "Since two shapes cannot be the same, nor two objects equal,": [[197.08, 202.14], [197.08, null], [196.85, 202.1]],
    "concepts such as shape and number have to belong to a realm": [[202.14, 207.29], [202.14, null], [202.14, 206.1]],
    "beyond sense and experience.": [[207.29, 209.66], [207.29, null], [206.2, 209.1]],
    "The realm of forms and ideas.": [[210.48, 213.22], [210.48, null], [209.2, 213.4]],
    "Curves and angles, harmonious in sight,": [[128.56, 133.83], [128.56, null]],
    "creating symphony of form and light.": [[134.55, 143.14], [134.55, null]],
    "Walking between ideas,": [[8.6, null]],
    "unraveling the narratives of urban life.": [[13.36, null]],
    "The formation and transformation of communities.": [[22.55, null]],
    "The multifaceted tapestry of urban existence.": [[39.54, null]],
    "Roste mu pod rukama veliká stavebnice,": [[47.96, null]],
    "Aby si tu děti mohly hrát na trávníku": [[53.27, null]],
    "a aby se sem vešlo slunce.": [[57.4, null]],
    "I am making space for the sun to fit into my concrete jungle.": [[73.04, null]],
    "For the kids to play on the green grass,": [[77.58, null]],
    "for me to build a city of panels.": [[81.84, null]],
    "Symmetric fate with lively structure,": [[98.29, null]],
    "With connection,": [[110.32, null]],
    "where principles take shape,": [[122.61, null]],
    "Unraveling the narratives of urban life.": [[158.07, null], [13.36, null]],
    "The formation and transformation of communities.#2": [[167.8, null]],
  },
  funkce: {
    "Šedá plocha, popsaná slovy.": [[51.03, 54.5], [51.03, null]],
    "A different angle,": [[54.5, 57.03], [54.5, null]],
    "inner knowing.": [[57.52, 60.2], [57.52, null]],
    "I am walking through the hall of new visions, one wall.": [[60.2, 66.53], [60.2, null]],
    "Study of language and its principle,": [[68.02, 71.52], [68.02, null]],
    "your functional grace.": [[82.6, 85.8], [82.6, null], [83.2, 85.95]],
    "your functional grace.#2": [[86, 89.4], [87.15, 90.7]],
    "what works never needs questions.": [[97.5, 102.1], [97.5, 102.6], [102.9, 108], [93.8, 98.9], [91.5, null], [97.7, 99.6], [97.7, null]],
    "Never needs questions.": [[102.3, 105.9], [103, 106.6], [108.4, 112], [99.2, 102.6], [99.22, null], [99.85, 101.8], [99.85, null]],
    "Funkcionalisté ve svém úsilí přivést na svět": [[120.6, null]],
    "moderní výtvarnou řeč odpovídající nové době": [[123.6, null]],
    "Bylo to jméno pro metodu, která měla přivést designéra": [[138.52, 141.9], [138.52, null]],
    "k oněm skrytým inherentním formám.": [[141.9, null]],
    "Jinými slovy, funkcionalisté neplédovali pro funkční metodu": [[143.67, 147.47], [143.67, null]],
    "kvůli tomu, že měli na mysli lepší fungování budov": [[147.47, 150.85], [147.47, null]],
    "a tím dobro uživatelů,": [[150.85, 153.12], [150.85, null]],
    "nýbrž kvůli tomu, že měli na mysli novou výtvarnou řeč,": [[153.36, 157.82], [153.36, null]],
    "která měla touto metodou vzniknout.": [[157.82, 159.91], [157.82, null]],
    "Never needs questions,": [[99.2, 102.6], [89.6, 93.4], [88, null], [93.8, 97.2], [93.8, null]],
    "In the utilitarian landscape,": [[8.02, null]],
    "we quietly observe our purpose.": [[12.5, null]],
    "The purpose of material,": [[16.85, null]],
    "rytmus proměněn ve funkci.": [[21.36, null]],
    "Beauty, an old principle of naivety.": [[25.68, null]],
    "Offering simplicity,": [[33.78, null]],
    "we have built a modern universe.": [[38.07, null]],
    "A modern universe.": [[46.74, null]],
    "it’s a novelty, visual miracle.": [[72.5, null]],
    "It’s a way to behave in a space,": [[76.79, null], [76.79, 82.37]],
    "vycházeli z teze své doktríny.": [[127.03, null]],
    "Totiž že ony nové formy se skrývají ve funkčních úkolech.": [[129.56, null]],
    "Tak je také třeba rozumět termínu funkcionalismus.": [[134.1, null]],
  },
  "the-signatures": {
    "After all, this is the land of my people.#2": [[137, 142.54], [138.4, 142.54], [138.4, null]],
    "Já stojím v čase, který stéká jako chvíle.#3": [[142.54, 146.17], [142.54, null]],
    "onto the messages that I will always write for you to find.#2": [[131.64, 138.4], [130.77, 138.4], [130.77, null]],
    "The nights are witnessing the imprint of my mind,#2": [[125.7, 129.89], [125.7, null]],
    "I am the voice of the city, can you feel?": [[75.57, 83.11], [75.57, null]],
    "With endless canvas, my being seems so real.": [[68.4, 73.38], [68.4, null]],
    "After all, this is the land of my people.": [[58.75, 63.6], [59.6, 63.6], [59.6, null]],
    "Já stojím v čase, který stéká jako chvíle.": [[63.6, null]],
    "The nights are witnessing the imprint of my mind,": [[47.3, 51.65], [47.3, null]],
    "onto the messages that I will always write for you to find.": [[53.36, 59.6], [53.36, null]],
    "Já stojím v čase, který stéká jako chvíle.#2": [[97.62, null]],
    "Stopy slova v mlze, ty zrcadlí mé cíle.": [[104.95, 107.19], [104.95, null]],
    "Samostatný život svůj.": [[9.65, null]],
    "Vznikám tam, kde prázdnota se jeví.": [[11.8, null]],
    "I am my own system breaking yours.": [[16.79, null]],
    "Given clues, I divide streets from greyness.": [[21.59, null]],
    "Tvé město, má mapa.": [[26.52, null]],
    "Lyricky v konfliktu,": [[28.92, null]],
    "jazykem nepoznaným.": [[31.28, null]],
    "I arise where the void appears.": [[34, null]],
    "I paint the world the way I see it,": [[41.17, null]],
    "my art is in my voice, can you hear it?": [[43.5, null]],
    "Ve stěnách ticha zachytíš odstín noci,": [[107.19, null]],
    "srdce mi bije s nocí,": [[111.35, null]],
    "stavíš svět na půdorysu moci.": [[114.64, null]],
    "I paint the world the way I see it,#2": [[119.54, null]],
    "my art is in my voice, can you hear it?#2": [[121.9, null]],
    "With endless canvas, my being seems so real.#2": [[146.39, null]],
    "I am the voice of the city, can you feel?#2": [[153.94, null]],
  },
};

const near = (a: number, b: number) => Math.abs(a - b) < 0.005;

/** Each line's key in RETIMED_LINES: its text, with "#2", "#3"… on repeats of the same text (in time order). */
function lineKeys(lines: { text: string }[]) {
  const seen = new Map<string, number>();
  return lines.map(({ text }) => {
    const n = (seen.get(text) ?? 0) + 1;
    seen.set(text, n);
    return n > 1 ? `${text}#${n}` : text;
  });
}

/**
 * Lines since split in two, with every [start, end] the whole line once
 * shipped with: a saved line still on one of them becomes the current pair.
 * The same words typed as one line with a pause in them ("We witness...time
 * passing.") are split whatever their timing: that is the split asked for;
 * so is a line marked `always`.
 */
const SPLIT_LINES: Record<string, Record<string, { was: [number, number | null][]; into: string[]; always?: true }>> = {
  "soviet-sunset": {
    "We witness time passing.": {
      was: [[91.86, 93.12], [91.86, null], [91.85, 96.5]],
      into: ["We witness…", "…time passing."],
    },
  },
  // Asked for as two lines, so split whatever timing it was saved with.
  funkce: {
    "what works never needs questions.": {
      was: [],
      into: ["what works", "never needs questions."],
      always: true,
    },
  },
};

/** The words alone: no dots, ellipses, spaces or case. */
const bareWords = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** The split entry for a line: the original text on a built-in timing, or the same words with a pause typed in. */
function splitFor(split: (typeof SPLIT_LINES)[string], line: { text: string; time: number; end?: number }) {
  const exact = split[line.text];
  if (exact) return exact.always || onBuiltIn(line, exact.was) ? exact : undefined;
  return Object.entries(split).find(([text]) => bareWords(text) === bareWords(line.text) && /\.\.|…/.test(line.text))?.[1];
}

/**
 * Word times the site once shipped with: a saved line still carrying one of
 * these (saved after it was shown, not tapped anew) takes the current times.
 */
const RETIMED_WORDS: Record<string, Record<string, number[][]>> = {
  funkce: { "never needs questions.": [[97.4, 98.7, 99]] },
};

const onBuiltInWords = (slug: string, line: { text: string; words?: number[] }) =>
  (RETIMED_WORDS[slug]?.[line.text] ?? []).some(
    (was) => was.length === line.words?.length && was.every((t, k) => near(t, line.words![k])),
  );

/** The line still has one of the timings the site once shipped with. */
const onBuiltIn = (line: { time: number; end?: number }, was: [number, number | null][]) =>
  was.some(([t, e]) => near(t, line.time) && (e === null ? line.end === undefined : line.end !== undefined && near(e, line.end)));

function withCurrentLineTimes(garment: Garment): Garment {
  const retimed = RETIMED_LINES[garment.slug] ?? {};
  const split = SPLIT_LINES[garment.slug] ?? {};
  const current = DEFAULT_CONTENT.garments.find((g) => g.slug === garment.slug)?.room.lyrics ?? [];
  const currentKeys = lineKeys(current);
  const now = new Map(current.map((l, i) => [currentKeys[i], l]));
  const keys = lineKeys(garment.room.lyrics);
  let changed = false;
  const lyrics = garment.room.lyrics.flatMap((line, i) => {
    const parts = splitFor(split, line);
    if (parts) {
      const into = current.filter((l) => parts.into.includes(l.text));
      if (into.length === parts.into.length) {
        changed = true;
        return into;
      }
    }
    const next = now.get(keys[i]);
    if (next && line.words?.length && onBuiltInWords(garment.slug, line)) {
      changed = true;
      return [next];
    }
    const was = retimed[keys[i]];
    if (!was || !next || line.words?.length || !onBuiltIn(line, was)) return [line];
    changed = true;
    return [next];
  });
  if (!changed) return garment;
  return { ...garment, room: { ...garment.room, lyrics: [...lyrics].sort((a, b) => a.time - b.time) } };
}

/**
 * Closing passages once saved with timings that run behind the voice: when a
 * saved room still has every one of these lines (text and start time, as the
 * admin shows them, or the words alone), its lines from the first of them on
 * become the built-in ones from `from` (seconds) on, measured from the track.
 * With `only`, the saved lines from `from` on must be exactly these. (Room 4 ends on
 * "...a naděj." at 3:17, lit in a second, as asked.)
 */
const REPLACED_TAILS: Record<string, { lines: [number | null, string][]; from: number; only?: boolean }[]> = {
  "soviet-sunset": [
    {
      lines: [
        [175.19, "Ve slibech a naději."],
        [183.09, "Ve slibech a naději."],
        [191.03, "Ve slibech a naději."],
        [196.46, "…a naději."],
      ],
      from: 173,
    },
  ],
  // The closing chorus, sung four times (2:48–3:23), once saved as two.
  "stations-of-comfort": [
    {
      lines: [
        [null, "Through changing times,"],
        [null, "the years that passed,"],
        [null, "I am the temple with the neon signs."],
        [null, "Through changing times,"],
        [null, "the years that passed,"],
        [null, "I am the temple with the neon signs."],
      ],
      from: 165,
      only: true,
    },
  ],
};

function withCurrentTail(garment: Garment): Garment {
  const saved = garment.room.lyrics;
  const plain = (text: string) => text.replace(/\.\.\./g, "…").trim();
  for (const tail of REPLACED_TAILS[garment.slug] ?? []) {
    // A line without a time matches by its words alone; `only`: the saved
    // passage is exactly these lines, in order (from `from` on).
    const has = tail.only
      ? (() => {
          const rest = saved.filter((l) => l.time >= tail.from);
          return rest.length === tail.lines.length && rest.every((l, i) => plain(l.text) === tail.lines[i][1]);
        })()
      : tail.lines.every(([t, text]) => saved.some((l) => (t === null || Math.abs(l.time - t) < 0.01) && plain(l.text) === text));
    if (!has) continue;
    const current = DEFAULT_CONTENT.garments.find((g) => g.slug === garment.slug)?.room.lyrics ?? [];
    const first = tail.only ? tail.from : (tail.lines[0][0] ?? tail.from) - 0.01;
    const lyrics = [...saved.filter((l) => l.time < first), ...current.filter((l) => l.time >= tail.from)];
    return { ...garment, room: { ...garment.room, lyrics } };
  }
  return garment;
}

/**
 * A garment saved before the home-page preview switch existed takes the
 * built-in choice (on for the released piece and the next release, off for
 * the rest); a garment that isn't built in plays it once its page is out.
 */
function withPreviewOnHome(garment: Garment): Garment {
  if (garment.previewOnHome !== undefined) return garment;
  const builtIn = DEFAULT_CONTENT.garments.find((g) => g.slug === garment.slug)?.previewOnHome;
  return { ...garment, previewOnHome: builtIn ?? garment.page };
}

export const withCurrentDefaults = (garment: Garment) =>
  withPreviewOnHome(withCurrentConcept(
    withCurrentVerse(withRoomGlimpse(withCurrentFiles(withCurrentGallery(withCurrentPrice(withCurrentTail(withCurrentLineTimes(withCurrentLyrics(garment)))))))),
  ));

/** The order the collection once shipped in, before it followed the album. */
const REPLACED_ORDER = [
  "born-by-the-pelican-sculpture",
  "paper-walls",
  "symmetrica",
  "aliens-and-herons",
  "the-blueprint",
  "soviet-sunset",
  "stations-of-comfort",
  "philosophy-of-form",
  "the-signatures",
  "funkce",
];

/**
 * A collection still saved in that old built-in order takes the album
 * order, with the numbers and faded cards that go with it. An order
 * changed in the admin is left alone.
 */
export function withCurrentOrder(garments: Garment[]): Garment[] {
  if (garments.map((g) => g.slug).join() !== REPLACED_ORDER.join()) return garments;
  const at = (slug: string) => DEFAULT_CONTENT.garments.findIndex((g) => g.slug === slug);
  if (garments.some((g) => at(g.slug) < 0)) return garments;
  const oldDimmed = garments.map((g) => Boolean(g.dimmed)).join();
  const builtInDimmed = REPLACED_ORDER.map((_, i) => i >= 4).join();
  return [...garments]
    .sort((a, b) => at(a.slug) - at(b.slug))
    .map((g, i) => {
      const old = REPLACED_ORDER.indexOf(g.slug);
      const fresh = DEFAULT_CONTENT.garments[i];
      return {
        ...g,
        // Only numbers and fading that were still the built-in ones move.
        no: g.no === String(old + 1).padStart(2, "0") ? fresh.no : g.no,
        dimmed: oldDimmed === builtInDimmed ? fresh.dimmed : g.dimmed,
      };
    });
}

/**
 * Privacy texts the site once shipped with (the draft with placeholders, then
 * the text before the Staircase note and Supabase, then before reports), by a
 * hash of the body.
 */
const REPLACED_PRIVACY = ["62c5a3e88b4889e7", "5f7425945bf1fac7", "d5d05cc9e338727f", "a0af8f747ab80ac7"];
/** Dates those texts carried. */
const REPLACED_PRIVACY_DATES = ["[DATE]", "5 November 2026"];

/** A privacy policy saved while it was still the built-in draft gets the current built-in text; edits are left alone. */
export function withCurrentPrivacy(privacy: Privacy): Privacy {
  const hash = createHash("sha256").update(privacy.body).digest("hex").slice(0, 16);
  if (!REPLACED_PRIVACY.includes(hash)) return privacy;
  return {
    ...privacy,
    body: DEFAULT_CONTENT.privacy.body,
    updated: REPLACED_PRIVACY_DATES.includes(privacy.updated) ? DEFAULT_CONTENT.privacy.updated : privacy.updated,
  };
}

/**
 * The site title and description as they once shipped ("— Departures 1322"):
 * saved settings still carrying them get the current ones (the brand name
 * alone, Andy's description). Wording changed in the admin is left alone.
 */
const REPLACED_SITE_TITLES = ["Andy Lenárt — Departures 1322"];
const REPLACED_SITE_DESCRIPTIONS = [
  "Departures 1322, Collection 01 by Andy Lenárt: 10 designs, 10 tracks. Every garment holds a world of sound.",
];

export function withCurrentSiteMeta<T extends { siteTitle: string; siteDescription: string }>(settings: T): T {
  const title = REPLACED_SITE_TITLES.includes(settings.siteTitle.trim());
  const description = REPLACED_SITE_DESCRIPTIONS.includes(settings.siteDescription.trim());
  if (!title && !description) return settings;
  return {
    ...settings,
    ...(title && { siteTitle: DEFAULT_CONTENT.settings.siteTitle }),
    ...(description && { siteDescription: DEFAULT_CONTENT.settings.siteDescription }),
  };
}

/**
 * The manifesto quote underlines "in grief." only (Andy's update to the
 * phone design; "strangers asleep" used to be underlined too). A saved quote
 * with no underlines of its own gets that one; one still carrying the old pair
 * (as the site used to add it) loses the "strangers asleep" mark and takes the
 * full stop into the other; any other ++marks++ typed in the admin stay as
 * they are.
 */
export function withManifestoUnderlines(lines: string[]): string[] {
  const old = /\+\+(strangers asleep)\+\+/i;
  const grief = /\+\+(in grief)\+\+\./i;
  if (lines.some((line) => old.test(line)) && lines.some((line) => /\+\+in grief/i.test(line))) {
    return lines.map((line) => line.replace(old, "$1").replace(grief, "++$1.++"));
  }
  if (lines.some((line) => line.includes("++"))) return lines;
  return lines.map((line) => line.replace(/in grief\.?/i, (words) => `++${words}++`));
}
