import Link from "next/link";
import { getContent } from "@/lib/content/store";
import { inline } from "@/lib/inline";

export async function SiteFooter() {
  const { texts: t } = await getContent();
  return (
    // Phones (Figma phone home): a 30px bar with the privacy link and © only.
    <footer className="border-t border-[#404040] bg-black text-[11px] leading-[normal] md:text-[12px]">
      <div className="gutter mx-auto flex max-w-(--page) items-start justify-between gap-4 py-2 max-md:px-5! md:pt-4 md:pb-5">
        <p className="font-medium tracking-[0.1em] text-[#999] max-md:hidden">{inline(t.footerLine)}</p>
        <div className="flex items-start gap-6 max-md:w-full max-md:justify-between">
          <Link href="/privacy" className="link-draw font-medium text-[#bfbfbf] uppercase md:tracking-[0.1em] md:text-[#999]">
            {inline(t.footerPrivacy, "font-bold", { links: false })}
          </Link>
          <p className="font-normal text-[#bfbfbf] md:font-light md:text-subtle">© 2026</p>
        </div>
      </div>
    </footer>
  );
}
