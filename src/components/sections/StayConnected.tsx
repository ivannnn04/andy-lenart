import { FirstSentenceLine } from "@/components/FirstSentenceLine";
import { At, PhoneArt } from "@/components/PhoneArt";
import { Photo } from "@/components/Photo";
import { fs, placer, sp } from "@/lib/design";
import type { HomeContent } from "@/lib/content/types";
import { StayConnectedForm } from "./StayConnectedForm";
import { inline } from "@/lib/inline";

const p = placer(7185);

export function StayConnected({
  text,
  email,
}: {
  text: HomeContent["stayConnected"];
  email: string;
}) {
  return (
    <section
      data-reveal-children
      aria-labelledby="stay-connected-title"
      // Phones (Figma phone home): the photo comes first, 20px side margins.
      className="gutter relative max-md:flex max-md:flex-col max-md:px-5!"
      style={{ paddingTop: sp(238, 40), paddingBottom: sp(193, 94) }}
    >
      {/*
        Phones: the photo with the brush signature over its left side and the
        white monogram on it, 105px above the heading. Set 12% larger than the
        design (around its centre), as Andy asked, so it reads better.
      */}
      <PhoneArt height={349}>
        <At x={161.12} y={0} w={164.64}>
          <Photo
            src="/images/newsletter-photo.webp"
            alt="Black-and-white photo of the model in the white coat with a string bag, standing on concrete steps below brutalist towers"
            width={147}
            height={218}
            sizes="38vw"
          />
        </At>
        <At x={50.24} y={14.56} w={171.36} className="pointer-events-none">
          <Photo src="/images/signature-brush.webp" alt="Brush-stroke signature" width={153} height={153} sizes="40vw" />
        </At>
        <At x={211.52} y={105.28} w={64.96} className="pointer-events-none">
          <Photo src="/images/newsletter-mark.png" alt="White Andy Lenárt monogram and hand-lettered name over the photo" width={58} height={41} sizes="15vw" />
        </At>
      </PhoneArt>

      {/* "Own" lands on the heading, with a little white space above it. */}
      <div id="stay-connected" data-reveal-children className="scroll-mt-10 md:scroll-mt-16 md:pl-[calc(26*var(--u))]">
        <h2
          id="stay-connected-title"
          // Phones: Bold, as in the phone design (Andy: too thin). Desktop keeps
          // Medium, a touch lighter than the design's Bold, as Andy asked before.
          className="font-bold md:font-medium uppercase leading-none max-md:max-w-[326px] md:max-w-[calc(688*var(--u))]"
          style={{ fontSize: fs(72, 33) }}
        >
          {inline(text.title, "font-black")}
        </h2>
        <p
          className="font-normal leading-[1.2] md:max-w-[calc(723*var(--u))]"
          style={{ marginTop: sp(24, 13), fontSize: fs(24, 15) }}
        >
          {/* Phones: "Receive an email…" starts a line, as in the design. */}
          <FirstSentenceLine text={text.subtitle} />
        </p>
        <StayConnectedForm email={email} />
      </div>

      <div
        className="place relative mt-16 w-3/4 max-md:hidden"
        style={p(895, 7382, 434)}
      >
        <Photo
          src="/images/newsletter-photo.webp"
          alt="Black-and-white photo of the model in the white coat with a string bag, standing on concrete steps below brutalist towers"
          width={434}
          height={642}
          sizes="(min-width: 768px) 30vw, 75vw"
        />
        <Photo
          src="/images/newsletter-mark.png"
          alt="White Andy Lenárt monogram and hand-lettered name over the photo"
          width={164}
          height={116}
          sizes="(min-width: 768px) 12vw, 28vw"
          className="absolute! left-[31.1%] top-[43.9%] w-[37.8%]"
        />
      </div>

      {/*
        One line at every width: the paragraph is a size container and the
        address is sized from its width (the address is ≈12.7em wide in the
        wider fallback font; /13.2 leaves a margin), capped at the design's 93px.
      */}
      <p
        className="[container-type:inline-size] md:pl-[calc(19*var(--u))]"
        style={{ marginTop: sp(142, 48) }}
      >
        <a
          href={`mailto:${email}`}
          className="font-medium leading-[1.2] whitespace-nowrap link-sweep"
          style={{ fontSize: "min(93px, calc(100cqw / 12.5))" }}
        >
          {email}
        </a>
      </p>
    </section>
  );
}
