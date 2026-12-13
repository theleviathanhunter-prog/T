import { Stage } from "@/components/stage/stage";
import type { Lang } from "@/lib/cms/types";
import { getHome } from "@/lib/cms/store";
import { Booking } from "./booking";
import { Chef } from "./chef";
import { Footer } from "./footer";
import { Header } from "./header";
import { Menu } from "./menu";
import { Room } from "./room";
import { RestaurantSchema } from "./schema";

export function Home({ lang }: { lang: Lang }) {
  const copy = getHome(lang);
  const claim = `${copy.hero.line1}, ${copy.hero.line2}`.replace(/,\.$/, ".");

  return (
    <>
      <a className="skip" href="#menu">
        {lang === "pt" ? "Saltar para a ementa" : "Skip to the menu"}
      </a>
      <Header lang={lang} />
      <main id="top" lang={lang}>
        <Stage copy={copy} />
        <Menu copy={copy.menu} />
        <Chef copy={copy.chef} photo={copy} />
        <Room copy={copy} />
        <Booking copy={copy} lang={lang} />
      </main>
      <Footer lang={lang} claim={claim} privateHref={lang === "en" ? "/private-dining" : null} />
      <RestaurantSchema copy={copy} lang={lang} />
    </>
  );
}
