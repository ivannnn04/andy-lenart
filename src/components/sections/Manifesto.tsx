import { Fragment } from "react";
import { Photo } from "@/components/Photo";
import { fs, placer, stage } from "@/lib/design";
import { getContent } from "@/lib/content/store";
import { inline } from "@/lib/inline";

const p = placer(3060);

/** `lines`: the quote, a line each on desktop. */
export async function Manifesto({ lines }: { lines: string[] }) {
  const { texts: t } = await getContent();
  return (
    <section
      data-reveal-children
      id="manifesto"
      aria-label="Manifesto"
      className="stage gutter mt-16 flex flex-col gap-6 md:m-0"
      style={stage(900)}
    >
      <p
        // 20px on phones (no forced line break); from md, scaled with the layout.
        className="place text-center text-[20px] font-medium uppercase leading-[1.25] md:text-[clamp(16px,calc(32*var(--u)),32px)]"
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
