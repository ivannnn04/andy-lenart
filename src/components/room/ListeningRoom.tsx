import { existsSync } from "node:fs";
import path from "node:path";
import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { RoomAudioProvider, RoomCurrentLine } from "@/components/room/RoomAudio";
import { RoomHeader } from "@/components/room/RoomHeader";
import { RoomTape } from "@/components/room/RoomTape";
import { fs } from "@/lib/design";
import type { Room as ListeningRoomInfo } from "@/lib/content/types";
import { builtInTrack } from "@/lib/tracks";
import { inline, plainText } from "@/lib/inline";
import { getContent } from "@/lib/content/store";
import type { SiteTexts } from "@/lib/content/texts";

/** What every collage gets: the site texts (Admin → Texts) and the room's name (the garment's title, in capitals). */
type CollageProps = { t: SiteTexts; name: string[] };

/** Lines of an editable text, one block each. */
function Lines({ lines, strong = "font-bold" }: { lines: string[]; strong?: string }) {
  return lines.map((line, i) => (
    <span key={i} className="block">
      {inline(line, strong)}
    </span>
  ));
}

/**
 * Placement on the two artboards: [x, y, width, height?] in design px.
 * Mobile is the 390px frame (y measured from below its header, 100px),
 * desktop the 1440px frame (y from below its header, 200px).
 */
type Box = [number, number, number, number?];
/** An item without one of the two boxes is left out of that layout. */
type Place = { m?: Box; d?: Box };

const placeStyle = ({ m, d }: Place, rotate?: number) =>
  ({
    "--mx": m?.[0],
    "--my": m?.[1],
    "--mw": m?.[2],
    "--dx": d?.[0],
    "--dy": d?.[1],
    "--dw": d?.[2],
    ...(m?.[3] ? { "--mr": `${m[2]} / ${m[3]}` } : {}),
    ...(d?.[3] ? { "--dr": `${d[2]} / ${d[3]}` } : {}),
    ...(rotate ? { rotate: `${rotate}deg` } : {}),
  }) as CSSProperties;

const BLEND = {
  "plus-lighter": "mix-blend-plus-lighter",
  difference: "mix-blend-difference",
  luminosity: "mix-blend-luminosity",
  lighten: "mix-blend-lighten",
  "hard-light": "mix-blend-hard-light",
  exclusion: "mix-blend-exclusion",
};

type Picture = {
  /** File in public/images; until it exists a placeholder holds its place. */
  file: string;
  alt: string;
  /** Figma layer to export it from. */
  layer: string;
  place: Place;
  /** Hand-lettering sits on top of the photos and keeps its transparency. */
  lettering?: boolean;
  objectPosition?: string;
  rotate?: number;
  /** Blend mode the design gives the layer. */
  blend?: keyof typeof BLEND;
  /** Film grain over the photo, like the design's Noise effect on the layer. */
  noise?: boolean;
};

// Order is stacking order: the lettering comes after the photo it overlaps.
// Phone places of the lettering come from the mobile design's crops of the
// same drawings, worked back to where the whole exported file sits.
const PELICAN_PICTURES: Picture[] = [
  {
    file: "room-photo-road.webp",
    alt: "Faded colour photo of a road past prefab tower blocks, a car driving by",
    layer: "R1-01944-0028 2",
    place: { m: [69, 437, 250, 179], d: [242, 435, 348, 250] },
  },
  {
    file: "room-hold-on.webp",
    alt: "Handwritten: Hold on —",
    layer: "so endlessly 2 3",
    place: { m: [228, 525.6, 173.6, 219.1], d: [496, 587, 188, 237] },
    lettering: true,
  },
  {
    file: "room-photo-sledges.webp",
    alt: "Black-and-white photo of children pulling sledges through the snow",
    layer: "R1-01944-0028 1",
    place: { m: [28, 784, 160, 113], d: [154, 872, 238, 167] },
    objectPosition: "bottom",
  },
  {
    file: "room-photo-tortoise.webp",
    alt: "Black-and-white photo of hands holding a small tortoise",
    layer: "R1-01944-0028 3",
    place: { m: [199, 784, 160, 113], d: [408, 872, 237, 167] },
  },
  {
    file: "room-so-endlessly.webp",
    alt: "Handwritten: So endlessly fragmented",
    layer: "so endlessly 2 1",
    place: { m: [-42, 1148.8, 252, 157.5], d: [274, 950, 404, 252] },
    lettering: true,
  },
  {
    file: "room-photo-pelican.webp",
    alt: "Black-and-white photo of the pelican sculpture on its plinth in a reedy pond",
    layer: "R1-01944-0030 1",
    place: { m: [85, 975, 160, 220], d: [723, 557, 273, 375] },
  },
  {
    file: "room-was-that.webp",
    alt: "Handwritten: Was that the only way to survive?",
    layer: "was that.... 1",
    place: { m: [75, 930.9, 317, 198.1], d: [775, 519, 500, 313] },
    lettering: true,
  },
];

// "Paper Walls" (Figma "02 — PAPER WALLS"); the photos and the line sit under its lettering.
const PAPER_WALLS_PICTURES: Picture[] = [
  {
    file: "room-02-photo-paper-walls.webp",
    alt: "Black-and-white photo of two men at a table in front of a bookcase",
    layer: "2026-10-05 14-50 page 5 4",
    place: { m: [73, 1008, 243, 156], d: [718, 602, 464, 298] },
  },
  {
    file: "room-02-photo-decanter.webp",
    alt: "Black-and-white photo of a crystal decanter and glasses on a shelf beside a child's portrait",
    layer: "2026-10-05 14-50 page 5 2",
    place: { m: [49, 443, 292, 205], d: [202, 431, 412, 289] },
  },
  {
    file: "room-02-photo-sofa.webp",
    alt: "Faded colour photo of a child standing by a sofa in a dim living room",
    layer: "2026-10-05 14-50 page 5 1",
    place: { m: [107, 684, 181, 127], d: [307, 785, 275, 193] },
  },
  {
    file: "room-02-line.webp",
    alt: "",
    layer: "lines 2",
    place: { m: [20, 536, 248, 568], d: [202, 566, 248, 568] },
    lettering: true,
  },
  {
    file: "room-02-communal-shame.webp",
    alt: "Handwritten: Communal shame",
    layer: "communal shame 2",
    place: { m: [33, 562, 222, 322], d: [180, 651, 275, 399] },
    lettering: true,
  },
];

// "The Blueprint" (Figma "03 — THE BLUEPRINT"). The family photo appears
// three times, smaller each time.
const FAMILY = {
  file: "room-03-photo-family.webp",
  alt: "Black-and-white photo of a mother with two small children on her lap",
  layer: "2026-10-05 14-50 page 5 6",
};

