import Link from "next/link";
import { MobileNav } from "@/components/MobileNav";
import { Photo } from "@/components/Photo";
import { SoundWave } from "@/components/SoundWave";
import { placer, stage } from "@/lib/design";
import { getContent } from "@/lib/content/store";
import { inline } from "@/lib/inline";

const p = placer(0);

/** The phone bar's places (design px) on the home page and the garment pages. */
export const GARMENT_BAR = { waveLeft: -14, logoShift: -0.5, buttonRight: 32 };

/**
 * Design coordinates per header variant: the homepage header, and the smaller
 * "compact" one used on inner pages (e.g. a garment page).
 */
const VARIANTS = {
  home: {
    height: 200,
    // The Figma layer starts 18px above the artboard; this is its visible part.
    wave: p(14, 0, 308),
    logo: p(588, 34, 166),
    logoHref: "#top",
    logoTitle: "Back to top",
    nav: p(917, 88, 418),
    // Nav right edge sits at x=1335 in the design.
    navRight: "md:right-[calc(105*var(--u))]",
  },
  compact: {
    height: 130,
    // Sized and placed so the drawn wave matches the design (78px wide,
    // from x=55, y=40); the image has empty space around the drawing.
    wave: p(-3, 5, 226),
    logo: p(629, 25, 115),
    logoHref: "/",
    logoTitle: "Home",
    nav: p(913, 57, 418),
    // Nav right edge sits at x=1331 in the design.
    navRight: "md:right-[calc(109*var(--u))]",
  },
} as const;

/**
 * Phones get the compact bar (page name · monogram · "Public" menu) on every
 * page; from md the art-directed header below takes over. Both stay at the
 * top of the screen while the page scrolls.
 */
export async function SiteHeader({
  variant = "home",
  title,
  inset,
  phoneArt,
}: {
  variant?: keyof typeof VARIANTS;
  /**
   * Phones: the art-directed bar (drawn wave · monogram · underlined "Public")
   * instead of the page-name bar. The home page always has it; a garment page
   * asks for it with its own small offsets from the design.
   */
  phoneArt?: { waveLeft: number; logoShift: number; buttonRight: number };
  /** Page name shown on the left of the phone header (none puts "Public" there). */
  title?: string;
  /** Side padding of the phone header, when the page uses its own. */
  inset?: string;
}) {
  const v = VARIANTS[variant];
  // The home page uses the garment page's places too (Andy: the monogram sat
  // too close to "Public" and the bar jumped between the two pages).
  const art = phoneArt ?? GARMENT_BAR;
  const { nav } = (await getContent()).settings;
  const contents = (
    <>
      {/* Also the switch for the site's background track (see BackgroundTrack). */}
      <SoundWave className="place w-28" style={v.wave}>
        <Photo
          src="/images/radio-wave.png"
          alt="Hand-drawn sound wave"
          width={308}
          height={194}
          sizes="(min-width: 768px) 22vw, 112px"
        />
      </SoundWave>
      {/* The logo never moves: no reveal, no hover effect. Links move inside
          the site without reloading, so the music keeps playing. */}
      <Link
        href={v.logoHref}
        title={v.logoTitle}
        data-reveal-skip
        className="place w-16"
        style={v.logo}
      >
        <Photo
          src="/images/logo-mark.png"
          alt="Andy Lenárt monogram"
          width={166}
          height={141}
          sizes="(min-width: 768px) 12vw, 64px"
          preload
        />
      </Link>
      <nav
        aria-label="Primary"
        // Anchored to its right edge so it never runs off-screen or into the
        // logo at narrower widths.
        className={`place w-full md:left-auto! md:w-auto! ${v.navRight}`}
        style={v.nav}
      >
        <ul
          className="flex flex-wrap justify-center gap-x-[clamp(8px,4vw,20px)] gap-y-2 text-[clamp(11px,3.4vw,14px)] font-black uppercase leading-[0.9] whitespace-nowrap md:flex-nowrap md:justify-between md:gap-[max(12px,calc(25*var(--u)))] md:text-[clamp(11px,calc(18*var(--u)),18px)]"
        >
          {nav.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="link-draw">
                {inline(item.label, "font-black", { links: false })}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
  return (
    <>
      {variant === "home" || phoneArt ? (
        // Figma (phone home): the sound wave on the left, a 91px monogram 36px
        // down, "Public" bold and underlined on the right; the bar is 140px.
        // Drawn in --hu (globals.css): with the screen's width, 10% larger
        // than the design, as Andy asked.
        <MobileNav
          nav={nav}
          title={<span aria-hidden />}
          inset={inset}
          className="md:hidden"
          height={140}
          logoWidth={91}
          top={{ title: 0, button: 62.5, logo: 36 }}
          place={{ logoShift: art.logoShift, buttonRight: art.buttonRight }}
          boldButton
          scale="var(--hu)"
          lead={
            <SoundWave
              className="absolute z-10"
              style={{ left: `calc(${art.waveLeft} * var(--hu))`, top: "calc(21 * var(--hu))", width: "calc(186 * var(--hu))" }}
            >
              <Photo src="/images/radio-wave.png" alt="Hand-drawn sound wave" width={308} height={194} sizes="230px" />
            </SoundWave>
          }
        />
      ) : (
        <MobileNav nav={nav} title={title} inset={inset} className="md:hidden" />
      )}
      {/* Stays at the top of the screen, at its full height, while the page scrolls. */}
      <header
        data-reveal-children
        className="site-bar stage gutter top-0 z-40 bg-white max-md:hidden md:sticky!"
        style={stage(v.height)}
      >
        {contents}
      </header>
    </>
  );
}
