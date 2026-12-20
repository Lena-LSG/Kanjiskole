// Statistics per track (kanji, kana, words): the headline numbers counting up, a half-year activity calendar, the last
// 30 days, what's coming in the next two weeks, accuracy week by week, growth, stages and JLPT levels, accuracy by
// exercise type, and the cards that need help. All derived from the event log; nothing is stored for it.
import {
  activity, byExercise, forecast, inTrack, KANA, kanaItem, leeches, retention, stagesOf, startedOverTime, streak,
  vocabOrder, weakest, weeklyAccuracy, wordKey, wordOf, type Track,
} from "@kanjiskole/core";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bars, CountUp, HBar, Heatmap, LineChart, RingGauge } from "@/components/charts";
import { MAX_W } from "@/components/Screen";
import { TAB_BAR_SPACE } from "@/components/TabBar";
import { Segmented, StageBar } from "@/components/Track";
import { Card, J, T } from "@/components/ui";
import { t } from "@/i18n";
import { data, useApp, useNow } from "@/state/AppState";
import { C, GUTTER } from "@/theme";

const HEAT_DAYS = 26 * 7;

/** Weakest cards / leeches as tappable chips: a kanji or kana in a square, a word in a pill. */
function Chips({ keys, track, empty }: { keys: string[]; track: Track; empty: string }) {
  if (!keys.length) return <T size={15} color={C.muted}>{empty}</T>;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {keys.map((k) => {
        const word = track === "words" ? wordOf(k, data) : undefined;
        const label = word ? word.w : k;
        const sub = track === "kanji" ? data.get(k)?.m[0] : track === "kana" ? kanaItem(k)?.r : word?.r;
        const go = track === "kanji" ? () => router.push(`/kanji/${encodeURIComponent(k)}`) : word ? () => router.push(`/word/${encodeURIComponent(word.w)}`) : () => router.push("/kana");
        return (
          <Pressable key={k} accessibilityRole="button" accessibilityLabel={`${label}, ${sub ?? ""}`} onPress={go}
            style={({ pressed }) => ({ minWidth: 52, height: 52, paddingHorizontal: word ? 14 : 0, borderRadius: 12, backgroundColor: pressed ? C.line : C.bg, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center" })}>
            <J size={word ? 20 : label.length > 1 ? 20 : 28} style={{ lineHeight: word ? 26 : 34 }}>{label}</J>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A card with a title and an optional quiet figure on the right. */
function Panel({ title, right, children }: { title: string; right?: string; children: React.ReactNode }) {
  return (
    <Card style={{ gap: 14 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <T v="bold" size={17} accessibilityRole="header">{title}</T>
        {right ? <T size={13} color={C.muted}>{right}</T> : null}
      </View>
      {children}
    </Card>
  );
}

const Tile = ({ label, children, sub }: { label: string; children: React.ReactNode; sub?: string }) => (
  <Card style={{ flex: 1, gap: 4, minHeight: 128, justifyContent: "space-between" }}>
    <T size={13} color={C.muted}>{label}</T>
    {children}
    {sub ? <T size={13} color={C.muted}>{sub}</T> : null}
  </Card>
);

export default function Stats() {
  const { cards, events, meta } = useApp();
  const now = useNow();
  const ins = useSafeAreaInsets();
  const roll = meta.settings.rolloverHour;
  const [track, setTrack] = useState<Track>("kanji");
  const include = useMemo(() => inTrack(track), [track]);

  const heat = useMemo(() => {
    const a = activity(events, now, HEAT_DAYS, roll, include);
    // Days carried over from the prototype were all kanji.
    if (track === "kanji") {
      const legacy = new Map(meta.legacyDays.map((l) => [l.day, l]));
      for (const d of a) if (!d.reviews && legacy.has(d.day)) { const l = legacy.get(d.day)!; d.reviews = l.reviews; d.correct = l.reviews; d.newKanji = l.newKanji; }
    }
    return a;
  }, [events, now, roll, include, track, meta.legacyDays]);
  const month = heat.slice(-30);
  const week = heat.slice(-7);
  const weekMin = Math.round(week.reduce((n, d) => n + d.ms, 0) / 60000);
  const weekReviews = week.reduce((n, d) => n + d.reviews, 0);
  const activeDays = heat.filter((d) => d.reviews > 0).length;
  const total = heat.reduce((n, d) => n + d.reviews, 0);
  const best = month.reduce((b, d) => (d.reviews > b.reviews ? d : b), month[0]!);

  const ahead = useMemo(() => forecast(cards, now, 14, roll, include), [cards, now, roll, include]);
  const weekly = useMemo(() => weeklyAccuracy(events, now, 12, include), [events, now, include]);
  const growth = useMemo(() => startedOverTime(events, now, 90, roll, include), [events, now, roll, include]);
  const kinds = useMemo(() => byExercise(events, now - 90 * 864e5, include).slice(0, 8), [events, now, include]);
  const acc = useMemo(() => retention(events, now - 30 * 864e5, include), [events, now, include]);
  const keys = useMemo(() => (track === "kanji" ? data.kanji.map((k) => k.k) : track === "kana" ? KANA.map((x) => x.k) : vocabOrder(data).map(wordKey)), [track]);
  const counts = useMemo(() => stagesOf(cards, keys), [cards, keys]);
  const levels = useMemo(() => (track === "kanji" ? [5, 4, 3, 2, 1].map((j) => ({ j, c: stagesOf(cards, data.kanji.filter((k) => k.j === j).map((k) => k.k)) })) : []), [cards, track]);
  const weak = useMemo(() => weakest(cards, now, 20, include).map((w) => w.k), [cards, now, include]);
  const lee = useMemo(() => leeches(cards, include), [cards, include]);
  const run = streak(events, now, roll);
  const started = counts.total - counts.unseen;
  const pct = (x: number) => `${Math.round(x * 100)} %`;
  const kindLabel = (ex: string) => (t.kinds as Record<string, { label: string } | undefined>)[ex]?.label ?? t.stats.kindNames[ex] ?? ex;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: ins.bottom + TAB_BAR_SPACE + 16 }}>
        <View key={track} style={{ width: "100%", maxWidth: MAX_W, alignSelf: "center", paddingHorizontal: GUTTER, paddingTop: ins.top + 16, gap: 16 }}>
          <T v="black" size={34} accessibilityRole="header">{t.stats.title}</T>
          <Segmented<Track> label={t.track.tracksLabel} value={track} onChange={setTrack}
            options={(["kanji", "kana", "words"] as const).map((v) => ({ value: v, label: t.track.tracks[v] }))} />

          <View style={{ flexDirection: "row", gap: 12 }}>
            <Tile label={t.stats.retention}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <RingGauge value={acc} size={60} />
                {acc === null ? <T v="black" size={30}>–</T> : <CountUp value={acc * 100} format={(n) => `${Math.round(n)} %`} size={28} />}
              </View>
            </Tile>
            <Tile label={t.stats.streak} sub={t.home.streakSub(run)}><CountUp value={run} size={40} /></Tile>
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Tile label={t.stats.thisWeek} sub={t.stats.reviewsN(weekReviews)}><CountUp value={weekMin} format={(n) => t.stats.minutes(Math.round(n))} size={30} /></Tile>
            <Tile label={t.stats.started} sub={t.stats.ofTotal(counts.total)}><CountUp value={started} format={(n) => t.num(Math.round(n))} size={34} /></Tile>
          </View>

          <Panel title={t.stats.calendar} right={t.stats.activeDays(activeDays, HEAT_DAYS, total)}>
            <Heatmap counts={heat.map((d) => d.reviews)} label={t.stats.activeDays(activeDays, HEAT_DAYS, total)} />
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <T size={12} color={C.faint}>{heat[0]!.day.slice(5)}</T>
              <T size={12} color={C.faint}>{t.stats.today}</T>
            </View>
          </Panel>

          <Panel title={t.stats.last30} right={best.reviews ? t.stats.bestDay(best.day.slice(5), best.reviews) : undefined}>
            <Bars bars={month.map((d, i) => ({ value: d.reviews, part: d.reviews - d.correct, highlight: i === month.length - 1 }))} label={month.map((d) => `${d.day}: ${d.reviews}`).join(", ")} />
            <View style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <T size={12} color={C.faint}>{month[0]!.day.slice(5)}</T>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Legend color={C.electric} label={t.stats.right} />
                <Legend color={C.wrong} label={t.stats.wrong} />
              </View>
              <T size={12} color={C.faint}>{t.stats.today}</T>
            </View>
          </Panel>

          <Panel title={t.stats.coming} right={t.stats.comingSum(ahead[0]!, ahead[1]!, ahead.reduce((a, b) => a + b, 0))}>
            <Bars bars={ahead.map((n, i) => ({ value: n, highlight: i === 0 }))} height={100} color={C.map.learning} label={ahead.map((n, i) => `+${i}: ${n}`).join(", ")} />
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <T size={12} color={C.faint}>{t.stats.today}</T>
              <T size={12} color={C.faint}>+13</T>
            </View>
          </Panel>

          <Panel title={t.stats.weekly} right={t.stats.weeks12}>
            {weekly.some((x) => x !== null)
              ? <LineChart values={weekly.map((x) => (x === null ? null : x * 100))} min={Math.min(40, Math.floor(Math.min(...weekly.filter((x): x is number => x !== null)) * 10) * 10)} max={100} label={weekly.map((x, i) => `${i + 1}: ${x === null ? "–" : pct(x)}`).join(", ")} format={(n) => `${Math.round(n)} %`} />
              : <T size={15} color={C.muted}>{t.stats.none}</T>}
          </Panel>

          <Panel title={t.stats.growth} right={t.stats.growthSum(growth[growth.length - 1]! - growth[0]!)}>
            <LineChart values={growth} min={0} height={110} label={t.stats.growthSum(growth[growth.length - 1]! - growth[0]!)} format={(n) => t.num(Math.round(n))} />
          </Panel>

          <Panel title={t.stats.stages} right={`${t.num(started)} / ${t.num(counts.total)}`}>
            <StageBar counts={counts} />
            {levels.length ? (
              <View style={{ gap: 12, marginTop: 6 }}>
                {levels.map(({ j, c }, i) => (
                  <HBar key={j} label={`N${j}`} value={(c.total - c.unseen) / Math.max(1, c.total)} delay={i * 90}
                    right={`${t.num(c.total - c.unseen)} / ${t.num(c.total)} · ${t.stats.matureN(c.mature)}`} />
                ))}
              </View>
            ) : null}
          </Panel>

          {kinds.length ? (
            <Panel title={t.stats.byKind} right={t.stats.days90}>
              <View style={{ gap: 12 }}>
                {kinds.map((k, i) => (
                  <HBar key={k.ex} label={kindLabel(k.ex)} value={k.ok / k.n} delay={i * 80} color={k.ok / k.n < 0.7 ? C.wrong : C.electric}
                    right={`${pct(k.ok / k.n)} · ${t.num(k.n)}`} />
                ))}
              </View>
            </Panel>
          ) : null}

          <Panel title={t.stats.weakest}><Chips keys={weak} track={track} empty={t.stats.none} /></Panel>
          <Panel title={t.stats.leeches}><Chips keys={lee} track={track} empty={t.stats.leechesNone} /></Panel>
        </View>
      </ScrollView>
    </View>
  );
}

const Legend = ({ color, label }: { color: string; label: string }) => (
  <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
    <View style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: color }} />
    <T size={12} color={C.muted}>{label}</T>
  </View>
);
