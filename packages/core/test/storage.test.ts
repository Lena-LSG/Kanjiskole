// Updates must never lose data. These run the app's real migration SQL against real SQLite (node:sqlite) and check
// the rules in app/src/storage/migrations.ts, plus the tolerant reading that keeps one bad row from hiding a history.
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { SQLITE_STEPS, SQLITE_VERSION } from "../../../app/src/storage/migrations.ts";
import { replay } from "../src/cards.ts";
import { isUsableEvent, type KanjiEvent } from "../src/events.ts";

/** The steps that have shipped. A shipped step must never change: add a new one instead. */
const SHIPPED = ["b1761f286d20"];

/** The same runner as store.native.ts, on node:sqlite. */
function migrate(d: DatabaseSync) {
  const from = (d.prepare("PRAGMA user_version").get() as { user_version: number }).user_version;
  for (let v = from; v < SQLITE_VERSION; v++) {
    d.exec("BEGIN");
    d.exec(SQLITE_STEPS[v]!);
    d.exec(`PRAGMA user_version = ${v + 1}`);
    d.exec("COMMIT");
  }
}

const ev = (i: number): KanjiEvent => ({ id: `e${i}`, t: "review", k: "日", at: 1_700_000_000_000 + i * 864e5, ex: "read", ok: true, grade: 3 });

describe("storage migrations", () => {
  it("shipped steps are unchanged (append a step, never edit one)", () => {
    const hashes = SQLITE_STEPS.map((s) => createHash("sha256").update(s).digest("hex").slice(0, 12));
    expect(hashes.slice(0, SHIPPED.length)).toEqual(SHIPPED);
  });

  it("steps are additive: no DROP, DELETE, rename or destructive rewrite", () => {
    for (const s of SQLITE_STEPS) expect(s).not.toMatch(/\b(DROP|DELETE|TRUNCATE|RENAME|REPLACE\s+INTO)\b/i);
  });

  it("a 1.0.0 database (no version yet) upgrades in place and keeps every row", () => {
    const d = new DatabaseSync(":memory:");
    // Exactly what 1.0.0 created on first launch.
    d.exec(`CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY NOT NULL, at INTEGER NOT NULL, k TEXT NOT NULL, json TEXT NOT NULL, synced INTEGER NOT NULL DEFAULT 0);
      CREATE INDEX IF NOT EXISTS events_at ON events (at);
      CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY NOT NULL, json TEXT NOT NULL);`);
    const ins = d.prepare("INSERT INTO events (id, at, k, json) VALUES (?, ?, ?, ?)");
    for (let i = 0; i < 50; i++) { const e = ev(i); ins.run(e.id, e.at, e.k, JSON.stringify(e)); }
    d.prepare("INSERT INTO meta (key, json) VALUES (?, ?)").run("blitzBest", "42");
    migrate(d);
    expect((d.prepare("PRAGMA user_version").get() as { user_version: number }).user_version).toBe(SQLITE_VERSION);
    expect((d.prepare("SELECT count(*) AS n FROM events").get() as { n: number }).n).toBe(50);
    expect((d.prepare("SELECT json FROM meta WHERE key = 'blitzBest'").get() as { json: string }).json).toBe("42");
    // Running it again (next launch) changes nothing.
    migrate(d);
    expect((d.prepare("SELECT count(*) AS n FROM events").get() as { n: number }).n).toBe(50);
  });

  it("a fresh install gets the full schema", () => {
    const d = new DatabaseSync(":memory:");
    migrate(d);
    const tables = (d.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all() as { name: string }[]).map((r) => r.name);
    expect(tables).toEqual(["events", "meta"]);
  });
});

describe("tolerant reading", () => {
  it("accepts every kind of event the app writes", () => {
    const at = 1_700_000_000_000;
    expect([
      { id: "a", t: "review", k: "日", at, ex: "read", ok: true, grade: 3 },
      { id: "b", t: "calibrate", k: "日", at, due: at + 864e5 },
      { id: "c", t: "import", k: "日", at, due: at, interval: 3, ease: 250, reps: 2, lapses: 0, calibrated: false },
      { id: "d", t: "blitz-miss", k: "日", at },
      { id: "e", t: "queue", k: "日", at },
    ].every(isUsableEvent)).toBe(true);
  });

  it("rejects damaged rows and event kinds this version doesn't know", () => {
    expect([null, "x", {}, { id: "a", t: "review", k: "日", at: 1, ok: true, grade: 7, ex: "read" }, { id: "b", t: "future-kind", k: "日", at: 1 }, { id: "c", t: "calibrate", k: "", at: 1, due: 2 }].some(isUsableEvent)).toBe(false);
  });

  it("replay skips what it can't use instead of throwing, and keeps the rest", () => {
    const good = [ev(0), ev(5)];
    const cards = replay([...good, { id: "bad", t: "review", k: "月", at: 1, ok: true, grade: 9, ex: "read" } as unknown as KanjiEvent, { id: "new", t: "streak-freeze", k: "x", at: 2 } as unknown as KanjiEvent]);
    expect([...cards.keys()]).toEqual(["日"]);
    expect(cards.get("日")!.fsrs.reps).toBe(2);
  });
});
