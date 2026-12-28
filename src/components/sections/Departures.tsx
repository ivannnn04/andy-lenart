import { At, PhoneArt } from "@/components/PhoneArt";
import { Photo } from "@/components/Photo";
import { placer, stage } from "@/lib/design";
import { getContent } from "@/lib/content/store";
import { inline } from "@/lib/inline";

const p = placer(1700);

export async function Departures() {
  const { texts: t } = await getContent();
  return (
    <section
      data-reveal-children
      aria-labelledby="departures-title"
      className="stage gutter phone-swap flex flex-col gap-6 md:m-0"
      style={stage(1360)}
    >
      {/*
        Phones (Figma phone home): the brush stroke with "DEPARTURES 1322" set
        in "exclusion" over it, two photos stepping down and "1 / 3" stacked
        beside the second. Board y 0 = 860 in the design.
      */}
      <PhoneArt height={880}>
        <At x={29} y={193} w={235}>
          <Photo
            src="/images/img-1924.webp"
            alt="Black-and-white photo of the model in the white coat covered in hand-drawn lettering, standing in front of brutalist tower blocks"
            width={235}
            height={340}
            sizes="61vw"
          />
        </At>
        <At x={49} y={625} w={60}>
          <p aria-hidden className="text-center text-[calc(64*var(--m))] leading-[normal] font-bold tracking-[0.05em] break-all uppercase">
            13
          </p>
        </At>
        <At x={147} y={565} w={193}>
          <Photo
            src="/images/photo-block-standing.webp"
            alt="Model in the white coat holding a string bag of oranges, standing on a pavement in front of a concrete housing block"
            width={193}
            height={286}
            sizes="50vw"
          />
        </At>
        <At x={54} y={14} w={448.4} className="pointer-events-none">
          <Photo src="/images/departures-banner.webp" alt="Brush-stroke signature" width={1082} height={514} sizes="115vw" objectPosition="bottom" />
        </At>
        {/*
          "DEPARTURES / 1322": the design's cut reads as heavy as our Black, so
          Black with no extra spacing (as wide as the design's 270px). Both lines
          end at the same edge: "1322" under the "S" even if the word runs wider.
        */}
        <At x={90} y={142} w={273} className="mix-blend-exclusion">
          <p aria-hidden className="flex flex-col items-end text-[calc(40*var(--m))] leading-[normal] font-black tracking-normal whitespace-nowrap text-white uppercase">
            <span>{inline(t.departuresTitle)}</span>
            <span>1322</span>
          </p>
        </At>
      </PhoneArt>

      <Photo
        src="/images/img-1924.webp"
        alt="Black-and-white photo of the model in the white coat covered in hand-drawn lettering, standing in front of brutalist tower blocks"
        width={666}
        height={965}
        sizes="(min-width: 768px) 47vw, 100vw"
        // Phones: pulled up so the signature's lower part lies over it.
        className="place w-full max-md:order-3 max-md:-mt-[calc(19%+1.5rem)]"
        style={p(82, 2053, 666)}
      />
      <Photo
        src="/images/photo-block-standing.webp"
        alt="Model in the white coat holding a string bag of oranges, standing on a pavement in front of a concrete housing block"
        width={411}
        height={608}
        sizes="(min-width: 768px) 29vw, 70vw"
        className="place w-3/4 self-end max-md:order-4"
        style={p(839, 2315, 411)}
      />
      <Photo
        src="/images/departures-banner.webp"
        alt="Brush-stroke signature"
        width={1082}
        height={514}
        sizes="(min-width: 768px) 76vw, 100vw"
        objectPosition="bottom"
        // Phones: starts around the middle of the heading and runs down over
        // the top of the photo (heading ≈ 31.5vw tall at 13vw × 2 lines).
        className="place w-full max-md:z-10 max-md:order-2 max-md:-mt-[calc(17vw+1.5rem)]"
        style={p(253, 1741, 1082)}
      />
      <h2
        id="departures-title"
        // Phones: as large as fits on one line (13vw, max 96px), centred above
        // the signature that overlaps it. Desktop (Andy's revised design): both
        // lines set to the right, "1322" under the end of "Departures", higher
        // up so the number clears the photo; set in white with "difference",
        // so it reads black on the page and the brush stroke shows through
        // light where it crosses the first letters.
        className="place text-center text-[min(13vw,96px)] font-bold uppercase leading-[normal] max-md:relative max-md:z-20 max-md:order-1 md:text-right md:text-[clamp(48px,calc(100*var(--u)),100px)] md:leading-[1.04] md:text-white md:mix-blend-difference"
        style={p(361, 1839, 911)}
      >
        {inline(t.departuresTitle, "font-black")}
        <br />
        {/* The figures end a little short of the "S" above, as drawn. */}
        <span className="md:pr-[0.07em]">1322</span>
      </h2>
    </section>
  );
}
