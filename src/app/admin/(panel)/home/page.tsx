import type { Metadata } from "next";
import { saveHome } from "@/app/admin/actions";
import { DocEditor } from "@/components/admin/DocEditor";
import { PageHeader } from "@/components/admin/PageHeader";
import { getStorage } from "@/lib/content/storage";
import { getContentFresh } from "@/lib/content/store";
import { pickTexts, TEXT_PLACES } from "@/lib/content/texts";

export const metadata: Metadata = { title: "Home page" };

export default async function HomeEditor() {
  const { home, texts } = await getContentFresh();
  const { preloader, manifesto, departures, collection, stayConnected, footer } = TEXT_PLACES;
  const shown = [...preloader, ...manifesto, ...departures, ...collection, ...stayConnected, ...footer];
  return (
    <>
      <PageHeader
        title="Home page"
        intro="The texts of the home page, from the opening screen to the footer. The photos and lettering are part of the hand-placed layout; the collection cards have their own section."
      />
      <DocEditor schema="home" initial={{ ...home, texts: pickTexts(texts, shown) }} save={saveHome} storageReady={getStorage().writable} />
    </>
  );
}
