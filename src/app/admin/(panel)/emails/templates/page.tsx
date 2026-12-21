import type { Metadata } from "next";
import Link from "next/link";
import { TemplatesEditor } from "@/components/admin/Emails";
import { PageHeader } from "@/components/admin/PageHeader";
import { getTemplates } from "@/lib/content/orders";
import { getContentFresh } from "@/lib/content/store";
import { announcementGarment } from "@/lib/email/garment";
import { siteUrl } from "@/lib/email/send";

export const metadata: Metadata = { title: "Email templates" };

export default async function Templates() {
  const [templates, { garments }] = await Promise.all([getTemplates(), getContentFresh()]);
  const site = siteUrl();
  // The previews show the first garment that has a photo.
  const g = garments.find((x) => announcementGarment(x, site).photo) ?? garments[0];
  const sample = { name: "Anna", ...(g ? announcementGarment(g, site) : { garment: "No. 01", link: `${site}/collection` }) };
  return (
    <>
      <p className="mb-3 text-[13px]">
        <Link href="/admin/emails" className="font-semibold text-[#666] underline">
          ← Emails
        </Link>
      </p>
      <PageHeader
        title="Email templates"
        intro="The words of the ready-made emails. The headings, the garment card and the buttons come from the design. Words in {curly brackets} are filled in when you send; each email can still be changed before sending."
      />
      <TemplatesEditor templates={templates} site={site} sample={sample} />
    </>
  );
}
