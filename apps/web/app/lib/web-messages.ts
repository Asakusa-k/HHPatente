import type { LicenceCategory, Locale } from "@hhpatente/shared";

/**
 * Website copy in all six locales (app UI strings live in MESSAGES in @hhpatente/shared).
 * Punjabi, Urdu, Hindi and Pashto are first drafts: have native speakers review them.
 * Placeholders use {name} (see `format` from @hhpatente/shared).
 */
export interface WebMessages {
  metaTitle: string;
  metaDescription: string;
  nav: {
    home: string;
    italianA2: string;
    prices: string;
    books: string;
    app: string;
    contact: string;
    login: string;
    menu: string;
  };
  hero: { title: string; subtitle: string; ctaApp: string; ctaWeb: string };
  languagesTitle: string;
  licencesTitle: string;
  featuresTitle: string;
  features: { title: string; text: string }[];
  howTitle: string;
  steps: string[];
  faqTitle: string;
  faq: { q: string; a: string }[];
  licence: {
    canDrive: string;
    minAge: string;
    exam: string;
    chapters: string;
    descriptions: Record<LicenceCategory, { drive: string; age: string }>;
  };
  appsTitle: string;
  stats: { questions: string; languages: string; licences: string };
  /** Call to action under a licence's syllabus: {licence}, {count}. */
  study: { title: string; text: string };
  appPage: {
    title: string;
    subtitle: string;
    phoneText: string;
    webTitle: string;
    webText: string;
    sameAccount: string;
    openWeb: string;
  };
  books: { title: string; text: string };
  prices: {
    title: string;
    subtitle: string;
    popular: string;
    whyTitle: string;
    reasons: { title: string; text: string }[];
    faqTitle: string;
    faq: { q: string; a: string }[];
    cta: string;
    ctaTitle: string;
  };
  italianA2: {
    title: string;
    text: string;
    whoTitle: string;
    who: string;
    testTitle: string;
    testParts: string[];
    passMark: string;
    exemptTitle: string;
    exempt: string;
    bookTitle: string;
    book: string;
    courseTitle: string;
    courseText: string;
  };
  contact: { title: string; text: string; pending: string; whatsapp: string; email: string };
  footer: { disclaimer: string };
  notFound: string;
  comingSoon: string;
}

const en: WebMessages = {
  metaTitle: "H&H Patente — Italian driving theory in your language",
  metaDescription:
    "Prepare for the Italian driving licence theory exam (B, C, CQC) with the official Ministry questions, explained in English, Punjabi, Urdu, Hindi and Pashto.",
  nav: {
    home: "Home",
    italianA2: "Italian A2",
    prices: "Prices",
    books: "Books",
    app: "App",
    contact: "Contact",
    login: "Log in",
    menu: "Menu",
  },
  hero: {
    title: "Pass your Italian driving theory exam — in your language",
    subtitle:
      "All the official Ministry questions for B, C and CQC, with translations and explanations in English, Punjabi, Urdu, Hindi and Pashto.",
    ctaWeb: "Study on the web",
    ctaApp: "Get the app",
  },
  languagesTitle: "Study in your language",
  licencesTitle: "Choose your licence",
  featuresTitle: "Everything you need to pass",
  features: [
    {
      title: "Official Ministry questions",
      text: "{count} true/false statements from the Italian Ministry of Transport, with the official road-sign images.",
    },
    {
      title: "In your language",
      text: "Every question stays in Italian, as in the real exam, with the translation and explanation underneath.",
    },
    {
      title: "Real exam simulation",
      text: "Timed like the real exam, with the same number of questions and mistakes allowed.",
    },
    {
      title: "Learn from your mistakes",
      text: "We remember the questions you got wrong so you can practise them until you know them.",
    },
  ],
  howTitle: "How it works",
  steps: [
    "Get the app or open H&H Patente on the web",
    "Choose your licence and your language",
    "Practise chapter by chapter, then pass the mock exam",
  ],
  faqTitle: "Questions and answers",
  faq: [
    {
      q: "Is the exam in Italian?",
      a: "Yes. The theory exam at the Motorizzazione is in Italian. That is why we show every question in Italian, with the translation below to help you understand it.",
    },
    {
      q: "How many questions are there in the Patente B exam?",
      a: "30 true/false statements in 20 minutes. You pass with at most 3 mistakes.",
    },
    {
      q: "Are these the real exam questions?",
      a: "Yes. We use the official lists published by the Ministry of Infrastructure and Transport.",
    },
    {
      q: "Which licences can I prepare for?",
      a: "B (car), C (truck) and the CQC professional qualification for goods and passengers.",
    },
  ],
  licence: {
    canDrive: "What you can drive",
    minAge: "Minimum age",
    exam: "The theory exam",
    chapters: "Official chapters",
    descriptions: {
      AM: { drive: "Mopeds up to 50 cc (max 45 km/h) and light quadricycles.", age: "14 years" },
      B: {
        drive: "Cars up to 3,500 kg with up to 8 passengers, and light trailers.",
        age: "18 years",
      },
      C: { drive: "Lorries over 3,500 kg, with a light trailer.", age: "21 years (18 with CQC)" },
      D: { drive: "Buses and coaches with more than 8 passengers.", age: "24 years (21 with CQC)" },
      CQC_MERCI: {
        drive: "Professional qualification needed to drive lorries (licence C) for work.",
        age: "With licence C",
      },
      CQC_PERSONE: {
        drive: "Professional qualification needed to drive buses (licence D) for work.",
        age: "With licence D",
      },
    },
  },
  appsTitle: "Our apps",
  stats: { questions: "official questions", languages: "languages", licences: "licences" },
  study: {
    title: "Study for {licence} with H&H Patente",
    text: "Practise all {count} official questions chapter by chapter, take mock exams and review your mistakes — on your phone or on the web.",
  },
  appPage: {
    title: "H&H Patente apps",
    subtitle: "Chapters, mock exams, your mistakes and your progress, in your language.",
    phoneText: "Practise anywhere on your phone.",
    webTitle: "On the web",
    webText: "Study on any computer in your browser. Nothing to install.",
    sameAccount:
      "The apps and the web version do the same thing: sign in with one account and your progress follows you everywhere.",
    openWeb: "Open on the web",
  },
  books: {
    title: "Books",
    text: "Study books for the theory exam, with translations in your language.",
  },
  italianA2: {
    title: "Italian A2 test",
    text: "Prepare for the A2 Italian test you need for the long-term EU residence permit (permesso di soggiorno UE per soggiornanti di lungo periodo).",
    whoTitle: "Who needs it",
    who: "Foreign citizens who apply for the long-term EU residence permit must show they understand and speak Italian at level A2. If you do not have an A2 certificate, you take the free test run by the Prefettura.",
    testTitle: "What the test is like",
    testParts: [
      "Listening: understand short spoken messages about everyday life.",
      "Reading: understand short texts such as notices, adverts and simple letters.",
      "Writing: fill in a form or write a short message.",
    ],
    passMark:
      "The test takes about an hour and is marked out of 100. You pass with at least 80 points. If you fail, you can book it again.",
    exemptTitle: "Who does not take it",
    exempt:
      "Children under 14, people with a certified language disability, and anyone who already has an Italian certificate at level A2 or higher (for example CILS, CELI, PLIDA or Roma Tre) or an Italian school or university qualification.",
    bookTitle: "How to book",
    book: "You apply online on the Ministry of the Interior website with SPID. The Prefettura then sends you the date and place of the test, usually at a CPIA adult school near you.",
    courseTitle: "Our A2 course",
    courseText:
      "Lessons, vocabulary and practice tests for the A2 exam, explained in your language, are coming to the H&H Patente app and web.",
  },
  contact: {
    title: "Contact",
    text: "Questions about the app, the courses or the exam? Get in touch.",
    pending: "Our contact details will be published here soon.",
    whatsapp: "Message us on WhatsApp",
    email: "Write to us",
  },
  footer: {
    disclaimer:
      "Questions from the official lists of the Italian Ministry of Infrastructure and Transport.",
  },
  notFound: "Page not found.",
  comingSoon: "Coming soon",
  prices: {
    title: "Simple prices, no subscription",
    subtitle:
      "Choose your licence and unlock everything for 30 days. Pay once by card; nothing renews by itself.",
    popular: "Most chosen",
    whyTitle: "Why learners choose H&H Patente",
    reasons: [
      {
        title: "Cheaper than one lesson",
        text: "For less than a coffee you get a whole month of preparation with the real exam questions.",
      },
      {
        title: "In your language",
        text: "Every question stays in Italian, as at the exam, with the translation and explanation in your language.",
      },
      {
        title: "Ready for exam day",
        text: "Timed mock exams and your list of mistakes show you exactly what to review before the exam.",
      },
    ],
    faqTitle: "Questions about paying",
    faq: [
      {
        q: "Is it a subscription?",
        a: "No. You pay once and get 30 days of access. Nothing renews by itself.",
      },
      {
        q: "What if I need more time?",
        a: "Buy again whenever you want: 30 more days are added to the days you have left.",
      },
      {
        q: "How do I pay?",
        a: "By card through Stripe's secure checkout, on the web or in the app. You get a receipt by email.",
      },
      {
        q: "Does it work on my phone and computer?",
        a: "Yes. One account works in the app and on the web, with the same progress.",
      },
    ],
    cta: "Start studying",
    ctaTitle: "Start today for less than a coffee",
  },
};

