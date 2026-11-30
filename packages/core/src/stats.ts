// Stats over the log and the derived cards. Blitz answers are practice and never count as reviews here.
import { isDue, isLeech, isStarted, scheduler, State, type CardState } from "./cards.ts";
import { addStudyDays, DEFAULT_ROLLOVER, startOfStudyDay, studyDay } from "./day.ts";
import type { KanjiEvent, ReviewEvent } from "./events.ts";
import { isKanaKey } from "./kana-track.ts";
import { isWordKey } from "./vocab.ts";

const isKanjiCard = (c: CardState) => !isKanaKey(c.k) && !isWordKey(c.k);

const reviews = (events: readonly KanjiEvent[]) =>
  events.filter((e): e is ReviewEvent => e.t === "review" && e.via !== "blitz");

export interface DayStats { day: string; reviews: number; correct: number; newKanji: number; /** Answer time, ms. */ ms: number }

export function perDay(events: readonly KanjiEvent[], rolloverHour = DEFAULT_ROLLOVER, include: (k: string) => boolean = () => true): DayStats[] {
  const days = new Map<string, DayStats>();
  const seen = new Set(events.filter((e) => e.t === "import" || e.t === "calibrate").map((e) => e.k));
  for (const e of [...reviews(events)].filter((e) => include(e.k)).sort((a, b) => a.at - b.at)) {
    const day = studyDay(e.at, rolloverHour);
    const d = days.get(day) ?? days.set(day, { day, reviews: 0, correct: 0, newKanji: 0, ms: 0 }).get(day)!;
    d.reviews++;
    d.ms += Math.min(e.ms ?? 0, 120_000); // a phone left open on a card isn't two hours of study
    if (e.ok) d.correct++;
    if (!seen.has(e.k)) { seen.add(e.k); d.newKanji++; }
  }
  return [...days.values()].sort((a, b) => a.day.localeCompare(b.day));
}

/** Share of answers right on cards she had already learned (first sightings excluded). */
export function retention(events: readonly KanjiEvent[], since = 0, include: (k: string) => boolean = () => true): number | null {
  const seen = new Set(events.filter((e) => e.t === "import" || e.t === "calibrate").map((e) => e.k));
  let n = 0, ok = 0;
  for (const e of [...reviews(events)].sort((a, b) => a.at - b.at)) {
    if (seen.has(e.k) && e.at >= since && include(e.k)) { n++; if (e.ok) ok++; }
    seen.add(e.k);
  }
  return n ? ok / n : null;
}

/** Consecutive study days with at least one review, ending today (or yesterday, if today is still empty). */
export function streak(events: readonly KanjiEvent[], now: number, rolloverHour = DEFAULT_ROLLOVER): number {
  const days = new Set(reviews(events).map((e) => studyDay(e.at, rolloverHour)));
  let n = 0;
  let t = now;
  if (!days.has(studyDay(t, rolloverHour))) t -= 864e5;
  while (days.has(studyDay(t, rolloverHour))) { n++; t -= 864e5; }
  return n;
}

export interface Weak { k: string; retrievability: number; lapses: number; leech: boolean }

/** Started kanji she is most likely to get wrong right now. */
export function weakest(cards: ReadonlyMap<string, CardState>, now: number, limit = 20, include: (k: string) => boolean = (k) => isKanjiCard({ k } as CardState)): Weak[] {
  const f = scheduler();
  return [...cards.values()].filter((c) => include(c.k) && isStarted(c))
    .map((c) => ({
      k: c.k,
      retrievability: c.fsrs.state === State.Review ? f.get_retrievability(c.fsrs, new Date(now), false) : 0,
      lapses: c.lapses,
      leech: isLeech(c),
    }))
    .sort((a, b) => Number(b.leech) - Number(a.leech) || a.retrievability - b.retrievability || b.lapses - a.lapses)
    .slice(0, limit);
}

/**
 * Cards to practise beyond what's due: started, not due today, weakest first (lowest chance of being remembered right
 * now). FSRS takes an early review in its stride: a card that was still well remembered gains less, nothing breaks.
 */
export function practiceCards(cards: ReadonlyMap<string, CardState>, now: number, n: number, include: (k: string) => boolean, rolloverHour = DEFAULT_ROLLOVER): string[] {
  const f = scheduler();
  return [...cards.values()]
    .filter((c) => include(c.k) && isStarted(c) && c.fsrs.state === State.Review && !isDue(c, now, rolloverHour))
    .map((c) => ({ k: c.k, r: f.get_retrievability(c.fsrs, new Date(now), false) }))
    .sort((a, b) => a.r - b.r || (a.k < b.k ? -1 : 1))
    .slice(0, n)
    .map((x) => x.k);
}

