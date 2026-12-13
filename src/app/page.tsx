import type { Metadata } from "next";
import { Home } from "@/components/site/home";
import { getHome } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const copy = getHome("en");
  return {
    title: copy.meta.title,
    description: copy.meta.description,
    keywords: [
      "tasting menu Lisbon",
      "fine dining Cais do Sodré",
      "Nocturne restaurant",
      "seven course menu",
    ],
    alternates: {
      canonical: "/",
      languages: { en: "/", pt: "/pt", "x-default": "/" },
    },
    openGraph: {
      title: copy.meta.title,
      description: copy.meta.description,
      type: "website",
      locale: "en_GB",
      url: "/",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default function Page() {
  return <Home lang="en" />;
}