const it: WebMessages = {
  metaTitle: "H&H Patente — La teoria della patente nella tua lingua",
  metaDescription:
    "Preparati all'esame di teoria della patente (B, C, CQC) con i quiz ufficiali del Ministero, spiegati in inglese, punjabi, urdu, hindi e pashto.",
  nav: {
    home: "Home",
    italianA2: "Italiano A2",
    prices: "Prezzi",
    books: "Libri",
    app: "App",
    contact: "Contatti",
    login: "Accedi",
    menu: "Menu",
  },
  hero: {
    title: "Supera l'esame di teoria della patente — nella tua lingua",
    subtitle:
      "Tutti i quiz ufficiali del Ministero per B, C e CQC, con traduzioni e spiegazioni in inglese, punjabi, urdu, hindi e pashto.",
    ctaWeb: "Studia sul web",
    ctaApp: "Scarica l'app",
  },
  languagesTitle: "Studia nella tua lingua",
  licencesTitle: "Scegli la tua patente",
  featuresTitle: "Tutto ciò che serve per essere promosso",
  features: [
    {
      title: "Quiz ufficiali del Ministero",
      text: "{count} affermazioni vero/falso del Ministero dei Trasporti, con le immagini ufficiali dei segnali.",
    },
    {
      title: "Nella tua lingua",
      text: "Ogni domanda resta in italiano, come all'esame, con la traduzione e la spiegazione sotto.",
    },
    {
      title: "Simulazione d'esame reale",
      text: "Con lo stesso tempo, lo stesso numero di domande e di errori ammessi dell'esame vero.",
    },
    {
      title: "Impara dagli errori",
      text: "Ricordiamo le domande sbagliate così puoi ripeterle finché non le sai.",
    },
  ],
  howTitle: "Come funziona",
  steps: [
    "Scarica l'app o apri H&H Patente sul web",
    "Scegli la patente e la lingua",
    "Esercitati capitolo per capitolo, poi supera la simulazione d'esame",
  ],
  faqTitle: "Domande e risposte",
  faq: [
    {
      q: "L'esame è in italiano?",
      a: "Sì. L'esame di teoria alla Motorizzazione è in italiano. Per questo mostriamo ogni domanda in italiano, con la traduzione sotto per capirla.",
    },
    {
      q: "Quante domande ci sono all'esame della patente B?",
      a: "30 affermazioni vero/falso in 20 minuti. Si è promossi con al massimo 3 errori.",
    },
    {
      q: "Sono le domande vere dell'esame?",
      a: "Sì. Usiamo i listati ufficiali pubblicati dal Ministero delle Infrastrutture e dei Trasporti.",
    },
    {
      q: "Per quali patenti posso prepararmi?",
      a: "B (auto), C (camion) e la CQC per il trasporto di merci e persone.",
    },
  ],
  licence: {
    canDrive: "Cosa puoi guidare",
    minAge: "Età minima",
    exam: "L'esame di teoria",
    chapters: "Capitoli ufficiali",
    descriptions: {
      AM: {
        drive: "Ciclomotori fino a 50 cc (max 45 km/h) e quadricicli leggeri.",
        age: "14 anni",
      },
      B: {
        drive: "Autoveicoli fino a 3.500 kg con al massimo 8 passeggeri e rimorchi leggeri.",
        age: "18 anni",
      },
      C: { drive: "Autocarri oltre 3.500 kg, con rimorchio leggero.", age: "21 anni (18 con CQC)" },
      D: { drive: "Autobus con più di 8 passeggeri.", age: "24 anni (21 con CQC)" },
      CQC_MERCI: {
        drive: "Qualificazione professionale per guidare camion (patente C) per lavoro.",
        age: "Con patente C",
      },
      CQC_PERSONE: {
        drive: "Qualificazione professionale per guidare autobus (patente D) per lavoro.",
        age: "Con patente D",
      },
    },
  },
  appsTitle: "Le nostre app",
  stats: { questions: "quiz ufficiali", languages: "lingue", licences: "patenti" },
  study: {
    title: "Studia per la {licence} con H&H Patente",
    text: "Esercitati con tutti i {count} quiz ufficiali capitolo per capitolo, fai le simulazioni d'esame e ripassa gli errori — dal telefono o dal web.",
  },
  appPage: {
    title: "Le app H&H Patente",
    subtitle: "Capitoli, simulazioni d'esame, errori e progressi, nella tua lingua.",
    phoneText: "Esercitati ovunque dal telefono.",
    webTitle: "Sul web",
    webText: "Studia da qualsiasi computer nel browser. Niente da installare.",
    sameAccount:
      "Le app e la versione web fanno la stessa cosa: accedi con un solo account e i tuoi progressi ti seguono ovunque.",
    openWeb: "Apri sul web",
  },
  books: { title: "Libri", text: "Libri per l'esame di teoria, con traduzioni nella tua lingua." },
  italianA2: {
    title: "Test di italiano A2",
    text: "Preparati al test di italiano A2 necessario per il permesso di soggiorno UE per soggiornanti di lungo periodo.",
    whoTitle: "Chi deve farlo",
    who: "I cittadini stranieri che chiedono il permesso di soggiorno UE per soggiornanti di lungo periodo devono dimostrare di conoscere l'italiano a livello A2. Se non hai un certificato A2, fai il test gratuito organizzato dalla Prefettura.",
    testTitle: "Com'è il test",
    testParts: [
      "Ascolto: capire brevi messaggi orali sulla vita di tutti i giorni.",
      "Lettura: capire testi brevi come avvisi, annunci e semplici lettere.",
      "Scrittura: compilare un modulo o scrivere un breve messaggio.",
    ],
    passMark:
      "Il test dura circa un'ora e ha un punteggio su 100. Si supera con almeno 80 punti. Se non lo superi, puoi prenotarlo di nuovo.",
    exemptTitle: "Chi non deve farlo",
    exempt:
      "I minori di 14 anni, chi ha una disabilità certificata che impedisce l'apprendimento della lingua e chi ha già un certificato di italiano di livello A2 o superiore (per esempio CILS, CELI, PLIDA o Roma Tre) o un titolo di studio italiano.",
    bookTitle: "Come prenotare",
    book: "La domanda si fa online sul sito del Ministero dell'Interno con lo SPID. La Prefettura ti comunica poi data e luogo del test, di solito in un CPIA vicino a te.",
    courseTitle: "Il nostro corso A2",
    courseText:
      "Lezioni, vocabolario e test di prova per l'esame A2, spiegati nella tua lingua, arriveranno presto nell'app e sul web di H&H Patente.",
  },
  contact: {
    title: "Contatti",
    text: "Domande sull'app, sui corsi o sull'esame? Scrivici.",
    pending: "I nostri contatti saranno pubblicati qui a breve.",
    whatsapp: "Scrivici su WhatsApp",
    email: "Scrivici",
  },
  footer: {
    disclaimer:
      "Domande tratte dai listati ufficiali del Ministero delle Infrastrutture e dei Trasporti.",
  },
  notFound: "Pagina non trovata.",
  comingSoon: "Prossimamente",
  prices: {
    title: "Prezzi semplici, senza abbonamento",
    subtitle:
      "Scegli la tua patente e sblocca tutto per 30 giorni. Paghi una volta con la carta; niente si rinnova da solo.",
    popular: "La più scelta",
    whyTitle: "Perché scegliere H&H Patente",
    reasons: [
      {
        title: "Costa meno di una lezione",
        text: "Con meno di un caffè hai un mese intero di preparazione con i veri quiz d'esame.",
      },
      {
        title: "Nella tua lingua",
        text: "Ogni domanda resta in italiano, come all'esame, con traduzione e spiegazione nella tua lingua.",
      },
      {
        title: "Pronto per l'esame",
        text: "Simulazioni a tempo e la lista dei tuoi errori ti mostrano cosa ripassare prima dell'esame.",
      },
    ],
    faqTitle: "Domande sul pagamento",
    faq: [
      {
        q: "È un abbonamento?",
        a: "No. Paghi una volta e hai 30 giorni di accesso. Niente si rinnova da solo.",
      },
      {
        q: "E se mi serve più tempo?",
        a: "Riacquista quando vuoi: altri 30 giorni si aggiungono a quelli che ti restano.",
      },
      {
        q: "Come pago?",
        a: "Con la carta, nel checkout sicuro di Stripe, sul web o nell'app. Ricevi la ricevuta via email.",
      },
      {
        q: "Funziona su telefono e computer?",
        a: "Sì. Un solo account funziona nell'app e sul web, con gli stessi progressi.",
      },
    ],
    cta: "Inizia a studiare",
    ctaTitle: "Inizia oggi con meno di un caffè",
  },
};

