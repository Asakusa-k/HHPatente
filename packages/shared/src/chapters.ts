import type { Locale } from "./i18n";

/** Icon names for chapters; each app maps them to its own icon set. */
export const CHAPTER_ICONS = [
  "accident",
  "brake",
  "bus",
  "cargo",
  "clock",
  "company",
  "coupling",
  "crime",
  "danger",
  "direction",
  "distance",
  "documents",
  "engine",
  "environment",
  "frost",
  "fuel",
  "headlights",
  "health",
  "insurance",
  "junction",
  "lanes",
  "lights",
  "load",
  "maintenance",
  "mandatory",
  "market",
  "markings",
  "motorway",
  "overtaking",
  "panel",
  "parking",
  "passengers",
  "posture",
  "priority",
  "prohibition",
  "repair",
  "road",
  "roadworks",
  "rules",
  "seatbelt",
  "speed",
  "tachograph",
  "transport",
  "tyre",
  "view",
  "weight",
  "wheel",
  "worksafety",
] as const;

export type ChapterIcon = (typeof CHAPTER_ICONS)[number];

export interface ChapterInfo {
  icon: ChapterIcon;
  /** Short name for lists, in every locale (the official Italian title is often very long). */
  short: Record<Locale, string>;
}

/**
 * Icon and short name for each official chapter, keyed by `chapters.slug`. Chapters missing here
 * fall back to their official title. Our own wording: review with the instructor.
 */
