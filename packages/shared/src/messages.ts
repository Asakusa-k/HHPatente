import type { LicenceCategory } from "./exam";
import type { Locale } from "./i18n";

/**
 * UI strings for every app, in all six locales. Placeholders use {name} (see `format`).
 * Punjabi, Urdu, Hindi and Pashto are first drafts: have native speakers review them.
 */
export interface Messages {
  appName: string;
  loading: string;
  error: string;
  retry: string;
  comingSoon: string;
  close: string;
  tiles: Record<
    "exam" | "chapters" | "reading" | "mistakes" | "signs" | "videos" | "settings" | "progress",
    string
  >;
  licences: Record<LicenceCategory, string>;
  chooseLicence: string;
  chooseLanguage: string;
  language: string;
  licence: string;
  questionsCount: string;
  trueLabel: string;
  falseLabel: string;
  correct: string;
  wrong: string;
  correctAnswerIs: string;
  next: string;
  previous: string;
  finish: string;
  translation: string;
  explanation: string;
  notTranslatedYet: string;
  examIntro: string;
  startExam: string;
  passed: string;
  failed: string;
  errorsResult: string;
  account: string;
  signIn: string;
  signUp: string;
  signOut: string;
  email: string;
  password: string;
  showPassword: string;
  hidePassword: string;
  menu: string;
  name: string;
  notSignedIn: string;
  switchToSignUp: string;
  switchToSignIn: string;
  signedInAs: string;
  authError: string;
  noMistakes: string;
  signInForMistakes: string;
  questionsSeen: string;
  correctAnswers: string;
  recentExams: string;
  noExamsYet: string;
  signInForProgress: string;
  home: string;
  lockedTitle: string;
  lockedText: string;
  unlockFor: string;
  unlock: string;
  paymentsSoon: string;
  purchaseFailed: string;
  confirmingPurchase: string;
  accessUntil: string;
  lessonNotReady: string;
  lessonInItalian: string;
  italianVersion: string;
  practiseChapter: string;
  videoLesson: string;
}

const it: Messages = {
  appName: "H&H Patente",
  loading: "Caricamento…",
  error: "Qualcosa è andato storto.",
  retry: "Riprova",
  comingSoon: "Prossimamente",
  close: "Chiudi",
  tiles: {
    exam: "Simulazione d'esame",
    reading: "Teoria",
    chapters: "Argomenti",
    mistakes: "Errori",
    signs: "Segnali",
    videos: "Video",
    settings: "Impostazioni",
    progress: "Progressi",
  },
  licences: {
    AM: "Ciclomotori (AM)",
    B: "Auto (B)",
    C: "Camion (C)",
    D: "Autobus (D)",
    CQC_MERCI: "CQC trasporto merci",
    CQC_PERSONE: "CQC trasporto persone",
  },
  chooseLicence: "Scegli la tua patente",
  chooseLanguage: "Scegli la lingua",
  language: "Lingua",
  licence: "Patente",
  questionsCount: "{n} domande",
  trueLabel: "Vero",
  falseLabel: "Falso",
  correct: "Corretto!",
  wrong: "Sbagliato",
  correctAnswerIs: "La risposta corretta è",
  next: "Avanti",
  previous: "Indietro",
  finish: "Termina",
  translation: "Traduzione",
  explanation: "Spiegazione",
  notTranslatedYet: "Traduzione in arrivo",
  examIntro: "{questions} domande · {minutes} minuti · massimo {errors} errori",
  startExam: "Inizia l'esame",
  passed: "Promosso!",
  failed: "Non superato",
  errorsResult: "{errors} errori su {questions}",
  account: "Account",
  signIn: "Accedi",
  signUp: "Crea account",
  signOut: "Esci",
  email: "Email",
  password: "Password",
  showPassword: "Mostra password",
  hidePassword: "Nascondi password",
  menu: "Menu",
  name: "Nome",
  notSignedIn: "Non hai effettuato l'accesso. Tocca per accedere.",
  switchToSignUp: "Non hai un account? Creane uno",
  switchToSignIn: "Hai già un account? Accedi",
  signedInAs: "Accesso effettuato come {email}",
  authError: "Controlla email e password e riprova.",
  noMistakes: "Nessun errore da ripassare. Bravo!",
  signInForMistakes: "Accedi per salvare le tue risposte e ripassare gli errori.",
  questionsSeen: "{seen} di {total} domande viste",
  correctAnswers: "{correct} risposte corrette",
  recentExams: "Ultimi esami",
  noExamsYet: "Nessun esame ancora. Prova una simulazione!",
  signInForProgress: "Accedi per vedere i tuoi progressi.",
  home: "Home",
  lockedTitle: "Sblocca {licence}",
  lockedText:
    "Un solo pagamento apre tutto per {licence} per 30 giorni: teoria, esercizi per capitolo, simulazioni d'esame, errori e segnali. Vale sul web e nell'app.",
  unlockFor: "Sblocca a {price}",
  unlock: "Sblocca per 30 giorni",
  paymentsSoon: "I pagamenti saranno attivi a breve.",
  purchaseFailed: "Il pagamento non è andato a buon fine. Riprova.",
  confirmingPurchase: "Pagamento ricevuto. Sblocco in corso…",
  accessUntil: "Sbloccata fino al {date}",
  lessonNotReady: "Questa lezione è in preparazione. Puoi già esercitarti con le domande.",
  lessonInItalian: "Lezione in italiano.",
  italianVersion: "Versione italiana",
  practiseChapter: "Esercitati su questo capitolo",
  videoLesson: "Videolezione",
};

