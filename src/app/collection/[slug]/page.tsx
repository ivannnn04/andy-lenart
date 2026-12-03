import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Arrow";
import { ImageSlot } from "@/components/ImageSlot";
import { Accordion } from "@/components/product/Accordion";
import { Gallery } from "@/components/product/Gallery";
import { PreviewPlayer } from "@/components/product/PreviewPlayer";
import { RequestDrawer } from "@/components/product/RequestDrawer";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { SiteHeader } from "@/components/sections/SiteHeader";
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
const sectionLabel = "text-[14px] leading-[normal] font-medium uppercase tracking-[0.14em] md:text-[16px]";
const divider = "h-px w-full bg-[#d1d1d1]";
// A top rule spanning the full viewport width, beyond the 1440px page.
const sectionRule =
  "relative before:absolute before:top-0 before:left-1/2 before:h-px before:w-screen before:-translate-x-1/2 before:bg-[#d1d1d1]";

export default async function GarmentPage({ params }: PageProps<"/collection/[slug]">) {
  const garment = await getGarment((await params).slug);
  if (!garment) notFound();
  const { settings, texts: t } = await getContent();

  return (
    <>
      {/* Clips at the viewport, so section rules can run edge to edge. */}
      <div className="overflow-x-clip">
        {/* The inline-size container is what the design unit (--u) measures. */}
        <div
          id="top"
          className="mx-auto w-full max-w-[1440px] [container-type:inline-size]"
        >
          <SiteHeader variant="compact" title="Collection" />

          <main>
            {/* Gallery + purchase info */}
            <section data-reveal-children aria-labelledby="garment-title" className="gutter">
              <nav
                aria-label="Breadcrumb"
                className="mt-10 text-[13px] tracking-[0.04em] text-muted md:mt-[calc(25*var(--u))]"
              >
                <Link href="/#collection" className="link-draw">
                  <Arrow left className="mr-[0.65em]" />{inline(t.garmentBack, "font-bold", { links: false })}
                </Link>
                <span aria-hidden className="whitespace-pre">{"  /  "}</span>
                <span aria-current="page">No. {garment.no}</span>
              </nav>

              <div className="mt-6 grid grid-cols-1 items-start gap-10 md:mt-[calc(24*var(--u))] md:grid-cols-[calc(723*var(--u))_minmax(0,1fr)] md:gap-[calc(77*var(--u))]">
                <Gallery images={garment.gallery} />

                {/* Stays in view while the gallery scrolls past (desktop). */}
                <div className="flex flex-col gap-7 md:sticky md:top-6">
                  <p className={label}>
                    No. {garment.no} {inline(t.garmentOf)} <span aria-hidden>·</span> {inline(t.garmentCollection)}
                  </p>
                  <h1
                    id="garment-title"
                    className="font-bold uppercase leading-[normal] tracking-[-0.01em]"
                    style={{ fontSize: fs(40, 30) }}
                  >
                    {garment.titleLines.map((line, i) => (
                      <span key={line} className="block">
                        {inline(line)}
                        {i < garment.titleLines.length - 1 && " "}
                      </span>
                    ))}
                  </h1>
                  <p className="font-light italic leading-[1.4] text-[#595959]" style={{ fontSize: fs(20, 18) }}>
                    {inlineLines(garment.tagline, "font-medium")}
                  </p>

                  <div className="flex flex-col gap-3">
                    <PreviewPlayer
                      src={garment.preview.src}
                      duration={garment.preview.duration}
                      waveform={garment.preview.waveform}
                    />
                    <p className="text-[13px] font-light text-muted">
                      {inline(t.garmentPreviewNote, "font-medium")}
                    </p>
                  </div>

                  <div className={divider} />

                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <p className="font-ui font-bold leading-[normal] text-ink" style={{ fontSize: fs(32, 26) }}>
                      {inline(garment.price)}
                    </p>
                    <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#595959]">
                      {inline(garment.availability)}
                    </p>
                  </div>
                  <p className="text-[15px] font-medium uppercase tracking-[0.1em] text-[#595959]">
                    {inline(garment.size)}
                  </p>

                  <RequestDrawer
                    no={garment.no}
                    title={plainText(garment.titleLines.join(" "))}
                    summary={[garment.size.toUpperCase(), garment.price, garment.remaining].join(" · ")}
                    photo={garment.gallery[garment.requestPhoto]}
                    email={settings.contactEmail}
                  />

                  <div className={divider} />

                  <Accordion items={garment.details} />
                </div>
              </div>
            </section>

            {/* The concept, its photo and the music credits */}
            <section
              data-reveal-children
              aria-labelledby="concept-title"
              className={`${sectionRule} gutter mt-16 pt-12 pb-10 md:mt-[calc(54*var(--u))] md:grid md:grid-cols-[calc(321*var(--u))_minmax(0,1fr)] md:gap-x-[calc(65*var(--u))] md:pt-[calc(43*var(--u))] md:pb-[calc(33*var(--u))]`}
            >
              <div>
                <p className={`${sectionLabel} text-muted`}>{inline(t.garmentConcept)}</p>
                <h2
                  id="concept-title"
                  className="mt-3 font-bold uppercase leading-[normal]"
                  style={{ fontSize: fs(30, 26) }}
                >
                  {garment.titleLines.map((line) => (
                    <span key={line} className="block">
                      {inline(line)}{" "}
                    </span>
                  ))}
                </h2>
              </div>

              <div className="mt-6 md:mt-[calc(31*var(--u))]">
                {garment.concept.paragraphs.map((text, i) => (
                  <p
                    key={i}
                    className={`font-light leading-[1.6] ${i ? "mt-[1.6em]" : ""}`}
                    style={{ fontSize: fs(22, 18) }}
                  >
                    {inline(text)}
                  </p>
                ))}
                <ImageSlot
                  image={garment.concept.image}
                  sizes="(min-width: 768px) 64vw, 100vw"
                  className="mt-10 w-full md:mt-[calc(40*var(--u))] md:-ml-[calc(9*var(--u))] md:w-[calc(918*var(--u))]"
                />
                <blockquote
                  className="mt-7 text-center font-light italic leading-[1.35] md:mt-[calc(28*var(--u))]"
                  style={{ fontSize: fs(30, 22) }}
                >
                  {inline(garment.concept.quote, "font-medium")}
                </blockquote>
              </div>

              <p className={`${sectionLabel} mt-16 text-muted md:mt-[calc(100*var(--u))]`}>{inline(t.garmentMusic)}</p>
              <ul className="mt-4 flex flex-col gap-6 md:mt-[calc(100*var(--u))] md:flex-row md:gap-[calc(80*var(--u))]">
                {garment.credits.map((credit) => (
                  <li key={credit.name} className="md:w-[calc(410*var(--u))]">
                    <p className="font-medium" style={{ fontSize: fs(20, 18) }}>
                      {inline(credit.name)}
                    </p>
                    <p className="mt-1.5 font-light text-muted" style={{ fontSize: fs(18, 16) }}>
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
              className={`${sectionRule} gutter grid grid-cols-1 items-start gap-10 pt-16 pb-24 md:grid-cols-[calc(656*var(--u))_calc(560*var(--u))] md:gap-[calc(46*var(--u))] md:pt-[calc(129*var(--u))] md:pb-[calc(160*var(--u))]`}
            >
              <div>
                <p className={`${sectionLabel} text-[#8c8c8c]`}>{inline(t.garmentInside)}</p>
                <h2
                  id="inside-title"
                  className="mt-5 font-bold uppercase leading-[normal]"
                  style={{ fontSize: fs(44, 30) }}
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
                    className={`max-w-[535px] font-normal leading-[1.55] ${i ? "mt-[1.55em]" : "mt-5"}`}
                    style={{ fontSize: fs(18, 16) }}
                  >
                    {inline(text, "font-medium")}
                  </p>
                ))}
              </div>
              <ImageSlot
                image={garment.inside.image}
                sizes="(min-width: 768px) 39vw, 100vw"
                tone="dark"
                label="Blurred glimpse of room"
                className="w-full"
              />
            </section>
          </main>
        </div>
      </div>
      <SiteFooter />
      <ScrollReveal />
    </>
  );
}
