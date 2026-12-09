import { Photo } from "@/components/Photo";
import type { HomeContent } from "@/lib/content/types";
import { fs, sp } from "@/lib/design";
import { inline, inlineLines } from "@/lib/inline";

// Phones: the width each step's text has in the design (01–03), which sets
// where its lines break ("…connecting every" / "owner across…").
const PHONE_BODY_WIDTH = ["max-md:max-w-[356px]", "max-md:max-w-[345px]", "max-md:max-w-[312px]"];

/**
 * A step's text. Phones (as in the design): its first sentence on a line of
 * its own when no line break was typed in the admin ("Sound and garment
 * exist as a single work." / "Accessible only…").
 */
function StepBody({ text }: { text: string }) {
  const split = /\n/.test(text) ? null : text.match(/^([^.!?]*[.!?])\s+([\s\S]+)$/);
  if (!split) return inlineLines(text);
  return (
    <>
      <span className="max-md:block">{inline(split[1])}</span> {inline(split[2])}
    </>
  );
}

export function ForOwners({ owners }: { owners: HomeContent["owners"] }) {
  return (
    <section
      data-reveal-children
      aria-labelledby="owners-title"
      // Phones (Figma phone home): 20px side margins, smaller type.
      className="gutter max-md:px-5!"
      style={{ paddingTop: sp(66, 33) }}
    >
      <p className="text-[12px] leading-[normal] font-medium tracking-[0.14em] text-muted">{inline(owners.label)}</p>
      <h2
        id="owners-title"
        // Phones: 28 (the design's 25, a little larger as Andy asked).
        className="mt-2 font-bold leading-[normal] md:mt-3"
        style={{ fontSize: fs(44, 28) }}
      >
        {inline(owners.title, "font-black")}
      </h2>

      <ol data-reveal-children className="flex flex-col" style={{ marginTop: sp(30, 21), gap: sp(40, 23) }}>
        {owners.steps.map((step, i) => (
          <li key={step.title}>
            <span aria-hidden className="block font-bold leading-[normal]" style={{ fontSize: fs(64, 36) }}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="font-bold leading-[normal] text-ink" style={{ fontSize: fs(22, 16) }}>
              {inline(step.title, "font-black")}
            </h3>
            <p
              className={`mt-[22px] font-normal leading-[1.55] text-body md:mt-1.5 md:max-w-[calc(1227*var(--u))] ${PHONE_BODY_WIDTH[i] ?? ""}`}
              style={{ fontSize: fs(20, 13) }}
            >
              <StepBody text={step.body} />
            </p>
          </li>
        ))}
      </ol>

      <div className="relative max-md:flex max-md:flex-col max-md:pl-[9px]" style={{ marginTop: sp(59, 32) }}>
        <Photo
          src="/images/line-thick.png"
          alt="Hand-drawn underline"
          width={583}
          height={156}
          sizes="(min-width: 768px) 41vw, 80vw"
          // Phones: a block under the statement (the stroke sits at ~61% of the
          // image height, so it is pulled up to land ~8px below the text).
          // From md: behind the text at the design position.
          className="pointer-events-none w-[180px] max-md:order-last max-md:-mt-[22px] md:absolute! md:top-[calc(16*var(--u))] md:left-[calc(5*var(--u))] md:w-[calc(583*var(--u))]"
        />
        <p className="relative text-[13px] font-normal leading-[1.25] md:text-[clamp(24px,calc(40*var(--u)),40px)] md:leading-[1.2]">
          {inline(owners.statement)}
          <br />
          <span className="font-medium">{inline(owners.statementBold)}</span>
        </p>
      </div>
    </section>
  );
}