const en: Messages = {
  appName: "H&H Patente",
  loading: "Loading…",
  error: "Something went wrong.",
  retry: "Try again",
  comingSoon: "Coming soon",
  close: "Close",
  tiles: {
    exam: "Exam simulation",
    reading: "Theory",
    chapters: "Chapters",
    mistakes: "Mistakes",
    signs: "Road signs",
    videos: "Videos",
    settings: "Settings",
    progress: "Progress",
  },
  licences: {
    AM: "Moped (AM)",
    B: "Car (B)",
    C: "Truck (C)",
    D: "Bus (D)",
    CQC_MERCI: "CQC goods transport",
    CQC_PERSONE: "CQC passenger transport",
  },
  chooseLicence: "Choose your licence",
  chooseLanguage: "Choose your language",
  language: "Language",
  licence: "Licence",
  questionsCount: "{n} questions",
  trueLabel: "True",
  falseLabel: "False",
  correct: "Correct!",
  wrong: "Wrong",
  correctAnswerIs: "The correct answer is",
  next: "Next",
  previous: "Previous",
  finish: "Finish",
  translation: "Translation",
  explanation: "Explanation",
  notTranslatedYet: "Translation coming soon",
  examIntro: "{questions} questions · {minutes} minutes · max {errors} mistakes",
  startExam: "Start exam",
  passed: "Passed!",
  failed: "Not passed",
  errorsResult: "{errors} mistakes out of {questions}",
  account: "Account",
  signIn: "Sign in",
  signUp: "Create account",
  signOut: "Sign out",
  email: "Email",
  password: "Password",
  showPassword: "Show password",
  hidePassword: "Hide password",
  menu: "Menu",
  name: "Name",
  notSignedIn: "You are not signed in. Tap to sign in.",
  switchToSignUp: "No account yet? Create one",
  switchToSignIn: "Already have an account? Sign in",
  signedInAs: "Signed in as {email}",
  authError: "Check your email and password and try again.",
  noMistakes: "No mistakes to review. Well done!",
  signInForMistakes: "Sign in to save your answers and review your mistakes.",
  questionsSeen: "{seen} of {total} questions seen",
  correctAnswers: "{correct} answered correctly",
  recentExams: "Recent exams",
  noExamsYet: "No exams yet. Try a simulation!",
  signInForProgress: "Sign in to see your progress.",
  home: "Home",
  lockedTitle: "Unlock {licence}",
  lockedText:
    "One payment opens everything for {licence} for 30 days: theory, chapter practice, mock exams, your mistakes and road signs. Works on the web and in the app.",
  unlockFor: "Unlock for {price}",
  unlock: "Unlock for 30 days",
  paymentsSoon: "Payments open soon.",
  purchaseFailed: "The payment didn't go through. Please try again.",
  confirmingPurchase: "Payment received. Unlocking…",
  accessUntil: "Unlocked until {date}",
  lessonNotReady: "This lesson is being written. You can already practise the questions.",
  lessonInItalian: "Not translated into your language yet. Here is the Italian lesson.",
  italianVersion: "Italian version",
  practiseChapter: "Practise this chapter",
  videoLesson: "Video lesson",
};

