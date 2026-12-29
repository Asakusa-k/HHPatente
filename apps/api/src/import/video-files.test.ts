import { describe, expect, it } from "vitest";
import { parseVideoFileName } from "./video-files";

describe("parseVideoFileName", () => {
  it.each([
    [
      "Patente B In Urdu HindiII Ch 16 page (682,683)IIFermata,Sosta,Arresto e PartenzaII Learn with Ayesha.mp4",
      { pages: "682–683", firstPage: 682, title: "Fermata, Sosta, Arresto e Partenza" },
    ],
    [
      "PATENTE B IN URDU CH#3 PG 140-143 LEARN WITH AYESHA (1).mp4",
      { pages: "140–143", firstPage: 140, title: null },
    ],
    [
      "Patente B In Urdu HindiII Ch 9 page (385-391)II Segnale di ComplimentariII Learn with Ayesha.mp4",
      { pages: "385–391", firstPage: 385, title: "Segnale di Complimentari" },
    ],
    [
      "Patente B In Urdu Ch#8 Segnale di indicazione(336-341)Learn with ayesha.mp4",
      { pages: "336–341", firstPage: 336, title: "Segnale di indicazione" },
    ],
    [
      "PATENTE B IN URDU HINDII CH 8 PG(376-384)II SEGNALE DI INDICAZIONEII LEARN WITH AYESHA.mp4",
      { pages: "376–384", firstPage: 376, title: "Segnale di indicazione" },
    ],
    [
      "Patente B In Urdu HindiIICh 21 page834,835ICautele da adottare nei confronti dei veicoli a due ruote.mp4",
      {
        pages: "834–835",
        firstPage: 834,
        title: "Cautele da adottare nei confronti dei veicoli a due ruote",
      },
    ],
    [
      "Patente b urdu hindi_Chapter 8 (356-365)_patente b urdu italian_quiz patenteb 2022_learn with ayesha.mp4",
      { pages: "356–365", firstPage: 356, title: null },
    ],
    [
      "Patente B In Urdu HindiII Ch 20 page 818 IIPerdita di punti sulla patente  IILearn with Ayesha.mp4",
      { pages: "818", firstPage: 818, title: "Perdita di punti sulla patente" },
    ],
    [
      "Patente C_CE In Urdu HindiI Chapter 1 page (12to16) II Learn with Ayesha.mp4",
      { pages: "12–16", firstPage: 12, title: null },
    ],
    [
      "Patente C_CE In Urdu HindiI Chapter 2 page (35to 46)II Learn with Ayesha.mp4",
      { pages: "35–46", firstPage: 35, title: null },
    ],
    [
      "Patente C_CE In Urdu HindiI Chapter 3 page 109 & chapter 4 (110,111) II Learn with Ayesha.mp4",
      { pages: "109–111", firstPage: 109, title: null },
    ],
    ["No pages at all.mp4", { pages: null, firstPage: null, title: null }],
  ])("%s", (name, expected) => {
    expect(parseVideoFileName(name)).toEqual(expected);
  });

  it("lists pages that are not consecutive", () => {
    expect(parseVideoFileName("Ch 20 page (806,808) II Patente.mp4").pages).toBe("806, 808");
  });
});
