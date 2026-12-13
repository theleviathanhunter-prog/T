import type { Metadata } from "next";
import { Home } from "@/components/site/home";
import { getHome } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const copy = getHome("pt");
  return {
    title: copy.meta.title,
    description: copy.meta.description,
    keywords: [
      "menu de degustação Lisboa",
      "restaurante Cais do Sodré",
      "Nocturne Lisboa",
      "sete pratos",
    ],
    alternates: {
      canonical: "/pt",
      languages: { en: "/", pt: "/pt", "x-default": "/" },
    },
    openGraph: {
      title: copy.meta.title,
      description: copy.meta.description,
      type: "website",
      locale: "pt_PT",
      url: "/pt",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default function Page() {
  return <Home lang="pt" />;
}
