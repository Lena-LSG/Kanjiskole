// The explanation copy lives in the app, but its coverage is data: every look-alike kana needs a cue and both
// languages need the same component names, or "Hvorfor?" quietly loses its best sentence.
import { describe, expect, it } from "vitest";
import { KANA_CUES } from "../../../app/src/i18n/kanaCues.ts";
import { RADICALS } from "../../../app/src/i18n/radicals.ts";
import { areConfusable, KANA } from "../src/kana-track.ts";
import { data } from "./helpers.ts";

describe("explanation copy coverage", () => {
  it("every kana that can be confused has a cue in Danish and English", () => {
    const confusable = KANA.filter((x) => KANA.some((y) => y.k !== x.k && areConfusable(x.k, y.k))).map((x) => x.k);
    for (const lang of ["da", "en"] as const) expect(confusable.filter((k) => !KANA_CUES[lang][k])).toEqual([]);
  });

  it("Danish and English name the same components", () => {
    expect(Object.keys(RADICALS.da).sort()).toEqual(Object.keys(RADICALS.en).sort());
  });

  it("most non-kanji components have a name (the rest show as the bare glyph)", () => {
    const d = data();
    const components = new Set(d.kanji.flatMap((k) => k.c).filter((c) => !d.get(c)));
    const named = [...components].filter((c) => RADICALS.en[c]);
    expect(named.length / components.size).toBeGreaterThan(0.85);
  });
});
