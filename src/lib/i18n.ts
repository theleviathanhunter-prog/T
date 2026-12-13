import type { Lang } from "./cms/types";

export const locales: Lang[] = ["en", "pt"];

export const altHref = (lang: Lang) => (lang === "en" ? "/pt" : "/");

const en = {
  langName: "English",
  switchLabel: "Português",
  backTop: "Nocturne — back to the top",
  sections: "Sections",
  sectionsMobile: "Sections, mobile",
  reserve: "Reserve",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  privateDining: "Private dining",
  nav: [
    { label: "Menu", href: "#menu" },
    { label: "Chef", href: "#chef" },
    { label: "Room", href: "#room" },
    { label: "Visit", href: "#visit" },
  ],
  footer: {
    find: "Find us",
    hours: "Hours",
    sections: "Sections",
    backTop: "Back to the top",
    note: "A fictional restaurant built as a demo. Photography from Pixabay. The 3D plate is drawn live in your browser.",
  },
  stage: {
    of: "/ 04",
  },
  booking: {
    visit: "Visit",
    address: "Address",
    hours: "Hours",
    talk: "Talk to us",
    inBook: "In the book",
    heldLead: "Your table for",
    heldEnd: "held.",
    heldText: (date: string, time: string, seat: string) =>
      `${date} · ${time} · ${seat}. We hold the room for fifteen minutes.`,
    reference: "Reference",
    name: "Name",
    email: "Email",
    mailSent: (email: string) => `Confirmation sent to ${email}. The pass has been told.`,
    mailFailed: (phone: string) =>
      `The table is saved, but the confirmation email did not go out. We will send it by hand — call ${phone} if you would rather.`,
    mailQueued: (email: string) =>
      `The table is saved. Confirmation to ${email} is queued — it goes out as soon as the mailer is connected.`,
    again: "Book another table",
    formTitle: "Book a table",
    formText: "Two seatings, 18:30 and 21:00. Confirmed by email.",
    checkOne: "Check one field below.",
    checkMany: (n: number) => `Check ${n} fields below.`,
    night: "Night",
    guests: "Guests",
    fewer: "One guest fewer",
    more: "One guest more",
    guestsSr: " guests",
    seating: "Seating",
    pickNight: "Pick a night",
    checking: "Checking…",
    full: "Full",
    left: (n: number) => `${n} left`,
    coversLeft: (remaining: number, capacity: number) =>
      `${remaining} of ${capacity} covers left on this night.`,
    where: "Where",
    seats: [
      { value: "Counter", label: "Counter" },
      { value: "Room", label: "Room" },
      { value: "Either", label: "Either" },
    ],
    nameLabel: "Name",
    namePh: "First and last",
    emailLabel: "Email",
    notes: "Notes",
    optional: "optional",
    notesPh: "Allergies, birthdays, a bottle you want opened — tell us here.",
    sending: "Asking the pass…",
    fullCta: "This night is full",
    submit: "Reserve this table",
    fine: (email: string) => `Seven or more? Write to ${email} and we will open the long table.`,
    errNight: "Choose a night.",
    errPast: "That night has passed. Pick a date from today onward.",
    errClosed: "We only seat Thursday to Saturday.",
    errSeating: "Choose a seating time.",
    errName: "We need a name for the book.",
    errNameShort: "That looks a little short.",
    errEmail: "An email, so we can confirm.",
    errEmailBad: "Check the email — it is missing something.",
    errBook: "The book did not answer. Try again in a moment.",
    errNetwork: "We could not reach the book. Check your connection and send it again — nothing was saved.",
    errFull: "This night is fully booked.",
  },
  reasons: {
    "Pick a night from the calendar.": "Pick a night from the calendar.",
    "That night has passed. Pick a date from today onward.":
      "That night has passed. Pick a date from today onward.",
    "We take tables up to four months ahead.": "We take tables up to four months ahead.",
    "We only seat Thursday to Saturday.": "We only seat Thursday to Saturday.",
    "Every table is taken on this night.": "Every table is taken on this night.",
  },
};