export const leeches = (cards: ReadonlyMap<string, CardState>, include: (k: string) => boolean = (k) => isKanjiCard({ k } as CardState)) =>
  [...cards.values()].filter((c) => include(c.k) && isLeech(c)).map((c) => c.k);

export function stageCounts(cards: Map<string, CardState>, total: number) {
  const out = { unseen: total, learning: 0, young: 0, mature: 0 };
  for (const c of cards.values()) {
    if (!isKanjiCard(c) || !isStarted(c)) continue;
    out.unseen--;
    if (c.fsrs.state !== State.Review) out.learning++;
    else if (c.fsrs.stability >= 21) out.mature++;
    else out.young++;
  }
  return out;
}

// ---------- the statistics screen ----------

/** The last `days` study days, oldest first, with empty days filled in (for the heatmap and the activity chart). */
export function activity(events: readonly KanjiEvent[], now: number, days: number, rolloverHour = DEFAULT_ROLLOVER, include: (k: string) => boolean = () => true): DayStats[] {
  const by = new Map(perDay(events, rolloverHour, include).map((d) => [d.day, d]));
  const today = startOfStudyDay(now, rolloverHour);
  return Array.from({ length: days }, (_, i) => {
    const day = studyDay(addStudyDays(today, i - days + 1, rolloverHour) + 3600e3, rolloverHour);
    return by.get(day) ?? { day, reviews: 0, correct: 0, newKanji: 0, ms: 0 };
  });
}

/** Reviews falling due on each of the next `days` study days; anything already overdue counts for today. */
export function forecast(cards: ReadonlyMap<string, CardState>, now: number, days: number, rolloverHour = DEFAULT_ROLLOVER, include: (k: string) => boolean = () => true): number[] {
  const out = Array<number>(days).fill(0);
  const today = startOfStudyDay(now, rolloverHour);
  for (const c of cards.values()) {
    if (!include(c.k) || !isStarted(c)) continue;
    const d = Math.max(0, Math.floor((startOfStudyDay(c.fsrs.due.getTime(), rolloverHour) - today) / 864e5 + 0.5));
    if (d < days) out[d]!++;
  }
  return out;
}

/** Accuracy on already-learned cards per week, oldest first (null for a week without reviews). */
export function weeklyAccuracy(events: readonly KanjiEvent[], now: number, weeks: number, include: (k: string) => boolean = () => true): (number | null)[] {
  const seen = new Set(events.filter((e) => e.t === "import" || e.t === "calibrate").map((e) => e.k));
  const n = Array<number>(weeks).fill(0), ok = Array<number>(weeks).fill(0);
  const start = now - weeks * 7 * 864e5;
  for (const e of [...reviews(events)].sort((a, b) => a.at - b.at)) {
    const known = seen.has(e.k);
    seen.add(e.k);
    if (!known || !include(e.k) || e.at < start || e.at > now) continue;
    const w = Math.min(weeks - 1, Math.floor((e.at - start) / (7 * 864e5)));
    n[w]!++;
    if (e.ok) ok[w]!++;
  }
  return n.map((x, i) => (x ? ok[i]! / x : null));
}

/** How many cards had been started by the end of each of the last `days` study days (for the growth curve). */
export function startedOverTime(events: readonly KanjiEvent[], now: number, days: number, rolloverHour = DEFAULT_ROLLOVER, include: (k: string) => boolean = () => true): number[] {
  const first = new Map<string, number>();
  for (const e of events) {
    if (!include(e.k) || e.t === "queue" || e.t === "blitz-miss" || (e.t === "review" && e.via === "blitz")) continue;
    if (!first.has(e.k) || e.at < first.get(e.k)!) first.set(e.k, e.at);
  }
  const ends = activity([], now, days, rolloverHour).map((_, i) => addStudyDays(startOfStudyDay(now, rolloverHour), i - days + 2, rolloverHour));
  const times = [...first.values()].sort((a, b) => a - b);
  let j = 0;
  return ends.map((end) => { while (j < times.length && times[j]! < end) j++; return j; });
}

export interface KindStats { ex: string; n: number; ok: number }

/** Answers and right answers per exercise type since `since`, most practised first. */
export function byExercise(events: readonly KanjiEvent[], since = 0, include: (k: string) => boolean = () => true): KindStats[] {
  const m = new Map<string, KindStats>();
  for (const e of reviews(events)) {
    if (!include(e.k) || e.at < since) continue;
    const x = m.get(e.ex) ?? m.set(e.ex, { ex: e.ex, n: 0, ok: 0 }).get(e.ex)!;
    x.n++;
    if (e.ok) x.ok++;
  }
  return [...m.values()].sort((a, b) => b.n - a.n);
}
