import { describe, expect, it } from "vitest";
import { parseListatoTxt } from "./parse-txt";

const SAMPLE = [
  "01001)\t[550]",
  "",
  "V01)\tNella carreggiata in figura è consentito sorpassare anche in curva",
  "F05)\tNella carreggiata in figura è consentito sorpassare sia da destra sia da sinistra ",
  "",
  "01004)",
  "",
  "V01)\tLa strada è l'area di uso pubblico destinata alla circolazione",
  "17002)\t[300]",
  "V02)\tIl pannello in figura segnala il trasporto di carichi sporgenti\t[302]",
].join("\n");

describe("parseListatoTxt", () => {
  const statements = parseListatoTxt(SAMPLE);

  it("reads blocks, statements, answers and figures", () => {
    expect(statements.map((s) => [s.number, s.topic, s.answer, s.figure])).toEqual([
      ["01001-01", "01", true, "550"],
      ["01001-05", "01", false, "550"],
      ["01004-01", "01", true, null],
      ["17002-02", "17", true, "302"],
    ]);
    expect(statements[1]?.text).toBe(
      "Nella carreggiata in figura è consentito sorpassare sia da destra sia da sinistra",
    );
  });

  it("rejects lines it does not understand", () => {
    expect(() => parseListatoTxt("01001)\nsomething else")).toThrow(/line 2/);
  });
});
