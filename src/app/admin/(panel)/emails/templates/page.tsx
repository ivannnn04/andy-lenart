import type { Metadata } from "next";
import Link from "next/link";
import { TemplatesEditor } from "@/components/admin/Emails";
import { PageHeader } from "@/components/admin/PageHeader";
import { getTemplates } from "@/lib/content/orders";

export const metadata: Metadata = { title: "Email templates" };

export default async function Templates() {
  return (
    <>
      <p className="mb-3 text-[13px]">
        <Link href="/admin/emails" className="font-semibold text-[#666] underline">
          ← Emails
        </Link>
      </p>
      <PageHeader
        title="Email templates"
        intro="The ready-made emails. Words in {curly brackets} are filled in when you send; each email can still be changed before sending."
      />
      <TemplatesEditor templates={await getTemplates()} />
    </>
  );
}
