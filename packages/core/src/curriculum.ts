// What a card is ready for: which words its questions may use and which exercise types, by how well she knows it.
// New kanji meet only words she can already read, in plain readings, with gentle distractors; the hard material
// (whole-word readings like 二十歳 はたち, rendaku, typed recall, look-alikes) unlocks as the card matures.
import { State, type CardState } from "./cards.ts";
import type { KanjiData } from "./data.ts";
import type { QuizKind } from "./exercises.ts";
import { isKanji, toHira } from "./kana.ts";
import type { Kanji, Word } from "./types.ts";

/** 0 new (intro just seen, or still learning), 1 young, 2 established (or calibrated as known). */
export type Maturity = 0 | 1 | 2;

export const YOUNG_STABILITY = 2; // days
export const ESTABLISHED_STABILITY = 10; // days

export function maturity(c: CardState | undefined): Maturity {
  if (!c || c.fsrs.state !== State.Review) return 0;
  if (c.needsTypedCheck || c.fsrs.stability >= ESTABLISHED_STABILITY) return 2;
  return c.fsrs.stability >= YOUNG_STABILITY ? 1 : 0;
}

/** 0 plain (every kanji read with one of its own listed readings), 1 sound change (rendaku, っ), 2 irregular. */
export type Difficulty = 0 | 1 | 2;

const UNVOICE: Record<string, string> = Object.fromEntries(
  [..."がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ"].map((c, i) => [c, "かきくけこさしすせそたちつてとはひふへほはひふへほ"[i]!]),
);

/** How one part of a word is read: why 時間 is じかん, 手紙 てがみ, 学校 がっこう, 今日 きょう. */
export interface ReadingPart {
  text: string;
  reading: string;
  /** plain: one of the kanji's own readings; rendaku/sokuon: a sound change of `base`; irregular: none of its
   * readings; whole: one reading spread over several kanji (jukujikun); kana: written as it sounds. */
  kind: "plain" | "rendaku" | "sokuon" | "irregular" | "whole" | "kana";
  base?: string;
  /** For a kanji read with one of its own readings (or a sound change of one): on (Chinese) or kun (Japanese). */
  origin?: Origin;
}

/** On readings came with the characters from Chinese; kun readings are the Japanese words the kanji was given. */
export type Origin = "on" | "kun";

/** Whether `reading` (hiragana) is one of the kanji's on or kun readings; null if it is neither. */
export function originOf(kanji: string, reading: string, data: KanjiData): Origin | null {
  const k = data.get(kanji);
  if (!k) return null;
  if (k.on.some((o) => toHira(o) === reading)) return "on";
  if (k.kun.some((x) => x.split(".")[0]!.replace(/-/g, "") === reading)) return "kun";
  return null;
}

function kindOf(kanji: string, r: string, data: KanjiData): Pick<ReadingPart, "kind" | "base" | "origin"> {
  const listed = data.readingsOf(kanji);
  const withOrigin = (part: Pick<ReadingPart, "kind" | "base">, of: string) => {
    const origin = originOf(kanji, of, data);
    return origin ? { ...part, origin } : part;
  };
  if (listed.includes(r)) return withOrigin({ kind: "plain" }, r);
  const unvoiced = (UNVOICE[r[0]!] ?? r[0]) + r.slice(1);
  if (unvoiced !== r && listed.includes(unvoiced)) return withOrigin({ kind: "rendaku", base: unvoiced }, unvoiced);
  const sokuonBase = r.endsWith("っ") && listed.find((l) => l.length === r.length && l.startsWith(r.slice(0, -1)) && "くきつち".includes(l.at(-1)!));
  if (sokuonBase) return withOrigin({ kind: "sokuon", base: sokuonBase }, sokuonBase);
  return { kind: "irregular" };
}

export function readingBreakdown(w: Word, data: KanjiData): ReadingPart[] {
  const chars = [...w.w];
  if (!w.f?.length) {
    if (chars.length === 1 && isKanji(w.w)) return [{ text: w.w, reading: w.r, ...kindOf(w.w, toHira(w.r), data) }];
    return [{ text: w.w, reading: w.r, kind: "whole" }];
  }
  const parts: ReadingPart[] = [];
  for (let i = 0, j = 0; i < chars.length; ) {
    const seg = w.f[j];
    if (seg && seg[0] === i) {
      const text = chars.slice(seg[0], seg[1]).join("");
      parts.push(seg[1] - seg[0] > 1 ? { text, reading: seg[2], kind: "whole" } : { text, reading: seg[2], ...kindOf(text, seg[2], data) });
      i = seg[1];
      j++;
    } else {
      parts.push({ text: chars[i]!, reading: toHira(chars[i]!), kind: "kana" });
      i++;
    }
  }
  return parts;
}

