// "Hvorfor?" without a network: what kind of mistake a wrong answer was, and the evidence for why the right answer is
// right: which reading each kanji takes here and the rule behind it, and a word where the reading she gave really is
// the right one. Returns structured facts; the app phrases them (in Danish or English, in its own voice).
import { exampleWord, originOf, partsWithOffsets, wordStyle, type Origin } from "./curriculum.ts";
import type { KanjiData } from "./data.ts";
import { isKanji, normalizeReading, toHira } from "./kana.ts";
import type { Word } from "./types.ts";

/** A word cited as evidence: spelling and reading. */
export interface Example { w: string; r: string }

export type Explanation =
  /**
   * Read one kanji with another of its readings: 生 as なま where the word wants せい. `style` is what kind of word it
   * is (all-on compound, kun word, mixed, special), which is usually what decides; `usedIn` is a word where her
   * reading is right, `correctIn` another word with the right one.
   */
  | {
      code: "other-reading"; kanji: string; used: string; correct: string;
      usedOrigin: Origin | null; correctOrigin: Origin | null;
      style: "on" | "kun" | "mixed" | "special" | null; okurigana: boolean; compound: boolean;
      usedIn?: Example; correctIn?: Example;
    }
  /**
   * Missed (or invented) the voicing that joins a compound: 手紙 てがみ, not てかみ. When invented: `blocker` is a voiced
   * sound already in the part (Lyman's law), `isOn` that the part is an on reading (which rarely voices).
   */
  | { code: "rendaku"; kanji: string; correct: string; base: string; missed: boolean; blocker?: string; isOn: boolean; plainIn?: Example }
  | { code: "voicing"; correct: string; kanji?: string; reading?: string; shouldBeVoiced: boolean }
  /** A long vowel dropped or added; `kanji`/`reading` is the part it belongs to. */
  | { code: "long-vowel"; missed: boolean; kanji?: string; reading?: string; isOn: boolean }
  /** The small っ dropped or added; `base` is the full reading that shrinks, `next` the kanji whose sound causes it. */
  | { code: "sokuon"; missed: boolean; kanji?: string; reading?: string; base?: string; next?: string }
  | { code: "small-kana"; correct: string; got: string; kanji?: string; reading?: string }
  /** The word has a reading of its own (今日 きょう, 大人 おとな): its kanji don't give their usual readings. */
  | { code: "whole-word"; parts: string; reading: string; word: string }
  /** A real reading of this spelling, just not the one asked for (names, rare readings). */
  | { code: "rare-reading" }
  /** Picked a kanji that looks like the right one; examples of each in a word. */
  | {
      code: "lookalike"; chosen: string; target: string; shared: string[]; chosenOnly: string[]; targetOnly: string[];
      chosenIn?: Example; targetIn?: Example;
    }
  /**
   * Picked another word (its meaning, or the word heard): what that word is, and the right word broken into its
   * kanji. `shared` are kanji both words have, which is usually why they were confused.
   */
  | { code: "other-word"; chosen: Example & { g: string }; target: Example & { g: string }; kanji: string[]; shared: string[]; heard: boolean }
  /** Picked another kanji that doesn't particularly resemble the right one (new cards get plain distractors). */
  | { code: "other-kanji"; chosen: string; target: string; targetParts: string[]; chosenIn?: Example; targetIn?: Example };

const VOICED = "がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ";
const PLAIN = "かきくけこさしすせそたちつてとはひふへほはひふへほ";
const unvoice = (c: string) => { const i = VOICED.indexOf(c); return i < 0 ? c : PLAIN[i]!; };
const SMALL = "ゃゅょぁぃぅぇぉっ", LARGE = "やゆよあいうえおつ";
const ex = (w: Word | undefined): Example | undefined => (w ? { w: w.w, r: w.r } : undefined);

/** A reading the kanji has only as a suffix (棚 -だな): not a reading of its own for explanation purposes. */
function suffixOnly(kanji: string, r: string, data: KanjiData): boolean {
  const k = data.get(kanji);
  if (!k || k.on.some((o) => toHira(o) === r)) return false;
  const forms = k.kun.filter((x) => x.split(".")[0]!.replace(/-/g, "") === r);
  return forms.length > 0 && forms.every((x) => x.startsWith("-"));
}