const pa: WebMessages = {
  metaTitle: "H&H Patente — Italy di driving theory tuhadi boli vich",
  metaDescription:
    "Italy de driving licence (B, C, CQC) de theory imtihan di tiyari Ministry de official sawalan naal karo, Punjabi vich samjhaye hoye.",
  nav: {
    home: "Home",
    italianA2: "Italian A2",
    prices: "Keemtan",
    books: "Kitaban",
    app: "App",
    contact: "Contact",
    login: "Login",
    menu: "Menu",
  },
  hero: {
    title: "Italy da driving theory imtihan pass karo — apni boli vich",
    subtitle:
      "B, C te CQC layi Ministry de saare official sawal, Punjabi, Urdu, Hindi, Pashto te English vich tarjume te wazahat naal.",
    ctaWeb: "Web te parho",
    ctaApp: "App lao",
  },
  languagesTitle: "Apni boli vich parho",
  licencesTitle: "Apna licence chuno",
  featuresTitle: "Pass hon layi sab kujh",
  features: [
    {
      title: "Ministry de official sawal",
      text: "Transport Ministry de {count} sahi/ghalat sawal, sadak de nishanan diyan official tasveeran naal.",
    },
    {
      title: "Tuhadi boli vich",
      text: "Har sawal asli imtihan wangu Italian vich rehnda aa, thalle tarjume te wazahat naal.",
    },
    {
      title: "Asli imtihan warge test",
      text: "Asli imtihan wangu time, sawalan di ginti te allowed ghaltiyan.",
    },
    {
      title: "Apniyan ghaltiyan ton sikho",
      text: "Assi tuhade ghalat sawal yaad rakhde aan taa jo tusi ohna nu dohra sako.",
    },
  ],
  howTitle: "Eh kiwen kamm karda aa",
  steps: [
    "App lao ya web te H&H Patente kholo",
    "Apna licence te boli chuno",
    "Chapter wise practice karo, pher mock imtihan pass karo",
  ],
  faqTitle: "Sawal te jawab",
  faq: [
    {
      q: "Ki imtihan Italian vich hunda aa?",
      a: "Haan. Motorizzazione vich theory imtihan Italian vich hunda aa. Is layi assi har sawal Italian vich dikhande aan, thalle tarjume naal.",
    },
    {
      q: "Patente B de imtihan vich kinne sawal hunde ne?",
      a: "20 minatan vich 30 sahi/ghalat sawal. Vadh ton vadh 3 ghaltiyan naal pass.",
    },
    {
      q: "Ki eh asli imtihan de sawal ne?",
      a: "Haan. Assi Infrastructure te Transport Ministry diyan official listan varatde aan.",
    },
    {
      q: "Main kehde licence di tiyari kar sakda aan?",
      a: "B (car), C (truck) te maal te sawariyan layi CQC.",
    },
  ],
  licence: {
    canDrive: "Tusi ki chala sakde o",
    minAge: "Ghatt ton ghatt umar",
    exam: "Theory imtihan",
    chapters: "Official chapter",
    descriptions: {
      AM: {
        drive: "50 cc tak de moped (vadh ton vadh 45 km/h) te halke quadricycle.",
        age: "14 saal",
      },
      B: {
        drive: "3,500 kg tak diyan caran, vadh ton vadh 8 sawariyan, te halke trailer.",
        age: "18 saal",
      },
      C: { drive: "3,500 kg ton vadh de truck, halke trailer naal.", age: "21 saal (CQC naal 18)" },
      D: { drive: "8 ton vadh sawariyan waliyan bassan.", age: "24 saal (CQC naal 21)" },
      CQC_MERCI: {
        drive: "Kamm layi truck (licence C) chalaun layi professional qualification.",
        age: "Licence C naal",
      },
      CQC_PERSONE: {
        drive: "Kamm layi bus (licence D) chalaun layi professional qualification.",
        age: "Licence D naal",
      },
    },
  },
  appsTitle: "Saadiyan apps",
  stats: { questions: "official sawal", languages: "boliyan", licences: "licence" },
  study: {
    title: "H&H Patente naal {licence} di tiyari karo",
    text: "Saare {count} official sawalan di chapter wise practice karo, mock imtihan deo te apniyan ghaltiyan dohrao — phone te ya web te.",
  },
  appPage: {
    title: "H&H Patente apps",
    subtitle: "Chapter, mock imtihan, ghaltiyan te progress, apni boli vich.",
    phoneText: "Phone te kitte vi practice karo.",
    webTitle: "Web te",
    webText: "Kise vi computer te browser vich parho. Kujh install karan di lod nahi.",
    sameAccount:
      "Apps te web version ikko kamm karde ne: ikk account naal login karo te tuhadi progress har jagah tuhade naal rehndi aa.",
    openWeb: "Web te kholo",
  },
  books: { title: "Kitaban", text: "Theory imtihan layi kitaban, tuhadi boli vich tarjume naal." },
  italianA2: {
    title: "Italian A2 test",
    text: "Long-term EU permesso di soggiorno (permesso di soggiorno UE per soggiornanti di lungo periodo) layi zaroori Italian A2 test di tiyari karo.",
    whoTitle: "Kinnu dena painda aa",
    who: "Jo foreign citizen long-term EU permesso layi apply karde ne, ohna nu dikhauna painda aa ke oh A2 level di Italian samajhde te bol sakde ne. Je tuhade kol A2 certificate nahi, taa tusi Prefettura da free test dende o.",
    testTitle: "Test kiwen da hunda aa",
    testParts: [
      "Sunna (ascolto): rozana zindagi bare chhote bole hoye message samajhna.",
      "Parhna (lettura): chhote text jiwen notice, ishtehar te saadi chitthi samajhni.",
      "Likhna (scrittura): form bharna ya chhota message likhna.",
    ],
    passMark:
      "Test taqreeban ikk ghanta chalda aa te 100 vichon number milde ne. Ghatt ton ghatt 80 number naal pass. Je fail ho jao taa dobara book kar sakde o.",
    exemptTitle: "Kinnu nahi dena painda",
    exempt:
      "14 saal ton chhote bachche, jinna nu certified disability hove jo boli sikhan ton rokdi aa, te jinna kol pehlan hi A2 ya us ton utte da Italian certificate (jiwen CILS, CELI, PLIDA ya Roma Tre) ya Italian school/university di degree hove.",
    bookTitle: "Book kiwen karna",
    book: "Application Ministry of the Interior di website te SPID naal online hundi aa. Pher Prefettura tuhanu test di tareekh te jagah bhejdi aa, aam taur te tuhade nede kise CPIA school vich.",
    courseTitle: "Saada A2 course",
    courseText:
      "A2 imtihan layi sabaq, lafz te practice test, tuhadi boli vich samjhaye hoye, jaldi H&H Patente app te web te aa rahe ne.",
  },
  contact: {
    title: "Contact",
    text: "App, course ya imtihan bare sawal? Saade naal contact karo.",
    pending: "Saadi contact details jaldi ithe hongiyan.",
    whatsapp: "WhatsApp te message bhejo",
    email: "Sanu likho",
  },
  footer: {
    disclaimer: "Sawal Italy di Infrastructure te Transport Ministry diyan official listan ton.",
  },
  notFound: "Page nahi labheya.",
  comingSoon: "Jaldi aa reha aa",
  prices: {
    title: "Saadiyan keemtan, koi subscription nahi",
    subtitle:
      "Apna licence chuno te 30 dinan layi sab kujh kholo. Ikk vaari card naal payment; kujh vi aape renew nahi hunda.",
    popular: "Sab ton vadh chuneya",
    whyTitle: "Lok H&H Patente kyon chunde ne",
    reasons: [
      {
        title: "Ikk class ton vi sasta",
        text: "Ikk chaa ton ghatt paise vich asli imtihan de sawalan naal pura mahina tiyari.",
      },
      {
        title: "Tuhadi boli vich",
        text: "Har sawal imtihan wangu Italian vich, thalle tuhadi boli vich tarjuma te wazahat.",
      },
      {
        title: "Imtihan layi tiyar",
        text: "Time wale mock imtihan te ghaltiyan di list dassdi aa ke imtihan ton pehlan ki dohrauna aa.",
      },
    ],
    faqTitle: "Payment bare sawal",
    faq: [
      {
        q: "Ki eh subscription aa?",
        a: "Nahi. Ikk vaari payment te 30 din di access. Kujh vi aape renew nahi hunda.",
      },
      {
        q: "Je hor time chahida hove?",
        a: "Jadon marzi pher khareedo: 30 hor din tuhade bache dinan naal jud jaange.",
      },
      {
        q: "Payment kiwen karni aa?",
        a: "Card naal, Stripe de mehfooz checkout vich, web te ya app vich. Receipt email te aa jaandi aa.",
      },
      {
        q: "Ki phone te computer dohan te chalda aa?",
        a: "Haan. Ikk account app te web dohan te chalda aa, ikko progress naal.",
      },
    ],
    cta: "Parhai shuru karo",
    ctaTitle: "Ajj hi shuru karo, ikk chaa ton vi sasta",
  },
};

