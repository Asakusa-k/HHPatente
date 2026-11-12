import type { Db } from "./client";
import {
  chapterLicences,
  chapters,
  chapterTranslations,
  questions,
  questionTranslations,
} from "./schema";

/**
 * DEVELOPMENT SAMPLE ONLY: one chapter with two statements, so the apps have something to show.
 * Real content will come from a proper import of the ministerial question database, with
 * translations reviewed by native speakers.
 */
const SAMPLE = {
  slug: "sample-definizioni-stradali",
  licences: [{ licence: "B", position: 1 }] as const,
  titles: {
    it: "Definizioni generali e doveri nell'uso della strada",
    en: "General definitions and duties when using the road",
    pa: "ਆਮ ਪਰਿਭਾਸ਼ਾਵਾਂ ਅਤੇ ਸੜਕ ਵਰਤਣ ਦੇ ਫ਼ਰਜ਼",
    ur: "عمومی تعریفیں اور سڑک کے استعمال کے فرائض",
    hi: "सामान्य परिभाषाएँ और सड़क उपयोग के कर्तव्य",
    ps: "عمومي تعریفونه او د سړک د کارولو دندې",
  },
  questions: [
    {
      ministerialCode: "sample-1",
      textIt: "La carreggiata è la parte della strada destinata allo scorrimento dei veicoli.",
      explanationIt: "Il Codice della Strada definisce così la carreggiata.",
      answer: true,
      translations: {
        en: {
          text: "The carriageway is the part of the road intended for the movement of vehicles.",
          explanation: "This is how the Highway Code defines the carriageway (carreggiata).",
        },
        pa: {
          text: "ਕੈਰਿਜਵੇ (carreggiata) ਸੜਕ ਦਾ ਉਹ ਹਿੱਸਾ ਹੈ ਜੋ ਵਾਹਨਾਂ ਦੇ ਚੱਲਣ ਲਈ ਬਣਿਆ ਹੈ।",
          explanation: null,
        },
        ur: {
          text: "کیرج وے (carreggiata) سڑک کا وہ حصہ ہے جو گاڑیوں کے چلنے کے لیے بنایا گیا ہے۔",
          explanation: null,
        },
        hi: {
          text: "कैरिजवे (carreggiata) सड़क का वह हिस्सा है जो वाहनों के चलने के लिए बना है।",
          explanation: null,
        },
        ps: {
          text: "کیرېج وې (carreggiata) د سړک هغه برخه ده چې د موټرو د تګ راتګ لپاره ټاکل شوې ده.",
          explanation: null,
        },
      },
    },
    {
      ministerialCode: "sample-2",
      textIt: "La banchina fa parte della carreggiata.",
      explanationIt: "La banchina è la parte della strada esterna alla carreggiata.",
      answer: false,
      translations: {
        en: {
          text: "The hard shoulder (banchina) is part of the carriageway.",
          explanation: "The hard shoulder is the part of the road outside the carriageway.",
        },
        pa: { text: "ਬਾਂਕੀਨਾ (banchina) ਕੈਰਿਜਵੇ ਦਾ ਹਿੱਸਾ ਹੈ।", explanation: null },
        ur: { text: "بانکینا (banchina) کیرج وے کا حصہ ہے۔", explanation: null },
        hi: { text: "बैंकीना (banchina) कैरिजवे का हिस्सा है।", explanation: null },
        ps: { text: "بانکینا (banchina) د کیرېج وې برخه ده.", explanation: null },
      },
    },
  ],
};

/** Insert the sample content. Safe to run repeatedly. */
export async function seedSampleContent(db: Db): Promise<void> {
  await db.transaction(async (tx) => {
    const [existing] = await tx
      .insert(chapters)
      .values({ slug: SAMPLE.slug })
      .onConflictDoNothing({ target: chapters.slug })
      .returning({ id: chapters.id });
    if (!existing) return; // Already seeded.
    const chapterId = existing.id;

    await tx.insert(chapterLicences).values(SAMPLE.licences.map((l) => ({ chapterId, ...l })));
    await tx.insert(chapterTranslations).values(
      Object.entries(SAMPLE.titles).map(([locale, title]) => ({
        chapterId,
        locale: locale as keyof typeof SAMPLE.titles,
        title,
      })),
    );

    for (const q of SAMPLE.questions) {
      const [row] = await tx
        .insert(questions)
        .values({
          chapterId,
          ministerialCode: q.ministerialCode,
          textIt: q.textIt,
          explanationIt: q.explanationIt,
          answer: q.answer,
        })
        .returning({ id: questions.id });
      await tx.insert(questionTranslations).values(
        Object.entries(q.translations).map(([locale, t]) => ({
          // biome-ignore lint/style/noNonNullAssertion: insert ... returning always yields a row.
          questionId: row!.id,
          locale: locale as keyof typeof q.translations,
          text: t.text,
          explanation: t.explanation,
        })),
      );
    }
  });
}