/**
 * What kind of word it is, which is what decides on or kun: "on" (kanji only, all on: 学生), "kun" (kun readings,
 * usually with okurigana: 生きる, 手紙), "mixed" (on and kun in one word: 台所), "special" (a whole-word or irregular
 * reading: 今日). Null for a word without kanji.
 */
export function wordStyle(parts: readonly ReadingPart[]): "on" | "kun" | "mixed" | "special" | null {
  const kanji = parts.filter((p) => p.kind !== "kana");
  if (!kanji.length) return null;
  if (kanji.some((p) => p.kind === "whole" || p.kind === "irregular" || !p.origin)) return "special";
  const on = kanji.filter((p) => p.origin === "on").length;
  return on === kanji.length ? "on" : on === 0 ? "kun" : "mixed";
}

/** The reading parts with where each starts in the word's reading, for finding which kanji a sound belongs to. */
export function partsWithOffsets(w: Word, data: KanjiData): (ReadingPart & { start: number })[] {
  let pos = 0;
  return readingBreakdown(w, data).map((p) => {
    const out = { ...p, start: pos };
    pos += p.reading.length;
    return out;
  });
}

/**
 * A common word in which `kanji` is read `reading` (or a sound change of it), other than `exclude`: the evidence
 * for "you've seen this reading, in that word". Words she can read come first.
 */
export function exampleWord(kanji: string, reading: string, data: KanjiData, exclude?: string, known?: ReadonlySet<string>): Word | undefined {
  const k = data.get(kanji);
  if (!k) return undefined;
  let fallback: Word | undefined;
  // An on reading is shown in a compound (学生, not 生 read せい on its own, which is a dictionary oddity).
  const onReading = originOf(kanji, reading, data) === "on";
  for (const w of data.wordsOf(k)) {
    if (w.w === exclude || !w.g || (onReading && [...w.w].length === 1)) continue;
    const p = readingBreakdown(w, data).find((x) => x.text === kanji);
    if (!p || (p.base ?? p.reading) !== reading) continue;
    const readable = !known || [...w.w].every((c) => c === kanji || !isKanji(c) || known.has(c));
    if (readable) return w;
    fallback ??= w;
  }
  return fallback;
}

export function wordDifficulty(w: Word, data: KanjiData): Difficulty {
  let worst: Difficulty = 0;
  for (const p of readingBreakdown(w, data)) {
    if (p.kind === "whole" || p.kind === "irregular") return 2;
    if (p.kind === "rendaku" || p.kind === "sokuon") worst = 1;
  }
  return worst;
}

/** Words whose other kanji she already knows: the target may be new, nothing else may. */
export function readableWords(k: Kanji, data: KanjiData, known: ReadonlySet<string>): Word[] {
  return data.wordsOf(k).filter((w) => [...w.w].every((c) => c === k.k || !isKanji(c) || known.has(c)));
}

export interface Plan {
  maturity: Maturity;
  /** Words questions may use, best first. Empty: kanji-only exercises. */
  words: Word[];
  weights: Partial<Record<QuizKind, number>>;
  /** Use visually confusable kanji as distractors. */
  similar: boolean;
}

const WEIGHTS: Record<Maturity, Record<QuizKind, number>> = {
  0: { mean: 3, which: 2, read: 2, fill: 0, type: 0 },
  1: { mean: 2, which: 2, read: 3, fill: 2, type: 1 },
  2: { mean: 2, which: 1, read: 3, fill: 3, type: 3 },
};

export function planFor(k: Kanji, card: CardState | undefined, data: KanjiData, known: ReadonlySet<string>): Plan {
  const m = maturity(card);
  const readable = readableWords(k, data, known);
  const allowed = readable.filter((w) => wordDifficulty(w, data) <= m);
  const glossed = allowed.filter((w) => w.g);
  return { maturity: m, words: (glossed.length ? glossed : allowed).slice(0, 6), weights: WEIGHTS[m], similar: m > 0 };
}