const ur: WebMessages = {
  metaTitle: "H&H Patente — اٹلی کی ڈرائیونگ تھیوری آپ کی زبان میں",
  metaDescription:
    "اٹلی کے ڈرائیونگ لائسنس (B, C, CQC) کے تھیوری امتحان کی تیاری وزارت کے سرکاری سوالات سے کریں، اردو میں وضاحت کے ساتھ۔",
  nav: {
    home: "ہوم",
    italianA2: "اطالوی A2",
    prices: "قیمتیں",
    books: "کتابیں",
    app: "ایپ",
    contact: "رابطہ",
    login: "لاگ ان",
    menu: "مینو",
  },
  hero: {
    title: "اٹلی کا ڈرائیونگ تھیوری امتحان پاس کریں — اپنی زبان میں",
    subtitle:
      "B، C اور CQC کے لیے وزارت کے تمام سرکاری سوالات، اردو، پنجابی، ہندی، پشتو اور انگریزی میں ترجمے اور وضاحت کے ساتھ۔",
    ctaWeb: "ویب پر پڑھیں",
    ctaApp: "ایپ حاصل کریں",
  },
  languagesTitle: "اپنی زبان میں پڑھیں",
  licencesTitle: "اپنا لائسنس منتخب کریں",
  featuresTitle: "پاس ہونے کے لیے سب کچھ",
  features: [
    {
      title: "وزارت کے سرکاری سوالات",
      text: "وزارتِ ٹرانسپورٹ کے {count} درست/غلط سوالات، سڑک کے نشانات کی سرکاری تصاویر کے ساتھ۔",
    },
    {
      title: "آپ کی زبان میں",
      text: "ہر سوال امتحان کی طرح اطالوی میں رہتا ہے، نیچے ترجمہ اور وضاحت کے ساتھ۔",
    },
    {
      title: "اصل امتحان جیسی مشق",
      text: "اصل امتحان جتنا وقت، سوالات کی تعداد اور اجازت شدہ غلطیاں۔",
    },
    {
      title: "اپنی غلطیوں سے سیکھیں",
      text: "ہم آپ کے غلط سوالات یاد رکھتے ہیں تاکہ آپ انہیں دہرا سکیں۔",
    },
  ],
  howTitle: "یہ کیسے کام کرتا ہے",
  steps: [
    "ایپ حاصل کریں یا ویب پر H&H Patente کھولیں",
    "اپنا لائسنس اور زبان منتخب کریں",
    "باب وار مشق کریں، پھر مشقی امتحان پاس کریں",
  ],
  faqTitle: "سوالات اور جوابات",
  faq: [
    {
      q: "کیا امتحان اطالوی میں ہوتا ہے؟",
      a: "جی ہاں۔ موٹوریزاتسیونے میں تھیوری امتحان اطالوی میں ہوتا ہے۔ اسی لیے ہم ہر سوال اطالوی میں دکھاتے ہیں، نیچے ترجمے کے ساتھ۔",
    },
    {
      q: "پیٹنٹے B کے امتحان میں کتنے سوالات ہوتے ہیں؟",
      a: "20 منٹ میں 30 درست/غلط سوالات۔ زیادہ سے زیادہ 3 غلطیوں کے ساتھ پاس۔",
    },
    {
      q: "کیا یہ اصل امتحان کے سوالات ہیں؟",
      a: "جی ہاں۔ ہم وزارتِ انفراسٹرکچر و ٹرانسپورٹ کی سرکاری فہرستیں استعمال کرتے ہیں۔",
    },
    {
      q: "میں کن لائسنسوں کی تیاری کر سکتا ہوں؟",
      a: "B (کار)، C (ٹرک) اور سامان و مسافروں کے لیے CQC۔",
    },
  ],
  licence: {
    canDrive: "آپ کیا چلا سکتے ہیں",
    minAge: "کم از کم عمر",
    exam: "تھیوری امتحان",
    chapters: "سرکاری ابواب",
    descriptions: {
      AM: {
        drive: "50 cc تک کے موپیڈ (زیادہ سے زیادہ 45 km/h) اور ہلکے کواڈری سائیکل۔",
        age: "14 سال",
      },
      B: { drive: "3,500 kg تک کی کاریں، زیادہ سے زیادہ 8 مسافر، اور ہلکے ٹریلر۔", age: "18 سال" },
      C: { drive: "3,500 kg سے زیادہ کے ٹرک، ہلکے ٹریلر کے ساتھ۔", age: "21 سال (CQC کے ساتھ 18)" },
      D: { drive: "8 سے زیادہ مسافروں والی بسیں۔", age: "24 سال (CQC کے ساتھ 21)" },
      CQC_MERCI: {
        drive: "کام کے لیے ٹرک (لائسنس C) چلانے کی پیشہ ورانہ اہلیت۔",
        age: "لائسنس C کے ساتھ",
      },
      CQC_PERSONE: {
        drive: "کام کے لیے بس (لائسنس D) چلانے کی پیشہ ورانہ اہلیت۔",
        age: "لائسنس D کے ساتھ",
      },
    },
  },
  appsTitle: "ہماری ایپس",
  stats: { questions: "سرکاری سوالات", languages: "زبانیں", licences: "لائسنس" },
  study: {
    title: "H&H Patente کے ساتھ {licence} کی تیاری کریں",
    text: "تمام {count} سرکاری سوالات کی باب وار مشق کریں، مشقی امتحان دیں اور اپنی غلطیاں دہرائیں — فون پر یا ویب پر۔",
  },
  appPage: {
    title: "H&H Patente ایپس",
    subtitle: "ابواب، مشقی امتحانات، غلطیاں اور پیش رفت، اپنی زبان میں۔",
    phoneText: "فون پر کہیں بھی مشق کریں۔",
    webTitle: "ویب پر",
    webText: "کسی بھی کمپیوٹر پر براؤزر میں پڑھیں۔ کچھ انسٹال کرنے کی ضرورت نہیں۔",
    sameAccount:
      "ایپس اور ویب ورژن ایک ہی کام کرتے ہیں: ایک اکاؤنٹ سے لاگ ان کریں اور آپ کی پیش رفت ہر جگہ آپ کے ساتھ رہتی ہے۔",
    openWeb: "ویب پر کھولیں",
  },
  books: { title: "کتابیں", text: "تھیوری امتحان کے لیے کتابیں، آپ کی زبان میں ترجمے کے ساتھ۔" },
  italianA2: {
    title: "اطالوی A2 ٹیسٹ",
    text: "طویل مدتی EU رہائشی اجازت نامے (permesso di soggiorno UE per soggiornanti di lungo periodo) کے لیے ضروری اطالوی A2 ٹیسٹ کی تیاری کریں۔",
    whoTitle: "کسے دینا ہوتا ہے",
    who: "جو غیر ملکی شہری طویل مدتی EU رہائشی اجازت نامے کے لیے درخواست دیتے ہیں، انہیں ثابت کرنا ہوتا ہے کہ وہ A2 سطح کی اطالوی سمجھتے اور بولتے ہیں۔ اگر آپ کے پاس A2 سرٹیفکیٹ نہیں ہے تو آپ پریفیتورا کا مفت ٹیسٹ دیتے ہیں۔",
    testTitle: "ٹیسٹ کیسا ہوتا ہے",
    testParts: [
      "سننا: روزمرہ زندگی کے بارے میں مختصر زبانی پیغامات سمجھنا۔",
      "پڑھنا: مختصر تحریریں جیسے نوٹس، اشتہارات اور سادہ خطوط سمجھنا۔",
      "لکھنا: فارم بھرنا یا مختصر پیغام لکھنا۔",
    ],
    passMark:
      "ٹیسٹ تقریباً ایک گھنٹے کا ہوتا ہے اور 100 میں سے نمبر ملتے ہیں۔ کم از کم 80 نمبر سے پاس۔ اگر فیل ہو جائیں تو دوبارہ بک کر سکتے ہیں۔",
    exemptTitle: "کسے نہیں دینا ہوتا",
    exempt:
      "14 سال سے کم عمر بچے، وہ لوگ جن کی تصدیق شدہ معذوری زبان سیکھنے میں رکاوٹ ہو، اور جن کے پاس پہلے سے A2 یا اس سے اوپر کا اطالوی سرٹیفکیٹ (جیسے CILS، CELI، PLIDA یا Roma Tre) یا اطالوی تعلیمی سند ہو۔",
    bookTitle: "بکنگ کیسے کریں",
    book: "درخواست وزارتِ داخلہ کی ویب سائٹ پر SPID کے ذریعے آن لائن دی جاتی ہے۔ پھر پریفیتورا آپ کو ٹیسٹ کی تاریخ اور جگہ بھیجتی ہے، عموماً آپ کے قریب کسی CPIA اسکول میں۔",
    courseTitle: "ہمارا A2 کورس",
    courseText:
      "A2 امتحان کے لیے اسباق، الفاظ اور پریکٹس ٹیسٹ، آپ کی زبان میں وضاحت کے ساتھ، جلد H&H Patente ایپ اور ویب پر آ رہے ہیں۔",
  },
  contact: {
    title: "رابطہ",
    text: "ایپ، کورسز یا امتحان کے بارے میں سوالات؟ ہم سے رابطہ کریں۔",
    pending: "ہمارے رابطے کی تفصیلات جلد یہاں شائع ہوں گی۔",
    whatsapp: "WhatsApp پر پیغام بھیجیں",
    email: "ہمیں لکھیں",
  },
  footer: { disclaimer: "سوالات اٹلی کی وزارتِ انفراسٹرکچر و ٹرانسپورٹ کی سرکاری فہرستوں سے۔" },
  notFound: "صفحہ نہیں ملا۔",
  comingSoon: "جلد آ رہا ہے",
  prices: {
    title: "آسان قیمتیں، کوئی سبسکرپشن نہیں",
    subtitle:
      "اپنا لائسنس منتخب کریں اور 30 دن کے لیے سب کچھ کھولیں۔ ایک بار کارڈ سے ادائیگی؛ کچھ بھی خود سے تجدید نہیں ہوتا۔",
    popular: "سب سے زیادہ منتخب",
    whyTitle: "لوگ H&H Patente کیوں منتخب کرتے ہیں",
    reasons: [
      {
        title: "ایک کلاس سے بھی سستا",
        text: "ایک چائے سے کم قیمت میں اصل امتحان کے سوالات کے ساتھ پورا مہینہ تیاری۔",
      },
      {
        title: "آپ کی زبان میں",
        text: "ہر سوال امتحان کی طرح اطالوی میں، نیچے آپ کی زبان میں ترجمہ اور وضاحت۔",
      },
      {
        title: "امتحان کے لیے تیار",
        text: "وقت والے ماک امتحان اور غلطیوں کی فہرست بتاتی ہے کہ امتحان سے پہلے کیا دہرانا ہے۔",
      },
    ],
    faqTitle: "ادائیگی کے بارے میں سوالات",
    faq: [
      {
        q: "کیا یہ سبسکرپشن ہے؟",
        a: "نہیں۔ ایک بار ادائیگی اور 30 دن کی رسائی۔ کچھ بھی خود سے تجدید نہیں ہوتا۔",
      },
      {
        q: "اگر مزید وقت چاہیے ہو؟",
        a: "جب چاہیں دوبارہ خریدیں: آپ کے باقی دنوں میں 30 دن مزید شامل ہو جائیں گے۔",
      },
      {
        q: "ادائیگی کیسے کروں؟",
        a: "کارڈ سے، Stripe کے محفوظ چیک آؤٹ میں، ویب پر یا ایپ میں۔ رسید ای میل پر آتی ہے۔",
      },
      {
        q: "کیا یہ فون اور کمپیوٹر دونوں پر چلتا ہے؟",
        a: "جی ہاں۔ ایک اکاؤنٹ ایپ اور ویب دونوں پر، ایک ہی پیش رفت کے ساتھ۔",
      },
    ],
    cta: "پڑھائی شروع کریں",
    ctaTitle: "آج ہی شروع کریں، ایک چائے سے بھی کم میں",
  },
};

