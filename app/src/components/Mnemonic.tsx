// The mnemonic after an answer while a kanji is still new: her own if she wrote one, otherwise its building blocks
// (日 + 月 → 明) as a start. Never before the answer: in a meaning question it would give the answer away.
import type { CardState } from "@kanjiskole/core";
import { t } from "@/i18n";
import { componentHint } from "@/lib/parts";
import { useApp } from "@/state/AppState";
import { C } from "@/theme";
import { Card, Mixed, T } from "./ui";

/** Shown for the first few reviews, and after any miss. */
export const EARLY_REPS = 3;

export function MnemonicNote({ k, card, missed }: { k: string; card?: CardState; missed?: boolean }) {
  const { meta } = useApp();
  if (!missed && (card?.fsrs.reps ?? 0) >= EARLY_REPS) return null;
  const own = meta.mnemonics[k];
  const hint = own ? null : componentHint(k);
  if (!own && !hint) return null;
  return (
    <Card style={{ gap: 6, borderWidth: 1, borderColor: C.line }}>
      <T v="bold" size={13} color={C.muted} style={{ letterSpacing: 0.5 }}>{(own ? t.kanji.mnemonic : t.kanji.parts).toUpperCase()}</T>
      <Mixed text={own ?? hint!} size={16} style={{ lineHeight: 24 }} />
    </Card>
  );
}
