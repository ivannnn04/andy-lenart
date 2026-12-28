"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import type { NavItem } from "@/lib/content/types";
import { inline } from "@/lib/inline";
import { useTexts } from "@/components/TextsProvider";

const barText = "text-[16px] leading-[normal] font-medium uppercase";

/**
 * The phone header used on every page: the page's name on the left, the
 * monogram in the middle and "Public" on the right, which opens the
 * full-screen menu. It stays at the top of the screen while the page scrolls. Without a title, "Public" moves to the left (the
 * Listening Room). The menu is a modal <dialog> (focus stays inside, Esc
 * closes it).
 */
export function MobileNav({
  nav,
  title,
  className = "",
  inset = "gutter",
  tone = "light",
  buttonExtra,
  logoWidth = 72,
  top,
  height = 101,
  lead,
  boldButton = false,
  place,
  scale,
}: {
  /** Page name (or a link) on the left; without it "Public" goes there. */
  /** Site navigation (from the admin settings). */
  nav: NavItem[];
  title?: ReactNode;
  className?: string;
  /** Side padding of the bar, to line up with the page's own content. */
  inset?: string;
  /** "dark": white text and monogram on black (the Listening Room). */
  tone?: "light" | "dark";
  /** Drawn beside "Public" (hand-lettering), not part of the button. */
  buttonExtra?: ReactNode;
  /** Width of the monogram, px. */
  logoWidth?: number;
  /**
   * Distances from the top of the bar, px, as in the private pages' designs
   * (page name, "Public", monogram). Without it everything sits mid-height.
   */
  top?: { title: number; button: number; logo: number };
  /** Height of the bar, px. */
  height?: number;
  /** Drawn freely in the bar, e.g. the home page's sound wave on the left. */
  lead?: ReactNode;
  /** "Public" in bold and underlined (the home page's phone design). */
  boldButton?: boolean;
  /**
   * Exact places from a design (with `top`): the monogram's centre this many
   * px right of the middle, "Public" this many px from the right edge.
   */
  place?: { logoShift: number; buttonRight: number };
  /**
   * A CSS length per design px (e.g. "var(--hu)"): the bar's sizes and places
   * are given in design px and drawn in this unit, so the bar grows with the
   * screen like the rest of the phone page. Without it they are plain px.
   */
  scale?: string;
}) {
  const u = (n: number) => (scale ? `calc(${n} * ${scale})` : `${n}px`);
  const textSize = scale ? { fontSize: u(16) } : undefined;
  const dark = tone === "dark";
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  const t = useTexts();
  const path = usePathname();
  const tall = height > 101;

  // The tall (drawn) bar gets lower once the page is scrolled and back to its
  // full height at the top (Andy: less white space while scrolling). The look
  // is in globals.css (html[data-bar-compact]).
  useEffect(() => {
    if (!tall) return;
    const root = document.documentElement;
    const update = () => root.toggleAttribute("data-bar-compact", window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      root.removeAttribute("data-bar-compact");
    };
  }, [tall]);

  const bar = (button: ReactNode) => (
    // Three columns: the side ones share what the monogram leaves, so a long
    // page name wraps instead of running under it.
    <div
      className={`site-bar-inner relative grid gap-3 ${top ? "items-start" : "items-center"} ${inset}`}
      style={{ height: u(height), gridTemplateColumns: `minmax(0,1fr) ${u(logoWidth)} minmax(0,1fr)` }}
    >
      {lead}
      {title ? (
        <span
          className={`${barText} ${top ? "leading-[1.2]" : "leading-[1.1] pb-[0.08em]"}`}
          style={top ? { paddingTop: u(top.title), ...textSize } : textSize}
        >
          {title}
        </span>
      ) : (
        <div className="flex" style={top && { paddingTop: u(top.button) }}>
          {button}
        </div>
      )}
      <Link
        href="/"
        aria-label="Andy Lenárt — home"
        onClick={(e) => {
          close();
          // Already home: the logo takes you back to the top.
          if (path === "/") {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
        className={place ? "absolute" : "self-start pt-5"}
        style={
          place && top
            ? { width: u(logoWidth), top: u(top.logo), left: `calc(50% - ${u(logoWidth / 2)} + ${u(place.logoShift)})` }
            : { width: u(logoWidth), ...(top && { paddingTop: u(top.logo) }) }
        }
      >
        <Image
          src="/images/logo-mark.png"
          alt=""
          width={332}
          height={282}
          sizes={`${logoWidth}px`}
          preload
          className={dark ? "invert" : undefined}
        />
      </Link>
      {title && (
        <div
          className={place ? "absolute" : "relative flex justify-end"}
          style={place && top ? { right: u(place.buttonRight), top: u(top.button) } : top && { paddingTop: u(top.button) }}
        >
          {button}
        </div>
      )}
    </div>
  );

  return (
    <header
      data-tall={tall || undefined}
      className={`site-bar sticky top-0 z-40 ${dark ? "site-bar-dark bg-black" : "bg-white"} ${className}`}
    >
      {bar(
        <span className="relative">
          <button
            type="button"
            onClick={() => menu.current?.showModal()}
            aria-haspopup="dialog"
            className={`${barText} relative z-10 shrink-0 ${boldButton ? "link-sweep font-bold! tracking-[0.02em] [--line:1px]!" : "link-draw"}`}
            style={textSize}
          >
            {inline(t.menuOpen, "font-bold", { links: false })}
          </button>
          {buttonExtra}
        </span>,
      )}

      <dialog
        ref={menu}
        aria-label="Menu"
        className={`site-menu ${dark ? "bg-black text-white" : "bg-white text-black"}`}
      >
        {bar(
          // Focus starts here when the menu opens (not on the sound wave before it).
          <button
            type="button"
            onClick={close}
            autoFocus
            className={`${barText} shrink-0 ${boldButton ? "link-sweep font-bold! tracking-[0.02em] [--line:1px]!" : "link-draw"}`}
            style={textSize}
          >
            {inline(t.menuClose, "font-bold", { links: false })}
          </button>,
        )}
        {/* The drawn bar's pages keep 20px sides on phones; the menu lines up with them. */}
        <nav aria-label="Primary" className={`pt-10 ${place ? "px-5" : inset}`}>
          <ul className="flex flex-col gap-4">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  className="link-draw text-[36px] leading-[1.05] font-black uppercase"
                >
                  {inline(item.label, "font-black", { links: false })}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </header>
  );
}
