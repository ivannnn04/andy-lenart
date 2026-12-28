import { Fragment } from "react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { CardPreview } from "@/components/product/PreviewPlayer";
import { fs, sp } from "@/lib/design";
import type { Garment } from "@/lib/content/types";
import { garmentHref, getContent } from "@/lib/content/store";
import { inline, inlineLines, plainText } from "@/lib/inline";

// Phones: 13 (the design's 12, a touch larger to read better, as Andy asked).
const label = "text-[13px] leading-[normal] font-medium tracking-[0.14em] text-muted md:text-[12px]";

const NOTIFY_HREF = "#stay-connected";

/**
 * The status line of each card. The first card whose page is not out yet is
 * always the next release: it says so and links to the sign-up form, so when
 * a garment is released the following one takes this over by itself. A
 * released card never keeps that link, and a later card never repeats it.
 */
function cardStatus(g: Garment, isNext: boolean, next: string) {
  if (isNext) return { status: next, href: NOTIFY_HREF };
  const saidNext = plainText(g.status).trim().toLowerCase() === plainText(next).trim().toLowerCase();
  if (g.page) return { status: saidNext ? "Available" : g.status, href: g.statusHref === NOTIFY_HREF ? undefined : g.statusHref };
  return { status: saidNext ? "Coming soon" : g.status, href: g.statusHref === NOTIFY_HREF ? undefined : g.statusHref };
}

export async function Collection({ garments }: { garments: Garment[] }) {
  const { texts: t } = await getContent();
  const shown = garments.filter((g) => !g.hidden);
  const next = shown.find((g) => !g.page)?.slug;
  return (
    <section
      data-reveal-children
      id="collection"
      aria-labelledby="collection-title"
      // Phones (Figma phone home): 55px under the handwriting, 22px side margins.
      className="gutter pt-[55px] max-md:px-[22px]! md:pt-[max(32px,calc(45*var(--u)))]"
    >
      <p className={label}>{inline(t.collectionLabel)}</p>
      <h2
        id="collection-title"
        // Phones: 24 (the design's 22, ~10% larger like the lines around it).
        className="mt-2 font-bold leading-[33px] text-ink md:mt-3 md:leading-[normal]"
        style={{ fontSize: fs(44, 24) }}
      >
        {inline(t.collectionTitle, "font-black")}
      </h2>
      {/* Phones: Roman, as in the phone design; desktop keeps Medium. */}
      <p className="font-normal leading-[1.2] md:font-medium" style={{ fontSize: fs(24, 13) }}>
        {inline(t.collectionNote)}
      </p>

      <ul
        data-reveal-children
        className="grid grid-cols-2 gap-x-[18px] gap-y-9 sm:gap-x-8 md:grid-cols-[repeat(4,calc(296*var(--u)))] md:gap-x-[calc(32*var(--u))] md:gap-y-[calc(64*var(--u))]"
        style={{ marginTop: sp(26, 25) }}
      >
        {shown.map((g) => {
          const { status, href: statusHref } = cardStatus(g, g.slug === next, t.collectionNext);
          return (
            <GarmentCard
              key={g.slug}
              no={g.no}
              title={g.cardTitle || g.titleLines.join(" ")}
              // The garment's title breaks where its lines do ("BORN BY THE / PELICAN
              // SCULPTURE"); a card title of its own wraps by itself.
              titleLines={g.cardTitle ? undefined : g.titleLines}
              description={g.tagline}
              status={status}
              statusHref={statusHref}
              href={g.page ? garmentHref(g.slug) : undefined}
              price={g.price || undefined}
              // Only where Andy has switched it on for the home page (Admin → garment → Card).
              preview={g.previewOnHome && g.preview.src ? g.preview : undefined}
              image={g.cardImage}
              dimmed={g.dimmed}
              titleSize={g.titleSize}
            />
          );
        })}
      </ul>

      {/*
        The panoramic strip with its handwritten caption sitting on top of it.
        The caption's bottom edge meets the strip's top edge; the lower part of
        the caption image is empty, so the lettering floats just above the strip.
        Design: strip 981 wide at x=72, caption 400 wide at x=728 (66.9%).
      */}
      <div className="relative mt-[131px] md:mt-[calc(146*var(--u))] md:w-[calc(981*var(--u))]">
        {/*
          "Listen" in the menu lands here, so the strip and its caption open the
          "For owners" section. The anchor starts where the lettering does, in
          the lower ~30% of the caption image (the rest of it is empty).
        */}
        <span
          id="listen"
          aria-hidden
          className="pointer-events-none absolute right-0 bottom-full aspect-[400/70] w-[60%] scroll-mt-6 md:right-auto md:left-[66.87%] md:w-[40.77%] md:scroll-mt-10"
        />
        <Photo
          src="/images/signature-connectivity.png"
          alt="Handwritten: Connectivity"
          width={400}
          height={229}
          sizes="(min-width: 768px) 28vw, 60vw"
          className="pointer-events-none absolute! right-0 bottom-full w-[60%] md:right-auto md:left-[66.87%] md:w-[40.77%]"
        />
        <Photo
          src="/images/film-strip.webp"
          alt="Panoramic strip of prefab housing blocks and a road sign under a grey sky"
          width={981}
          height={136}
          sizes="(min-width: 768px) 68vw, 100vw"
        />
      </div>
    </section>
  );
}