const BLUEPRINT_PICTURES: Picture[] = [
  {
    file: "room-03-photo-tv.webp",
    alt: "Faded colour photo of an old television on a small table between patterned curtains",
    layer: "2026-10-05 14-50 page 5 6",
    noise: true,
    place: { m: [70, 450, 257, 169.8], d: [233, 433, 390.5, 258] },
  },
  {
    file: "room-03-staying.webp",
    alt: "Handwritten: Staying",
    layer: "cas 2",
    place: { m: [88.3, 474.1, 252.7, 121.7], d: [260.8, 469.6, 384, 185] },
    lettering: true,
    blend: "plus-lighter",
  },
  {
    file: "room-03-photo-kitchen.webp",
    alt: "Black-and-white photo of a woman sitting at a glass table in a living room",
    layer: "2026-10-05 14-50 page 5 5",
    place: { m: [110, 699, 236, 164], d: [327, 774, 335, 233] },
  },
  { ...FAMILY, place: { m: [46, 939, 114.3, 151], d: [729, 634, 200, 264.3] } },
  { ...FAMILY, alt: "", place: { m: [185, 964, 81, 107], d: [966.1, 691.2, 141.8, 187.3] } },
  { ...FAMILY, alt: "", place: { m: [291, 981, 54, 71.3], d: [1148.5, 720.9, 94.5, 124.8] } },
  {
    file: "room-03-asking.webp",
    alt: "Handwritten: I am asking, while I know I can't",
    layer: "cas 2 + cas 3",
    place: { m: [212, 1084, 189.5, 77.1], d: [1007.3, 906.2, 331.7, 134.9] },
    lettering: true,
    blend: "difference",
  },
];

// "Soviet Sunset" (Figma "04 — SOVIET SUNSET"): the phone frame, and on desktop
// the layers placed over the 04 desktop frame.
const SUNSET_SQUARE: Picture = {
  file: "room-04-photo-square.webp",
  alt: "Faded photo of a crowd with flags filling a square in front of a domed museum",
  layer: "2026-10-05 14-50 page 5 9",
  place: { m: [100.8, 480.7, 172.6, 133.3], d: [337.8, 418.7, 290, 224] },
  blend: "luminosity",
};

const SUNSET_PICTURES: Picture[] = [
  // The two layouts arrange this collage differently, so each has its own file.
  {
    file: "room-04-walls-and-wires-m.webp",
    alt: "Two men in a living room; handwritten: walls and wires",
    layer: "Group 2085663293",
    place: { m: [41, 756, 247.1, 114.2] },
  },
  {
    file: "room-04-walls-and-wires-d.webp",
    alt: "Two men in a living room; handwritten: walls and wires",
    layer: "Group 2085663285",
    place: { d: [768, 650, 448.3, 217] },
  },
  {
    file: "room-04-photo-protest.webp",
    alt: "Faded photo of a crowd in front of a monument covered in posters and flags",
    layer: "2026-10-05 14-50 page 5 8",
    place: { m: [56, 909, 273, 166], d: [261, 769, 347, 211] },
    blend: "luminosity",
  },
  {
    file: "room-04-stand.webp",
    alt: "Handwritten: Stand",
    layer: "Group 1347:69",
    place: { m: [14.3, 1064, 184.6, 100.7], d: [202.3, 961, 227.5, 124.1] },
    lettering: true,
  },
];

// "Stations of Comfort" (Figma "05 — STATIONS OF COMFORT"): the phone frame,
// and on desktop the layers placed over the 05 desktop frame.
const COMFORT_PICTURES: Picture[] = [
  {
    file: "room-05-abstract.webp",
    alt: "",
    layer: "ABSTRACT 1",
    // The phone frame cuts the brush stroke at its right edge; desktop shows all of it.
    place: { m: [0, 819, 390, 381] },
    lettering: true,
  },
  {
    file: "room-05-abstract-d.webp",
    alt: "",
    layer: "ABSTRACT 1",
    place: { d: [716, 587, 560, 512.9] },
    lettering: true,
  },
  {
    file: "room-05-photo-tower.webp",
    alt: "Dim photo of a tower block against the sky",
    layer: "2026-10-05 14-50 page 5 15",
    place: { m: [75, 960, 229, 158], d: [817, 776.8, 308.3, 212.7] },
    // The layer is at 20% opacity, so the brush stroke shows through it.
    blend: "lighten",
  },
  {
    file: "room-05-photo-bench.webp",
    alt: "Black-and-white photo of an empty park bench",
    layer: "2026-10-05 14-50 page 5 14",
    place: { m: [229, 986, 121, 95], d: [1024.3, 811.8, 162.9, 127.9] },
  },
  {
    file: "room-05-photo-sculpture.webp",
    alt: "Black-and-white photo of a concrete sculpture between bushes in front of a housing block",
    layer: "2026-10-05 14-50 page 5 11",
    place: { m: [48, 464, 122, 165], d: [242, 486, 220, 299] },
  },
  {
    file: "room-05-photo-doorway.webp",
    alt: "Black-and-white photo of a graffitied doorway with a bicycle in front",
    layer: "2026-10-05 14-50 page 5 13",
    place: { m: [190, 464, 110, 165], d: [503, 486, 199, 299] },
  },
];

const COMFORT_FRUIT: Picture = {
  file: "room-05-photo-fruit.webp",
  alt: "Black-and-white photo of a table heaped with fruit",
  layer: "2026-10-05 14-50 page 5 10",
  place: { m: [82, 766, 173, 125], d: [788, 524, 278, 200] },
};

// "Symmetrica" (Figma "06 — SYMMETRICA" mobile, "07 — SYMMETRICA" desktop).
const STRIP = {
  alt: "",
  layer: "2026-10-05 14-50 page 5 19–21",
};

const SYMMETRICA_PICTURES: Picture[] = [
  { ...STRIP, file: "room-06-strip-1.webp", place: { m: [46, 496, 408, 28], d: [84, 472, 585, 40] } },
  { ...STRIP, file: "room-06-strip-2.webp", place: { m: [46, 535, 408, 28], d: [84, 537.5, 585, 40] } },
  { ...STRIP, file: "room-06-strip-3.webp", place: { m: [46, 574, 408, 28], d: [84, 603.9, 585, 40] } },
  {
    file: "room-06-photo-blocks.webp",
    alt: "Black-and-white photo of prefab housing blocks behind dark trees",
    layer: "2026-10-05 14-50 page 5 22",
    place: { m: [144, 751, 182, 122], d: [319, 825.8, 302.3, 202.2] },
  },
  {
    file: "room-06-photo-tower.webp",
    alt: "Black-and-white photo of a long housing block above trees",
    layer: "R1-04911-0012 3",
    place: { m: [176, 693, 166, 151], d: [394, 748, 275.4, 250.5] },
    blend: "exclusion",
  },
];

