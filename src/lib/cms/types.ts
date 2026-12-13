export type Lang = "en" | "pt";

export type Element = "Sea" | "Garden" | "Fire" | "Cellar";

export type ChapterCopy = { no: string; title: string; line: string };

export type CourseCopy = {
  no: string;
  name: string;
  line: string;
  description: string;
  pairing: string;
  element: Element;
};

export type PairingCopy = {
  name: string;
  price: string | null;
  text: string;
  byGlass: string;
};

export type PhotoKey = "room" | "chef" | "kitchen" | "wine" | "dish";

export type HomeCopy = {
  meta: { title: string; description: string };
  hero: {
    eyebrow: string;
    line1: string;
    line2: string;
    intro: string;
    primary: string;
    secondary: string;
    canvasAlt: string;
  };
  stage: { loader: string; scroll: string; chapters: ChapterCopy[] };
  menu: {
    eyebrow: string;
    title1: string;
    title2: string;
    intro: string;
    priceLabel: string;
    priceSuffix: string;
    pairingLabel: string;
    zeroLabel: string;
    cta: string;
    foot: string;
    courses: CourseCopy[];
    pairings: PairingCopy[];
    stats: { value: string; label: string }[];
    price: { menu: string; pairing: string; zero: string };
  };
  chef: {
    eyebrow: string;
    title1: string;
    title2: string;
    name: string;
    role: string;
    quote: string;
    body: string[];
  };
  room: {
    eyebrow: string;
    title1: string;
    title2: string;
    intro: string;
    seatsLabel: string;
    seatsValue: string;
    seatingLabel: string;
    seatingValue: string;
    addressLabel: string;
  };
  booking: { eyebrow: string; title1: string; title2: string; windows: string; note: string };
  photos: Record<PhotoKey, { alt: string; caption: string }>;
};

export type SiteContent = Record<Lang, HomeCopy>;

export type SavedContent = {
  version: 1;
  updatedAt: string;
  content: SiteContent;
};
