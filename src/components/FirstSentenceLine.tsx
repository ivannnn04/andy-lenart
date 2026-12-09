import { inline, inlineLines } from "@/lib/inline";

/**
 * Text whose first sentence stands on a line of its own on phones, as the
 * design sets it, unless a line break was typed in the admin ("Sound and
 * garment exist as a single work." / "Accessible only…").
 */
export function FirstSentenceLine({ text }: { text: string }) {
  const split = /\n/.test(text) ? null : text.match(/^([^.!?]*[.!?])\s+([\s\S]+)$/);
  if (!split) return inlineLines(text);
  return (
    <>
      <span className="max-md:block">{inline(split[1])}</span> {inline(split[2])}
    </>
  );
}