const pa: Messages = {
  appName: "H&H Patente",
  loading: "Load ho reha aa…",
  error: "Kujh ghalat ho gaya.",
  retry: "Pher koshish karo",
  comingSoon: "Jaldi aa reha aa",
  close: "Band karo",
  tiles: {
    exam: "Imtihan di practice",
    reading: "Theory",
    chapters: "Saare chapter",
    mistakes: "Ghaltiyan",
    signs: "Sadak de nishan",
    videos: "Video",
    settings: "Settings",
    progress: "Progress",
  },
  licences: {
    AM: "Moped (AM)",
    B: "Car (B)",
    C: "Truck (C)",
    D: "Bus (D)",
    CQC_MERCI: "CQC maal dhoai",
    CQC_PERSONE: "CQC sawariyan di dhoai",
  },
  chooseLicence: "Apna licence chuno",
  chooseLanguage: "Apni boli chuno",
  language: "Boli",
  licence: "Licence",
  questionsCount: "{n} sawal",
  trueLabel: "Sahi",
  falseLabel: "Ghalat",
  correct: "Sahi jawab!",
  wrong: "Ghalat jawab",
  correctAnswerIs: "Sahi jawab aa",
  next: "Agla",
  previous: "Pichla",
  finish: "Khatam karo",
  translation: "Tarjuma",
  explanation: "Wazahat",
  notTranslatedYet: "Tarjuma jaldi aa reha aa",
  examIntro: "{questions} sawal · {minutes} minat · vadh ton vadh {errors} ghaltiyan",
  startExam: "Imtihan shuru karo",
  passed: "Pass!",
  failed: "Pass nahi hoye",
  errorsResult: "{questions} vichon {errors} ghaltiyan",
  account: "Account",
  signIn: "Login karo",
  signUp: "Account banao",
  signOut: "Logout karo",
  email: "Email",
  password: "Password",
  showPassword: "Password dikhao",
  hidePassword: "Password chupao",
  menu: "Menu",
  name: "Naa",
  notSignedIn: "Tusi login nahi kita. Login layi tap karo.",
  switchToSignUp: "Account nahi hai? Nawa banao",
  switchToSignIn: "Pehlan hi account hai? Login karo",
  signedInAs: "{email} naal login",
  authError: "Apni email te password check karo te pher koshish karo.",
  noMistakes: "Dohraun layi koi ghalti nahi. Shabash!",
  signInForMistakes: "Apne jawab save karan te ghaltiyan dohraun layi login karo.",
  questionsSeen: "{total} vichon {seen} sawal vekhe",
  correctAnswers: "{correct} sahi jawab",
  recentExams: "Haal de imtihan",
  noExamsYet: "Haje koi imtihan nahi. Practice kar ke vekho!",
  signInForProgress: "Apni progress vekhan layi login karo.",
  home: "Home",
  lockedTitle: "{licence} kholo",
  lockedText:
    "Ikk payment naal {licence} layi sab kujh 30 dinan layi khul janda aa: theory, chapter di practice, mock imtihan, tuhadiyan ghaltiyan te sadak de nishan. Web te app dohan te chalda aa.",
  unlockFor: "{price} vich kholo",
  unlock: "30 dinan layi kholo",
  paymentsSoon: "Payment jaldi shuru hovegi.",
  purchaseFailed: "Payment nahi hoyi. Pher koshish karo.",
  confirmingPurchase: "Payment mil gayi. Khol rahe aan…",
  accessUntil: "{date} tak khulla",
  lessonNotReady: "Eh sabaq likheya ja reha aa. Tusi sawalan di practice hune kar sakde o.",
  lessonInItalian: "Haje tuhadi boli vich tarjuma nahi hoya. Eh Italian sabaq aa.",
  italianVersion: "Italian version",
  practiseChapter: "Is chapter di practice karo",
  videoLesson: "Video sabaq",
};

