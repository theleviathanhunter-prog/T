import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/inter";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Nocturne — seven courses, after dark",
  description:
    "A seven-course tasting menu in a former fish shop at Cais do Sodré, Lisbon. Two seatings a night, 24 covers. Thursday to Saturday.",
  keywords: [
    "tasting menu Lisbon",
    "fine dining Cais do Sodré",
    "Nocturne restaurant",
    "seven course menu",
  ],
  openGraph: {
    title: "Nocturne — seven courses, after dark",
    description:
      "Two seatings a night, 18:30 and 21:00. Twenty-four covers and a menu written at dawn, in Lisbon.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0907",
  colorScheme: "dark",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headerList = await headers();
  const lang = headerList.get("x-nocturne-lang") === "pt" ? "pt" : "en";

  return (
    <html lang={lang} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
