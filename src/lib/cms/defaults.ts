import type { SiteContent } from "./types";

/**
 * The restaurant's starting content, in both languages. The CMS writes a
 * saved copy to .data/content.json; these values are the fallback and the
 * seed for a fresh install.
 */
export const defaults: SiteContent = {
  en: {
    meta: {
      title: "Nocturne — seven courses, after dark",
      description:
        "A seven-course tasting menu in Cais do Sodré, Lisboa. Twenty-two seats around one open pass, two seatings a night, Thursday to Saturday.",
    },
    hero: {
      eyebrow: "Cais do Sodré · since 2019",
      line1: "Seven courses",
      line2: "after dark.",
      intro:
        "Two seatings a night, twenty-four covers in all. Twenty-two seats around one open pass, and a menu written at dawn from whatever the market gives up.",
      primary: "Book a table",
      secondary: "Read the menu",
      canvasAlt:
        "A place setting at Nocturne: a white plate holding three seared scallops in seaweed butter with lemon zest, lit by one warm lamp.",
    },
    stage: {
      loader: "Setting the table",
      scroll: "Scroll",
      chapters: [
        { no: "01", title: "The room", line: "Eleven lamps over one long table. Twenty-two chairs, no more." },
        { no: "02", title: "The plate", line: "Course five: scallop, seaweed butter, zest cut at the pass." },
        { no: "03", title: "The detail", line: "Seaweed butter, churned at six. Salt from Castro Marim." },
        { no: "04", title: "Your table", line: "Thursday to Saturday. Seatings at 18:30 and 21:00." },
      ],
    },
    menu: {
      eyebrow: "The menu",
      title1: "Written at dawn,",
      title2: "served at seven.",
      intro:
        "Seven courses for everyone at the table. The list below is this week’s — it follows the tide, the market and whatever the growers can spare.",
      priceLabel: "Tasting menu",
      priceSuffix: "per person",
      pairingLabel: "Wine pairing",
      zeroLabel: "zero-alcohol",
      cta: "Hold a table",
      foot: "Allergies and dislikes handled without fuss — tell us when you book, or on the night.",
      courses: [
        {
          no: "01",
          name: "Ostra & maçã",
          line: "Oyster, green apple, dill oil",
          description:
            "Setúbal oysters opened to order, a granita of sour apple, dill picked that morning.",
          pairing: "Bical 2022 · Bairrada",
          element: "Sea",
        },
        {
          no: "02",
          name: "Cavala curada",
          line: "Cured mackerel, buttermilk, horseradish",
          description:
            "Line-caught mackerel cured for six hours, buttermilk set with lemon, horseradish grated at the pass.",
          pairing: "Alvarinho 2023 · Monção e Melgaço",
          element: "Sea",
        },
        {
          no: "03",
          name: "Alho-francês queimado",
          line: "Charred leek, hazelnut, aged sheep's cheese",
          description:
            "Leeks burnt whole in the embers, hazelnut praline, a spoon of cheese aged eleven months in Serra da Estrela.",
          pairing: "Arinto dos Açores 2021 · Pico",
          element: "Garden",
        },
        {
          no: "04",
          name: "Pregado na espinha",
          line: "Turbot on the bone, seaweed butter, lemon",
          description:
            "A whole turbot roasted on the spine for two, carved at the table, finished with butter whipped with dried seaweed.",
          pairing: "Encruzado 2020 · Dão",
          element: "Sea",
        },
        {
          no: "05",
          name: "Vieira & manteiga",
          line: "Scallop, seaweed butter, lemon",
          description:
            "Three scallops seared in brown butter, a sauce of dried seaweed and lemon, zest cut at the pass.",
          pairing: "Encruzado 2021 · Dão",
          element: "Sea",
        },
        {
          no: "06",
          name: "Queijo & mel",
          line: "Azores sheep's cheese, honeycomb, rye",
          description:
            "A wedge of São Jorge at room temperature, honeycomb from the mountains, rye baked in-house at four.",
          pairing: "Malvasia 2018 · Madeira",
          element: "Cellar",
        },
        {
          no: "07",
          name: "Nata queimada",
          line: "Burnt cream, olive oil, sea salt",
          description:
            "Cream burnt under a grill until the top cracks, Alentejo olive oil poured over, salt from the salt pans at Castro Marim.",
          pairing: "Moscatel roxo 2016 · Setúbal",
          element: "Garden",
        },
      ],
      pairings: [
        {
          name: "The cellar pairing",
          price: "85",
          text: "Seven pours from small Portuguese growers — Bairrada to Pico, poured by the glass and explained at the table.",
          byGlass: "by the glass",
        },
        {
          name: "Zero, with care",
          price: "45",
          text: "Ferments, infusions and teas built in-house to sit where the wine would. Nothing sweet, nothing apologetic.",
          byGlass: "by the glass",
        },
        {
          name: "From the list",
          price: null,
          text: "Three hundred references, ninety-two of them Portuguese. Ask for the old Douro pages; they are the good ones.",
          byGlass: "by the glass",
        },
      ],
      stats: [
        { value: "22", label: "seats, one room" },
        { value: "7", label: "courses each night" },
        { value: "14", label: "growers and boats" },
        { value: "300", label: "bottles in the cellar" },
      ],
      price: { menu: "145", pairing: "85", zero: "45" },
    },
    chef: {
      eyebrow: "The pass",
      title1: "One room, one table,",
      title2: "one long evening.",
      name: "Ana Ferreira",
      role: "Chef & owner",
      quote:
        "I want the last bite to be the one you remember. Salt, fat, acid, a little smoke — and nothing on the plate that cannot explain itself.",
      body: [
        "Ana cooked eleven years in Porto, Copenhagen and San Sebastián before taking the lease on a shuttered fish shop two streets from the river. The room still has the original tiles, and the pass still faces the door.",
        "The menu is written after the 06:00 market: whatever the boats bring, whatever the growers can spare. It is the same seven courses for everyone at the table, because that is the only way to cook it well.",
      ],
    },
    room: {
      eyebrow: "The room",
      title1: "Tiles from 1912,",
      title2: "lamps from Lisbon.",
      intro:
        "A shuttered fish shop two streets from the river. We kept the tiles, the shutter and the door that sticks — then put twenty-two chairs around one pass and turned the music down.",
      seatsLabel: "Seats",
      seatsValue: "22 · counter & room",
      seatingLabel: "Seating",
      seatingValue: "18:30 & 21:00, Thursday to Saturday",
      addressLabel: "Address",
    },
    booking: {
      eyebrow: "Visit",
      title1: "Take a table",
      title2: "for the evening.",
      windows: "Thursday, Friday and Saturday only.",
      note: "We hold the room for fifteen minutes. Seven or more, write to us and we will open the long table.",
    },
    photos: {
      room: {
        alt: "A dark dining room lit by low pendant lamps, tables set with glassware.",
        caption: "The room, 18:40 — lamps lit, doors still shut.",
      },
      chef: {
        alt: "A chef in a dark kitchen turning food in a pan at the pass.",
        caption: "Ana at the pass, course four.",
      },
      kitchen: {
        alt: "A professional kitchen with steel pans and prep in progress.",
        caption: "Service — six pans, one pass, no tickets after eight.",
      },
      wine: {
        alt: "A glass of wine being poured at a long table.",
        caption: "The cellar — 300 bottles, 92 Portuguese.",
      },
      dish: {
        alt: "A plated fine-dining dish on a dark table.",
        caption: "Course two, in the pass.",
      },
    },
  },

  pt: {
    meta: {
      title: "Nocturne — sete pratos, depois de escurecer",
      description:
        "Menu de degustação de sete pratos no Cais do Sodré, Lisboa. Vinte e dois lugares à volta de um passe aberto, dois serviços por noite, de quinta a sábado.",
    },
    hero: {
      eyebrow: "Cais do Sodré · desde 2019",
      line1: "Sete pratos",
      line2: "depois de escurecer.",
      intro:
        "Dois serviços por noite, vinte e quatro lugares no total. Vinte e dois lugares à volta de um passe aberto e uma ementa escrita de madrugada com o que o mercado entrega.",
      primary: "Reservar mesa",
      secondary: "Ver a ementa",
      canvasAlt:
        "Uma mesa posta no Nocturne: um prato branco com três vieiras douradas em manteiga de algas e raspa de limão, à luz de um candeeiro quente.",
    },
    stage: {
      loader: "A pôr a mesa",
      scroll: "Descer",
      chapters: [
        { no: "01", title: "A sala", line: "Onze candeeiros sobre uma mesa comprida. Vinte e duas cadeiras, não mais." },
        { no: "02", title: "O prato", line: "Quinto prato: vieira, manteiga de algas, raspa cortada no passe." },
        { no: "03", title: "O detalhe", line: "Manteiga de algas, batida às seis. Sal de Castro Marim." },
        { no: "04", title: "A sua mesa", line: "De quinta a sábado. Serviços às 18:30 e às 21:00." },
      ],
    },
    menu: {
      eyebrow: "A ementa",
      title1: "Escrita de madrugada,",
      title2: "servida às sete.",
      intro:
        "Sete pratos para toda a mesa. A lista abaixo é a desta semana — segue a maré, o mercado e o que os produtores têm para dar.",
      priceLabel: "Menu de degustação",
      priceSuffix: "por pessoa",
      pairingLabel: "Harmonização de vinhos",
      zeroLabel: "sem álcool",
      cta: "Reservar mesa",
      foot: "Alergias e preferências tratadas sem cerimónia — diga-nos ao reservar, ou na própria noite.",
      courses: [
        {
          no: "01",
          name: "Ostra & maçã",
          line: "Ostra, maçã verde, óleo de endro",
          description:
            "Ostras de Setúbal abertas na hora, granita de maçã ácida, endro colhido de manhã.",
          pairing: "Bical 2022 · Bairrada",
          element: "Sea",
        },
        {
          no: "02",
          name: "Cavala curada",
          line: "Cavala curada, leitelho, rábano",
          description:
            "Cavala curada seis horas, leitelho coalhado com limão, rábano ralado no passe.",
          pairing: "Alvarinho 2023 · Monção e Melgaço",
          element: "Sea",
        },
        {
          no: "03",
          name: "Alho-francês queimado",
          line: "Alho-francês queimado, avelã, queijo curado",
          description:
            "Alho-francês queimado inteiro nas brasas, praliné de avelã, uma colher de queijo curado onze meses na Serra da Estrela.",
          pairing: "Arinto dos Açores 2021 · Pico",
          element: "Garden",
        },
        {
          no: "04",
          name: "Pregado na espinha",
          line: "Pregado na espinha, manteiga de algas, limão",
          description:
            "Pregado inteiro assado na espinha para dois, trinchado à mesa, acabado com manteiga batida com algas secas.",
          pairing: "Encruzado 2020 · Dão",
          element: "Sea",
        },
        {
          no: "05",
          name: "Vieira & manteiga",
          line: "Vieira, manteiga de algas, limão",
          description:
            "Três vieiras douradas em manteiga tostada, molho de algas secas e limão, raspa cortada no passe.",
          pairing: "Encruzado 2021 · Dão",
          element: "Sea",
        },
        {
          no: "06",
          name: "Queijo & mel",
          line: "Queijo de ovelha dos Açores, favos, centeio",
          description:
            "Uma cunha de São Jorge à temperatura da sala, favos da serra, centeio cozido em casa às quatro.",
          pairing: "Malvasia 2018 · Madeira",
          element: "Cellar",
        },
        {
          no: "07",
          name: "Nata queimada",
          line: "Nata queimada, azeite, sal marinho",
          description:
            "Nata queimada sob o grill até estalar, azeite do Alentejo por cima, sal das salinas de Castro Marim.",
          pairing: "Moscatel roxo 2016 · Setúbal",
          element: "Garden",
        },
      ],
      pairings: [
        {
          name: "A harmonização da cave",
          price: "85",
          text: "Sete copos de pequenos produtores portugueses — da Bairrada ao Pico, servidos a copo e explicados à mesa.",
          byGlass: "a copo",
        },
        {
          name: "Zero, com cuidado",
          price: "45",
          text: "Fermentados, infusões e chás feitos em casa para ocupar o lugar do vinho. Nada doce, nada a pedir desculpa.",
          byGlass: "a copo",
        },
        {
          name: "Da carta",
          price: null,
          text: "Trezentas referências, noventa e duas portuguesas. Peça as páginas antigas do Douro; são as boas.",
          byGlass: "a copo",
        },
      ],
      stats: [
        { value: "22", label: "lugares, uma sala" },
        { value: "7", label: "pratos por noite" },
        { value: "14", label: "produtores e barcos" },
        { value: "300", label: "garrafas na cave" },
      ],
      price: { menu: "145", pairing: "85", zero: "45" },
    },
    chef: {
      eyebrow: "O passe",
      title1: "Uma sala, uma mesa,",
      title2: "uma noite comprida.",
      name: "Ana Ferreira",
      role: "Chef e proprietária",
      quote:
        "Quero que a última dentada seja a de que se lembra. Sal, gordura, ácido, um pouco de fumo — e nada no prato que não se explique.",
      body: [
        "A Ana cozinhou onze anos no Porto, em Copenhaga e em São Sebastião antes de arrendar uma peixaria fechada a duas ruas do rio. A sala ainda tem os azulejos originais e o passe continua virado para a porta.",
        "A ementa escreve-se depois do mercado das seis: o que os barcos trazem, o que os produtores podem dar. São os mesmos sete pratos para toda a mesa, porque é a única forma de os cozinhar bem.",
      ],
    },
    room: {
      eyebrow: "A sala",
      title1: "Azulejos de 1912,",
      title2: "candeeiros de Lisboa.",
      intro:
        "Uma peixaria fechada a duas ruas do rio. Ficaram os azulejos, o postigo e a porta que emperra — e pusemos vinte e duas cadeiras à volta de um passe, com a música mais baixa.",
      seatsLabel: "Lugares",
      seatsValue: "22 · balcão e sala",
      seatingLabel: "Serviços",
      seatingValue: "18:30 e 21:00, quinta a sábado",
      addressLabel: "Endereço",
    },
    booking: {
      eyebrow: "Visita",
      title1: "Reserve uma mesa",
      title2: "para a noite.",
      windows: "Apenas de quinta a sábado.",
      note: "Guardamos a mesa quinze minutos. Sete ou mais, escreva-nos e abrimos a mesa comprida.",
    },
    photos: {
      room: {
        alt: "Uma sala escura iluminada por candeeiros baixos, mesas postas com copos.",
        caption: "A sala, 18:40 — candeeiros acesos, portas ainda fechadas.",
      },
      chef: {
        alt: "Uma chef numa cozinha escura a virar comida na frigideira, junto ao passe.",
        caption: "A Ana no passe, quarto prato.",
      },
      kitchen: {
        alt: "Uma cozinha profissional com tachos de aço e preparação em curso.",
        caption: "Serviço — seis tachos, um passe, sem senhas depois das oito.",
      },
      wine: {
        alt: "Um copo de vinho a ser servido numa mesa comprida.",
        caption: "A cave — 300 garrafas, 92 portuguesas.",
      },
      dish: {
        alt: "Um prato de alta cozinha numa mesa escura.",
        caption: "Segundo prato, no passe.",
      },
    },
  },
};