/** Offsets of each furigana segment's kana within the full reading. */
function segmentSpans(word: Word): { kanji: string; start: number; reading: string }[] {
  if (!word.f) return [];
  const chars = [...word.w];
  const spans: { kanji: string; start: number; reading: string }[] = [];
  let pos = 0;
  for (let i = 0, j = 0; i < chars.length; ) {
    const seg = word.f[j];
    if (seg && seg[0] === i) {
      spans.push({ kanji: chars.slice(seg[0], seg[1]).join(""), start: pos, reading: seg[2] });
      pos += seg[2].length;
      i = seg[1];
      j++;
    } else { pos += toHira(chars[i]!).length; i++; }
  }
  return spans;
}

export function explainReading(answer: string, word: Word, data: KanjiData, known?: ReadonlySet<string>): Explanation | null {
  const got = normalizeReading(answer);
  const right = normalizeReading(word.r);
  if (!got || got === right) return null;
  if ((word.x ?? []).includes(got)) return { code: "rare-reading" };

  const spans = segmentSpans(word);
  const parts = partsWithOffsets(word, data);
  /** The kanji part covering position i of the correct reading. */
  const partAt = (i: number) => parts.find((p) => p.kind !== "kana" && i >= p.start && i < p.start + p.reading.length);
  const a = [...got], b = [...right];

  // One kana off by voicing first: 手紙 てかみ is a missed rendaku even though かみ is also a reading of 紙.
  if (a.length === b.length) {
    const diff = a.flatMap((c, i) => (c !== b[i] ? [i] : []));
    if (diff.length === 1) {
      const i = diff[0]!, x = a[i]!, y = b[i]!;
      if (unvoice(x) === unvoice(y)) {
        const s = spans.find((sp) => sp.start === i && sp.start > 0);
        // Rendaku only if the voiced form isn't a reading of its own: 一度 いちど is ド, not voiced と.
        const voicedSide = VOICED.includes(y) ? right : got;
        const voicedSeg = s && voicedSide.slice(s.start, s.start + s.reading.length);
        // A voiced form listed only as a suffix (棚 -だな) is still rendaku.
        const ownReading = voicedSeg && data.readingsOf(s.kanji).includes(voicedSeg) && !suffixOnly(s.kanji, voicedSeg, data);
        if (s && voicedSeg && !ownReading) {
          const missed = VOICED.includes(y);
          const base = missed ? unvoice(y) + s.reading.slice(1) : s.reading;
          // Lyman's law: a part that already has a voiced sound (after its first) doesn't voice.
          const blocker = missed ? undefined : [...s.reading.slice(1)].find((c) => VOICED.includes(c));
          return {
            code: "rendaku", kanji: s.kanji, correct: s.reading, base, missed, isOn: originOf(s.kanji, base, data) === "on",
            ...(blocker ? { blocker } : {}),
            ...(missed ? { plainIn: ex(exampleWord(s.kanji, base, data, word.w, known)) } : {}),
          };
        }
        if (!s || !data.readingsOf(s.kanji).includes(got.slice(s.start, s.start + s.reading.length))) {
          const p = partAt(i);
          return { code: "voicing", correct: right, shouldBeVoiced: VOICED.includes(y), ...(p ? { kanji: p.text, reading: p.reading } : {}) };
        }
      }
      // 学校 がくこう: the full reading where the word shortens it to っ (or the other way round).
      if ((y === "っ" && "くきつち".includes(x)) || (x === "っ" && "くきつち".includes(y))) {
        const p = partAt(i);
        const next = p ? parts[parts.indexOf(p) + 1] : undefined;
        return {
          code: "sokuon", missed: y === "っ", ...(p ? { kanji: p.text, reading: p.reading } : {}),
          ...(p?.base ? { base: p.base } : {}), ...(next && next.kind !== "kana" ? { next: next.text } : {}),
        };
      }
      if (SMALL.indexOf(x) >= 0 && LARGE[SMALL.indexOf(x)] === y || SMALL.indexOf(y) >= 0 && LARGE[SMALL.indexOf(y)] === x) {
        const p = partAt(i);
        return { code: "small-kana", correct: right, got, ...(p ? { kanji: p.text, reading: p.reading } : {}) };
      }
    }
  }

  // A word with a reading of its own: say that, rather than hunting for a slip in readings that don't apply.
  const style = wordStyle(parts);
  const special = parts.filter((p) => p.kind === "whole" || p.kind === "irregular");
  if (style === "special" && special.length) {
    return { code: "whole-word", parts: special.map((p) => p.text).join(""), reading: special.map((p) => p.reading).join(""), word: word.w };
  }

  // Another reading of one of the kanji, everything else right.
  const kanjiParts = parts.filter((p) => p.kind !== "kana");
  for (const s of spans) {
    if ([...s.kanji].length !== 1) continue;
    const before = right.slice(0, s.start), after = right.slice(s.start + s.reading.length);
    if (!got.startsWith(before) || !got.endsWith(after) || got.length < before.length + after.length) continue;
    const used = got.slice(before.length, got.length - after.length);
    if (used === s.reading) continue;
    if (data.get(s.kanji) && data.readingsOf(s.kanji).includes(used)) {
      const part = parts.find((p) => p.text === s.kanji);
      const correctBase = part?.base ?? s.reading;
      const idx = [...word.w].indexOf(s.kanji);
      return {
        code: "other-reading", kanji: s.kanji, used, correct: s.reading,
        usedOrigin: originOf(s.kanji, used, data), correctOrigin: part?.origin ?? originOf(s.kanji, correctBase, data),
        style, compound: kanjiParts.length > 1,
        okurigana: idx >= 0 && idx + 1 < [...word.w].length && !isKanji([...word.w][idx + 1]!),
        ...(exampleWord(s.kanji, used, data, word.w, known) ? { usedIn: ex(exampleWord(s.kanji, used, data, word.w, known)) } : {}),
        ...(exampleWord(s.kanji, correctBase, data, word.w, known) ? { correctIn: ex(exampleWord(s.kanji, correctBase, data, word.w, known)) } : {}),
      };
    }
  }

  if (Math.abs(a.length - b.length) === 1) {
    const [long, short] = a.length > b.length ? [a, b] : [b, a];
    for (let i = 0; i < long.length; i++) {
      if (long.slice(0, i).join("") + long.slice(i + 1).join("") !== short.join("")) continue;
      const missed = long === b;
      // The part the sound belongs to, in the correct reading (the one before the insertion when it was added).
      const p = partAt(missed ? i : Math.max(0, i - 1));
      const where = p ? { kanji: p.text, reading: p.reading } : {};
      if (long[i] === "っ") {
        const next = p ? parts[parts.indexOf(p) + 1] : undefined;
        return { code: "sokuon", missed, ...where, ...(p?.base ? { base: p.base } : {}), ...(next && next.kind !== "kana" ? { next: next.text } : {}) };
      }
      if ((long[i] === "う" || long[i] === "い") && i > 0) return { code: "long-vowel", missed, ...where, isOn: p?.origin === "on" };
    }
  }
  return null;
}

