import type { HomeCopy, Lang } from "@/lib/cms/types";
import { brand } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export function RestaurantSchema({ copy, lang }: { copy: HomeCopy; lang: Lang }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: brand.name,
    description: copy.meta.description,
    url: siteUrl(lang === "pt" ? "/pt" : "/"),
    menu: siteUrl(lang === "pt" ? "/pt#menu" : "/#menu"),
    image: siteUrl("/stock/dining-room.jpg"),
    telephone: brand.phone,
    email: brand.email,
    priceRange: "€€€",
    servesCuisine:
      lang === "pt" ? "Cozinha portuguesa contemporânea" : "Contemporary Portuguese",
    acceptsReservations: "https://nocturne.pt/#visit",
    address: {
      "@type": "PostalAddress",
      streetAddress: brand.address[0],
      addressLocality: "Lisboa",
      postalCode: "1200-109",
      addressCountry: "PT",
    },
    geo: { "@type": "GeoCoordinates", latitude: 38.7069, longitude: -9.1538 },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Thursday", "Friday", "Saturday"],
        opens: "18:30",
        closes: "23:30",
      },
    ],
    hasMenu: siteUrl(lang === "pt" ? "/pt#menu" : "/#menu"),
  };

  return (
    <script
      type="application/ld+json"
      // The object is built here, never from user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