const SYMMETRICA_TERRACES: Picture = {
  file: "room-06-photo-terraces.webp",
  alt: "Black-and-white photo of a terraced housing block between trees",
  layer: "R1-04911-0012 2",
  place: { m: [-64, 950, 415, 130], d: [782, 705, 546, 171] },
};

// "Aliens and Herons" (Figma "07 — ALIENS AND HERONS").
const ALIENS_PICTURES: Picture[] = [
  {
    file: "room-07-photo-hand.webp",
    alt: "Black-and-white photo of a hand resting on a weathered stone sculpture",
    layer: "2026-10-05 14-50 page 5 12",
    place: { m: [74, 431, 221, 326], d: [777, 491, 305.7, 450.6] },
  },
  {
    file: "room-07-schoulena.webp",
    alt: "Handwritten: Schoulená 1977",
    layer: "schoulena 1",
    place: { m: [185, 722, 133, 94], d: [924.9, 902.1, 184.1, 129.9] },
    lettering: true,
  },
  {
    file: "room-07-photo-sculpture.webp",
    alt: "Black-and-white photo of an abstract stone sculpture on a lawn",
    layer: "2026-10-05 14-50 page 5 11",
    place: { m: [91, 939, 246, 155], d: [283.4, 648, 359.1, 226.2] },
  },
];

const ALIENS_POWER: Picture = {
  file: "room-07-power.webp",
  alt: "Handwritten: to not threaten power",
  layer: "power 1",
  place: { m: [29, 1081, 228, 167], d: [168.9, 831, 333, 244] },
  lettering: true,
};

// "Philosophy of Form" (Figma "08 — PHILOSOPHY OF FORM"). Each photo pair
// is exported with its blend already applied.
const FORM_PICTURES: Picture[] = [
  {
    file: "room-08-photo-shadows.webp",
    alt: "Black-and-white photos of a tower block with leaf shadows across it",
    layer: "Group 1503:170",
    place: { m: [81, 449, 229, 291.9], d: [298, 431, 349.1, 445] },
  },
  {
    file: "room-08-photo-vase.webp",
    alt: "Photos of a lamp-lit interior and a tower block with a blue vase painted on its side",
    layer: "Group 1503:173",
    place: { m: [33, 839, 213, 250], d: [692.6, 594.3, 310.7, 371.3] },
  },
];

// "The Signatures" (Figma "09 — THE SIGNATURES").
const SIGNATURES_PICTURES: Picture[] = [
  // The graffiti photos and the 1322 lettering under them, rendered together
  // from Figma with the layers' blend modes (the top photo's "difference"
  // inverts part of 1322). The two layouts arrange them differently.
  {
    file: "room-09-graffiti-m.webp",
    alt: "Black-and-white photos of graffiti tags layered over each other, with 1322 written above them",
    layer: "Group 2085663279 + communal shame 7 (mobile)",
    place: { m: [38.55, 423.99, 247.45, 362.01] },
  },
  {
    file: "room-09-graffiti-d.webp",
    alt: "Black-and-white photos of graffiti tags layered over each other, with 1322 written above them",
    layer: "Group 2085663270 (desktop)",
    place: { d: [295, 309, 423.11, 619] },
  },
  // A grey (luminosity) copy of the photo with a multiplied copy over it, as
  // in Figma, which darkens it; rendered per layout.
  {
    file: "room-09-photo-flats-m.webp",
    alt: "Faded photo of a long block of flats",
    layer: "Group 2085663299 (mobile)",
    place: { m: [177, 749, 166, 87] },
  },
  {
    file: "room-09-photo-flats-d.webp",
    alt: "Faded photo of a long block of flats",
    layer: "Group 2085663271 (desktop)",
    place: { d: [857.1, 509.3, 240.4, 126] },
  },
];

// "Funkce" (Figma "10 — FUNKCE" desktop and mobile).
const FUNKCE_PICTURES: Picture[] = [
  {
    file: "room-10-photo-building.webp",
    alt: "Black-and-white photo of a concrete building raised on pillars",
    layer: "R1-04911-0000 2",
    place: { m: [56, 451, 155, 164], d: [248, 405, 262, 278] },
  },
  {
    file: "room-10-photo-flats.webp",
    alt: "Black-and-white photo of a block of flats behind trees",
    layer: "R1-04911-0000 3",
    place: { m: [56, 632, 156, 68], d: [248, 712, 265, 116] },
  },
  {
    file: "room-10-photo-bird.webp",
    alt: "Grainy photo of a dark bird's wing against a window",
    layer: "R1-04911-0001 2",
    place: { m: [242, 516, 75, 144], d: [564, 515, 127, 244] },
    blend: "luminosity",
  },
  {
    file: "room-10-loop.webp",
    alt: "",
    layer: "Vector 47",
    place: { m: [192.4, 448.2, 151.7, 120.5], d: [479, 400, 258, 205] },
    lettering: true,
  },
  // Two more strokes of the loop, drawn on the phone layout only.
  { file: "room-10-line-1.webp", alt: "", layer: "Vector 49", place: { m: [255.4, 563.3, 27, 86] }, lettering: true },
  { file: "room-10-line-2.webp", alt: "", layer: "Vector 50", place: { m: [277.3, 524.3, 37.5, 52] }, lettering: true },
  {
    file: "room-10-funkce.webp",
    alt: "Handwritten: Funkce",
    layer: "fuknce 1–2",
    place: { m: [134, 673, 190.3, 91], d: [380.4, 781.2, 324, 155] },
    lettering: true,
  },
  {
    file: "room-10-dostay.webp",
    alt: "Handwritten: do stay",
    layer: "Group 2085663318",
    place: { m: [255, 759, 56, 32], d: [585.8, 927.2, 96, 55] },
    lettering: true,
  },
  // With the white lines drawn over it in Figma (dotted outlines round the
  // heads, a line across the faces), rendered per layout.
  {
    file: "room-10-photo-family-m.webp",
    alt: "Faded colour photo of a family around a coffee table with bottles and fruit, white lines drawn over their faces",
    layer: "Group 2085663315 (mobile)",
    place: { m: [66, 919, 236, 162] },
  },
  {
    file: "room-10-photo-family-d.webp",
    alt: "Faded colour photo of a family around a coffee table with bottles and fruit, white lines drawn over their faces",
    layer: "Group 2085663315 (desktop)",
    place: { d: [787, 628, 394, 270] },
  },
  {
    file: "room-10-star.webp",
    alt: "",
    layer: "Star 1",
    place: { m: [173.2, 1169, 45, 43], d: [959.2, 982, 45, 43] },
    lettering: true,
  },
];

const TAPE_FILE = "room-cassette.webp";

/** What every room shares; only where it sits differs. */
type Layout = {
  /** Stage height below the header, mobile / desktop design px. */
  height: [number, number];
  touch: Place;
  tape: Place;
  listen: Place;
  intro: Place;
  exit: Place;
  /** Where "NN / ROOM NAME" sits at the bottom of the phone layout. */
  footerY?: number;
  /** Lines the lyric may take before it is set smaller: [phone, desktop]. */
  lyricLines?: [number, number];
};