const hi: WebMessages = {
  metaTitle: "H&H Patente — इटली की ड्राइविंग थ्योरी आपकी भाषा में",
  metaDescription:
    "इटली के ड्राइविंग लाइसेंस (B, C, CQC) की थ्योरी परीक्षा की तैयारी मंत्रालय के आधिकारिक प्रश्नों से करें, हिंदी में व्याख्या के साथ।",
  nav: {
    home: "होम",
    italianA2: "इतालवी A2",
    prices: "कीमतें",
    books: "किताबें",
    app: "ऐप",
    contact: "संपर्क",
    login: "लॉग इन",
    menu: "मेनू",
  },
  hero: {
    title: "इटली की ड्राइविंग थ्योरी परीक्षा पास करें — अपनी भाषा में",
    subtitle:
      "B, C और CQC के लिए मंत्रालय के सभी आधिकारिक प्रश्न, हिंदी, पंजाबी, उर्दू, पश्तो और अंग्रेज़ी में अनुवाद और व्याख्या के साथ।",
    ctaWeb: "वेब पर पढ़ें",
    ctaApp: "ऐप पाएँ",
  },
  languagesTitle: "अपनी भाषा में पढ़ें",
  licencesTitle: "अपना लाइसेंस चुनें",
  featuresTitle: "पास होने के लिए सब कुछ",
  features: [
    {
      title: "मंत्रालय के आधिकारिक प्रश्न",
      text: "परिवहन मंत्रालय के {count} सही/गलत प्रश्न, सड़क संकेतों की आधिकारिक तस्वीरों के साथ।",
    },
    {
      title: "आपकी भाषा में",
      text: "हर प्रश्न परीक्षा की तरह इतालवी में रहता है, नीचे अनुवाद और व्याख्या के साथ।",
    },
    {
      title: "असली परीक्षा जैसा अभ्यास",
      text: "असली परीक्षा जितना समय, प्रश्नों की संख्या और अनुमत गलतियाँ।",
    },
    {
      title: "अपनी गलतियों से सीखें",
      text: "हम आपके गलत प्रश्न याद रखते हैं ताकि आप उन्हें दोहरा सकें।",
    },
  ],
  howTitle: "यह कैसे काम करता है",
  steps: [
    "ऐप पाएँ या वेब पर H&H Patente खोलें",
    "अपना लाइसेंस और भाषा चुनें",
    "अध्याय-दर-अध्याय अभ्यास करें, फिर अभ्यास परीक्षा पास करें",
  ],
  faqTitle: "प्रश्न और उत्तर",
  faq: [
    {
      q: "क्या परीक्षा इतालवी में होती है?",
      a: "हाँ। मोटोरिज़ात्सियोने में थ्योरी परीक्षा इतालवी में होती है। इसलिए हम हर प्रश्न इतालवी में दिखाते हैं, नीचे अनुवाद के साथ।",
    },
    {
      q: "पेटेंटे B की परीक्षा में कितने प्रश्न होते हैं?",
      a: "20 मिनट में 30 सही/गलत प्रश्न। अधिकतम 3 गलतियों के साथ पास।",
    },
    {
      q: "क्या ये असली परीक्षा के प्रश्न हैं?",
      a: "हाँ। हम अवसंरचना और परिवहन मंत्रालय की आधिकारिक सूचियाँ उपयोग करते हैं।",
    },
    {
      q: "मैं किन लाइसेंसों की तैयारी कर सकता हूँ?",
      a: "B (कार), C (ट्रक) और माल व यात्रियों के लिए CQC।",
    },
  ],
  licence: {
    canDrive: "आप क्या चला सकते हैं",
    minAge: "न्यूनतम आयु",
    exam: "थ्योरी परीक्षा",
    chapters: "आधिकारिक अध्याय",
    descriptions: {
      AM: { drive: "50 cc तक के मोपेड (अधिकतम 45 km/h) और हल्के क्वाड्रिसाइकिल।", age: "14 वर्ष" },
      B: { drive: "3,500 kg तक की कारें, अधिकतम 8 यात्री, और हल्के ट्रेलर।", age: "18 वर्ष" },
      C: { drive: "3,500 kg से अधिक के ट्रक, हल्के ट्रेलर के साथ।", age: "21 वर्ष (CQC के साथ 18)" },
      D: { drive: "8 से अधिक यात्रियों वाली बसें।", age: "24 वर्ष (CQC के साथ 21)" },
      CQC_MERCI: {
        drive: "काम के लिए ट्रक (लाइसेंस C) चलाने की व्यावसायिक योग्यता।",
        age: "लाइसेंस C के साथ",
      },
      CQC_PERSONE: {
        drive: "काम के लिए बस (लाइसेंस D) चलाने की व्यावसायिक योग्यता।",
        age: "लाइसेंस D के साथ",
      },
    },
  },
  appsTitle: "हमारे ऐप",
  stats: { questions: "आधिकारिक प्रश्न", languages: "भाषाएँ", licences: "लाइसेंस" },
  study: {
    title: "H&H Patente के साथ {licence} की तैयारी करें",
    text: "सभी {count} आधिकारिक प्रश्नों का अध्याय-दर-अध्याय अभ्यास करें, अभ्यास परीक्षाएँ दें और अपनी गलतियाँ दोहराएँ — फ़ोन पर या वेब पर।",
  },
  appPage: {
    title: "H&H Patente ऐप",
    subtitle: "अध्याय, अभ्यास परीक्षाएँ, गलतियाँ और प्रगति, अपनी भाषा में।",
    phoneText: "फ़ोन पर कहीं भी अभ्यास करें।",
    webTitle: "वेब पर",
    webText: "किसी भी कंप्यूटर पर ब्राउज़र में पढ़ें। कुछ इंस्टॉल करने की ज़रूरत नहीं।",
    sameAccount:
      "ऐप और वेब संस्करण एक ही काम करते हैं: एक खाते से लॉग इन करें और आपकी प्रगति हर जगह आपके साथ रहती है।",
    openWeb: "वेब पर खोलें",
  },
  books: { title: "किताबें", text: "थ्योरी परीक्षा के लिए किताबें, आपकी भाषा में अनुवाद के साथ।" },
  italianA2: {
    title: "इतालवी A2 टेस्ट",
    text: "लंबी अवधि के EU निवास परमिट (permesso di soggiorno UE per soggiornanti di lungo periodo) के लिए ज़रूरी इतालवी A2 टेस्ट की तैयारी करें।",
    whoTitle: "किसे देना होता है",
    who: "जो विदेशी नागरिक लंबी अवधि के EU निवास परमिट के लिए आवेदन करते हैं, उन्हें दिखाना होता है कि वे A2 स्तर की इतालवी समझते और बोलते हैं। अगर आपके पास A2 सर्टिफ़िकेट नहीं है, तो आप प्रेफ़ेत्तूरा का मुफ़्त टेस्ट देते हैं।",
    testTitle: "टेस्ट कैसा होता है",
    testParts: [
      "सुनना: रोज़मर्रा की ज़िंदगी के छोटे बोले गए संदेश समझना।",
      "पढ़ना: छोटे पाठ जैसे सूचनाएँ, विज्ञापन और सरल पत्र समझना।",
      "लिखना: फ़ॉर्म भरना या छोटा संदेश लिखना।",
    ],
    passMark:
      "टेस्ट लगभग एक घंटे का होता है और 100 में से अंक मिलते हैं। कम से कम 80 अंक पर पास। फ़ेल होने पर आप फिर से बुक कर सकते हैं।",
    exemptTitle: "किसे नहीं देना होता",
    exempt:
      "14 साल से कम उम्र के बच्चे, जिनकी प्रमाणित विकलांगता भाषा सीखने में बाधा हो, और जिनके पास पहले से A2 या उससे ऊपर का इतालवी सर्टिफ़िकेट (जैसे CILS, CELI, PLIDA या Roma Tre) या इतालवी शैक्षिक योग्यता हो।",
    bookTitle: "बुकिंग कैसे करें",
    book: "आवेदन गृह मंत्रालय की वेबसाइट पर SPID से ऑनलाइन होता है। फिर प्रेफ़ेत्तूरा आपको टेस्ट की तारीख़ और जगह भेजता है, आमतौर पर आपके पास किसी CPIA स्कूल में।",
    courseTitle: "हमारा A2 कोर्स",
    courseText:
      "A2 परीक्षा के लिए पाठ, शब्दावली और प्रैक्टिस टेस्ट, आपकी भाषा में समझाए हुए, जल्द ही H&H Patente ऐप और वेब पर आ रहे हैं।",
  },
  contact: {
    title: "संपर्क",
    text: "ऐप, कोर्स या परीक्षा के बारे में प्रश्न? हमसे संपर्क करें।",
    pending: "हमारे संपर्क विवरण जल्द यहाँ प्रकाशित होंगे।",
    whatsapp: "WhatsApp पर संदेश भेजें",
    email: "हमें लिखें",
  },
  footer: { disclaimer: "प्रश्न इटली के अवसंरचना और परिवहन मंत्रालय की आधिकारिक सूचियों से।" },
  notFound: "पृष्ठ नहीं मिला।",
  comingSoon: "जल्द आ रहा है",
  prices: {
    title: "आसान कीमतें, कोई सब्सक्रिप्शन नहीं",
    subtitle:
      "अपना लाइसेंस चुनें और 30 दिनों के लिए सब कुछ अनलॉक करें। एक बार कार्ड से भुगतान; कुछ भी अपने आप रिन्यू नहीं होता।",
    popular: "सबसे ज़्यादा चुना गया",
    whyTitle: "लोग H&H Patente क्यों चुनते हैं",
    reasons: [
      {
        title: "एक क्लास से भी सस्ता",
        text: "एक चाय से कम कीमत में असली परीक्षा के प्रश्नों के साथ पूरा महीना तैयारी।",
      },
      {
        title: "आपकी भाषा में",
        text: "हर प्रश्न परीक्षा की तरह इतालवी में, नीचे आपकी भाषा में अनुवाद और व्याख्या।",
      },
      {
        title: "परीक्षा के लिए तैयार",
        text: "समय वाले मॉक टेस्ट और गलतियों की सूची बताती है कि परीक्षा से पहले क्या दोहराना है।",
      },
    ],
    faqTitle: "भुगतान के बारे में प्रश्न",
    faq: [
      {
        q: "क्या यह सब्सक्रिप्शन है?",
        a: "नहीं। एक बार भुगतान और 30 दिन की पहुँच। कुछ भी अपने आप रिन्यू नहीं होता।",
      },
      { q: "अगर और समय चाहिए?", a: "जब चाहें दोबारा खरीदें: आपके बचे दिनों में 30 दिन और जुड़ जाएंगे।" },
      {
        q: "भुगतान कैसे करूँ?",
        a: "कार्ड से, Stripe के सुरक्षित चेकआउट में, वेब पर या ऐप में। रसीद ईमेल पर आती है।",
      },
      {
        q: "क्या यह फ़ोन और कंप्यूटर दोनों पर चलता है?",
        a: "हाँ। एक अकाउंट ऐप और वेब दोनों पर, एक ही प्रगति के साथ।",
      },
    ],
    cta: "पढ़ाई शुरू करें",
    ctaTitle: "आज ही शुरू करें, एक चाय से भी कम में",
  },
};

