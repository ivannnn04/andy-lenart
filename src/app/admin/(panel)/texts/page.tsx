import type { Metadata } from "next";
import { saveTexts } from "@/app/admin/actions";
import { DocEditor } from "@/components/admin/DocEditor";
import { PageHeader } from "@/components/admin/PageHeader";
import { getStorage } from "@/lib/content/storage";
import { getContentFresh } from "@/lib/content/store";

export const metadata: Metadata = { title: "Texts" };

export default async function TextsEditor() {
  const { texts } = await getContentFresh();
  return (
    <>
      <PageHeader
        title="Texts"
        intro="Every fixed wording on the site: labels, buttons, form fields and messages, and the words set in the Listening Room collages. Clear a field to go back to the design’s wording."
      />
      <DocEditor schema="texts" initial={texts} save={saveTexts} storageReady={getStorage().writable} />
    </>
  );
}