const LAYOUTS: Record<ListeningRoomInfo["collage"], Layout> = {
  pelican: {
    height: [1466, 1258],
    footerY: 1419,
    touch: { m: [95, 38, 200], d: [556, 65, 324] },
    tape: { m: [105, 75, 189, 120], d: [556, 120, 324, 206] },
    // The export already carries the layer's slight tilt.
    listen: { m: [171, 131, 202.5, 133.8], d: [669.2, 216.5, 347.4, 229.5] },
    intro: { m: [48, 265, 300], d: [98, 138, 420] },
    // Figma: y 1398 (phone) / 1357 (desktop), on the collage's grid like the photos.
    exit: { m: [0, 1293, 390], d: [420, 1171, 600] },
  },
  "paper-walls": {
    // At 110% a fifth line on phones would reach the photo below.
    lyricLines: [4, 4],
    footerY: 1418,
    height: [1466, 1258],
    touch: { m: [95, 54, 200], d: [556, 65, 324] },
    tape: { m: [103, 91, 189, 120], d: [556, 120, 324, 206] },
    listen: { m: [169, 147, 202.5, 133.8], d: [669.2, 216.5, 347.4, 229.5] },
    intro: { m: [46, 281, 300], d: [98, 138, 420] },
    exit: { m: [0, 1293, 390], d: [420, 1162, 600] },
  },
  blueprint: {
    footerY: 1419,
    height: [1466, 1258],
    touch: { m: [95, 54, 200], d: [556, 65, 324] },
    tape: { m: [103, 91, 189, 120], d: [556, 120, 324, 206] },
    listen: { m: [169, 147, 202.5, 133.8], d: [669.2, 216.5, 347.4, 229.5] },
    intro: { m: [46, 281, 300], d: [98, 138, 420] },
    exit: { m: [0, 1293, 390], d: [420, 1162, 600] },
  },
  "soviet-sunset": {
    // At 110% a fifth line on phones would reach SUN.
    lyricLines: [4, 4],
    footerY: 1419,
    height: [1466, 1258],
    touch: { m: [95, 54, 200], d: [556, 65, 324] },
    tape: { m: [103, 91, 189, 120], d: [556, 120, 324, 206] },
    listen: { m: [169, 147, 202.5, 133.8], d: [669.2, 216.5, 347.4, 229.5] },
    intro: { m: [46, 281, 300], d: [98, 138, 420] },
    exit: { m: [0, 1293, 390], d: [420, 1162, 600] },
  },
  symmetrica: {
    footerY: 1416,
    height: [1466, 1258],
    touch: { m: [95, 54, 200], d: [556, 65, 324] },
    tape: { m: [103, 91, 189, 120], d: [556, 120, 324, 206] },
    listen: { m: [169, 147, 202.5, 133.8], d: [669.2, 216.5, 347.4, 229.5] },
    intro: { m: [46, 281, 300], d: [98, 138, 420] },
    exit: { m: [0, 1293, 390], d: [420, 1117, 600] },
  },
  "aliens-and-herons": {
    footerY: 1419,
    height: [1466, 1258],
    touch: { m: [95, 54, 200], d: [556, 65, 324] },
    tape: { m: [103, 91, 189, 120], d: [556, 120, 324, 206] },
    listen: { m: [169, 147, 202.5, 133.8], d: [669.2, 216.5, 347.4, 229.5] },
    intro: { m: [46, 281, 300], d: [98, 138, 420] },
    exit: { m: [0, 1293, 390], d: [420, 1117, 600] },
  },
  "philosophy-of-form": {
    footerY: 1419,
    height: [1466, 1258],
    touch: { m: [95, 54, 200], d: [556, 65, 324] },
    tape: { m: [103, 91, 189, 120], d: [556, 120, 324, 206] },
    listen: { m: [169, 147, 202.5, 133.8], d: [669.2, 216.5, 347.4, 229.5] },
    intro: { m: [46, 281, 300], d: [98, 138, 420] },
    exit: { m: [0, 1293, 390], d: [420, 1117, 600] },
  },
  "the-signatures": {
    footerY: 1419,
    height: [1466, 1258],
    touch: { m: [95, 54, 200], d: [556, 65, 324] },
    tape: { m: [103, 91, 189, 120], d: [556, 120, 324, 206] },
    listen: { m: [169, 147, 202.5, 133.8], d: [669.2, 216.5, 347.4, 229.5] },
    intro: { m: [46, 281, 300], d: [98, 138, 420] },
    exit: { m: [0, 1293, 390], d: [420, 1117, 600] },
    // The "1322" lettering sits close under the line on desktop.
    lyricLines: [4, 3],
  },
  funkce: {
    footerY: 1406,
    height: [1466, 1258],
    touch: { m: [95, 54, 200], d: [556, 65, 324] },
    tape: { m: [103, 91, 189, 120], d: [556, 120, 324, 206] },
    listen: { m: [169, 147, 202.5, 133.8], d: [669.2, 216.5, 347.4, 229.5] },
    intro: { m: [46, 281, 300], d: [98, 138, 420] },
    exit: { m: [0, 1293, 390], d: [420, 1117, 600] },
  },
  "stations-of-comfort": {
    footerY: 1418,
    height: [1466, 1258],
    touch: { m: [95, 54, 200], d: [556, 65, 324] },
    tape: { m: [103, 91, 189, 120], d: [556, 120, 324, 206] },
    listen: { m: [169, 147, 202.5, 133.8], d: [669.2, 216.5, 347.4, 229.5] },
    intro: { m: [46, 281, 300], d: [98, 138, 420] },
    exit: { m: [0, 1293, 390], d: [420, 1162, 600] },
  },
};

// The cassette from Figma ("spinning_cassette_realistic"): its reels turn in
// the animated version, shown while the track plays; the still is its first frame.
const TAPE_SPIN_FILE = "room-cassette-spin.webp";

const imageExists = (file: string) => existsSync(path.join(process.cwd(), "public/images", file));

function Art({ picture, sizes }: { picture: Picture; sizes: string }) {
  if (!imageExists(picture.file)) {
    // Until the file is exported from Figma: a quiet outline with the layer name.
    return (
      <div
        role="img"
        aria-label={picture.alt}
        className={`flex size-full items-center justify-center p-1 text-center text-[10px] leading-tight text-white/40 ${
          picture.lettering ? "border border-dashed border-white/20" : "bg-[#1c1c1c]"
        }`}
      >
        {picture.layer}
      </div>
    );
  }
  return (
    <Image
      src={`/images/${picture.file}`}
      alt={picture.alt}
      fill
      sizes={sizes}
      className={picture.lettering ? "object-contain" : "object-cover"}
      style={picture.objectPosition ? { objectPosition: picture.objectPosition } : undefined}
    />
  );
}

