import { describe, expect, it } from "vitest";
import { explainKanjiChoice, explainReading, explainWordChoice } from "../src/explain.ts";
import { judgeTyped } from "../src/judge.ts";
import { data } from "./helpers.ts";

const d = data();
const w = (s: string) => d.word(s)!;

describe("judgeTyped", () => {
  it("accepts romaji and kana", () => {
    expect(judgeTyped("jikan", w("時間"))).toMatchObject({ ok: true, how: "exact" });
    expect(judgeTyped("ジカン", w("時間"))).toMatchObject({ ok: true, how: "exact" });
  });
  it("accepts other JMdict readings of the spelling", () => {
    expect(judgeTyped("nippon", w("日本"))).toMatchObject({ ok: true, how: "alternative" });
    expect(judgeTyped("asu", w("明日"))).toMatchObject({ ok: true, how: "alternative" });
  });
  it("rejects a reading only seen inside a longer word", () => {
    expect(judgeTyped("tokiaka", w("説明")).ok).toBe(false);
  });
  it("rejects wrong answers", () => {
    expect(judgeTyped("jikann", w("時間")).ok).toBe(true); // nn is ん
    expect(judgeTyped("jika", w("時間"))).toMatchObject({ ok: false, got: "じか" });
  });
});

describe("explainReading", () => {
  it("rendaku", () => expect(explainReading("てかみ", w("手紙"), d)).toMatchObject({ code: "rendaku", kanji: "紙", correct: "がみ", missed: true }));
  it("not rendaku when the voiced form is the kanji's own reading", () =>
    expect(explainReading("いちと", w("一度"), d)).toMatchObject({ code: "other-reading", kanji: "度", used: "と", correct: "ど" }));
  it("long vowel", () => expect(explainReading("ゆめい", w("有名"), d)).toMatchObject({ code: "long-vowel", missed: true }));
  it("sokuon", () => expect(explainReading("がこう", w("学校"), d)).toMatchObject({ code: "sokuon", missed: true }));
  it("another reading of the kanji", () =>
    expect(explainReading("なまかつ", w("生活"), d)).toMatchObject({ code: "other-reading", kanji: "生", used: "なま", correct: "せい", usedOrigin: "kun", correctOrigin: "on", style: "on", compound: true }));
  it("cites a word where the reading she gave is right, and one with the right reading", () => {
    const e = explainReading("くにりつ", w("国立"), d);
    expect(e).toMatchObject({ code: "other-reading", usedIn: { w: "国" }, correctIn: { w: "外国" } });
  });
  it("okurigana marks a kun word", () =>
    expect(explainReading("せいきる", w("生きる"), d)).toMatchObject({ code: "other-reading", correctOrigin: "kun", usedOrigin: "on", okurigana: true }));
  it("the full reading where the word shortens it is a missed small っ", () =>
    expect(explainReading("がくこう", w("学校"), d)).toMatchObject({ code: "sokuon", missed: true, kanji: "学", base: "がく", next: "校" }));
  it("a voiced form listed only as a suffix is still rendaku", () =>
    expect(explainReading("ほんたな", w("本棚"), d)).toMatchObject({ code: "rendaku", missed: true, kanji: "棚", base: "たな" }));
  it("invented voicing on an on reading says on readings rarely voice", () =>
    expect(explainReading("かいじゃ", w("会社"), d)).toMatchObject({ code: "rendaku", missed: false, isOn: true }));
  it("long vowels are tied to their kanji", () =>
    expect(explainReading("せんせ", w("先生"), d)).toMatchObject({ code: "long-vowel", missed: true, kanji: "生", reading: "せい", isOn: true }));
  it("whole-word readings are explained as such", () =>
    expect(explainReading("だいじん", w("大人"), d)).toMatchObject({ code: "whole-word", reading: "おとな" }));
  it("unknown slips stay unexplained", () => expect(explainReading("ばなな", w("時間"), d)).toBeNull());
  it("look-alike kanji", () => expect(explainKanjiChoice("未", "末", d)).toMatchObject({ code: "lookalike", chosen: "未", target: "末" }));
  it("doesn't call unrelated kanji look-alikes", () => expect(explainKanjiChoice("国", "鬱", d)).toMatchObject({ code: "other-kanji" }));
  it("look-alikes say which parts differ and give a word for each", () =>
    expect(explainKanjiChoice("侍", "待", d)).toMatchObject({ code: "lookalike", targetOnly: ["彳"], chosenOnly: ["亻"], targetIn: { w: "待つ" } }));
  it("a wrong word pick names the other word and the shared kanji", () =>
    expect(explainWordChoice("時計", w("時間"), d)).toMatchObject({ code: "other-word", chosen: { w: "時計" }, shared: ["時"], kanji: ["時", "間"] }));
});
