export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://nocturne.pt").replace(/\/$/, "");

export const siteUrl = (path = "") => `${SITE_URL}${path}`;

export const languageAlternates = {
  en: "/",
  pt: "/pt",
  "x-default": "/",
};