function Placed({
  place,
  rotate,
  className = "",
  children,
}: {
  place: Place;
  rotate?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`room-item ${place.m ? "" : "max-lg:hidden"} ${place.d ? "" : "lg:hidden"} ${className}`}
      style={placeStyle(place, rotate)}
    >
      {children}
    </div>
  );
}

function PelicanCollage({ room }: { room: ListeningRoomInfo }) {
  return (
    <>
      {PELICAN_PICTURES.map((picture) => (
        <Pictured key={picture.file} picture={picture} />
      ))}

      {/* Figma: centred, all four lines on desktop; on phones the first three
          sit left-aligned and the rest further down, broken after its comma. */}
      <Placed place={{ m: [45, 675, 340], d: [179, 744, 466] }} className="lg:text-center">
        <p className="font-normal leading-[normal] text-[14px] lg:text-[clamp(14px,calc(16*var(--u)),16px)]">
          {room.verse.map((line, i) => (
            <span key={line} className={i < 3 ? "block" : "block max-lg:hidden"}>
              {inline(line)}
            </span>
          ))}
        </p>
      </Placed>
      {room.verse.length > 3 && (
        <Placed place={{ m: [154, 916, 340] }} className="lg:hidden">
          <p className="font-normal leading-[normal] text-[13px]">
            {room.verse.slice(3).flatMap((line) => line.split(/(?<=,) /)).map((part) => (
              <span key={part} className="block">
                {inline(part)}
              </span>
            ))}
          </p>
        </Placed>
      )}

      <Placed place={{ d: [916, 793, 482] }}>
        <p className="font-bold leading-[normal] uppercase text-[#efefef]" style={{ fontSize: fs(40, 24) }}>
          {room.titleLines.map((line) => (
            <span key={line} className="block">
              {inline(line, "font-black")}
            </span>
          ))}
        </p>
      </Placed>
    </>
  );
}

const lettering = "font-bold leading-[0.85] whitespace-nowrap text-white";

function PaperWallsCollage({ t, name }: CollageProps) {
  return (
    <>
      {PAPER_WALLS_PICTURES.map((picture) => (
        <Pictured key={picture.file} picture={picture} />
      ))}

      <Placed place={{ m: [129, 1067, 200], d: [830, 720, 330] }} className="pointer-events-none">
        <p className={`${lettering} text-[20px] lg:text-[clamp(20px,calc(32*var(--u)),32px)]`}>
          <Lines lines={t.paperWallsLettering} strong="font-black" />
        </p>
      </Placed>
      <Placed place={{ m: [186, 895, 190], d: [191, 1121, 300] }}>
        {/* Andy: 110% between the lines (the design draws them at 85%). */}
        <p className={`${lettering} !leading-[1.1] text-[16px] lg:text-[clamp(16px,calc(24*var(--u)),24px)]`}>
          <Lines lines={t.paperWallsVerse} strong="font-black" />
        </p>
      </Placed>

      <Placed place={{ d: [718, 918, 143] }} className="text-center">
        <p className="font-medium leading-[normal] whitespace-nowrap text-[#efefef]" style={{ fontSize: fs(20, 14) }}>
          <Lines lines={name} strong="font-black" />
        </p>
      </Placed>
    </>
  );
}

// The big SUN / SET letters break inside their narrow boxes, as in the design.
const bigLetters =
  "text-center font-medium leading-[1.2] text-[#efefef] text-[calc(90*var(--m))] lg:text-[calc(120*var(--u))] lg:leading-[1.25]";

function SovietSunsetCollage({ t, name }: CollageProps) {
  return (
    <>
      <Placed place={{ m: [17, 433, 172.4], d: [225, 339, 172.4] }} className="pointer-events-none">
        <p aria-hidden className={bigLetters}>
          <span className="block">SU</span>
          <span className="block">N</span>
        </p>
      </Placed>
      <Placed place={{ m: [189.4, 576.8, 161.6], d: [558, 479, 161.6] }} className="pointer-events-none mix-blend-difference">
        {/* "SE / T" on phones, "S / ET" on desktop (where the design's wider letters break it so). */}
        <p aria-hidden className={bigLetters}>
          <span className="block">
            S<span className="lg:hidden">E</span>
          </span>
          <span className="block">
            <span className="max-lg:hidden">E</span>T
          </span>
        </p>
      </Placed>
      <Pictured picture={SUNSET_SQUARE} />

      <Placed place={{ m: [29, 678, 310], d: [193, 689, 386] }}>
        <blockquote className="font-bold leading-[1.1] text-white text-[12px] lg:text-[clamp(14px,calc(18*var(--u)),18px)]">
          <Lines lines={t.sunsetQuote} strong="font-black" />
        </blockquote>
      </Placed>

      {SUNSET_PICTURES.map((picture) => (
        <Pictured key={picture.file} picture={picture} />
      ))}

      <Placed place={{ d: [669, 905, 296] }} className="text-center">
        <p className="font-bold leading-[normal] whitespace-nowrap text-[#efefef]" style={{ fontSize: fs(36, 20) }}>
          <Lines lines={name} strong="font-black" />
        </p>
      </Placed>
    </>
  );
}

function BlueprintCollage({ t, name }: CollageProps) {
  return (
    <>
      {BLUEPRINT_PICTURES.slice(0, 3).map((picture) => (
        <Pictured key={picture.file} picture={picture} />
      ))}

      {/*
        Set slightly out of focus, as in the design. The design's face (Neue
        Haas Text) runs wider than the Display cut used here, so the sizes are
        a touch larger to cover the same width; "isolation" starts 3.5em in,
        over the photo.
      */}
      <Placed place={{ m: [53, 679, 165], d: [233, 735, 380] }} className="pointer-events-none">
        <p className="font-medium leading-[normal] whitespace-nowrap text-[#efefef] blur-[1px] tracking-[0.01em]">
          <span className="block text-[17px] lg:text-[clamp(17px,calc(32.5*var(--u)),32.5px)]">{inline(t.blueprintAbsence)}</span>
          <span className="block text-[21.5px] lg:text-[clamp(21.5px,calc(34.5*var(--u)),34.5px)]">
            <span className="inline-block w-[3.5em]">{inline(t.blueprintWith)}</span>
            <span className="font-bold line-through">{inline(t.blueprintIsolation, "font-black")}</span>
          </span>
        </p>
      </Placed>

      <Placed place={{ d: [729, 580, 162] }} className="text-center">
        <p className="font-medium leading-[normal] whitespace-nowrap text-[#efefef]" style={{ fontSize: fs(20, 14) }}>
          <Lines lines={name} strong="font-black" />
        </p>
      </Placed>

      {BLUEPRINT_PICTURES.slice(3).map((picture, i) => (
        <Pictured key={`${picture.file}-${i}`} picture={picture} />
      ))}

    </>
  );
}

