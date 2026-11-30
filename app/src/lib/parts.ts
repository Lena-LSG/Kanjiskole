// Meanings for kanji and their components, in the UI language: shared by "Hvorfor?" and the mnemonic hints.
import { t } from "@/i18n";
import { RADICALS } from "@/i18n/radicals";
import { data } from "@/state/AppState";

/** A kanji's first meanings, as the data has them (English). */
export const meaningOf = (k: string, n = 2) => data.get(k)?.m.slice(0, n).join(", ") ?? "";

/** A component's meaning: the radical's name, or the data's meaning when the component is a kanji itself. */
export const partMeaning = (c: string) => RADICALS[t.locale.startsWith("da") ? "da" : "en"][c] ?? data.get(c)?.m[0]?.toLowerCase() ?? "";

/** "日 (sun) + 月 (moon) → 明 (bright)": the kanji's building blocks as a starting point for a mnemonic. */
export function componentHint(k: string): string | null {
  const kanji = data.get(k);
  const parts = (kanji?.c ?? []).filter((c) => c !== k);
  if (!kanji || parts.length < 2) return null;
  const named = parts.map((c) => (partMeaning(c) ? `${c} (${partMeaning(c)})` : c));
  return `${named.join(" + ")} → ${k} (${meaningOf(k, 1).toLowerCase()})`;
}
