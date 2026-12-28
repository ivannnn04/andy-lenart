import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Arrow";
import { ImageSlot } from "@/components/ImageSlot";
import { Photo } from "@/components/Photo";
import { Accordion } from "@/components/product/Accordion";
import { Gallery } from "@/components/product/Gallery";
import { PreviewPlayer } from "@/components/product/PreviewPlayer";
import { RequestDrawer } from "@/components/product/RequestDrawer";
import { requestSummary, requestTitle } from "@/components/product/request-summary";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { GARMENT_BAR, SiteHeader } from "@/components/sections/SiteHeader";
import { fs } from "@/lib/design";
import { getContent, getGarment } from "@/lib/content/store";
import { inline, inlineLines, plainText } from "@/lib/inline";

export async function generateStaticParams() {
  return (await getContent()).garments.filter((g) => g.page).map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collection/[slug]">): Promise<Metadata> {
  const garment = await getGarment((await params).slug);
  if (!garment) return {};
  return {
    title: `${plainText(garment.titleLines.join(" "))} — No. ${garment.no} · Andy Lenárt`,
    description: garment.tagline,
  };
}

const label = "text-[12px] leading-[normal] font-medium uppercase tracking-[0.12em] text-muted";
/** A paragraph's sentences (a closing **, _ or ++ stays with its sentence). */
const sentences = (text: string) => text.split(/(?<=[.!?…](?:\*\*|_|\+\+)?)\s+/);
const sectionLabel = "text-[14px] leading-[normal] font-medium uppercase tracking-[0.14em] md:text-[16px]";
const divider = "h-px w-full bg-[#d1d1d1]";
// A top rule spanning the full viewport width, beyond the 1440px page.
const sectionRule =
  "relative before:absolute before:top-0 before:left-1/2 before:h-px before:w-screen before:-translate-x-1/2 before:bg-[#d1d1d1]";

