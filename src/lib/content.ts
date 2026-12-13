/**
 * Static content for Nocturne — a fictional tasting-menu house.
 * Everything a real restaurant would edit lives here: brand, courses,
 * cellar, photography credits and the words in every section.
 */

export const brand = {
  name: "Nocturne",
  wordmark: "NOCTURNE",
  city: "Lisboa",
  established: 2019,
  address: ["Rua da Boavista 118", "Cais do Sodré · 1200-053 Lisboa"],
  phone: "+351 21 347 0198",
  phoneHref: "+351213470198",
  email: "reservas@nocturne.pt",
  passEmail: "pass@nocturne.pt",
  hours: [
    ["Thursday — Saturday", "Seatings at 18:30 and 21:00"],
    ["Sunday — Wednesday", "The room is dark"],
  ],
  price: { menu: "145", pairing: "85", zero: "45" },
  claim: "Seven courses, after dark.",
  intro:
    "Two seatings a night, twenty-four covers in all. Twenty-two seats around one open pass, and a menu written at dawn from whatever the market gives up.",
};

export const nav = [
  { label: "Menu", href: "#menu" },
  { label: "Chef", href: "#chef" },
  { label: "Room", href: "#room" },
  { label: "Visit", href: "#visit" },
];

export type Course = {
  no: string;
  pt: string;
  en: string;
  note: string;
  pairing: string;
  element: "Sea" | "Garden" | "Fire" | "Cellar";
};

export const courses: Course[] = [
  {
    no: "01",
    pt: "Ostra & maçã",
    en: "Oyster, green apple, dill oil",
    note: "Setúbal oysters opened to order, a granita of sour apple, dill picked that morning.",
    pairing: "Bical 2022 · Bairrada",
    element: "Sea",
  },
  {
    no: "02",
    pt: "Cavala curada",
    en: "Cured mackerel, buttermilk, horseradish",
    note: "Line-caught mackerel cured for six hours, buttermilk set with lemon, horseradish grated at the pass.",
    pairing: "Alvarinho 2023 · Monção e Melgaço",
    element: "Sea",
  },
  {
    no: "03",
    pt: "Alho-francês queimado",
    en: "Charred leek, hazelnut, aged sheep's cheese",
    note: "Leeks burnt whole in the embers, hazelnut praline, a spoon of cheese aged eleven months in Serra da Estrela.",
    pairing: "Arinto dos Açores 2021 · Pico",
    element: "Garden",
  },
  {
    no: "04",
    pt: "Pregado na espinha",
    en: "Turbot on the bone, seaweed butter, lemon",
    note: "A whole turbot roasted on the spine for two, carved at the table, finished with butter whipped with dried seaweed.",
    pairing: "Encruzado 2020 · Dão",
    element: "Sea",
  },
  {
    no: "05",
    pt: "Vieira & manteiga",
    en: "Scallop, seaweed butter, lemon",
    note: "Three scallops seared in brown butter, a sauce of dried seaweed and lemon, zest cut at the pass.",
    pairing: "Encruzado 2021 · Dão",
    element: "Sea",
  },
  {
    no: "06",
    pt: "Queijo & mel",
    en: "Azores sheep's cheese, honeycomb, rye",
    note: "A wedge of São Jorge at room temperature, honeycomb from the mountains, rye baked in-house at four.",
    pairing: "Malvasia 2018 · Madeira",
    element: "Cellar",
  },
  {
    no: "07",
    pt: "Nata queimada",
    en: "Burnt cream, olive oil, sea salt",
    note: "Cream burnt under a grill until the top cracks, Alentejo olive oil poured over, salt from the salt pans at Castro Marim.",
    pairing: "Moscatel roxo 2016 · Setúbal",
    element: "Garden",
  },
];

export const pairings = [
  {
    name: "The cellar pairing",
    price: "85",
    text: "Seven pours from small Portuguese growers — Bairrada to Pico, poured by the glass and explained at the table.",
  },
  {
    name: "Zero, with care",
    price: "45",
    text: "Ferments, infusions and teas built in-house to sit where the wine would. Nothing sweet, nothing apologetic.",
  },
  {
    name: "From the list",
    price: null,
    text: "Three hundred references, ninety-two of them Portuguese. Ask for the old Douro pages; they are the good ones.",
  },
] as const;

export const stats = [
  { value: "22", label: "seats, one room" },
  { value: "7", label: "courses each night" },
  { value: "14", label: "growers and boats" },
  { value: "300", label: "bottles in the cellar" },
];

export const chef = {
  name: "Ana Ferreira",
  role: "Chef & owner",
  quote:
    "I want the last bite to be the one you remember. Salt, fat, acid, a little smoke — and nothing on the plate that cannot explain itself.",
  body: [
    "Ana cooked eleven years in Porto, Copenhagen and San Sebastián before taking the lease on a shuttered fish shop two streets from the river. The room still has the original tiles, and the pass still faces the door.",
    "The menu is written after the 06:00 market: whatever the boats bring, whatever the growers can spare. It is the same seven courses for everyone at the table, because that is the only way to cook it well.",
  ],
};

export const chapters = [
  {
    no: "01",
    title: "The room",
    line: "Eleven lamps over one long table. Twenty-two chairs, no more.",
  },
  {
    no: "02",
    title: "The plate",
    line: "Course five: scallop, seaweed butter, zest cut at the pass.",
  },
  {
    no: "03",
    title: "The detail",
    line: "Seaweed butter, churned at six. Salt from Castro Marim.",
  },
  {
    no: "04",
    title: "Your table",
    line: "Thursday to Saturday. Seatings at 18:30 and 21:00.",
  },
];

export type Photo = {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  width: number;
  height: number;
};