function StationsOfComfortCollage({ t }: CollageProps) {
  return (
    <>
      {COMFORT_PICTURES.map((picture) => (
        <Pictured key={picture.file} picture={picture} />
      ))}

      <Placed place={{ m: [96, 428.8, 200], d: [356, 422, 300] }} className="pointer-events-none mix-blend-difference">
        <p aria-hidden className="font-bold leading-[1.1] text-white text-[calc(64*var(--m))] lg:text-[calc(95*var(--u))]">
          1322
        </p>
      </Placed>

      <Pictured picture={COMFORT_FRUIT} />

      <Placed place={{ m: [66, 665, 300], d: [242, 826, 460] }}>
        <p className="font-normal leading-[normal] text-[#efefef] text-[14px] lg:text-[clamp(16px,calc(24*var(--u)),24px)]">
          <Lines lines={t.comfortVerse} />
        </p>
      </Placed>

      <Placed place={{ m: [179, 1135, 200], d: [890, 1005, 300] }}>
        <p className="font-medium leading-[normal] whitespace-nowrap text-[#efefef] text-[12px] lg:text-[clamp(13px,calc(16*var(--u)),16px)]">
          {inline(t.comfortSmoke)}
        </p>
      </Placed>
      <Placed place={{ m: [266, 1154.3, 81, 41], d: [1042, 1032.3, 80.2, 40] }} className="pointer-events-none">
        <Art picture={{ file: "room-05-and-more.webp", alt: "Handwritten: and more", layer: "Group 2085663286", place: {}, lettering: true }} sizes="120px" />
      </Placed>
    </>
  );
}

const SQUARES: Place[] = [
  { m: [78, 898, 19, 19], d: [782, 611, 46, 39] },
  { m: [118, 898, 19, 19], d: [877, 611, 46, 39] },
  { m: [158, 898, 19, 19], d: [974, 611, 44, 39] },
];

function SymmetricaCollage({ t, name }: CollageProps) {
  return (
    <>
      {/* The white offset shadow sits under the photo, which is blended (hard light) with the black. */}
      <Placed place={SYMMETRICA_TERRACES.place} className="shadow-[calc(4*var(--m))_calc(15*var(--m))_0_0_#fff] lg:shadow-[calc(4*var(--u))_calc(15*var(--u))_0_0_#fff]">
        <div className="relative size-full mix-blend-hard-light">
          <Art picture={SYMMETRICA_TERRACES} sizes="(min-width: 1024px) 38vw, 100vw" />
        </div>
      </Placed>

      {SYMMETRICA_PICTURES.map((picture) => (
        <Pictured key={picture.file} picture={picture} />
      ))}

      <Placed place={{ m: [29, 693, 160], d: [178, 739, 240] }}>
        <p className="font-medium leading-[normal] whitespace-nowrap text-white text-[17px] lg:text-[clamp(17px,calc(24*var(--u)),24px)]">
          <Lines lines={t.symmetricaVerse} />
        </p>
      </Placed>

      {/* A left-pointing arrow. */}
      <Placed place={{ m: [158, 642.6, 103, 14.7], d: [460, 688.3, 144, 29.5] }} className="pointer-events-none">
        <svg aria-hidden viewBox="0 0 144 30" preserveAspectRatio="none" className="size-full" fill="none" stroke="#fff" strokeWidth="2">
          <path d="M144 15H2M16 1 2 15l14 14" vectorEffect="non-scaling-stroke" />
        </svg>
      </Placed>

      {SQUARES.map((place, i) => (
        <Placed key={i} place={place} className="bg-[#d9d9d9]">
          <span />
        </Placed>
      ))}
      <Placed place={{ d: [1096.5, 616, 200] }} className="text-center">
        <p className="font-bold leading-[normal] whitespace-nowrap text-[#efefef]" style={{ fontSize: fs(24, 16) }}>
          <Lines lines={name} strong="font-black" />
        </p>
      </Placed>

      {/* Figma's line has 5px square caps on each end, so it starts where the text does. */}
      <Placed place={{ m: [220, 1127, 136, 10], d: [1147, 924, 186, 10] }} className="bg-white">
        <span />
      </Placed>
      <Placed place={{ m: [219, 1144, 150], d: [1147, 943, 208] }}>
        <p className="font-medium leading-[normal] whitespace-nowrap text-white text-[16px] lg:text-[clamp(16px,calc(24*var(--u)),24px)]">
          {inline(t.symmetricaReason)}
        </p>
      </Placed>

    </>
  );
}

/** A white rule (the design's thick lines). */
function Rule({ place }: { place: Place }) {
  return (
    <Placed place={place} className="bg-white">
      <span />
    </Placed>
  );
}

/** The room's name set sideways along the right edge (desktop only). */
function SideTitle({ place, children, size }: { place: Place; children: ReactNode; size: number }) {
  return (
    <Placed place={place} className="flex justify-center">
      <p
        className="font-normal leading-[normal] whitespace-nowrap text-[#efefef] [writing-mode:vertical-rl]"
        style={{ fontSize: fs(size, 14) }}
      >
        {children}
      </p>
    </Placed>
  );
}

function Footer({ y, children }: { y: number; children: ReactNode }) {
  return (
    <Placed place={{ m: [0, y, 390] }} className="text-center">
      <p className="text-[16px] font-medium leading-[normal] text-[#efefef]">{children}</p>
    </Placed>
  );
}

function AliensAndHeronsCollage({ t, name }: CollageProps) {
  return (
    <>
      {ALIENS_PICTURES.map((picture) => (
        <Pictured key={picture.file} picture={picture} />
      ))}

      <Placed place={{ m: [38, 846, 330], d: [335, 545, 420] }}>
        <p className="font-normal leading-[normal] text-white text-[14px] lg:font-medium lg:text-[clamp(14px,calc(20*var(--u)),20px)]">
          <Lines lines={t.aliensVerse} />
        </p>
      </Placed>

      <Placed place={{ m: [29, 1085, 340], d: [192.9, 861.1, 540] }}>
        <p className="font-bold whitespace-nowrap text-white leading-[calc(30*var(--m))] lg:leading-[calc(30*var(--u))]">
          <span className="block">
            <span className="text-[calc(36*var(--m))] lg:text-[calc(48*var(--u))]">{inline(t.aliensAbstract, "font-black")}</span>{" "}
            <span className="text-[calc(18*var(--m))] lg:text-[calc(24*var(--u))]">{inline(t.aliensEnough, "font-black")}</span>
          </span>
          <span className="block text-[calc(18*var(--m))] lg:text-[calc(24*var(--u))]">{inline(t.aliensModern, "font-black")}</span>
        </p>
      </Placed>
      {/* The hand-drawn underline under MODERN. */}
      <Rule place={{ m: [106.9, 1148.6, 88.1, 1.5], d: [297.9, 932.4, 128.6, 2] }} />
      <Pictured picture={ALIENS_POWER} />

      <SideTitle place={{ d: [1365, 610, 29, 257] }} size={24}>
        {inline(name.join(" "), "font-bold")}
      </SideTitle>
    </>
  );
}

