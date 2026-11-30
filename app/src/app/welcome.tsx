// First run: language, an optional name, and where to start. Three doors: brand new (kana first), knows kana
// (kanji from N5), already reads some kanji (calibrate). Anyone with progress never sees this.
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Column, Hero, HeroBand, Segmented } from "@/components/Track";
import { J, T } from "@/components/ui";
import { LANGS, t } from "@/i18n";
import { useApp } from "@/state/AppState";
import { C, R } from "@/theme";

type Door = "new" | "kana" | "reads";

function DoorCard({ glyph, title, sub, onPress }: { glyph: string; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${sub}`}
      onPress={onPress}
      style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 16, padding: 16, borderRadius: R.card, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, opacity: pressed ? 0.8 : 1 })}
    >
      <View style={{ width: 56, height: 56, borderRadius: 14, backgroundColor: C.navy, alignItems: "center", justifyContent: "center" }}>
        <J size={30} style={{ lineHeight: 38 }} accessibilityElementsHidden importantForAccessibility="no">{glyph}</J>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <T v="bold" size={17}>{title}</T>
        <T size={14} color={C.muted} style={{ lineHeight: 20 }}>{sub}</T>
      </View>
      <T size={20} color={C.muted} accessibilityElementsHidden importantForAccessibility="no">›</T>
    </Pressable>
  );
}

export default function Welcome() {
  const { meta, setMeta } = useApp();
  const ins = useSafeAreaInsets();
  const [name, setName] = useState(meta.settings.name);

  const go = (door: Door) => {
    setMeta("settings", { ...meta.settings, name: name.trim().slice(0, 40) });
    setMeta("welcomed", true);
    router.replace("/");
    if (door === "new") router.push("/kana");
    else if (door === "reads") router.push("/calibrate");
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: ins.bottom + 32 }} keyboardShouldPersistTaps="handled">
        <HeroBand glyph="始" height={380} />
        <Column style={{ gap: 16 }}>
          <Hero title={t.welcome.title} sub={t.welcome.sub} />
          <View style={{ height: 30 }} />
          <Segmented label={t.settings.language} value={meta.settings.uiLang}
            onChange={(l) => setMeta("settings", { ...meta.settings, name: name.trim(), uiLang: l })}
            options={LANGS.map((l) => ({ value: l, label: t.settings.languages[l] }))} />
          <TextInput
            value={name} onChangeText={setName} placeholder={t.welcome.name} placeholderTextColor={C.faint}
            accessibilityLabel={t.welcome.name} autoCorrect={false} maxLength={40}
            style={{ height: 52, borderRadius: 26, backgroundColor: C.surface, color: C.ink, paddingHorizontal: 20, fontSize: 17 }}
          />
          <T v="bold" size={20} accessibilityRole="header" style={{ marginTop: 8 }}>{t.welcome.where}</T>
          <DoorCard glyph="あ" title={t.welcome.newTitle} sub={t.welcome.newSub} onPress={() => go("new")} />
          <DoorCard glyph="一" title={t.welcome.kanaTitle} sub={t.welcome.kanaSub} onPress={() => go("kana")} />
          <DoorCard glyph="読" title={t.welcome.readsTitle} sub={t.welcome.readsSub} onPress={() => go("reads")} />
          <T size={13} color={C.muted} style={{ lineHeight: 19 }}>{t.welcome.later}</T>
        </Column>
      </ScrollView>
    </View>
  );
}
