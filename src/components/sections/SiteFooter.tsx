import Link from "next/link";
import { getContent } from "@/lib/content/store";
import { inline } from "@/lib/inline";

export async function SiteFooter() {
  const { texts: t } = await getContent();
  return (
    <footer className="border-t border-[#404040] bg-black text-[12px] leading-[normal]">
      <div className="gutter mx-auto flex max-w-(--page) items-start justify-between gap-4 pt-4 pb-5">
        <p className="font-medium tracking-[0.1em] text-[#999]">{inline(t.footerLine)}</p>
        <div className="flex items-start gap-6">
          <Link href="/privacy" className="link-draw font-medium tracking-[0.1em] text-[#999] uppercase">
            {inline(t.footerPrivacy, "font-bold", { links: false })}
          </Link>
          <p className="font-light text-subtle">© 2026</p>
        </div>
      </div>
    </footer>
  );
}