const ps: WebMessages = {
  metaTitle: "H&H Patente — د ایټالیا د موټر چلولو تیوري ستاسو په ژبه",
  metaDescription:
    "د ایټالیا د موټر چلولو جواز (B, C, CQC) د تیوري ازموینې لپاره د وزارت له رسمي پوښتنو سره چمتو شئ، په پښتو کې تشریح سره.",
  nav: {
    home: "کور",
    italianA2: "ایټالوي A2",
    prices: "بیې",
    books: "کتابونه",
    app: "اپ",
    contact: "اړیکه",
    login: "ننوتل",
    menu: "مینو",
  },
  hero: {
    title: "د ایټالیا د موټر چلولو تیوري ازموینه بریالۍ کړئ — په خپله ژبه",
    subtitle:
      "د B، C او CQC لپاره د وزارت ټولې رسمي پوښتنې، په پښتو، اردو، پنجابي، هندي او انګلیسي کې د ژباړې او تشریح سره.",
    ctaWeb: "په ویب کې زده کړئ",
    ctaApp: "اپ ترلاسه کړئ",
  },
  languagesTitle: "په خپله ژبه زده کړئ",
  licencesTitle: "خپل جواز وټاکئ",
  featuresTitle: "د بریالیتوب لپاره هر څه",
  features: [
    {
      title: "د وزارت رسمي پوښتنې",
      text: "د ټرانسپورټ وزارت {count} سم/غلط پوښتنې، د سړک د نښو له رسمي انځورونو سره.",
    },
    {
      title: "ستاسو په ژبه",
      text: "هره پوښتنه د ازموینې په څېر په ایټالوي کې پاتې کېږي، لاندې ژباړه او تشریح سره.",
    },
    {
      title: "د اصلي ازموینې په څېر تمرین",
      text: "د اصلي ازموینې په اندازه وخت، د پوښتنو شمېر او اجازه لرونکې تېروتنې.",
    },
    {
      title: "له خپلو تېروتنو زده کړئ",
      text: "موږ ستاسو غلطې پوښتنې یادوو څو یې بیا تکرار کړئ.",
    },
  ],
  howTitle: "دا څنګه کار کوي",
  steps: [
    "اپ ترلاسه کړئ یا په ویب کې H&H Patente پرانیزئ",
    "خپل جواز او ژبه وټاکئ",
    "فصل په فصل تمرین وکړئ، بیا د تمرین ازموینه بریالۍ کړئ",
  ],
  faqTitle: "پوښتنې او ځوابونه",
  faq: [
    {
      q: "ایا ازموینه په ایټالوي ده؟",
      a: "هو. په موټوریزاتسیونې کې د تیوري ازموینه په ایټالوي ده. له همدې امله موږ هره پوښتنه په ایټالوي ښیو، لاندې ژباړه سره.",
    },
    {
      q: "د پاټینټې B په ازموینه کې څو پوښتنې دي؟",
      a: "په 20 دقیقو کې 30 سم/غلط پوښتنې. تر ټولو ډېر 3 تېروتنو سره بریالي یاست.",
    },
    {
      q: "ایا دا د اصلي ازموینې پوښتنې دي؟",
      a: "هو. موږ د زیربنا او ټرانسپورټ وزارت رسمي لېستونه کاروو.",
    },
    {
      q: "زه د کومو جوازونو لپاره چمتو کېدای شم؟",
      a: "B (موټر)، C (لارۍ) او د مالونو او مسافرو لپاره CQC.",
    },
  ],
  licence: {
    canDrive: "تاسو څه چلولی شئ",
    minAge: "لږ تر لږه عمر",
    exam: "د تیوري ازموینه",
    chapters: "رسمي فصلونه",
    descriptions: {
      AM: { drive: "تر 50 cc پورې موپېډونه (تر 45 km/h) او سپک کواډري سایکلونه.", age: "14 کاله" },
      B: { drive: "تر 3,500 kg پورې موټرونه، تر 8 مسافرو پورې، او سپک ټریلرونه.", age: "18 کاله" },
      C: { drive: "له 3,500 kg څخه درانه لارۍ، له سپک ټریلر سره.", age: "21 کاله (د CQC سره 18)" },
      D: { drive: "له 8 څخه ډېرو مسافرو بسونه.", age: "24 کاله (د CQC سره 21)" },
      CQC_MERCI: {
        drive: "د کار لپاره د لارۍ (جواز C) چلولو مسلکي وړتیا.",
        age: "د جواز C سره",
      },
      CQC_PERSONE: {
        drive: "د کار لپاره د بس (جواز D) چلولو مسلکي وړتیا.",
        age: "د جواز D سره",
      },
    },
  },
  appsTitle: "زموږ اپونه",
  stats: { questions: "رسمي پوښتنې", languages: "ژبې", licences: "جوازونه" },
  study: {
    title: "د H&H Patente سره د {licence} لپاره چمتو شئ",
    text: "د ټولو {count} رسمي پوښتنو فصل په فصل تمرین وکړئ، د تمرین ازموینې ورکړئ او خپلې تېروتنې تکرار کړئ — په تلیفون یا ویب کې.",
  },
  appPage: {
    title: "د H&H Patente اپونه",
    subtitle: "فصلونه، د تمرین ازموینې، تېروتنې او پرمختګ، په خپله ژبه.",
    phoneText: "په تلیفون کې هر ځای تمرین وکړئ.",
    webTitle: "په ویب کې",
    webText: "په هر کمپیوټر کې په براوزر کې زده کړئ. د نصبولو اړتیا نشته.",
    sameAccount:
      "اپونه او ویب نسخه یو شان کار کوي: له یوه حساب سره ننوځئ او ستاسو پرمختګ هر ځای درسره وي.",
    openWeb: "په ویب کې پرانیزئ",
  },
  books: { title: "کتابونه", text: "د تیوري ازموینې لپاره کتابونه، ستاسو په ژبه ژباړې سره." },
  italianA2: {
    title: "د ایټالوي A2 ازموینه",
    text: "د اوږدمهاله EU استوګنې جواز (permesso di soggiorno UE per soggiornanti di lungo periodo) لپاره د اړینې ایټالوي A2 ازموینې تیاری وکړئ.",
    whoTitle: "څوک یې باید ورکړي",
    who: "هغه بهرني اتباع چې د اوږدمهاله EU استوګنې جواز لپاره غوښتنه کوي، باید وښيي چې په A2 کچه ایټالوي پوهېږي او خبرې کولی شي. که تاسو A2 سند نه لرئ، د پریفیتورا وړیا ازموینه ورکوئ.",
    testTitle: "ازموینه څنګه ده",
    testParts: [
      "اورېدل: د ورځني ژوند په اړه لنډ ویل شوي پیغامونه پوهېدل.",
      "لوستل: لنډ متنونه لکه خبرتیاوې، اعلانونه او ساده لیکونه پوهېدل.",
      "لیکل: یو فورمه ډکول یا لنډ پیغام لیکل.",
    ],
    passMark:
      "ازموینه شاوخوا یو ساعت وخت نیسي او له 100 څخه نمرې ورکول کېږي. لږ تر لږه 80 نمرو سره کامیاب یاست. که پاتې شئ، بیا یې بک کولی شئ.",
    exemptTitle: "څوک یې نه ورکوي",
    exempt:
      "له 14 کلونو کم ماشومان، هغه کسان چې تایید شوې معلولیت یې د ژبې زده کړې مخه نیسي، او هغه چې دمخه د A2 یا لوړې کچې ایټالوي سند (لکه CILS، CELI، PLIDA یا Roma Tre) یا ایټالوي تعلیمي سند لري.",
    bookTitle: "څنګه بک کړئ",
    book: "غوښتنه د کورنیو چارو وزارت په ویب پاڼه کې د SPID سره آنلاین کېږي. بیا پریفیتورا تاسو ته د ازموینې نېټه او ځای لېږي، معمولاً ستاسو نږدې په یوه CPIA ښوونځي کې.",
    courseTitle: "زموږ A2 کورس",
    courseText:
      "د A2 ازموینې لپاره لوستونه، لغتونه او تمریني ازموینې، ستاسو په ژبه تشریح شوې، ډېر ژر د H&H Patente اپ او ویب ته راځي.",
  },
  contact: {
    title: "اړیکه",
    text: "د اپ، کورسونو یا ازموینې په اړه پوښتنې؟ موږ سره اړیکه ونیسئ.",
    pending: "زموږ د اړیکې معلومات به ژر دلته خپاره شي.",
    whatsapp: "په WhatsApp پیغام راولېږئ",
    email: "موږ ته ولیکئ",
  },
  footer: { disclaimer: "پوښتنې د ایټالیا د زیربنا او ټرانسپورټ وزارت له رسمي لېستونو څخه." },
  notFound: "پاڼه ونه موندل شوه.",
  comingSoon: "ژر راځي",
  prices: {
    title: "ساده بیې، هېڅ ګډون نشته",
    subtitle:
      "خپل جواز وټاکئ او ۳۰ ورځې هر څه خلاص کړئ. یو ځل په کارت تادیه؛ هېڅ شی پخپله نه تجدیدېږي.",
    popular: "تر ټولو ډېر ټاکل شوی",
    whyTitle: "خلک ولې H&H Patente غوره کوي",
    reasons: [
      {
        title: "له یوه درس هم ارزانه",
        text: "د یوې چای څخه په لږه بیه د اصلي ازموینې له پوښتنو سره بشپړه میاشت چمتووالی.",
      },
      {
        title: "ستاسو په ژبه",
        text: "هره پوښتنه د ازموینې په څېر په ایټالوي کې، لاندې ستاسو په ژبه ژباړه او تشریح.",
      },
      {
        title: "د ازموینې لپاره چمتو",
        text: "وخت لرونکې ازمېښتي ازموینې او د تېروتنو لېست درښيي چې له ازموینې مخکې څه بیا وګورئ.",
      },
    ],
    faqTitle: "د تادیې په اړه پوښتنې",
    faq: [
      { q: "ایا دا ګډون دی؟", a: "نه. یو ځل تادیه او ۳۰ ورځې لاسرسی. هېڅ شی پخپله نه تجدیدېږي." },
      {
        q: "که نور وخت ته اړتیا وي؟",
        a: "هر وخت یې بیا واخلئ: ستاسو پاتې ورځو ته ۳۰ نورې ورځې زیاتېږي.",
      },
      {
        q: "څنګه تادیه وکړم؟",
        a: "په کارت، د Stripe په خوندي چیک‌آوټ کې، په ویب یا اپ کې. رسید په بریښنالیک درځي.",
      },
      {
        q: "ایا په تلیفون او کمپیوټر دواړو کار کوي؟",
        a: "هو. یو حساب په اپ او ویب دواړو، له یوې پرمختګ سره.",
      },
    ],
    cta: "زده کړه پیل کړئ",
    ctaTitle: "نن پیل وکړئ، له یوې چای هم ارزانه",
  },
};

export const WEB_MESSAGES: Record<Locale, WebMessages> = { it, en, pa, ur, hi, ps };
