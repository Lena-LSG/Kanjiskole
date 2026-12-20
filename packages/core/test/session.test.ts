import { describe, expect, it } from "vitest";
import { replay } from "../src/cards.ts";
import type { KanjiEvent } from "../src/events.ts";
import { seeded } from "../src/rng.ts";
import { afterAnswer, afterIntro, buildSession, newKanji, newToday, preferredKind, remaining, requeue, type Item } from "../src/session.ts";
import { data, id, local } from "./helpers.ts";

const d = data();

describe("buildSession", () => {
  const now = local(2026, 10, 28, 22);
  // Eight cards, all due today, plus room for three new ones.
  const ks = d.kanji.slice(0, 8).map((k) => k.k);
  const log: KanjiEvent[] = ks.map((k, i) => ({ id: id(), t: "calibrate", k, at: local(2026, 9, 1), due: local(2026, 10, 1 + i) }));
  const cards = replay(log);

  it("shuffles due reviews, spreads new kanji among them in curriculum order", () => {
    const q = buildSession(cards, d, { now, newLimit: 3, style: "quiz", rng: seeded(1) });
    expect(q.map((x) => x.t)).toEqual(["quiz", "quiz", "intro", "quiz", "quiz", "intro", "quiz", "quiz", "intro", "quiz", "quiz"]);
    expect(q.filter((x) => x.t === "quiz").map((x) => x.k).sort()).toEqual([...ks].sort());
    expect(q.filter((x) => x.t === "intro").map((x) => x.k)).toEqual(d.kanji.slice(8, 11).map((k) => k.k));
    // Not the order they were learned (and fell due) in, and not the same order every time.
    const orders = new Set([1, 2, 3, 4, 5].map((s) => buildSession(cards, d, { now, newLimit: 0, style: "quiz", rng: seeded(s) }).map((x) => x.k).join("")));
    expect(orders.size).toBeGreaterThan(1);
  });

  it("flash style marks new cards fresh, so they still get their second check", () => {
    const q = buildSession(cards, d, { now, newLimit: 2, style: "flash", rng: seeded(4) });
    const news = new Set(d.kanji.slice(8, 10).map((k) => k.k));
    expect(q.filter((x) => news.has(x.k)).every((x) => x.fresh)).toBe(true);
    expect(q.filter((x) => !news.has(x.k)).some((x) => x.fresh)).toBe(false);
  });

  it("uses flashcards for everything in flash style", () => {
    expect(new Set(buildSession(cards, d, { now, newLimit: 2, style: "flash" }).map((x) => x.t))).toEqual(new Set(["flash"]));
  });

  it("only new cards for the extra button", () => {
    expect(buildSession(cards, d, { now, newLimit: 5, style: "quiz", onlyNew: true })).toHaveLength(5);
  });

  it("forces a typed check on calibrated cards", () => {
    expect(preferredKind(cards.get(ks[0]!), true)).toBe("type");
    expect(preferredKind(cards.get(ks[0]!), false)).toBeUndefined();
  });
});

describe("queue mechanics", () => {
  const q = ["a", "b", "c", "d", "e"].map((k) => ({ k, t: "quiz" as const }));
  const long: Item[] = "abcdefghijkl".split("").map((k) => ({ k, t: "quiz" as const }));
  it("requeues within a window, or at the end of a short queue", () => {
    expect(requeue(q, { k: "x", t: "quiz" }).map((x) => x.k)).toEqual(["a", "b", "c", "x", "d", "e"]);
    expect(requeue(q.slice(0, 1), { k: "x", t: "quiz" }).map((x) => x.k)).toEqual(["a", "x"]);
    for (let s = 0; s < 20; s++) {
      const at = requeue(long, { k: "x", t: "quiz" }, seeded(s), 2, 5).findIndex((x) => x.k === "x");
      expect(at).toBeGreaterThanOrEqual(2);
      expect(at).toBeLessThanOrEqual(5);
    }
  });
  it("misses come back two to four cards later, reviews that are right leave", () => {
    const out = afterAnswer(long, true, seeded(3));
    const at = out.findIndex((x) => x.k === "a");
    expect(at).toBeGreaterThanOrEqual(2);
    expect(at).toBeLessThanOrEqual(4);
    expect(afterAnswer(q, false).map((x) => x.k)).toEqual(["b", "c", "d", "e"]);
  });
  it("an intro becomes a quiz a few cards later, at a different distance each time", () => {
    const spots = new Set([1, 2, 3, 4, 5, 6].map((s) => afterIntro([{ k: "n", t: "intro" }, ...long], seeded(s)).findIndex((x) => x.k === "n")));
    expect(spots.size).toBeGreaterThan(1);
    expect(afterIntro([{ k: "n", t: "intro" }, ...long], seeded(1)).find((x) => x.k === "n")).toEqual({ k: "n", t: "quiz", fresh: true });
  });
  it("a new card answered right once is checked once more, then leaves", () => {
    const first = afterAnswer([{ k: "n", t: "quiz", fresh: true }, ...long], false, seeded(2));
    const check = first.find((x) => x.k === "n");
    expect(check).toEqual({ k: "n", t: "quiz", fresh: true, check: true });
    expect(first.findIndex((x) => x.k === "n")).toBeGreaterThanOrEqual(5);
    const second = afterAnswer([check!, ...long], false);
    expect(second.some((x) => x.k === "n")).toBe(false);
  });
  it("counts the answers still to give", () => {
    expect(remaining([{ k: "a", t: "intro" }, { k: "b", t: "quiz", fresh: true }, { k: "c", t: "quiz", fresh: true, check: true }, { k: "d", t: "quiz" }])).toBe(6);
  });
});

describe("new cards", () => {
  it("counts kanji first answered this study day, including at 01:30", () => {
    const log: KanjiEvent[] = [
      { id: id(), t: "review", k: "日", at: local(2026, 10, 28, 20), ex: "read", ok: true, grade: 3 },
      { id: id(), t: "review", k: "一", at: local(2026, 10, 29, 1, 30), ex: "read", ok: true, grade: 3 },
      { id: id(), t: "review", k: "国", at: local(2026, 10, 27, 20), ex: "read", ok: true, grade: 3 },
    ];
    expect(newToday(log, local(2026, 10, 29, 2))).toBe(2);
  });
  it("puts queued kanji first", () => {
    const cards = replay([{ id: id(), t: "queue", k: "鬱", at: 1 }]);
    expect(newKanji(cards, d, 2)).toEqual(["鬱", d.kanji[0]!.k]);
  });
});
