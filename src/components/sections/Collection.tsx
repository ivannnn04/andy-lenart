import Link from "next/link";
import { Photo } from "@/components/Photo";
import { CardPreview } from "@/components/product/PreviewPlayer";
import { fs, sp } from "@/lib/design";
import type { Garment } from "@/lib/content/types";
import { garmentHref, getContent } from "@/lib/content/store";
import { inline, inlineLines, plainText } from "@/lib/inline";

const label = "text-[12px] leading-[normal] font-medium tracking-[0.14em] text-muted";

export async function Collection({ garments }: { garments: Garment[] }) {
  const { texts: t } = await getContent();
  return (
    <section
      data-reveal-children
      id="collection"
      aria-labelledby="collection-title"
      // Phones: a larger 96px gap after the manifesto.
      className="gutter pt-24 md:pt-[max(32px,calc(45*var(--u)))]"
    >
      <p className={label}>{inline(t.collectionLabel)}</p>
      <h2
        id="collection-title"
        className="mt-3 font-bold leading-[normal] text-ink"
        style={{ fontSize: fs(44, 30) }}
      >
        {inline(t.collectionTitle, "font-black")}
      </h2>
      <p className="font-medium leading-[1.2]" style={{ fontSize: fs(24, 16) }}>
        {inline(t.collectionNote)}
      </p>

      <ul
        data-reveal-children
        className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 md:grid-cols-[repeat(4,calc(296*var(--u)))] md:gap-x-[calc(32*var(--u))] md:gap-y-[calc(64*var(--u))]"
        style={{ marginTop: sp(26, 20) }}
      >
        {garments
          .filter((g) => !g.hidden)
          .map((g) => (
            <GarmentCard
              key={g.slug}
              no={g.no}
              title={g.cardTitle || g.titleLines.join(" ")}
              description={g.tagline}
              status={g.status}
              statusHref={g.statusHref}
              href={g.page ? garmentHref(g.slug) : undefined}
              price={g.price || undefined}
              preview={g.preview.src ? g.preview : undefined}
              image={g.cardImage}
              dimmed={g.dimmed}
              titleSize={g.titleSize}
            />
          ))}
      </ul>

      {/*
        The panoramic strip with its handwritten caption sitting on top of it.
        The caption's bottom edge meets the strip's top edge; the lower part of
        the caption image is empty, so the lettering floats just above the strip.
        Design: strip 981 wide at x=72, caption 400 wide at x=728 (66.9%).
      */}
      <div className="relative mt-44 md:mt-[calc(146*var(--u))] md:w-[calc(981*var(--u))]">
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
}) {
  return (
    <li className={dimmed ? "opacity-80" : undefined}>
      <article className="flex flex-col gap-3.5">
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
            className="flex aspect-[296/380] items-center justify-center border border-dashed border-[#bfbfbf] bg-[#f5f5f5] text-[64px] font-bold text-[#d1d1d1]"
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
          className="max-w-[76.4%] font-bold uppercase leading-[normal] text-ink"
          style={{ fontSize: fs(titleSize, 16) }}
        >
          {href ? (
            <Link href={href} className="link-draw">
              {inline(title, "font-bold", { links: false })}
            </Link>
          ) : (
            inline(title)
          )}
        </h3>

        <p className="text-[14px] font-normal leading-[1.4] text-muted">{inlineLines(description, "font-medium")}</p>

        <div className="flex items-start justify-between font-medium">
          {statusHref ? (
            <a
              href={statusHref}
              className="text-[11px] whitespace-nowrap uppercase tracking-[0.08em] text-subtle link-draw max-[400px]:whitespace-normal"
            >
              {inline(status, "font-bold", { links: false })}
            </a>
          ) : (
            <span
              className={`text-[11px] whitespace-nowrap uppercase tracking-[0.08em] max-[400px]:whitespace-normal ${price ? "text-ink" : "text-subtle"}`}
            >
              {inline(status)}
            </span>
          )}
          {price && <span className="text-[13px] font-normal whitespace-nowrap text-ink">{inline(price)}</span>}
        </div>
      </article>
    </li>
  );
}