const ur: Messages = {
  appName: "H&H Patente",
  loading: "لوڈ ہو رہا ہے…",
  error: "کچھ غلط ہو گیا۔",
  retry: "دوبارہ کوشش کریں",
  comingSoon: "جلد آ رہا ہے",
  close: "بند کریں",
  tiles: {
    exam: "امتحان کی مشق",
    reading: "تھیوری",
    chapters: "تمام ابواب",
    mistakes: "غلطیاں",
    signs: "سڑک کے نشانات",
    videos: "ویڈیوز",
    settings: "ترتیبات",
    progress: "پیش رفت",
  },
  licences: {
    AM: "موپیڈ (AM)",
    B: "کار (B)",
    C: "ٹرک (C)",
    D: "بس (D)",
    CQC_MERCI: "CQC سامان کی ترسیل",
    CQC_PERSONE: "CQC مسافروں کی ترسیل",
  },
  chooseLicence: "اپنا لائسنس منتخب کریں",
  chooseLanguage: "اپنی زبان منتخب کریں",
  language: "زبان",
  licence: "لائسنس",
  questionsCount: "{n} سوالات",
  trueLabel: "درست",
  falseLabel: "غلط",
  correct: "درست جواب!",
  wrong: "غلط جواب",
  correctAnswerIs: "درست جواب ہے",
  next: "اگلا",
  previous: "پچھلا",
  finish: "ختم کریں",
  translation: "ترجمہ",
  explanation: "وضاحت",
  notTranslatedYet: "ترجمہ جلد آ رہا ہے",
  examIntro: "{questions} سوالات · {minutes} منٹ · زیادہ سے زیادہ {errors} غلطیاں",
  startExam: "امتحان شروع کریں",
  passed: "پاس!",
  failed: "پاس نہیں ہوئے",
  errorsResult: "{questions} میں سے {errors} غلطیاں",
  account: "اکاؤنٹ",
  signIn: "لاگ ان کریں",
  signUp: "اکاؤنٹ بنائیں",
  signOut: "لاگ آؤٹ کریں",
  email: "ای میل",
  password: "پاس ورڈ",
  showPassword: "پاس ورڈ دکھائیں",
  hidePassword: "پاس ورڈ چھپائیں",
  menu: "مینو",
  name: "نام",
  notSignedIn: "آپ نے لاگ ان نہیں کیا۔ لاگ ان کے لیے ٹیپ کریں۔",
  switchToSignUp: "اکاؤنٹ نہیں ہے؟ نیا بنائیں",
  switchToSignIn: "پہلے سے اکاؤنٹ ہے؟ لاگ ان کریں",
  signedInAs: "{email} کے طور پر لاگ ان",
  authError: "اپنا ای میل اور پاس ورڈ چیک کریں اور دوبارہ کوشش کریں۔",
  noMistakes: "دہرانے کے لیے کوئی غلطی نہیں۔ شاباش!",
  signInForMistakes: "اپنے جوابات محفوظ کرنے اور غلطیاں دہرانے کے لیے لاگ ان کریں۔",
  questionsSeen: "{total} میں سے {seen} سوالات دیکھے",
  correctAnswers: "{correct} درست جوابات",
  recentExams: "حالیہ امتحانات",
  noExamsYet: "ابھی کوئی امتحان نہیں۔ مشق کر کے دیکھیں!",
  signInForProgress: "اپنی پیش رفت دیکھنے کے لیے لاگ ان کریں۔",
  home: "ہوم",
  lockedTitle: "{licence} اَن لاک کریں",
  lockedText:
    "ایک ادائیگی سے {licence} کے لیے سب کچھ 30 دن کے لیے کھل جاتا ہے: تھیوری، باب وار مشق، مشقی امتحانات، آپ کی غلطیاں اور سڑک کے نشانات۔ ویب اور ایپ دونوں پر چلتا ہے۔",
  unlockFor: "{price} میں اَن لاک کریں",
  unlock: "30 دن کے لیے اَن لاک کریں",
  paymentsSoon: "ادائیگی جلد شروع ہوگی۔",
  purchaseFailed: "ادائیگی نہیں ہو سکی۔ دوبارہ کوشش کریں۔",
  confirmingPurchase: "ادائیگی موصول ہو گئی۔ اَن لاک ہو رہا ہے…",
  accessUntil: "{date} تک اَن لاک",
  lessonNotReady: "یہ سبق لکھا جا رہا ہے۔ آپ سوالات کی مشق ابھی سے کر سکتے ہیں۔",
  lessonInItalian: "ابھی آپ کی زبان میں ترجمہ نہیں ہوا۔ یہ اطالوی سبق ہے۔",
  italianVersion: "اطالوی ورژن",
  practiseChapter: "اس باب کی مشق کریں",
  videoLesson: "ویڈیو سبق",
};