export const CHAPTER_INFO: Record<string, ChapterInfo> = {
  "official-b-01": {
    icon: "road",
    short: {
      it: "Definizioni e doveri",
      en: "Road basics & duties",
      pa: "Sadak diyan buniyadi gallan",
      ur: "سڑک کی بنیادی باتیں",
      hi: "सड़क की बुनियादी बातें",
      ps: "د سړک بنسټیز معلومات",
    },
  },
  "official-b-02": {
    icon: "danger",
    short: {
      it: "Segnali di pericolo",
      en: "Danger signs",
      pa: "Khatre de nishan",
      ur: "خطرے کے نشانات",
      hi: "खतरे के संकेत",
      ps: "د خطر نښې",
    },
  },
  "official-b-03": {
    icon: "prohibition",
    short: {
      it: "Segnali di divieto",
      en: "Prohibition signs",
      pa: "Pabandi de nishan",
      ur: "ممانعت کے نشانات",
      hi: "निषेध के संकेत",
      ps: "د منع نښې",
    },
  },
  "official-b-04": {
    icon: "mandatory",
    short: {
      it: "Segnali di obbligo",
      en: "Mandatory signs",
      pa: "Zaroori hukam de nishan",
      ur: "لازمی حکم کے نشانات",
      hi: "अनिवार्य संकेत",
      ps: "د اجباري حکم نښې",
    },
  },
  "official-b-05": {
    icon: "priority",
    short: {
      it: "Segnali di precedenza",
      en: "Priority signs",
      pa: "Pehal de nishan",
      ur: "ترجیح کے نشانات",
      hi: "प्राथमिकता के संकेत",
      ps: "د لومړیتوب نښې",
    },
  },
  "official-b-06": {
    icon: "markings",
    short: {
      it: "Segnaletica orizzontale",
      en: "Road markings",
      pa: "Sadak te lakeeran",
      ur: "سڑک پر لکیریں",
      hi: "सड़क पर निशान",
      ps: "د سړک کرښې",
    },
  },
  "official-b-07": {
    icon: "lights",
    short: {
      it: "Semafori e agenti",
      en: "Traffic lights & police",
      pa: "Traffic light te police de ishare",
      ur: "ٹریفک لائٹس اور پولیس کے اشارے",
      hi: "ट्रैफ़िक लाइट और पुलिस के इशारे",
      ps: "ترافيکي څراغونه او د پولیسو اشارې",
    },
  },
  "official-b-08": {
    icon: "direction",
    short: {
      it: "Segnali di indicazione",
      en: "Information signs",
      pa: "Rehnumai de nishan",
      ur: "رہنمائی کے نشانات",
      hi: "सूचना के संकेत",
      ps: "د لارښوونې نښې",
    },
  },
  "official-b-09": {
    icon: "roadworks",
    short: {
      it: "Segnali di cantiere",
      en: "Roadworks & extra signs",
      pa: "Kamm wali jagah de nishan",
      ur: "تعمیراتی کام کے نشانات",
      hi: "निर्माण कार्य के संकेत",
      ps: "د ساختماني کار نښې",
    },
  },
  "official-b-10": {
    icon: "panel",
    short: {
      it: "Pannelli integrativi",
      en: "Extra sign panels",
      pa: "Nishanan naal takhtiyan",
      ur: "اضافی تختیاں",
      hi: "अतिरिक्त पैनल",
      ps: "اضافي تختې",
    },
  },
  "official-b-11": {
    icon: "speed",
    short: {
      it: "Velocità e passaggi a livello",
      en: "Speed limits & level crossings",
      pa: "Speed limit te railway phatak",
      ur: "رفتار کی حد اور ریلوے پھاٹک",
      hi: "गति सीमा और रेलवे फाटक",
      ps: "د سرعت حد او د اورګاډي تېرېدنځای",
    },
  },
  "official-b-12": {
    icon: "distance",
    short: {
      it: "Distanza di sicurezza",
      en: "Safe distance",
      pa: "Mehfooz faasla",
      ur: "محفوظ فاصلہ",
      hi: "सुरक्षित दूरी",
      ps: "خوندي واټن",
    },
  },
  "official-b-13": {
    icon: "lanes",
    short: {
      it: "Norme di circolazione",
      en: "Lanes, turns & rules",
      pa: "Lane, mod te qanoon",
      ur: "لین، موڑ اور قوانین",
      hi: "लेन, मोड़ और नियम",
      ps: "لینونه، ګرځېدل او قواعد",
    },
  },
  "official-b-14": {
    icon: "junction",
    short: {
      it: "Precedenza agli incroci",
      en: "Right of way at junctions",
      pa: "Chowk te pehal",
      ur: "چوراہوں پر ترجیح",
      hi: "चौराहों पर प्राथमिकता",
      ps: "په څلورلارو کې لومړیتوب",
    },
  },
  "official-b-15": {
    icon: "overtaking",
    short: {
      it: "Sorpasso",
      en: "Overtaking",
      pa: "Overtake karna",
      ur: "اوورٹیک کرنا",
      hi: "ओवरटेक करना",
      ps: "مخکې کېدل",
    },
  },
  "official-b-16": {
    icon: "parking",
    short: {
      it: "Fermata e sosta",
      en: "Stopping & parking",
      pa: "Rukna te parking",
      ur: "رکنا اور پارکنگ",
      hi: "रुकना और पार्किंग",
      ps: "درېدل او پارکینګ",
    },
  },
  "official-b-17": {
    icon: "motorway",
    short: {
      it: "Autostrada, carico e traino",
      en: "Motorways, loads & towing",
      pa: "Motorway, saman te towing",
      ur: "موٹروے، سامان اور ٹوئنگ",
      hi: "हाईवे, सामान और टोइंग",
      ps: "موټروې، بار او کشول",
    },
  },
  "official-b-18": {
    icon: "headlights",
    short: {
      it: "Luci e clacson",
      en: "Lights & horn",
      pa: "Battiyan te horn",
      ur: "لائٹس اور ہارن",
      hi: "लाइट और हॉर्न",
      ps: "څراغونه او هارن",
    },
  },
  "official-b-19": {
    icon: "seatbelt",
    short: {
      it: "Cinture e casco",
      en: "Seat belts & helmets",
      pa: "Belt te helmet",
      ur: "سیٹ بیلٹ اور ہیلمٹ",
      hi: "सीट बेल्ट और हेलमेट",
      ps: "سیټ بیلټ او هلمټ",
    },
  },
  "official-b-20": {
    icon: "documents",
    short: {
      it: "Patente e documenti",
      en: "Licences, documents & fines",
      pa: "Licence, kaghaz te jurmane",
      ur: "لائسنس، کاغذات اور جرمانے",
      hi: "लाइसेंस, कागज़ात और जुर्माने",
      ps: "جواز، اسناد او جریمې",
    },
  },
  "official-b-21": {
    icon: "accident",
    short: {
      it: "Incidenti stradali",
      en: "Preventing accidents",
      pa: "Haadseyan ton bachao",
      ur: "حادثات سے بچاؤ",
      hi: "दुर्घटनाओं से बचाव",
      ps: "د پېښو مخنیوی",
    },
  },
  "official-b-22": {
    icon: "health",
    short: {
      it: "Alcol, droga e primo soccorso",
      en: "Alcohol, drugs & first aid",
      pa: "Sharab, nasha te first aid",
      ur: "شراب، نشہ اور ابتدائی طبی امداد",
      hi: "शराब, नशा और प्राथमिक उपचार",
      ps: "الکول، نشه او لومړنۍ مرسته",
    },
  },
  "official-b-23": {
    icon: "insurance",
    short: {
      it: "Responsabilità e assicurazione",
      en: "Liability & insurance",
      pa: "Zimmewari te insurance",
      ur: "ذمہ داری اور انشورنس",
      hi: "ज़िम्मेदारी और बीमा",
      ps: "مسؤلیت او بیمه",
    },
  },
  "official-b-24": {
    icon: "environment",
    short: {
      it: "Consumi e ambiente",
      en: "Fuel & environment",
      pa: "Fuel te mahol",
      ur: "ایندھن اور ماحول",
      hi: "ईंधन और पर्यावरण",
      ps: "تېل او چاپېریال",
    },
  },
  "official-b-25": {
    icon: "maintenance",
    short: {
      it: "Veicolo e manutenzione",
      en: "Vehicle & maintenance",
      pa: "Gaddi te maintenance",
      ur: "گاڑی اور دیکھ بھال",
      hi: "वाहन और रखरखाव",
      ps: "موټر او ساتنه",
    },
  },
  "official-superiori-01": {
    icon: "clock",
    short: {
      it: "Tempi di guida e riposo",
      en: "Driving & rest times",
      pa: "Driving te aaram da time",
      ur: "ڈرائیونگ اور آرام کے اوقات",
      hi: "ड्राइविंग और आराम का समय",
      ps: "د چلولو او دمې وخت",
    },
  },
  "official-superiori-02": {
    icon: "tachograph",
    short: {
      it: "Cronotachigrafo",
      en: "Tachograph",
      pa: "Tachograph",
      ur: "ٹیکوگراف",
      hi: "टैकोग्राफ़",
      ps: "ټاکوګراف",
    },
  },
  "official-superiori-03": {
    icon: "transport",
    short: {
      it: "Trasporto di cose e persone",
      en: "Goods & passenger transport",
      pa: "Saman te sawariyan di dhoai",
      ur: "سامان اور مسافروں کی ترسیل",
      hi: "माल और यात्री परिवहन",
      ps: "د مالونو او مسافرو لېږد",
    },
  },
  "official-superiori-04": {
    icon: "documents",
    short: {
      it: "Documenti di trasporto",
      en: "Transport documents",
      pa: "Transport de kaghaz",
      ur: "ترسیل کے کاغذات",
      hi: "परिवहन के दस्तावेज़",
      ps: "د لېږد اسناد",
    },
  },
  "official-superiori-05": {
    icon: "accident",
    short: {
      it: "Incidenti ed emergenze",
      en: "Accidents & emergencies",
      pa: "Haadse te emergency",
      ur: "حادثات اور ہنگامی حالات",
      hi: "दुर्घटनाएँ और आपात स्थिति",
      ps: "پېښې او بیړني حالتونه",
    },
  },
  "official-superiori-06": {
    icon: "wheel",
    short: {
      it: "Cambio delle ruote",
      en: "Changing wheels",
      pa: "Pahiye badalna",
      ur: "پہیے بدلنا",
      hi: "पहिए बदलना",
      ps: "د ټایرونو بدلول",
    },
  },
  "official-superiori-07": {
    icon: "weight",
    short: {
      it: "Dimensioni e masse",
      en: "Size & weight",
      pa: "Size te wazan",
      ur: "سائز اور وزن",
      hi: "आकार और वज़न",
      ps: "اندازه او وزن",
    },
  },
  "official-superiori-08": {
    icon: "view",
    short: {
      it: "Campo visivo",
      en: "Field of view",
      pa: "Nazar da daira",
      ur: "نظر کا دائرہ",
      hi: "दृष्टि क्षेत्र",
      ps: "د لید ساحه",
    },
  },
  "official-superiori-09": {
    icon: "load",
    short: {
      it: "Carico del veicolo",
      en: "Loading the vehicle",
      pa: "Gaddi load karna",
      ur: "گاڑی لوڈ کرنا",
      hi: "वाहन में माल लादना",
      ps: "د موټر بارول",
    },
  },
  "official-superiori-10": {
    icon: "coupling",
    short: {
      it: "Rimorchi e agganci",
      en: "Trailers & couplings",
      pa: "Trailer te jod",
      ur: "ٹریلر اور جوڑ",
      hi: "ट्रेलर और कपलिंग",
      ps: "ټریلرونه او نښلونې",
    },
  },
  "official-superiori-11": {
    icon: "engine",
    short: {
      it: "Motore e liquidi",
      en: "Engine & fluids",
      pa: "Engine te fluids",
      ur: "انجن اور سیال",
      hi: "इंजन और तरल पदार्थ",
      ps: "انجن او مایعات",
    },
  },
  "official-superiori-12": {
    icon: "frost",
    short: {
      it: "Lubrificazione e antigelo",
      en: "Lubrication & antifreeze",
      pa: "Grease te antifreeze",
      ur: "چکنائی اور اینٹی فریز",
      hi: "लुब्रिकेशन और एंटीफ़्रीज़",
      ps: "غوړول او ضد یخ",
    },
  },
  "official-superiori-13": {
    icon: "tyre",
    short: { it: "Pneumatici", en: "Tyres", pa: "Tyre", ur: "ٹائر", hi: "टायर", ps: "ټایرونه" },
  },
  "official-superiori-14": {
    icon: "brake",
    short: {
      it: "Freni e acceleratore",
      en: "Brakes & accelerator",
      pa: "Brake te race",
      ur: "بریک اور ایکسلریٹر",
      hi: "ब्रेक और एक्सीलरेटर",
      ps: "بریکونه او تېزوونکی",
    },
  },
  "official-superiori-15": {
    icon: "repair",
    short: {
      it: "Guasti, sterzo e sospensioni",
      en: "Faults, steering & suspension",
      pa: "Kharabi, steering te suspension",
      ur: "خرابیاں، اسٹیئرنگ اور سسپنشن",
      hi: "खराबी, स्टीयरिंग और सस्पेंशन",
      ps: "خرابۍ، سټیرنګ او سسپنشن",
    },
  },
  "official-superiori-16": {
    icon: "maintenance",
    short: {
      it: "Manutenzione preventiva",
      en: "Preventive maintenance",
      pa: "Pehlan ton maintenance",
      ur: "احتیاطی دیکھ بھال",
      hi: "निवारक रखरखाव",
      ps: "مخنیوونکې ساتنه",
    },
  },
  "official-superiori-17": {
    icon: "cargo",
    short: {
      it: "Responsabilità sulle merci",
      en: "Responsibility for goods",
      pa: "Saman di zimmewari",
      ur: "سامان کی ذمہ داری",
      hi: "माल की ज़िम्मेदारी",
      ps: "د مالونو مسؤلیت",
    },
  },
  "official-cqc-01": {
    icon: "speed",
    short: {
      it: "Guida razionale",
      en: "Rational driving",
      pa: "Samajhdari naal driving",
      ur: "سمجھداری سے ڈرائیونگ",
      hi: "समझदारी से ड्राइविंग",
      ps: "هوښیاره موټر چلونه",
    },
  },
  "official-cqc-02": {
    icon: "brake",
    short: {
      it: "Freni e sicurezza",
      en: "Brakes & safety systems",
      pa: "Brake te safety system",
      ur: "بریک اور حفاظتی نظام",
      hi: "ब्रेक और सुरक्षा प्रणाली",
      ps: "بریکونه او د خوندیتوب سیستمونه",
    },
  },
  "official-cqc-03": {
    icon: "fuel",
    short: {
      it: "Risparmio di carburante",
      en: "Saving fuel",
      pa: "Fuel di bachat",
      ur: "ایندھن کی بچت",
      hi: "ईंधन की बचत",
      ps: "د تېلو سپما",
    },
  },
  "official-cqc-04": {
    icon: "danger",
    short: {
      it: "Rischi ed emergenze",
      en: "Traffic risks & emergencies",
      pa: "Traffic de khatre te emergency",
      ur: "ٹریفک کے خطرات اور ہنگامی حالات",
      hi: "ट्रैफ़िक के ख़तरे और आपात स्थिति",
      ps: "ترافيکي خطرونه او بیړني حالتونه",
    },
  },
  "official-cqc-05": {
    icon: "worksafety",
    short: {
      it: "Incidenti sul lavoro",
      en: "Road & work accidents",
      pa: "Sadak te kamm de haadse",
      ur: "سڑک اور کام کے حادثات",
      hi: "सड़क और काम की दुर्घटनाएँ",
      ps: "د سړک او کار پېښې",
    },
  },
  "official-cqc-06": {
    icon: "clock",
    short: {
      it: "Tempi di guida e norme sociali",
      en: "Driving times & social rules",
      pa: "Driving da time te qanoon",
      ur: "ڈرائیونگ کے اوقات اور قوانین",
      hi: "ड्राइविंग समय और नियम",
      ps: "د چلولو وخت او قواعد",
    },
  },
  "official-cqc-07": {
    icon: "crime",
    short: {
      it: "Criminalità e immigrazione clandestina",
      en: "Crime & illegal immigration",
      pa: "Jurm te ghair qanooni immigration",
      ur: "جرائم اور غیر قانونی امیگریشن",
      hi: "अपराध और अवैध प्रवास",
      ps: "جرمونه او غیرقانوني کډوالي",
    },
  },
  "official-cqc-08": {
    icon: "company",
    short: {
      it: "Immagine aziendale e logistica",
      en: "Company image & logistics",
      pa: "Company di image te logistics",
      ur: "کمپنی کی ساکھ اور لاجسٹکس",
      hi: "कंपनी की छवि और लॉजिस्टिक्स",
      ps: "د شرکت انځور او لوژستیک",
    },
  },
  "official-cqc-09": {
    icon: "posture",
    short: {
      it: "Rischi fisici ed ergonomia",
      en: "Physical risks & posture",
      pa: "Jismani khatre",
      ur: "جسمانی خطرات",
      hi: "शारीरिक जोखिम",
      ps: "جسمي خطرونه",
    },
  },
  "official-cqc-10": {
    icon: "health",
    short: {
      it: "Salute e idoneità",
      en: "Health & fitness",
      pa: "Sehat te fitness",
      ur: "صحت اور فٹنس",
      hi: "स्वास्थ्य और फ़िटनेस",
      ps: "روغتیا او چمتووالی",
    },
  },
  "official-cqc-11": {
    icon: "load",
    short: {
      it: "Carico delle merci",
      en: "Loading goods",
      pa: "Saman load karna",
      ur: "سامان لوڈ کرنا",
      hi: "माल लादना",
      ps: "د مالونو بارول",
    },
  },
  "official-cqc-12": {
    icon: "rules",
    short: {
      it: "Norme sul trasporto merci",
      en: "Goods transport rules",
      pa: "Maal dhoai de qanoon",
      ur: "مال برداری کے قوانین",
      hi: "माल परिवहन के नियम",
      ps: "د مال وړلو قواعد",
    },
  },
  "official-cqc-13": {
    icon: "market",
    short: {
      it: "Mercato del trasporto merci",
      en: "Goods transport market",
      pa: "Maal dhoai di market",
      ur: "مال برداری کی مارکیٹ",
      hi: "माल परिवहन का बाज़ार",
      ps: "د مال وړلو بازار",
    },
  },
  "official-cqc-14": {
    icon: "passengers",
    short: {
      it: "Comfort e sicurezza dei passeggeri",
      en: "Passenger comfort & safety",
      pa: "Sawariyan da aaram te hifazat",
      ur: "مسافروں کا آرام اور حفاظت",
      hi: "यात्रियों का आराम और सुरक्षा",
      ps: "د مسافرو آرام او خوندیتوب",
    },
  },
  "official-cqc-15": {
    icon: "bus",
    short: {
      it: "Passeggeri: carico e norme",
      en: "Passenger loading & rules",
      pa: "Sawariyan te qanoon",
      ur: "مسافر اور قوانین",
      hi: "यात्री और नियम",
      ps: "مسافر او قواعد",
    },
  },
  "official-cqc-16": {
    icon: "market",
    short: {
      it: "Mercato del trasporto persone",
      en: "Passenger transport market",
      pa: "Sawari dhoai di market",
      ur: "مسافر ٹرانسپورٹ کی مارکیٹ",
      hi: "यात्री परिवहन का बाज़ार",
      ps: "د مسافرو لېږد بازار",
    },
  },
};

/** Short chapter name in the learner's language, or null when we have none for this chapter. */
export function chapterShortTitle(slug: string, locale: Locale): string | null {
  return CHAPTER_INFO[slug]?.short[locale] ?? null;
}

export function chapterIcon(slug: string): ChapterIcon | null {
  return CHAPTER_INFO[slug]?.icon ?? null;
}
