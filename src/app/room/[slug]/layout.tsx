import { IntroSeen } from "@/components/Preloader";

/** A Listening Room or The Staircase counts as having entered the site: back on the home page, the opening screen is skipped. */
export default function RoomLayout({ children }: LayoutProps<"/room/[slug]">) {
  return (
    <>
      {children}
      <IntroSeen />
    </>
  );
}
