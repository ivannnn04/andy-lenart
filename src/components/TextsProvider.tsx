"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_TEXTS, type SiteTexts } from "@/lib/content/texts";

const Texts = createContext<SiteTexts>(DEFAULT_TEXTS);

/** The site's fixed texts (Admin → Texts), for the client components that show them. */
export function TextsProvider({ texts, children }: { texts: SiteTexts; children: ReactNode }) {
  return <Texts.Provider value={texts}>{children}</Texts.Provider>;
}

export const useTexts = () => useContext(Texts);
