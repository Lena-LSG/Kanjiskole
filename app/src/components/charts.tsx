// Small, dependency-free charts for the statistics screen: bars that grow in, numbers that count up, an activity
// calendar, a line with an area under it, horizontal bars. Animations use React Native's Animated (transform and
// opacity, on the native driver where there is one) and are skipped when the system asks for reduced motion.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { C } from "@/theme";
import { T } from "./ui";

const native = Platform.OS !== "web";
/** Ease-out cubic: quick start, soft landing. */
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

/** True when the system asks for less motion; charts then appear without animating. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((r) => { if (live) setReduced(r); }).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => { live = false; sub.remove(); };
  }, []);
  return reduced;
}

/** 0 → 1 once on mount (or straight to 1 with reduced motion), after `delay` ms. */
function useEntrance(delay = 0, duration = 650): Animated.Value {
  const reduced = useReducedMotion();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) { v.setValue(1); return; }
    const a = Animated.timing(v, { toValue: 1, duration, delay, easing: EASE, useNativeDriver: native });
    a.start();
    return () => a.stop();
  }, [reduced, v, delay, duration]);
  return v;
}

/** A number that counts up from zero when it first appears. */
export function CountUp({ value, format = (n) => String(Math.round(n)), size = 36, color = C.ink }: { value: number; format?: (n: number) => string; size?: number; color?: string }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const v = new Animated.Value(0);
    const id = v.addListener(({ value: x }) => setShown(x));
    const a = Animated.timing(v, { toValue: value, duration: 900, easing: EASE, useNativeDriver: false });
    a.start();
    return () => { a.stop(); v.removeListener(id); };
  }, [value, reduced]);
  return <T v="black" size={size} color={color} accessibilityLabel={format(value)}>{format(reduced ? value : shown)}</T>;
}

/** An accuracy ring that fills in. */
export function RingGauge({ value, size = 76 }: { value: number | null; size?: number }) {
  const reduced = useReducedMotion();
  const [anim, setAnim] = useState(0);
  useEffect(() => {
    if (reduced || value === null) return;
    const a = new Animated.Value(0);
    const id = a.addListener(({ value: x }) => setAnim(x));
    Animated.timing(a, { toValue: value, duration: 1000, easing: EASE, useNativeDriver: false }).start();
    return () => a.removeListener(id);
  }, [value, reduced]);
  const v = reduced ? (value ?? 0) : value === null ? 0 : anim;
  const r = size / 2 - 6, len = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.track} strokeWidth={8} />
      {v > 0 ? <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.electric} strokeWidth={8} strokeLinecap="round"
        strokeDasharray={`${len * Math.min(1, v)} ${len}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} /> : null}
    </Svg>
  );
}

/** A view that grows from its bottom (vertical) or left (horizontal) edge. */
function Grow({ children, delay, horizontal, style }: { children?: ReactNode; delay: number; horizontal?: boolean; style: StyleProp<ViewStyle> }) {
  const v = useEntrance(delay);
  const scale = horizontal ? { scaleX: v } : { scaleY: v };
  return (
    <Animated.View style={[style, { transform: [scale], transformOrigin: horizontal ? "left" : "bottom" }]}>
      {children}
    </Animated.View>
  );
}

export interface Bar { value: number; /** Part of the bar shown in the warning colour (misses), from the bottom. */ part?: number; highlight?: boolean }

/** Vertical bars that grow in one after another. */
export function Bars({ bars, height = 120, label, color = C.electric }: { bars: Bar[]; height?: number; label: string; color?: string }) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  const step = Math.min(30, 600 / Math.max(1, bars.length));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ flexDirection: "row", alignItems: "flex-end", height, gap: bars.length > 40 ? 1 : 3 }}>
      {bars.map((b, i) => (
        <View key={i} style={{ flex: 1, height: "100%", justifyContent: "flex-end" }}>
          {b.value ? (
            <Grow delay={i * step} style={{ height: `${Math.max(3, (b.value / max) * 100)}%`, borderRadius: 3, overflow: "hidden", backgroundColor: b.highlight ? C.highlight : color }}>
              {b.part ? <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${(b.part / b.value) * 100}%`, backgroundColor: C.wrong }} /> : null}
            </Grow>
          ) : <View style={{ height: 3, borderRadius: 2, backgroundColor: C.track }} />}
        </View>
      ))}
    </View>
  );
}