const hi: Messages = {
  appName: "H&H Patente",
  loading: "लोड हो रहा है…",
  error: "कुछ गलत हो गया।",
  retry: "फिर से कोशिश करें",
  comingSoon: "जल्द आ रहा है",
  close: "बंद करें",
  tiles: {
    exam: "परीक्षा अभ्यास",
    reading: "थ्योरी",
    chapters: "सभी अध्याय",
    mistakes: "गलतियाँ",
    signs: "सड़क संकेत",
    videos: "वीडियो",
    settings: "सेटिंग्स",
    progress: "प्रगति",
  },
  licences: {
    AM: "मोपेड (AM)",
    B: "कार (B)",
    C: "ट्रक (C)",
    D: "बस (D)",
    CQC_MERCI: "CQC माल परिवहन",
    CQC_PERSONE: "CQC यात्री परिवहन",
  },
  chooseLicence: "अपना लाइसेंस चुनें",
  chooseLanguage: "अपनी भाषा चुनें",
  language: "भाषा",
  licence: "लाइसेंस",
  questionsCount: "{n} प्रश्न",
  trueLabel: "सही",
  falseLabel: "गलत",
  correct: "सही उत्तर!",
  wrong: "गलत उत्तर",
  correctAnswerIs: "सही उत्तर है",
  next: "अगला",
  previous: "पिछला",
  finish: "समाप्त करें",
  translation: "अनुवाद",
  explanation: "व्याख्या",
  notTranslatedYet: "अनुवाद जल्द आ रहा है",
  examIntro: "{questions} प्रश्न · {minutes} मिनट · अधिकतम {errors} गलतियाँ",
  startExam: "परीक्षा शुरू करें",
  passed: "पास!",
  failed: "पास नहीं हुए",
  errorsResult: "{questions} में से {errors} गलतियाँ",
  account: "खाता",
  signIn: "लॉग इन करें",
  signUp: "खाता बनाएँ",
  signOut: "लॉग आउट करें",
  email: "ईमेल",
  password: "पासवर्ड",
  showPassword: "पासवर्ड दिखाएँ",
  hidePassword: "पासवर्ड छिपाएँ",
  menu: "मेनू",
  name: "नाम",
  notSignedIn: "आपने लॉग इन नहीं किया है। लॉग इन के लिए टैप करें।",
  switchToSignUp: "खाता नहीं है? नया बनाएँ",
  switchToSignIn: "पहले से खाता है? लॉग इन करें",
  signedInAs: "{email} के रूप में लॉग इन",
  authError: "अपना ईमेल और पासवर्ड जाँचें और फिर से कोशिश करें।",
  noMistakes: "दोहराने के लिए कोई गलती नहीं। शाबाश!",
  signInForMistakes: "अपने उत्तर सहेजने और गलतियाँ दोहराने के लिए लॉग इन करें।",
  questionsSeen: "{total} में से {seen} प्रश्न देखे",
  correctAnswers: "{correct} सही उत्तर",
  recentExams: "हाल की परीक्षाएँ",
  noExamsYet: "अभी कोई परीक्षा नहीं। अभ्यास करके देखें!",
  signInForProgress: "अपनी प्रगति देखने के लिए लॉग इन करें।",
  home: "होम",
  lockedTitle: "{licence} अनलॉक करें",
  lockedText:
    "एक भुगतान से {licence} के लिए सब कुछ 30 दिनों के लिए खुल जाता है: थ्योरी, अध्याय अभ्यास, अभ्यास परीक्षाएँ, आपकी गलतियाँ और सड़क संकेत। वेब और ऐप दोनों पर चलता है।",
  unlockFor: "{price} में अनलॉक करें",
  unlock: "30 दिनों के लिए अनलॉक करें",
  paymentsSoon: "भुगतान जल्द शुरू होंगे।",
  purchaseFailed: "भुगतान नहीं हुआ। फिर से कोशिश करें।",
  confirmingPurchase: "भुगतान मिल गया। अनलॉक हो रहा है…",
  accessUntil: "{date} तक अनलॉक",
  lessonNotReady: "यह पाठ लिखा जा रहा है। आप प्रश्नों का अभ्यास अभी से कर सकते हैं।",
  lessonInItalian: "अभी आपकी भाषा में अनुवाद नहीं हुआ है। यह इतालवी पाठ है।",
  italianVersion: "इतालवी संस्करण",
  practiseChapter: "इस अध्याय का अभ्यास करें",
  videoLesson: "वीडियो पाठ",
};