function PhilosophyOfFormCollage({ t, name }: CollageProps) {
  const scribble = (file: string, place: Place) => (
    <Placed place={place} className="pointer-events-none">
      <Art picture={{ file, alt: "", layer: "scribble", place, lettering: true }} sizes="110px" />
    </Placed>
  );
  return (
    <>
      {FORM_PICTURES.map((picture) => (
        <Pictured key={picture.file} picture={picture} />
      ))}

      <Rule place={{ m: [131, 770, 195, 10], d: [717, 484, 411, 15] }} />
      <Placed place={{ m: [216, 801, 150], d: [952, 529, 251] }}>
        <p className="font-medium leading-[normal] whitespace-nowrap text-white text-[17px] lg:text-[clamp(17px,calc(24*var(--u)),24px)]">
          <Lines lines={t.formFunction} />
        </p>
      </Placed>
      {scribble("room-08-scribble-1.webp", { m: [212.7, 860, 59.2, 11.2], d: [957, 624.8, 109.6, 20.7] })}

      <Placed place={{ m: [264, 993, 120], d: [1062, 824, 132] }}>
        <p className="font-normal leading-[normal] whitespace-nowrap text-white text-[14px] lg:text-[clamp(14px,calc(16*var(--u)),16px)]">
          <Lines lines={t.formOverlay} />
        </p>
      </Placed>
      {scribble("room-08-scribble-2.webp", { m: [306.4, 1020.5, 69.8, 21.6], d: [1097.5, 860.5, 87, 26.9] })}

      <Placed place={{ m: [51, 1128, 160], d: [647, 929, 165] }}>
        <p className="font-medium leading-[normal] whitespace-nowrap text-white underline underline-offset-[0.12em] text-[17px] lg:text-[clamp(17px,calc(20*var(--u)),20px)]">
          <Lines lines={t.formConcrete} />
        </p>
      </Placed>

      {/*
        The abstract brush line over the lower photos. Phones get it too (Andy's
        notes), scaled with the photos as on desktop and set a little to the
        left so it passes beside "Emotional life", not through it.
      */}
      <Placed place={{ m: [80, 838.3, 274.9, 306.2], d: [802.2, 593.3, 401, 446.7] }} className="pointer-events-none mix-blend-exclusion">
        <Art
          picture={{ file: "room-08-thick-lines.webp", alt: "", layer: "thick lines 1", place: {}, lettering: true }}
          sizes="(min-width: 1024px) 28vw, 62vw"
        />
      </Placed>

      <SideTitle place={{ d: [1362, 592, 24, 232] }} size={20}>
        {inline(name.join(" "), "font-bold")}
      </SideTitle>
    </>
  );
}

function TheSignaturesCollage({ t, name }: CollageProps) {
  return (
    <>
      {SIGNATURES_PICTURES.map((picture) => (
        <Pictured key={picture.file} picture={picture} />
      ))}

      <Placed place={{ m: [177, 735, 150], d: [857, 493, 160] }}>
        <p className="font-normal leading-[22px] whitespace-nowrap text-white text-[14px] lg:text-[clamp(14px,calc(20*var(--u)),20px)]">
          {inline(t.signaturesHear)}
        </p>
      </Placed>

      <Placed place={{ m: [126, 929, 200], d: [783.3, 770, 300] }}>
        <p className="font-medium whitespace-nowrap text-white leading-[18px]">
          <span className="block text-[20px] lg:text-[clamp(20px,calc(25*var(--u)),25px)]">{inline(t.signaturesMarking)}</span>
          <span className="block text-[13px] lg:text-[clamp(13px,calc(18*var(--u)),18px)]">{inline(t.signaturesRaw)}</span>
        </p>
      </Placed>
      <Pictured
        picture={{
          file: "room-09-block.webp",
          alt: "Handwritten: Block",
          layer: "block 1",
          place: { m: [83, 786, 225, 149], d: [721, 563, 326, 189] },
          lettering: true,
        }}
      />
      <Rule place={{ m: [126, 976, 184, 5], d: [780, 823, 267, 10] }} />

      <Placed place={{ m: [215, 1105, 150], d: [906, 998, 164] }}>
        <p className="font-bold whitespace-nowrap text-white">
          <span className="block text-[14px] leading-[20px] lg:text-[clamp(14px,calc(20*var(--u)),20px)]">{inline(t.signaturesSpeaking, "font-black")}</span>
          <span className="block text-[16px] leading-[20px] lg:text-[clamp(16px,calc(20*var(--u)),20px)] lg:leading-[calc(25*var(--u))]">
            {inline(t.signaturesInk, "font-black")}
          </span>
          <span aria-hidden className="block text-[40px] leading-[20px] lg:text-[clamp(40px,calc(50*var(--u)),50px)]">
            . . .
          </span>
        </p>
      </Placed>
      <Pictured
        picture={{
          file: "room-09-drip.webp",
          alt: "",
          layer: "communal shame 6",
          place: { d: [825, 728, 283, 307] },
          lettering: true,
          blend: "exclusion",
        }}
      />
      <Pictured
        picture={{
          file: "room-09-drip-tall.webp",
          alt: "",
          layer: "communal shame 6",
          place: { m: [146, 854, 227, 349] },
          lettering: true,
          blend: "exclusion",
        }}
      />

      <Placed place={{ d: [526, 806, 300] }}>
        <p className="font-bold leading-[normal] whitespace-nowrap text-[#efefef]" style={{ fontSize: fs(32, 20) }}>
          {/* "THE / SIGNATURES": a one-line name breaks after its first word, as in the design. */}
          <Lines lines={name.length > 1 ? name : name[0].split(/ (.*)/).filter(Boolean)} strong="font-black" />
        </p>
      </Placed>
    </>
  );
}

function FunkceCollage({ t }: CollageProps) {
  return (
    <>
      {FUNKCE_PICTURES.map((picture) => (
        <Pictured key={picture.file} picture={picture} />
      ))}

      <Placed place={{ m: [47, 801, 330], d: [785, 493, 460] }}>
        <p className="font-normal leading-[normal] whitespace-nowrap text-white text-[14px] lg:text-[clamp(14px,calc(20*var(--u)),20px)]">
          <Lines lines={t.funkceVerse} />
          <span className="mt-[1.2em] block font-bold">{inline(t.funkceBold, "font-black")}</span>
        </p>
      </Placed>

      <Placed place={{ m: [194, 1097, 180], d: [1070, 933, 280] }}>
        <p className="font-medium whitespace-nowrap text-white text-[16px] leading-[20px] lg:text-[clamp(16px,calc(24*var(--u)),24px)] lg:leading-[calc(30*var(--u))]">
          <Lines lines={t.funkceDream} />
        </p>
      </Placed>
    </>
  );
}

