import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RequestPage } from "@/components/product/RequestDrawer";
import { requestSummary, requestTitle } from "@/components/product/request-summary";
import { getContent, getGarment } from "@/lib/content/store";

export async function generateStaticParams() {
  return (await getContent()).garments.filter((g) => g.page).map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collection/[slug]/request">): Promise<Metadata> {
  const garment = await getGarment((await params).slug);
  if (!garment) return {};
  return {
    title: `Request ${requestTitle(garment)} — No. ${garment.no} · Andy Lenárt`,
    robots: { index: false },
  };
}

/** Phones: "Request this piece" opens the form here, over the whole screen (Figma 3007:270). */
export default async function GarmentRequestPage({ params }: PageProps<"/collection/[slug]/request">) {
  const garment = await getGarment((await params).slug);
  if (!garment) notFound();
  const { settings } = await getContent();
  return (
    <RequestPage
      slug={garment.slug}
      no={garment.no}
      title={requestTitle(garment)}
      summary={requestSummary(garment)}
      email={settings.contactEmail}
    />
  );
}
