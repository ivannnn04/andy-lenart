import { At, PhoneArt } from "@/components/PhoneArt";
import { Photo } from "@/components/Photo";
import { fs, placer, stage } from "@/lib/design";
import { inline } from "@/lib/inline";

const p = placer(200);

const bigNumber = "place font-bold uppercase leading-[normal] max-md:order-3";

// Phones: "13" and "22" share a row; auto side margins centre that row only.
const centerRowStart = "max-md:ml-auto";
const centerRowEnd = "max-md:mr-auto";

export function Hero({ lines, tagline }: { lines: string[]; tagline: string }) {
  return (
    <section
      data-reveal-children
      aria-label="Departures 1322"
      className="stage gutter phone-swap flex flex-wrap items-end gap-x-6 gap-y-8 md:pt-0"
      style={stage(1500)}
    >
      {/*
        Phones (Figma phone home): the photo with "Fragments of Roots" over its
        left edge, "13 | 22" with the scrawl, then the two lines and the
        tagline at 15px (13 in the design, set in the wider Text Pro). Board y 0 = 140 in the design (under the 140px bar).
      */}
      <PhoneArt height={720}>
        <At x={77} y={16} w={280}>
          <Photo
            src="/images/hero-coat.webp"
            alt="Model in a long white coat with graffiti lettering, holding a checked bag, in front of a concrete housing block"
            width={280}
            height={414.6}
            sizes="72vw"
            preload
          />
        </At>
        <At x={-19} y={104} w={220} className="pointer-events-none">
          <Photo src="/images/fragments.png" alt="Fragments of Roots — hand-lettered title" width={220} height={138} sizes="56vw" />
        </At>
        {/* "13 | 22": the rule stands between them; the scrawl lies over "22" (set in "difference"). */}
        <At x={64} y={438} w={134}>
          <p aria-hidden className="text-[calc(100*var(--m))] leading-[normal] font-bold">
            13
          </p>
        </At>
        <At x={218} y={438} w={138} className="mix-blend-difference">
          <p aria-hidden className="text-[calc(100*var(--m))] leading-[normal] font-bold text-white">
            22
          </p>
        </At>
        <At x={213.25} y={443.25} w={123.9} className="pointer-events-none">
          <Photo src="/images/shape-4.png" alt="Handwritten scrawl of words" width={241} height={241} sizes="32vw" />
        </At>
        <At x={194.25} y={451} w={1.5} h={101} className="bg-black">
          <span />
        </At>
        <At x={48} y={609} w={330}>
          <div className="text-[calc(15*var(--m))] leading-[1.5] font-normal uppercase">
            <p>
              {lines.map((line, i) => (
                <span key={i} className="block">
                  {inline(line)}
                </span>
              ))}
            </p>
            <p className="mt-[1.5em] font-bold">{inline(tagline, "font-black")}</p>
          </div>
        </At>
      </PhoneArt>

      <Photo
        src="/images/hero-coat.webp"
        alt="Model in a long white coat with graffiti lettering, holding a checked bag, in front of a concrete housing block"
        width={726}
        height={1075}
        sizes="(min-width: 768px) 51vw, 100vw"
        preload
        className="place w-full max-md:order-2"
        style={p(308, 273, 726)}
      />

      <div
        className="place w-full text-[min(22px,4.3vw)] font-normal uppercase leading-[1.5] md:font-light max-md:order-5 md:text-[clamp(18px,calc(36*var(--u)),36px)]"
        // Two lines at every width. Phones: up to 22px, shrinking with the
        // screen (4.3vw) so each line still fits. From md: slightly larger
        // than the design's 32px, scaled with the layout.
        style={p(156, 1438, 600)}
      >
        {/* Two lines as in the design; each line is kept whole. */}
        <p className="whitespace-nowrap">
          {lines.map((line, i) => (
            <span key={i} className="block">
              {inline(line)}
            </span>
          ))}
        </p>
        <p className="mt-[1.5em] font-bold">{inline(tagline, "font-black")}</p>
      </div>

      <p
        aria-hidden
        className={`${bigNumber} ${centerRowStart}`}
        style={p(1099, 830, 209, { fontSize: fs(206, 96) })}
      >
        13
      </p>

      <Photo
        src="/images/fragments.png"
        alt="Fragments of Roots — hand-lettered title"
        width={630}
        height={394}
        sizes="(min-width: 768px) 44vw, 80vw"
        // Phones: pull the photo up under the lower part of the lettering
        // (ink spans the top ~49% of this frame, whose height is 0.5 × width).
        className="place w-4/5 max-md:order-1 max-md:z-10 max-md:mb-[calc(-34%-2rem)]"
        style={p(-36, 491, 630)}
      />

      {/*
        Phones: "22" and the scrawl share a box so the scrawl can lie over the
        number as in the design. From md up the wrapper is display: contents,
        so both keep their own collage positions.
      */}
      <div className={`relative max-md:order-3 md:static md:contents ${centerRowEnd}`}>
        <p
          aria-hidden
          className={bigNumber}
          style={p(1083, 1000, 243, { fontSize: fs(206, 96) })}
        >
          22
        </p>

        <div
          // Same offset as in the design: 2px right, 21px down on a 243×234 "22".
          className="place max-md:absolute max-md:left-[1%] max-md:top-[9%] max-md:w-full"
          style={p(1085, 1021, 241)}
        >
          <Photo
            src="/images/shape-4.png"
            alt="Handwritten scrawl of words"
            width={241}
            height={241}
            sizes="(min-width: 768px) 17vw, 45vw"
          />
        </div>
      </div>
    </section>
  );
}