export default async function GarmentPage({ params }: PageProps<"/collection/[slug]">) {
  const garment = await getGarment((await params).slug);
  if (!garment) notFound();
  const { settings, texts: t } = await getContent();
  // The phone design's room glimpse: the room as a phone shows it.
  const phoneFile = `room-glimpse-${garment.slug}-phone.webp`;
  const phoneGlimpse = existsSync(path.join(process.cwd(), "public/images", phoneFile)) ? `/images/${phoneFile}` : null;

  return (
    <>
      {/* Clips at the viewport, so section rules can run edge to edge. */}
      <div className="overflow-x-clip">
        {/* The inline-size container is what the design unit (--u) measures. */}
        <div
          id="top"
          className="mx-auto w-full max-w-(--page) [container-type:inline-size]"
        >
          {/* Phones (Figma 3004:166): the home page's drawn bar, a few px apart. */}
          <SiteHeader
            variant="compact"
            title="Collection"
            phoneArt={GARMENT_BAR}
          />

          <main>
            {/* Gallery + purchase info */}
            <section data-reveal-children aria-labelledby="garment-title" className="gutter max-md:px-6!">
              <nav
                aria-label="Breadcrumb"
                className="mt-4 text-[12px] tracking-[0.04em] text-muted md:mt-[calc(25*var(--u))] md:text-[13px]"
              >
                <Link href="/#collection" className="link-draw">
                  <Arrow left className="mr-[0.65em]" />{inline(t.garmentBack, "font-bold", { links: false })}
                </Link>
                <span aria-hidden className="whitespace-pre">{"  /  "}</span>
                <span aria-current="page">No. {garment.no}</span>
              </nav>

              {/* Phones: the title and number sit above the gallery. Only one of
                  the two titles is ever displayed, so there is one h1 at a time. */}
              <div className="md:hidden">
                <h1 className="mt-[30px] text-[28px] font-bold uppercase leading-[32px] tracking-[-0.01em]">
                  {garment.titleLines.map((line, i) => (
                    <span key={line} className="block">
                      {inline(line)}
                      {i < garment.titleLines.length - 1 && " "}
                    </span>
                  ))}
                </h1>
                <p className={`${label} mt-1`}>
                  No. {garment.no} {inline(t.garmentOf)} <span aria-hidden>·</span> {inline(t.garmentCollection)}
                </p>
              </div>

              <div className="mt-[25px] grid grid-cols-1 items-start gap-[26px] md:mt-[calc(24*var(--u))] md:grid-cols-[calc(723*var(--u))_minmax(0,1fr)] md:gap-[calc(77*var(--u))]">
                <Gallery images={garment.gallery} />

                {/* Stays in view while the gallery scrolls past (desktop). */}
                <div className="flex flex-col md:sticky md:top-6 md:gap-7">
                  <p className={`${label} max-md:hidden`}>
                    No. {garment.no} {inline(t.garmentOf)} <span aria-hidden>·</span> {inline(t.garmentCollection)}
                  </p>
                  <h1
                    id="garment-title"
                    className="font-bold uppercase leading-[normal] tracking-[-0.01em] max-md:hidden"
                    style={{ fontSize: fs(40, 30) }}
                  >
                    {garment.titleLines.map((line, i) => (
                      <span key={line} className="block">
                        {inline(line)}
                        {i < garment.titleLines.length - 1 && " "}
                      </span>
                    ))}
                  </h1>
                  <p
                    className="font-light leading-[1.4] text-[#595959] max-md:px-[19px] max-md:text-center md:italic"
                    style={{ fontSize: fs(20, 15) }}
                  >
                    {inlineLines(garment.tagline, "font-medium")}
                  </p>

                  <div className="flex flex-col gap-3 max-md:mt-[22px]">
                    <PreviewPlayer
                      src={garment.preview.src}
                      duration={garment.preview.duration}
                      waveform={garment.preview.waveform}
                    />
                    <p className="text-[12px] font-normal tracking-[0.04em] text-muted md:text-[13px] md:font-light md:tracking-normal">
                      <NoteLines text={t.garmentPreviewNote} />
                    </p>
                  </div>

                  <div className={`${divider} max-md:mt-2.5`} />

                  {/* Figma "Frame" 857:373: the price in Light, 20 (phones 16), beside the availability. */}
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 max-md:mt-9">
                    <p
                      className="font-light leading-[normal] text-ink"
                      style={{ fontSize: fs(20, 16) }}
                    >
                      {inline(garment.price)}
                    </p>
                    <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#595959]">
                      {inline(garment.availability)}
                    </p>
                  </div>
                  <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#595959] max-md:mt-3.5 md:text-[15px]">
                    {inline(garment.size)}
                  </p>

                  <div className="max-md:mt-[29px]">
                  <RequestDrawer
                    slug={garment.slug}
                    no={garment.no}
                    title={requestTitle(garment)}
                    summary={requestSummary(garment)}
                    photo={garment.gallery[garment.requestPhoto]}
                    email={settings.contactEmail}
                  />
                  </div>

                  <div className={`${divider} max-md:hidden`} />

                  <div className="max-md:mt-9">
                    <Accordion items={garment.details} />
                  </div>
                </div>
              </div>
            </section>

            {/* The concept, its photo and the music credits */}
            <section
              data-reveal-children
              aria-labelledby="concept-title"
              className={`${sectionRule} gutter mt-[41px] max-md:px-6! pt-[34px] pb-7 md:mt-[calc(54*var(--u))] md:grid md:grid-cols-[calc(321*var(--u))_minmax(0,1fr)] md:gap-x-[calc(65*var(--u))] md:pt-[calc(43*var(--u))] md:pb-[calc(33*var(--u))]`}
            >
              <div>
                <p className={`${sectionLabel} text-muted`}>{inline(t.garmentConcept)}</p>
                <h2
                  id="concept-title"
                  className="mt-[9px] font-bold uppercase leading-[normal] md:mt-3"
                  style={{ fontSize: fs(30, 24) }}
                >
                  {garment.titleLines.map((line) => (
                    <span key={line} className="block">
                      {inline(line)}{" "}
                    </span>
                  ))}
                </h2>
              </div>

              <div className="mt-6 md:mt-[calc(31*var(--u))]">
                {/* Phones follow the phone design: ++underlined++ words (the line
                    3px under the letters) and the closing paragraph in Roman; each
                    sentence starts a line, 14px in a block 346 of 390px wide, both
                    growing with the screen so the lines break where the design's
                    do. The desktop design has neither. */}
                {garment.concept.paragraphs.map((text, i, all) => (
                  <p
                    key={i}
                    // The closing line is narrower (300px), so it breaks after
                    // "by the" as drawn.
                    className={`leading-[1.6] max-md:text-[calc(14*min(100cqw/390,1.6px))]! max-md:[&_.underline]:underline-offset-[0.25em] md:font-light md:[&_.underline]:no-underline ${
                      i && i === all.length - 1
                        ? "font-normal max-md:w-[calc(300*min(100cqw/390,1.6px))]"
                        : "font-light max-md:w-[calc(346*min(100cqw/390,1.6px))]"
                    } ${i ? "mt-[1.6em]" : ""}`}
                    style={{ fontSize: fs(22, 14) }}
                  >
                    {sentences(text).map((sentence, j) => (
                      <span key={j} className="max-md:block">
                        {j > 0 && " "}
                        {inline(sentence)}
                      </span>
                    ))}
                  </p>
                ))}
                <ImageSlot
                  image={garment.concept.image}
                  sizes="(min-width: 768px) 64vw, 100vw"
                  className="mx-auto mt-6 w-[82.5%] md:mt-[calc(40*var(--u))] md:-ml-[calc(9*var(--u))] md:w-[calc(918*var(--u))]"
                />
                <blockquote
                  className="mx-auto mt-[17px] max-w-[232px] text-center font-light italic leading-[1.35] md:mt-[calc(28*var(--u))] md:max-w-none"
                  style={{ fontSize: fs(30, 14) }}
                >
                  {inline(garment.concept.quote, "font-medium")}
                </blockquote>
              </div>

              <p className={`${sectionLabel} mt-[55px] text-muted max-md:text-[13px] md:mt-[calc(100*var(--u))]`}>{inline(t.garmentMusic)}</p>
              <ul className="mt-[18px] flex flex-col gap-[15px] md:mt-[calc(100*var(--u))] md:flex-row md:gap-[calc(80*var(--u))]">
                {garment.credits.map((credit) => (
                  <li key={credit.name} className="md:w-[calc(410*var(--u))]">
                    <p className="font-medium" style={{ fontSize: fs(20, 13) }}>
                      {inline(credit.name)}
                    </p>
                    <p className="font-normal text-muted md:mt-1.5 md:font-light" style={{ fontSize: fs(18, 12) }}>
                      {inline(credit.role, "font-medium")}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            {/* What owning the piece unlocks */}
            <section
              data-reveal-children
              aria-labelledby="inside-title"
              className={`${sectionRule} gutter grid max-md:px-6! grid-cols-1 items-start gap-[46px] pt-[49px] pb-[103px] md:grid-cols-[calc(656*var(--u))_calc(560*var(--u))] md:gap-[calc(46*var(--u))] md:pt-[calc(129*var(--u))] md:pb-[calc(160*var(--u))]`}
            >
              <div>
                <p className={`${sectionLabel} text-[#8c8c8c]`}>{inline(t.garmentInside)}</p>
                <h2
                  id="inside-title"
                  className="mt-3 font-bold uppercase leading-[normal] md:mt-5"
                  style={{ fontSize: fs(44, 24) }}
                >
                  {garment.inside.title.map((line) => (
                    <span key={line} className="block">
                      {inline(line)}{" "}
                    </span>
                  ))}
                </h2>
                {garment.inside.paragraphs.map((text, i) => (
                  <p
                    key={i}
                    // Phones, as in Figma: each sentence on a line of its own, at
                    // 12px (the design's size) in a block 355 of 390px wide, as in
                    // the design. Both grow with the screen, so
                    // the lines break where the design's do on any phone.
                    className={`max-w-[535px] font-normal leading-[1.55] max-md:w-[calc(355*min(100cqw/390,1.6px))] max-md:max-w-none max-md:text-[calc(12*min(100cqw/390,1.6px))]! ${i ? "mt-[1.55em]" : "mt-5"}`}
                    style={{ fontSize: fs(18, 12) }}
                  >
                    {sentences(text).map((sentence, j) => (
                      <span key={j} className="max-md:block">
                        {j > 0 && " "}
                        {inline(sentence, "font-medium")}
                      </span>
                    ))}
                  </p>
                ))}
              </div>
              {/* Phones: a narrower glimpse with the "Connectivity" lettering
                  trailing off it, as in the design: the room as a phone shows it
                  (room-glimpse-<slug>-phone.webp, this garment's own room),
                  blurred as a whole so its edges soften into the page. */}
              <div className="relative max-md:ml-8 max-md:w-[175px]">
                <ImageSlot
                  image={garment.inside.image}
                  sizes="(min-width: 768px) 39vw, 175px"
                  tone="dark"
                  label="Blurred glimpse of room"
                  className={phoneGlimpse ? "w-full max-md:hidden" : "w-full max-md:aspect-[175/266]! max-md:[&_img]:blur-[2.5px]"}
                />
                {phoneGlimpse && (
                  <Photo
                    src={phoneGlimpse}
                    alt={garment.inside.image.alt}
                    width={175}
                    height={266}
                    sizes="175px"
                    objectPosition="top"
                    className="blur-[3px] md:hidden"
                  />
                )}
                {/* Figma "Noise" (Duo, black and white at 25%, fine) over the glimpse. */}
                <span aria-hidden className={`glimpse-noise ${phoneGlimpse ? "glimpse-noise-soft" : ""}`} />
                <Photo
                  src="/images/signature-connectivity.png"
                  alt=""
                  width={400}
                  height={229}
                  sizes="227px"
                  className="pointer-events-none absolute! top-[185px] left-[76px] w-[227px] md:hidden"
                />
              </div>
            </section>
          </main>
        </div>
      </div>
      <SiteFooter />
      <ScrollReveal />
    </>
  );
}

/**
 * The note under the player; on phones its first sentence gets a line of its
 * own ("Preview · 30 seconds." / "You'll find the full track…").
 */
function NoteLines({ text }: { text: string }) {
  const split = text.match(/^([^.!?]*[.!?])\s+([\s\S]+)$/);
  if (!split) return inline(text, "font-medium");
  return (
    <>
      {inline(split[1], "font-medium")}{" "}
      <span className="max-md:block">{inline(split[2], "font-medium")}</span>
    </>
  );
}