export const photos: Record<"room" | "chef" | "kitchen" | "wine" | "dish", Photo> = {
  room: {
    src: "/stock/dining-room.jpg",
    alt: "A dark dining room lit by low pendant lamps, tables set with glassware.",
    caption: "The room, 18:40 — lamps lit, doors still shut.",
    credit: "Photo · Pixabay",
    width: 5760,
    height: 3840,
  },
  chef: {
    src: "/stock/chef-at-pass.jpg",
    alt: "A chef in a dark kitchen turning food in a pan at the pass.",
    caption: "Ana at the pass, course four.",
    credit: "Photo · Pixabay",
    width: 3744,
    height: 5616,
  },
  kitchen: {
    src: "/stock/kitchen-pass.jpg",
    alt: "A professional kitchen with steel pans and prep in progress.",
    caption: "Service — six pans, one pass, no tickets after eight.",
    credit: "Photo · Pixabay",
    width: 7143,
    height: 4767,
  },
  wine: {
    src: "/stock/wine-glass.jpg",
    alt: "A glass of wine being poured at a long table.",
    caption: "The cellar — 300 bottles, 92 Portuguese.",
    credit: "Photo · Pixabay",
    width: 4672,
    height: 7008,
  },
  dish: {
    src: "/stock/dish-close.jpg",
    alt: "A plated fine-dining dish on a dark table.",
    caption: "Course two, in the pass.",
    credit: "Photo · Pixabay",
    width: 5760,
    height: 3840,
  },
};

export const booking = {
  seats: ["Counter", "Room", "Either"] as const,
  windows: "Thursday, Friday and Saturday only.",
  note: "We hold the room for fifteen minutes. Seven or more, write to us and we will open the long table.",
  allergyHint: "Allergies, birthdays, a bottle you want opened — tell us here.",
};

export type PrivateRoom = {
  id: "chefs-table" | "buyout";
  name: string;
  seats: string;
  guests: { min: number; max: number };
  price: string;
  minimum: string;
  text: string;
  includes: string[];
};

export const privateDining = {
  eyebrow: "Private dining",
  title: "The room,",
  accent: "after hours.",
  intro:
    "Two ways to take the room for yourselves: the chef's table at the pass, or the whole floor with the doors shut. Both are one sitting a night, cooked from the same dawn market.",
  eventsEmail: "eventos@nocturne.pt",
  answer: "A person answers within one working day.",
  window: "We take private dining up to a year ahead.",
  sceneCaption: "The chef's table, set for ten — the pass at the top of the frame.",
  sceneAlt:
    "Seen from above, a round table set for ten: cream plates, glasses and cutlery around a single candle.",
  rooms: [
    {
      id: "chefs-table",
      name: "The chef's table",
      seats: "8 to 12 guests",
      guests: { min: 8, max: 12 },
      price: "€145 a person",
      minimum: "€1,600 minimum spend",
      text: "A round table of Portuguese oak at the end of the pass, close enough to hear the pans. Ana cooks the seven courses in front of you and plates them herself.",
      includes: [
        "Seven courses, served at the table",
        "Cellar pairing, €85, or the zero list, €45",
        "The menu written with you a week ahead",
      ],
    },
    {
      id: "buyout",
      name: "The whole room",
      seats: "12 to 22 guests",
      guests: { min: 12, max: 22 },
      price: "€145 a person",
      minimum: "€4,200 minimum spend",
      text: "The floor, the lamps, the cellar and the pass — yours for one sitting. Doors at 18:00, dinner at 18:30, the last glass whenever you decide.",
      includes: [
        "The room to yourselves for the night",
        "Aperitif at the bar, then the seven courses",
        "The old Douro pages opened without a corkage",
      ],
    },
  ] satisfies PrivateRoom[],
  rules: [
    { label: "Deposit", text: "30% holds the date, taken by card once we have spoken." },
    { label: "Cancelling", text: "Seven days. Inside that, the deposit stays with the room." },
    { label: "When", text: "Thursday to Saturday, one sitting a night. Sunday to Wednesday the room is dark." },
    { label: "Diet", text: "Tell us 72 hours ahead. The menu is fixed; substitutions are cooked, never guessed." },
  ],
  enquiry: {
    title: "Ask for the room",
    lede: "Tell us the night, the party and the occasion. This is an enquiry, not a held table — we answer with a proposal and a deposit link.",
    occasionHint: "A birthday, a tasting you have in mind, a diet we should cook around.",
    phoneHint: "Optional — a number for the day of.",
  },
};

export type PressQuote = {
  outlet: string;
  author: string;
  date: string;
  quote: string;
  about: string;
  url?: string;
};

/** Sample attributions for a fictional restaurant — no outbound links unless a real one is added. */
export const press: PressQuote[] = [
  {
    outlet: "Lisboa à Mesa",
    author: "Inês Carvalho",
    date: "March 2025",
    quote:
      "Nocturne cooks the way the river moves — quietly, and without asking for attention. The turbot alone is worth the wait for a Thursday.",
    about: "on the seven courses",
  },
  {
    outlet: "The Continental Review",
    author: "Tomás Rebelo",
    date: "October 2024",
    quote:
      "A twenty-two seat room that behaves like a much larger restaurant and a much smaller one at once: exact in the kitchen, unhurried at the table.",
    about: "on the room",
  },
  {
    outlet: "Guia Mesa",
    author: "Editorial desk",
    date: "2025 edition",
    quote:
      "One of the few tasting menus in the city where the zero-proof pairing is not an apology but an argument.",
    about: "on the cellar and the zero list",
  },
  {
    outlet: "Boa Mesa",
    author: "Marta Nogueira",
    date: "June 2025",
    quote:
      "Ask for the chef's table. You will hear the pass before you see it, and then the plates arrive and the room goes quiet.",
    about: "on private dining",
  },
];