/** A common word for a kanji, readable first: the example that anchors what it means. */
function anyExample(kanji: string, data: KanjiData, known?: ReadonlySet<string>): Example | undefined {
  const k = data.get(kanji);
  if (!k) return undefined;
  const words = data.wordsOf(k).filter((w) => w.g && [...w.w].length > 1);
  const readable = known ? words.find((w) => [...w.w].every((c) => c === kanji || !isKanji(c) || known.has(c))) : undefined;
  return ex(readable ?? words[0]);
}

export function explainKanjiChoice(chosen: string, target: string, data: KanjiData, known?: ReadonlySet<string>): Explanation | null {
  const a = data.get(chosen), b = data.get(target);
  if (!a || !b || chosen === target) return null;
  const shared = a.c.filter((c) => b.c.includes(c));
  const examples = { ...(anyExample(chosen, data, known) ? { chosenIn: anyExample(chosen, data, known) } : {}), ...(anyExample(target, data, known) ? { targetIn: anyExample(target, data, known) } : {}) };
  // Only call it a look-alike when it is one: visually close, or built from the same parts.
  if (!b.sim.slice(0, 12).includes(chosen) && !a.sim.slice(0, 12).includes(target) && !shared.length) {
    return { code: "other-kanji", chosen, target, targetParts: b.c, ...examples };
  }
  return { code: "lookalike", chosen, target, shared, chosenOnly: a.c.filter((c) => !b.c.includes(c)), targetOnly: b.c.filter((c) => !a.c.includes(c)), ...examples };
}

/** A wrong pick in a word exercise: the meaning of another word, or another word heard. */
export function explainWordChoice(chosen: string, word: Word, data: KanjiData, heard = false): Explanation | null {
  const other = data.word(chosen);
  if (!other || other.w === word.w) return null;
  const kanji = [...new Set([...word.w].filter((c) => isKanji(c) && data.get(c)))];
  return {
    code: "other-word", heard, kanji, shared: kanji.filter((c) => other.w.includes(c)),
    chosen: { w: other.w, r: other.r, g: other.g }, target: { w: word.w, r: word.r, g: word.g },
  };
}
