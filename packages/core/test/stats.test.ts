import { describe, expect, it } from "vitest";
import { replay } from "../src/cards.ts";
import type { KanjiEvent } from "../src/events.ts";
import { blitzVerdict, scoreAnswer } from "../src/blitz.ts";
import { perDay, retention, streak, weakest } from "../src/stats.ts";
import { id, local } from "./helpers.ts";

const r = (k: string, at: number, ok: boolean, via?: "blitz"): KanjiEvent =>
  ({ id: id(), t: "review", k, at, ex: "read", ok, grade: ok ? 3 : 1, ...(via ? { via } : {}) });

describe("stats", () => {
  const log = [
    r("日", local(2026, 10, 27, 21), true),
    r("日", local(2026, 10, 29, 1, 30), false), // counts for 28 October
    r("一", local(2026, 10, 29, 1, 40), true),
    r("一", local(2026, 10, 29, 1, 45), true, "blitz"),
  ];
  it("a 01:30 session counts toward the previous day (acceptance check)", () => {
    expect(perDay(log)).toEqual([
      { day: "2026-10-27", reviews: 1, correct: 1, newKanji: 1, ms: 0 },
      { day: "2026-10-28", reviews: 2, correct: 1, newKanji: 1, ms: 0 },
    ]);
  });
  it("retention ignores first sightings and blitz", () => expect(retention(log)).toBe(0));
  it("streak", () => expect(streak(log, local(2026, 10, 29, 2))).toBe(2));
  it("weakest puts failed cards first", () => {
    expect(weakest(replay(log), local(2026, 10, 29, 2))[0]!.k).toBe("日");
  });
});

describe("blitz", () => {
  it("doubles from the third in a row", () => {
    let s = { score: 0, streak: 0 };
    for (const ok of [true, true, true, true, false, true]) s = scoreAnswer(s, ok);
    expect(s.score).toBe(1 + 1 + 2 + 2 + 1);
  });
  it("verdicts", () => {
    expect(blitzVerdict(31, 30)).toBe("record");
    expect(blitzVerdict(25, 30)).toBe("close");
    expect(blitzVerdict(10, 30)).toBe("off");
  });
});

describe("statistics screen", async () => {
  const { activity, byExercise, forecast, startedOverTime, weeklyAccuracy } = await import("../src/stats.ts");
  const now = local(2026, 11, 30, 20);
  const rv = (k: string, at: number, ok: boolean, ex = "read", ms?: number): KanjiEvent =>
    ({ id: id(), t: "review", k, at, ex: ex as "read", ok, grade: ok ? 3 : 1, ...(ms ? { ms } : {}) });
  const log = [
    rv("日", local(2026, 11, 28, 12), true, "read", 4000),
    rv("日", local(2026, 11, 30, 1, 30), false, "type", 999_999), // counts for the 29th, time capped
    rv("月", local(2026, 11, 30, 12), true, "mean", 3000),
    rv("月", local(2026, 11, 30, 13), true, "mean"),
  ];

  it("activity fills empty days, oldest first, and caps answer time", () => {
    const a = activity(log, now, 4);
    expect(a.map((d) => d.day)).toEqual(["2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30"]);
    expect(a.map((d) => d.reviews)).toEqual([0, 1, 1, 2]);
    expect(a[2]!.ms).toBe(120_000);
  });

  it("forecast counts overdue cards as today and spreads the rest over the coming days", () => {
    const cards = replay(log);
    const f = forecast(cards, now, 30);
    expect(f.reduce((a, b) => a + b, 0)).toBe(2);
    expect(f.length).toBe(30);
  });

  it("weekly accuracy only counts cards already seen, null for empty weeks", () => {
    const w = weeklyAccuracy(log, now, 2);
    expect(w[0]).toBeNull();
    expect(w[1]).toBeCloseTo(1 / 2); // 日 wrong, 月 right (first sightings excluded)
  });

  it("the growth curve counts each card from its first sighting", () => {
    expect(startedOverTime(log, now, 4)).toEqual([0, 1, 1, 2]);
  });

  it("per exercise type, most practised first", () => {
    expect(byExercise(log)).toEqual([{ ex: "mean", n: 2, ok: 2 }, { ex: "read", n: 1, ok: 1 }, { ex: "type", n: 1, ok: 0 }]);
  });
});