/** One horizontal bar: label, a bar that grows to `value` (0–1), and a figure on the right. */
export function HBar({ label, value, right, delay = 0, color = C.electric }: { label: string; value: number; right: string; delay?: number; color?: string }) {
  return (
    <View style={{ gap: 6 }} accessible accessibilityLabel={`${label}: ${right}`}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
        <T size={14}>{label}</T>
        <T v="bold" size={14}>{right}</T>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: C.track, overflow: "hidden" }}>
        <Grow horizontal delay={delay} style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`, height: 8, borderRadius: 4, backgroundColor: color }} />
      </View>
    </View>
  );
}

/** A line over an area, for a trend (accuracy per week) or growth (cards started). Gaps (null) break the line. */
export function LineChart({ values, min = 0, max, height = 120, label, format }: { values: (number | null)[]; min?: number; max?: number; height?: number; label: string; format?: (n: number) => string }) {
  const [w, setW] = useState(0);
  const fade = useEntrance(150, 900);
  const top = max ?? Math.max(min + 1, ...values.filter((v): v is number => v !== null));
  const pts = useMemo(() => values.map((v, i) => (v === null || w === 0 ? null : {
    x: values.length > 1 ? (i / (values.length - 1)) * (w - 8) + 4 : w / 2,
    y: 6 + (1 - (v - min) / (top - min || 1)) * (height - 12),
  })), [values, w, min, top, height]);
  const segments: { x: number; y: number }[][] = [];
  for (const p of pts) { if (!p) { segments.push([]); continue; } if (!segments.length) segments.push([]); segments[segments.length - 1]!.push(p); }
  const live = segments.filter((s) => s.length);
  const last = [...pts].reverse().find(Boolean);
  const lastValue = [...values].reverse().find((v) => v !== null);
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityRole="image" accessibilityLabel={label} style={{ height }}>
      {w > 0 ? (
        <Animated.View style={{ opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
          <Svg width={w} height={height}>
            <Defs>
              <LinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={C.electric} stopOpacity={0.45} />
                <Stop offset="1" stopColor={C.electric} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            {[0.25, 0.5, 0.75].map((f) => <Rect key={f} x={0} y={6 + f * (height - 12)} width={w} height={1} fill={C.line} />)}
            {live.map((s, i) => (
              <Path key={`a${i}`} d={`M${s[0]!.x},${height} ${s.map((p) => `L${p.x},${p.y}`).join(" ")} L${s[s.length - 1]!.x},${height} Z`} fill="url(#area)" />
            ))}
            {live.map((s, i) => (
              <Path key={`l${i}`} d={s.map((p, j) => `${j ? "L" : "M"}${p.x},${p.y}`).join(" ")} fill="none" stroke={C.highlight} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
            ))}
            {last ? <Circle cx={last.x} cy={last.y} r={5} fill={C.ink} stroke={C.electric} strokeWidth={3} /> : null}
          </Svg>
          {last && lastValue !== undefined && lastValue !== null && format ? (
            <View style={{ position: "absolute", right: 0, top: Math.max(0, last.y - 30), backgroundColor: C.navy, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}>
              <T v="bold" size={13}>{format(lastValue)}</T>
            </View>
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Weeks as columns, days as rows, coloured by how much was reviewed; today outlined. */
export function Heatmap({ counts, label }: { counts: number[]; label: string }) {
  const [w, setW] = useState(0);
  const fade = useEntrance(0, 700);
  const weeks = Math.ceil(counts.length / 7);
  const gap = 3;
  const cell = w ? Math.min(16, (w - gap * (weeks - 1)) / weeks) : 0;
  const nonzero = counts.filter((c) => c > 0).sort((a, b) => a - b);
  // Four levels by quartile of the active days, so one huge day doesn't wash out the rest.
  const q = (f: number) => nonzero[Math.floor(f * (nonzero.length - 1))] ?? 1;
  const levels = [q(0.25), q(0.5), q(0.75)];
  const shade = (c: number) => (c === 0 ? C.track : c <= levels[0]! ? C.map.learning : c <= levels[1]! ? "#3540C8" : c <= levels[2]! ? C.electric : C.highlight);
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityRole="image" accessibilityLabel={label}>
      {w > 0 ? (
        <Animated.View style={{ opacity: fade }}>
          <Svg width={w} height={cell * 7 + gap * 6}>
            {counts.map((c, i) => {
              const col = Math.floor(i / 7), row = i % 7;
              const today = i === counts.length - 1;
              return <Rect key={i} x={col * (cell + gap)} y={row * (cell + gap)} width={cell} height={cell} rx={3} fill={shade(c)} stroke={today ? C.ink : undefined} strokeWidth={today ? 1.5 : 0} />;
            })}
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}