function Pictured({ picture }: { picture: Picture }) {
  return (
    <Placed
      place={picture.place}
      className={`${picture.lettering ? "pointer-events-none" : ""} ${picture.blend ? BLEND[picture.blend] : ""}`}
    >
      <Art picture={picture} sizes="(min-width: 1024px) 30vw, 70vw" />
      {picture.noise && <span aria-hidden className="room-noise" />}
    </Placed>
  );
}

/**
 * A Listening Room (Figma "09 — Listening Room (mobile)", "14 — Listening
 * Room (desktop)", "02 — PAPER WALLS", "03 — THE BLUEPRINT", "04 — SOVIET SUNSET", "05 —
 * STATIONS OF COMFORT" and "06 / 07 — SYMMETRICA"): a black collage around the tape
 * that plays the room's track. Both layouts are absolute collages measured
 * in their own artboard's units (see .room-stage in globals.css).
 */
export async function ListeningRoom({ room }: { room: ListeningRoomInfo }) {
  const { texts: t } = await getContent();
  const collage: CollageProps = { t, name: room.titleLines.map((line) => line.toUpperCase()) };
  const staircase = `/room/${room.slug}/staircase`;
  const layout = LAYOUTS[room.collage];
  const tape: Picture = {
    file: TAPE_FILE,
    alt: "A TDK cassette tape",
    layer: "spinning_cassette_realistic 1",
    place: layout.tape,
  };
  const listen: Picture = {
    file: "room-listen.png",
    alt: "Handwritten: Listen",
    layer: "Unnamed 1",
    place: layout.listen,
    lettering: true,
  };

  return (
    <div className="min-h-dvh overflow-x-clip bg-black text-white">
      <div className="mx-auto w-full max-w-(--page) [container-type:inline-size]">
        <RoomHeader
          tone="dark"
          label={plainText(t.roomStaircase)}
          href={staircase}
          // Figma "01 — … (mobile)": "The / Staircase" at 35px from the left and
          // 45px from the top, "Public" 32px from the right and 55px down.
          phone={{ inset: "pl-[35px] pr-8", logoWidth: 76, top: { title: 44, button: 52, logo: 28 } }}
          // The monogram as large as in the room designs: its mark 118 px wide, 45 px from the top
          // (phone: 52 px wide, 30 px down). The image has a little margin around the mark.
          logo={{ width: 172, top: 40 }}
        />

        {/* A built-in track is only sent through the room's own address, to whoever has entered it. */}
        <RoomAudioProvider src={builtInTrack(room.track) ? `/room/${room.slug}/track` : room.track}>
        <main
          className="room-stage"
          aria-labelledby="room-title"
          style={{ "--mh": layout.height[0], "--dh": layout.height[1] } as CSSProperties}
        >
          {/* Desktop: the design's width for the line (Figma sets it in the wider Text Pro); phones: 15 px. */}
          <Placed place={layout.touch} className="text-center">
            <p className="font-normal leading-[normal] text-[#efefef]" style={{ fontSize: `clamp(15px, calc(26.7 * var(--u)), 26.7px)` }}>
              {inline(t.roomTouch)}
            </p>
          </Placed>

          {/* The cassette, its progress line and the LISTEN lettering stay above
              the collage, whose pictures can reach up under them (room 9). */}
          <Placed place={tape.place} className="z-[1]">
            <RoomTape title={`the track of ${plainText(room.titleLines.join(" "))}`}>
              <span className="relative block size-full">
                <Art picture={tape} sizes="(min-width: 1024px) 23vw, 50vw" />
                {imageExists(TAPE_SPIN_FILE) && (
                  // eslint-disable-next-line @next/next/no-img-element -- an animated WebP, served as is
                  <img src={`/images/${TAPE_SPIN_FILE}`} alt="" aria-hidden className="room-tape-spin absolute inset-0 size-full" />
                )}
              </span>
            </RoomTape>
          </Placed>
          <Placed place={listen.place} className="pointer-events-none z-[1]">
            <Art picture={listen} sizes="(min-width: 1024px) 24vw, 50vw" />
          </Placed>

          <Placed place={layout.intro}>
            <p className="font-normal leading-[normal] text-[#efefef] text-[13px] lg:text-[clamp(14px,calc(24*var(--u)),24px)]">
              No. {room.garmentNo} / {inline(t.roomCollection)}
            </p>
            <h1 id="room-title" className="sr-only">
              Listening Room — {plainText(room.titleLines.join(" "))}
            </h1>
            <RoomCurrentLine
              lines={room.lyrics}
              // At most four lines at a time (fewer is better): a longer line is set smaller.
              maxLines={layout.lyricLines ?? [4, 4]}
              // Scales with the collage, so a line wraps the same way at every width.
              // Phones get the width of the screen's text column (290 of 390), so
              // short words like "THE" don't end up on a line of their own.
              className="mt-[calc(15*var(--m))] w-[calc(290*var(--m))] text-[calc(24*var(--m))] leading-[1.1] font-bold uppercase lg:mt-[calc(13*var(--u))] lg:w-[calc(333*var(--u))] lg:text-[calc(40*var(--u))]"
            />
          </Placed>

          {room.collage === "pelican" && <PelicanCollage room={room} />}
          {room.collage === "paper-walls" && <PaperWallsCollage {...collage} />}
          {room.collage === "blueprint" && <BlueprintCollage {...collage} />}
          {room.collage === "soviet-sunset" && <SovietSunsetCollage {...collage} />}
          {room.collage === "stations-of-comfort" && <StationsOfComfortCollage {...collage} />}
          {room.collage === "symmetrica" && <SymmetricaCollage {...collage} />}
          {room.collage === "aliens-and-herons" && <AliensAndHeronsCollage {...collage} />}
          {room.collage === "philosophy-of-form" && <PhilosophyOfFormCollage {...collage} />}
          {room.collage === "the-signatures" && <TheSignaturesCollage {...collage} />}
          {room.collage === "funkce" && <FunkceCollage {...collage} />}
          {layout.footerY && (
            <Footer y={layout.footerY}>
              {room.garmentNo} / {inline(room.titleLines.join(" ").toUpperCase(), "font-black")}
            </Footer>
          )}

          <Placed place={layout.exit} className="text-center">
            <Link
              href={staircase}
              className="text-[15px] leading-[normal] font-normal uppercase text-[#efefef] underline decoration-from-font [text-decoration-skip-ink:none] [text-underline-position:from-font] transition-opacity hover:opacity-70 lg:text-[clamp(15px,calc(24*var(--u)),24px)]"
            >
              {inline(t.roomExit, "font-bold", { links: false })}
            </Link>
          </Placed>
        </main>
        </RoomAudioProvider>
      </div>
    </div>
  );
}
