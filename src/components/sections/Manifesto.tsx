import { Fragment } from "react";
import { At, PhoneArt } from "@/components/PhoneArt";
import { Photo } from "@/components/Photo";
import { fs, placer, stage } from "@/lib/design";
import { getContent } from "@/lib/content/store";
import { inline } from "@/lib/inline";

const p = placer(3060);

/** `lines`: the quote, a line each on desktop. */
export async function Manifesto({ lines }: { lines: string[] }) {
  const { texts: t } = await getContent();
  // Phones: each sentence (or clause ending in ";") starts a line, and the last
  // sentence is set apart below, as in the phone design.
  const all = lines.join(" ").trim();
  // (A full stop inside an underline, "++in grief.++", ends its sentence too.)
  const split = all.match(/^([\s\S]*[.;!?…](?:\+\+|\*\*)?)\s+([^.;!?…]+[.!?…]?)$/);
  const [body, last] = split ? [split[1], split[2]] : [all, ""];
  const sentences = body.split(/(?<=[.;!?…](?:\+\+|\*\*)?)\s+/);
  return (
    <section
      data-reveal-children
      id="manifesto"
      aria-label="Manifesto"
      className="stage gutter phone-swap flex flex-col gap-6 md:m-0"
      style={stage(900)}
    >
      {/*
        Phones (Figma phone home): the quote at 12px Medium, a line per sentence,
        ++underlined++ words as typed in the admin ("in grief." in the
        design), the last sentence in Medium below; then the block photo,
        "COLLECTION 01" under its right edge and the handwriting. Board y 0 =
        1740 in the design.
      */}
      <PhoneArt height={420}>
        <At x={37} y={6} w={334}>
          {/* Medium, as in the phone design (Andy made it thicker); the underline 3px under the letters, as drawn. */}
          <div className="text-[calc(12*var(--m))] leading-[1.5] font-medium uppercase [&_.underline]:underline-offset-[0.25em]">
            <p>
              {sentences.map((s, i) => (
                <span key={i} className="block">
                  {inline(s)}
                </span>
              ))}
            </p>
            {last && <p className="mt-[1.5em] font-medium">{inline(last, "font-black")}</p>}
          </div>
        </At>
        <At x={57} y={172} w={275}>
          <Photo
            src="/images/photo-block-wide.webp"
            alt="Black-and-white photo of a concrete apartment block with enclosed balconies and a bare tree"
            width={275}
            height={187}
            sizes="71vw"
          />
        </At>
        <At x={192} y={366} w={140}>
          <p className="text-right text-[calc(16*var(--m))] leading-[1.5] font-bold whitespace-nowrap">{inline(t.manifestoLine2, "font-black")}</p>
        </At>
        {/* The ink spans 700 of the file's 782px, from 74px in. */}
        <At x={128.6} y={385} w={236.8} className="pointer-events-none">
          <Photo src="/images/signature-limbo.png" alt="Handwritten: Limbo, past, time, death, birth" width={782} height={64} sizes="61vw" />
        </At>
      </PhoneArt>

      <p
        // 20px on phones (no forced line break); from md, scaled with the layout.
        // The underlines belong to the phone design; the desktop line runs plain.
        className="place text-center text-[20px] font-medium uppercase leading-[1.25] md:text-[clamp(16px,calc(32*var(--u)),32px)] md:[&_.underline]:no-underline"
        style={p(132, 3096, 1175)}
      >
        {lines.map((line, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <>
                {" "}
                <br className="max-md:hidden" />
              </>
            )}
            {inline(line)}
          </Fragment>
        ))}
      </p>
      <p
        // Phones: extra space after the quote (24px gap + 24px).
        className="place font-bold leading-[1.5] whitespace-nowrap max-md:mt-6 md:h-[calc(600*var(--u))] md:rotate-180 md:[writing-mode:vertical-rl]"
        style={p(252, 3256, 49, { fontSize: fs(32, 20) })}
      >
        {inline(t.manifestoLine1, "font-black")}
      </p>
      <p
        className="place font-bold leading-[1.5] whitespace-nowrap max-md:order-last"
        style={p(859, 3871, 241, { fontSize: fs(32, 20) })}
      >
        {inline(t.manifestoLine2, "font-black")}
      </p>
      <Photo
        src="/images/photo-block-wide.webp"
        alt="Black-and-white photo of a concrete apartment block with enclosed balconies and a bare tree"
        width={790}
        height={538}
        sizes="(min-width: 768px) 55vw, 100vw"
        className="place w-full"
        style={p(310, 3318, 790)}
      />
      <Photo
        src="/images/signature-limbo.png"
        alt="Handwritten: Limbo, past, time, death, birth"
        width={391}
        height={32}
        sizes="(min-width: 768px) 27vw, 80vw"
        // Phones: tucked up closer under "COLLECTION 01".
        className="place w-4/5 max-md:order-last max-md:-mt-4"
        style={p(746, 3915, 391)}
      />
    </section>
  );
}