const ps: Messages = {
  appName: "H&H Patente",
  loading: "بارول کېږي…",
  error: "یو څه غلط شول.",
  retry: "بیا هڅه وکړئ",
  comingSoon: "ژر راځي",
  close: "بندول",
  tiles: {
    exam: "د ازموینې تمرین",
    reading: "تیوري",
    chapters: "ټول فصلونه",
    mistakes: "تېروتنې",
    signs: "د سړک نښې",
    videos: "ویډیوګانې",
    settings: "تنظیمات",
    progress: "پرمختګ",
  },
  licences: {
    AM: "موپېډ (AM)",
    B: "موټر (B)",
    C: "لارۍ (C)",
    D: "بس (D)",
    CQC_MERCI: "CQC د مالونو لېږد",
    CQC_PERSONE: "CQC د مسافرو لېږد",
  },
  chooseLicence: "خپل جواز وټاکئ",
  chooseLanguage: "خپله ژبه وټاکئ",
  language: "ژبه",
  licence: "جواز",
  questionsCount: "{n} پوښتنې",
  trueLabel: "سم",
  falseLabel: "غلط",
  correct: "سم ځواب!",
  wrong: "غلط ځواب",
  correctAnswerIs: "سم ځواب دا دی",
  next: "بل",
  previous: "مخکینی",
  finish: "پای ته ورسوئ",
  translation: "ژباړه",
  explanation: "تشریح",
  notTranslatedYet: "ژباړه ژر راځي",
  examIntro: "{questions} پوښتنې · {minutes} دقیقې · تر ټولو ډېر {errors} تېروتنې",
  startExam: "ازموینه پیل کړئ",
  passed: "بریالی!",
  failed: "بریالی نه شو",
  errorsResult: "له {questions} څخه {errors} تېروتنې",
  account: "حساب",
  signIn: "ننوتل",
  signUp: "حساب جوړ کړئ",
  signOut: "وتل",
  email: "برېښنالیک",
  password: "پټنوم",
  showPassword: "پټنوم وښایاست",
  hidePassword: "پټنوم پټ کړئ",
  menu: "مینو",
  name: "نوم",
  notSignedIn: "تاسو نه یاست ننوتلي. د ننوتلو لپاره ټک وکړئ.",
  switchToSignUp: "حساب نه لرئ؟ نوی جوړ کړئ",
  switchToSignIn: "مخکې حساب لرئ؟ ننوځئ",
  signedInAs: "د {email} په توګه ننوتلي",
  authError: "خپل برېښنالیک او پټنوم وګورئ او بیا هڅه وکړئ.",
  noMistakes: "د تکرار لپاره هېڅ تېروتنه نشته. شاباس!",
  signInForMistakes: "د خپلو ځوابونو د ساتلو او تېروتنو د تکرار لپاره ننوځئ.",
  questionsSeen: "له {total} څخه {seen} پوښتنې لیدل شوې",
  correctAnswers: "{correct} سم ځوابونه",
  recentExams: "وروستۍ ازموینې",
  noExamsYet: "تر اوسه ازموینه نشته. تمرین وکړئ!",
  signInForProgress: "د خپل پرمختګ لیدو لپاره ننوځئ.",
  home: "کور",
  lockedTitle: "{licence} خلاص کړئ",
  lockedText:
    "یوه تادیه د {licence} لپاره هر څه 30 ورځو لپاره پرانیزي: تیوري، د فصلونو تمرین، د تمرین ازموینې، ستاسو تېروتنې او د سړک نښې. په ویب او اپ دواړو کې کار کوي.",
  unlockFor: "په {price} خلاص کړئ",
  unlock: "د 30 ورځو لپاره خلاص کړئ",
  paymentsSoon: "تادیه به ژر پیل شي.",
  purchaseFailed: "تادیه ونه شوه. بیا هڅه وکړئ.",
  confirmingPurchase: "تادیه ترلاسه شوه. خلاصېږي…",
  accessUntil: "تر {date} پورې خلاص",
  lessonNotReady: "دا لوست لیکل کېږي. تاسو لا دمخه د پوښتنو تمرین کولی شئ.",
  lessonInItalian: "لا ستاسو په ژبه نه دی ژباړل شوی. دا ایټالوي لوست دی.",
  italianVersion: "ایټالوي نسخه",
  practiseChapter: "د دې فصل تمرین وکړئ",
  videoLesson: "ویډیو لوست",
};

export const MESSAGES: Record<Locale, Messages> = { it, en, pa, ur, hi, ps };

/** Fill {placeholders}: format("{n} questions", { n: 3 }) → "3 questions". */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    key in values ? String(values[key]) : match,
  );
}