const pt: typeof en = {
  langName: "Português",
  switchLabel: "English",
  backTop: "Nocturne — voltar ao topo",
  sections: "Secções",
  sectionsMobile: "Secções, móvel",
  reserve: "Reservar",
  openMenu: "Abrir menu",
  closeMenu: "Fechar menu",
  privateDining: "Salas privadas",
  nav: [
    { label: "Ementa", href: "#menu" },
    { label: "Chef", href: "#chef" },
    { label: "Sala", href: "#room" },
    { label: "Visita", href: "#visit" },
  ],
  footer: {
    find: "Onde estamos",
    hours: "Horário",
    sections: "Secções",
    backTop: "Voltar ao topo",
    note: "Um restaurante ficcional, feito como demonstração. Fotografia do Pixabay. O prato 3D é desenhado no seu navegador.",
  },
  stage: {
    of: "/ 04",
  },
  booking: {
    visit: "Visita",
    address: "Endereço",
    hours: "Horário",
    talk: "Fale connosco",
    inBook: "No livro",
    heldLead: "A sua mesa para",
    heldEnd: "guardada.",
    heldText: (date: string, time: string, seat: string) =>
      `${date} · ${time} · ${seat}. Guardamos a mesa quinze minutos.`,
    reference: "Referência",
    name: "Nome",
    email: "Email",
    mailSent: (email: string) => `Confirmação enviada para ${email}. O passe já sabe.`,
    mailFailed: (phone: string) =>
      `A mesa está guardada, mas o email de confirmação não saiu. Enviamo-lo à mão — ligue para ${phone} se preferir.`,
    mailQueued: (email: string) =>
      `A mesa está guardada. A confirmação para ${email} está em fila — sai assim que o serviço de email estiver ligado.`,
    again: "Reservar outra mesa",
    formTitle: "Reservar mesa",
    formText: "Dois serviços, 18:30 e 21:00. Confirmado por email.",
    checkOne: "Verifique um dos campos abaixo.",
    checkMany: (n: number) => `Verifique ${n} campos abaixo.`,
    night: "Noite",
    guests: "Pessoas",
    fewer: "Uma pessoa a menos",
    more: "Uma pessoa a mais",
    guestsSr: " pessoas",
    seating: "Serviço",
    pickNight: "Escolha a noite",
    checking: "A verificar…",
    full: "Cheio",
    left: (n: number) => `${n} livres`,
    coversLeft: (remaining: number, capacity: number) =>
      `${remaining} de ${capacity} lugares livres nesta noite.`,
    where: "Onde",
    seats: [
      { value: "Counter", label: "Balcão" },
      { value: "Room", label: "Sala" },
      { value: "Either", label: "Tanto faz" },
    ],
    nameLabel: "Nome",
    namePh: "Nome e apelido",
    emailLabel: "Email",
    notes: "Notas",
    optional: "opcional",
    notesPh: "Alergias, aniversários, uma garrafa que quer abrir — diga-nos aqui.",
    sending: "A perguntar ao passe…",
    fullCta: "Esta noite está cheia",
    submit: "Reservar esta mesa",
    fine: (email: string) => `Sete ou mais? Escreva para ${email} e abrimos a mesa comprida.`,
    errNight: "Escolha uma noite.",
    errPast: "Essa noite já passou. Escolha uma data a partir de hoje.",
    errClosed: "Servimos apenas de quinta a sábado.",
    errSeating: "Escolha um serviço.",
    errName: "Precisamos de um nome para o livro.",
    errNameShort: "Parece demasiado curto.",
    errEmail: "Um email, para podermos confirmar.",
    errEmailBad: "Verifique o email — falta alguma coisa.",
    errBook: "O livro não respondeu. Tente outra vez daqui a pouco.",
    errNetwork: "Não conseguimos chegar ao livro. Verifique a ligação e envie outra vez — nada foi guardado.",
    errFull: "Esta noite está esgotada.",
  },
  reasons: {
    "Pick a night from the calendar.": "Escolha uma noite no calendário.",
    "That night has passed. Pick a date from today onward.":
      "Essa noite já passou. Escolha uma data a partir de hoje.",
    "We take tables up to four months ahead.": "Aceitamos reservas até quatro meses à frente.",
    "We only seat Thursday to Saturday.": "Servimos apenas de quinta a sábado.",
    "Every table is taken on this night.": "Todas as mesas estão ocupadas nesta noite.",
  },
};

export const ui = { en, pt };

export function localiseReason(reason: string | null, lang: Lang): string | null {
  if (!reason) return null;
  return ui[lang].reasons[reason as keyof typeof en.reasons] ?? reason;
}

export function formatDate(iso: string, lang: Lang): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString(lang === "pt" ? "pt-PT" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