function GarmentCard({
  no,
  title,
  description,
  status,
  statusHref,
  href,
  price,
  preview,
  image,
  dimmed,
  titleSize = 22,
  titleLines,
}: {
  no: string;
  title: string;
  description: string;
  status: string;
  statusHref?: string;
  href?: string;
  price?: string;
  preview?: Garment["preview"];
  image?: Garment["cardImage"];
  dimmed?: boolean;
  titleSize?: number;
  titleLines?: string[];
}) {
  const shownTitle = (strong: string, links: boolean) =>
    titleLines && titleLines.length > 1
      ? titleLines.map((line, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <>
                {" "}
                <br />
              </>
            )}
            {inline(line, strong, { links })}
          </Fragment>
        ))
      : inline(title, strong, { links });
  return (
    <li className={dimmed ? "opacity-80" : undefined}>
      <article className="flex flex-col gap-2 md:gap-3.5">
        {image && href ? (
          // The title below is the accessible link; the photo repeats it for pointers.
          <Link href={href} tabIndex={-1} aria-hidden className="block transition-opacity duration-300 hover:opacity-85">
            <Photo
              src={image.src}
              alt=""
              width={296}
              height={380}
              sizes="(min-width: 768px) 21vw, 50vw"
            />
          </Link>
        ) : image ? (
          <Photo
            src={image.src}
            alt={image.alt}
            width={296}
            height={380}
            sizes="(min-width: 768px) 21vw, 50vw"
          />
        ) : (
          <div
            aria-hidden
            className="flex aspect-[296/380] items-center justify-center border border-dashed border-[#bfbfbf] bg-[#f5f5f5] text-[40px] font-bold md:text-[64px] text-[#d1d1d1]"
          >
            {no}
          </div>
        )}

        <div className="flex items-start justify-between text-[12px] font-medium">
          <span className="font-medium tracking-[0.08em] text-muted">No. {no}</span>
          {preview && <CardPreview title={plainText(title)} src={preview.src} duration={preview.duration} />}
        </div>

        {/* The design keeps the title to 226 of the card's 296px, so longer names break onto two lines. */}
        <h3
          className="font-bold uppercase leading-[normal] tracking-[0.01em] text-ink max-md:mt-1 md:max-w-[76.4%] md:tracking-normal"
          style={{ fontSize: fs(titleSize, 14) }}
        >
          {href ? (
            <Link href={href} className="link-draw">
              {shownTitle("font-bold", false)}
            </Link>
          ) : (
            shownTitle("font-bold", true)
          )}
        </h3>

        {/* The design sets this in Neue Haas Text, a wider cut than the Display we load; 0.04em of tracking brings ours close to its width. */}
        <p className="text-[12px] font-normal leading-[1.4] tracking-[0.04em] text-muted max-md:-mt-1 md:text-[14px]">{inlineLines(description, "font-medium")}</p>

        <div className="flex items-start justify-between font-medium">
          {statusHref ? (
            <a
              href={statusHref}
              // Phones: 12, as in the phone design (desktop keeps 11).
              className="text-[12px] whitespace-nowrap uppercase tracking-[0.08em] text-subtle link-draw max-[400px]:whitespace-normal md:text-[11px]"
            >
              {inline(status, "font-bold", { links: false })}
            </a>
          ) : (
            <span
              className={`text-[12px] md:text-[11px] whitespace-nowrap uppercase tracking-[0.02em] md:tracking-[0.08em] max-[400px]:whitespace-normal ${price ? "text-ink" : "text-subtle"}`}
            >
              {inline(status)}
            </span>
          )}
          {price && <span className="text-[12px] font-medium whitespace-nowrap text-ink md:text-[13px] md:font-normal">{inline(price)}</span>}
        </div>
      </article>
    </li>
  );
}
