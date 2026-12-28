import { lyricWords, type Lyric } from "@/lib/content/types";
import { parseInline, type InlineNode } from "@/lib/markup";

/* The karaoke of the Listening Room, also previewed in the admin. */

/** Index of the line being sung at `time` (-1 before the first one). */
export const lineAt = (lines: Lyric[], time: number) => lines.findLastIndex((line) => time >= line.time);

/** Seconds a sung letter takes, roughly, where the timing doesn't say. */
const SECONDS_PER_LETTER = 0.1;

/** Seconds before the next line by which a line is fully lit. */
const FINISH_BEFORE_NEXT = 0.4;

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/**
 * How many letters of `line` have been sung at `time` (fractional). With
 * word times each word lights up from its own start; with an end time the
 * line is spread over the time the voice takes; otherwise it goes at a
 * singing pace. It is always done 0.4 s before the next line starts.
 */
export function sungLetters(line: Lyric, next: number | undefined, time: number) {
  const words = lyricWords(line.text).map((w) => [...w].length);
  const total = words.reduce((a, b) => a + b, 0);
  // Fully lit a moment before the next line comes in, whatever the end time
  // says (the letters take a quarter second to light, see .room-letter).
  const nextBy = next === undefined ? Infinity : next - FINISH_BEFORE_NEXT;
  const until = Math.min(line.end ?? Infinity, nextBy);
  if (line.words?.length === words.length) {
    const k = line.words.findLastIndex((t) => time >= t);
    if (k < 0) return 0;
    const start = line.words[k];
    const gap = Math.min(line.words[k + 1] ?? until, until) - start;
    const length = Math.max(0.05, Math.min(gap, words[k] * SECONDS_PER_LETTER * 1.5 + 0.1));
    return words.slice(0, k).reduce((a, b) => a + b, 0) + words[k] * clamp01((time - start) / length);
  }
  const length = Math.max(
    0.1,
    line.end ? until - line.time : Math.min(total * SECONDS_PER_LETTER + 0.4, (nextBy - line.time) * 0.9),
  );
  return total * clamp01((time - line.time) / length);
}

type Letter = { char: string; bold?: boolean; italic?: boolean; underline?: boolean };

/** The line's letters, each keeping the bold, italic or underline set in the admin. */
function letters(text: string) {
  const walk = (nodes: InlineNode[], style: Omit<Letter, "char">): Letter[] =>
    nodes.flatMap((n) =>
      n.t === "text"
        ? [...n.v].map((char) => ({ char, ...style }))
        : walk(n.c, n.t === "b" ? { ...style, bold: true } : n.t === "i" ? { ...style, italic: true } : n.t === "u" ? { ...style, underline: true } : style),
    );
  return walk(parseInline(text), {});
}

/** The line's letters: sung ones lit, the rest waiting (see .room-letter). */
export function KaraokeLetters({ text, sung }: { text: string; sung: number }) {
  // Words: runs of letters between spaces (spaces kept as they are).
  const words: { space: boolean; letters: Letter[] }[] = [];
  for (const l of letters(text)) {
    const space = /\s/.test(l.char);
    const last = words[words.length - 1];
    if (last && last.space === space) last.letters.push(l);
    else words.push({ space, letters: [l] });
  }
  let index = 0;
  return (
    <span aria-hidden>
      {words.map((word, w) =>
        word.space ? (
          word.letters.map((l) => l.char).join("")
        ) : (
          // A word never breaks across lines.
          <span key={w} className="whitespace-nowrap">
            {word.letters.map((l, i) => (
              <span key={i} className={`room-letter${index++ < sung ? " is-sung" : ""}${l.bold ? " font-black" : ""}${l.italic ? " italic" : ""}${l.underline ? " underline" : ""}`}>
                {l.char}
              </span>
            ))}
          </span>
        ),
      )}
    </span>
  );
}
