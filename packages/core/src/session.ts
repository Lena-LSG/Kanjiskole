// Building and running a study session: reviews in random order (cards learned together fall due together, and
// shouldn't come back in the order they were learned), new cards spread among them, each new card introduced, quizzed
// a few cards later and checked once more before the session ends, misses back after a few cards. "A few" is random
// every time, so the order can't be memorised instead of the cards.
import { isDue, isStarted, State, type CardState } from "./cards.ts";
import type { KanjiData } from "./data.ts";
import { DEFAULT_ROLLOVER, studyDay } from "./day.ts";
import type { KanjiEvent } from "./events.ts";
import type { QuizKind } from "./exercises.ts";
import { shuffle, type Rng } from "./rng.ts";

export type ReviewStyle = "quiz" | "flash";

export interface Item {
  k: string;
  t: "intro" | "quiz" | "flash";
  /** Just introduced in this session. */
  fresh?: boolean;
  /** A new card's second check in this session (it has been answered right once already). */
  check?: boolean;
}

export interface SessionOptions {
  now: number;
  newLimit: number;
  style: ReviewStyle;
  rolloverHour?: number;
  /** Only new cards (the "5 extra" button after the day's quota). */
  onlyNew?: boolean;
}

export function dueCards(cards: Map<string, CardState>, data: KanjiData, now: number, rolloverHour = DEFAULT_ROLLOVER): CardState[] {
  return [...cards.values()]
    .filter((c) => data.get(c.k) && isDue(c, now, rolloverHour)) // kanji only: kana have their own track
    .sort((a, b) => a.fsrs.due.getTime() - b.fsrs.due.getTime() || (data.get(a.k)?.i ?? 0) - (data.get(b.k)?.i ?? 0));
}

/** Next new kanji: anything queued first (oldest queue first), then frequency order. */
export function newKanji(cards: Map<string, CardState>, data: KanjiData, n: number): string[] {
  if (n <= 0) return [];
  const queued = [...cards.values()].filter((c) => c.queuedAt !== undefined && c.fsrs.state === State.New)
    .sort((a, b) => a.queuedAt! - b.queuedAt!).map((c) => c.k);
  const out = queued.slice(0, n);
  for (const k of data.kanji) {
    if (out.length >= n) break;
    if (!isStarted(cards.get(k.k)) && !out.includes(k.k)) out.push(k.k);
  }
  return out;
}

/** New cards first answered in the current study day; `include` picks the track (kanji or kana). */
export function newToday(
  events: readonly KanjiEvent[],
  now: number,
  rolloverHour = DEFAULT_ROLLOVER,
  include: (k: string) => boolean = () => true,
): number {
  const today = studyDay(now, rolloverHour);
  const first = new Map<string, number>();
  for (const e of events) if (e.t === "review" && include(e.k) && (!first.has(e.k) || e.at < first.get(e.k)!)) first.set(e.k, e.at);
  // An imported or calibrated card was never new here.
  const known = new Set(events.filter((e) => e.t === "import" || e.t === "calibrate").map((e) => e.k));
  let n = 0;
  for (const [k, at] of first) if (!known.has(k) && studyDay(at, rolloverHour) === today) n++;
  return n;
}

/**
 * Due reviews shuffled, new cards spread evenly among them in curriculum order (parts before the kanji built from
 * them), any left over at the end.
 */
export function interleave(due: readonly string[], news: readonly string[], style: ReviewStyle, rng: Rng = Math.random): Item[] {
  const review: Item["t"] = style === "quiz" ? "quiz" : "flash";
  const intro: Item["t"] = style === "quiz" ? "intro" : "flash";
  const reviews = shuffle(rng, due);
  const q: Item[] = [];
  // One new card per `every` reviews, so they don't all come at the end when there are many reviews.
  const every = news.length ? Math.max(1, Math.floor(reviews.length / (news.length + 1))) : Infinity;
  let ni = 0;
  reviews.forEach((k, i) => {
    q.push({ k, t: review });
    if ((i + 1) % every === 0 && ni < news.length) q.push({ k: news[ni++]!, t: intro });
  });
  while (ni < news.length) q.push({ k: news[ni++]!, t: intro });
  // In flashcard style there is no intro step to mark a card new, so mark it here: it still gets its second check.
  return style === "quiz" ? q : q.map((x) => (news.includes(x.k) ? { ...x, fresh: true } : x));
}

export function buildSession(cards: Map<string, CardState>, data: KanjiData, opts: SessionOptions & { rng?: Rng }): Item[] {
  const due = opts.onlyNew ? [] : dueCards(cards, data, opts.now, opts.rolloverHour).map((c) => c.k);
  return interleave(due, newKanji(cards, data, opts.newLimit), opts.style, opts.rng);
}

/** Put an item back between `min` and `max` positions later (or at the end of a short queue). */
export function requeue(q: readonly Item[], item: Item, rng: Rng = Math.random, min = 3, max = min): Item[] {
  const at = Math.min(min + Math.floor(rng() * (max - min + 1)), q.length);
  return [...q.slice(0, at), item, ...q.slice(at)];
}

/** After the intro card: the same card comes back as a quiz two to five cards later. */
export const afterIntro = (q: readonly Item[], rng: Rng = Math.random): Item[] => {
  const [head, ...rest] = q;
  return head ? requeue(rest, { k: head.k, t: "quiz", fresh: true }, rng, 2, 5) : [];
};

/**
 * After an answer: drop the head. A miss comes back two to four cards later. A new card answered right for the first
 * time comes back once more, five to nine cards later (or at the end), before FSRS takes over: a learning step.
 */
export const afterAnswer = (q: readonly Item[], again: boolean, rng: Rng = Math.random): Item[] => {
  const [head, ...rest] = q;
  if (!head) return [];
  const t = head.t === "flash" ? "flash" : "quiz";
  if (again) return requeue(rest, { k: head.k, t, fresh: head.fresh }, rng, 2, 4);
  if (head.fresh && !head.check) return requeue(rest, { k: head.k, t, fresh: true, check: true }, rng, 5, 9);
  return rest;
};

/** Answers still to give: an intro means a quiz and its check, a first quiz of a new card means one more. */
export const remaining = (q: readonly Item[]): number =>
  q.reduce((n, i) => n + (i.t === "intro" ? 2 : i.fresh && !i.check ? 2 : 1), 0);

/** Calibrated cards get checked the hardest way first: type the reading. */
export function preferredKind(card: CardState | undefined, hasWords: boolean): QuizKind | undefined {
  return card?.needsTypedCheck && hasWords ? "type" : undefined;
}
