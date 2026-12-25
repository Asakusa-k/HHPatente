import { describe, expect, it } from "vitest";
import { cleanText, parseListatoXml, topicsInOrder } from "./parse";

// Trimmed from real `pdftohtml -xml` output of DomandeB.pdf (page 1).
const PAGE = `<page number="1" position="absolute" top="0" left="0" height="1263" width="892">
<image top="30" left="413" width="67" height="75" src="q-1_1.png"/>
<image top="243" left="698" width="120" height="120" src="q-1_2.jpg"/>
<image top="372" left="698" width="120" height="120" src="q-1_3.jpg"/>
<text top="181" left="30" width="227" height="12" font="0"><b>Quesito n° 4328 - Segnali di indicazione</b></text>
<text top="135" left="325" width="243" height="12" font="2"><i>Ministero delle Infrastrutture e dei Trasporti</i></text>
<text top="213" left="33" width="47" height="12" font="0"><b>Numero</b></text>
<text top="226" left="33" width="54" height="12" font="0"><b>domanda</b></text>
<text top="213" left="116" width="89" height="12" font="0"><b>Testo domanda</b></text>
<text top="213" left="533" width="103" height="12" font="0"><b>Risposta Corretta</b></text>
<text top="213" left="657" width="58" height="12" font="0"><b>Immagine</b></text>
<text top="246" left="33" width="34" height="12" font="3">21810</text>
<text top="246" left="116" width="397" height="12" font="3">Il segnale raffigurato preavvisa confine di Stato con un Paese che fa parte</text>
<text top="259" left="116" width="111" height="12" font="3">dell&#39;Unione Europea</text>
<text top="246" left="533" width="37" height="12" font="3">VERO</text>
<text top="375" left="33" width="34" height="12" font="3">21814</text>
<text top="375" left="116" width="342" height="12" font="3">Il segnale raffigurato si trova in vicinanza di un posto di blocco</text>
<text top="375" left="533" width="43" height="12" font="3">FALSO</text>
</page>
<page number="2" position="absolute" top="0" left="0" height="1263" width="892">
<text top="181" left="30" width="227" height="12" font="0"><b>Quesito n° 4001 - Definizioni stradali e di traffico; doveri del</b></text>
<text top="194" left="30" width="227" height="12" font="0"><b>conducente nell¿uso della strada -</b></text>
<text top="213" left="33" width="47" height="12" font="0"><b>Numero</b></text>
<text top="246" left="33" width="34" height="12" font="3">20001</text>
<text top="246" left="116" width="397" height="12" font="3">La carreggiata fa parte della strada</text>
<text top="246" left="533" width="37" height="12" font="3">VERO</text>
</page>`;

describe("parseListatoXml", () => {
  const statements = parseListatoXml(`<pdf2xml>${PAGE}</pdf2xml>`);

  it("reads every statement with its number, wrapped text and answer", () => {
    expect(statements.map((s) => [s.number, s.answer])).toEqual([
      ["21810", true],
      ["21814", false],
      ["20001", true],
    ]);
    expect(statements[0]?.text).toBe(
      "Il segnale raffigurato preavvisa confine di Stato con un Paese che fa parte dell'Unione Europea",
    );
  });

  it("matches images to the statement on the same row and skips the page logo", () => {
    expect(statements[0]?.imageSrc).toBe("q-1_2.jpg");
    expect(statements[1]?.imageSrc).toBe("q-1_3.jpg");
    expect(statements[2]?.imageSrc).toBeNull();
  });

  it("joins wrapped topic headings and cleans them", () => {
    expect(statements[2]).toMatchObject({
      quesito: "4001",
      topic: "Definizioni stradali e di traffico; doveri del conducente nell’uso della strada",
    });
  });

  it("orders topics by their lowest Quesito number", () => {
    expect(topicsInOrder(statements)).toEqual([
      "Definizioni stradali e di traffico; doveri del conducente nell’uso della strada",
      "Segnali di indicazione",
    ]);
  });
});

describe("parseListatoXml answers", () => {
  const page = (...lines: string[]) =>
    parseListatoXml(
      `<page number="1">
<text top="181" left="30" width="227" height="12" font="0"><b>Quesito n° 6001 - Autobus</b></text>
<text top="540" left="33" width="34" height="12" font="3">30001</text>
${lines.join("\n")}
</page>`,
    );

  // Shape of real rows in DomandeSuperiori.pdf, where 34 statements are merged this way.
  it.each([
    ["VERO", 453, true],
    ["FALSO", 459, false],
  ])("splits an answer merged into the statement text (%s)", (word, width, answer) => {
    const [statement] = page(
      '<text top="540" left="116" width="397" height="12" font="3">Il segnale deve</text>',
      `<text top="553" left="116" width="${width}" height="12" font="3">essere rispettato dagli autobus ${word}</text>`,
    );
    expect(statement).toMatchObject({
      text: "Il segnale deve essere rispettato dagli autobus",
      answer,
    });
  });

  it("keeps the word when the line does not reach the answer column", () => {
    const [statement] = page(
      '<text top="540" left="116" width="200" height="12" font="3">La scritta FALSO</text>',
      '<text top="540" left="533" width="37" height="12" font="3">VERO</text>',
    );
    expect(statement).toMatchObject({ text: "La scritta FALSO", answer: true });
  });

  it("refuses a statement without an answer", () => {
    expect(() =>
      page('<text top="540" left="116" width="200" height="12" font="3">Senza risposta</text>'),
    ).toThrow("30001");
  });
});

describe("cleanText", () => {
  it("collapses whitespace and fixes the source's broken apostrophe", () => {
    expect(cleanText("  rispetto  dell¿ambiente ;  ok ")).toBe("rispetto dell’ambiente; ok");
  });
});
