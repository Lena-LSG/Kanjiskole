// English UI copy. Typed against the Danish dictionary, so a missing key is a compile error.
import type { Example, Explanation } from "@kanjiskole/core";
import type { ExplainHelpers, Strings } from "./da";

const n = (x: number) => x.toLocaleString("en-GB");

export const en: Strings = {
  locale: "en-GB",
  num: n,
  misc: {
    flashcard: "Flashcard",
    kanjiNo: (i: number) => `Kanji #${n(i)}`,
    grade: (g: number) => `grade ${g}`,
    dataVersion: (v: string) => `Data ${v}`,
  },
  error: {
    title: "Something broke.",
    body: "Your progress is saved. Only the screen fell over.",
    retry: "Try again",
  },
  greeting(hour: number) {
    if (hour >= 4 && hour < 12) return "Good morning";
    if (hour >= 12 && hour < 17) return "Good afternoon";
    if (hour >= 17 && hour < 23) return "Good evening";
    return "It's late";
  },
  home: {
    waiting: (x: number) => (x === 1 ? "1 kanji waiting for you" : `${n(x)} kanji waiting for you`),
    doneTitle: "Done for today",
    doneSub: "Nothing's due until tomorrow. You can take five extra new ones if you're bored.",
    summary: (due: number, fresh: number, min: number) => `${n(due)} reviews · ${n(fresh)} new · about ${n(min)} min`,
    start: "Start session",
    extra: "5 extra new",
    reviews: "Reviews",
    dueToday: "due today",
    fresh: "New",
    ofToday: (x: number) => `of ${n(x)} today`,
    accuracy: "Accuracy",
    streak: "Streak",
    streakSub: (x: number) => (x === 1 ? "day in a row" : "days in a row"),
    known: "Known kanji",
    knownSub: (total: number) => `of ${n(total)} jōyō`,
    blitzBest: "Blitz record",
    blitzSub: "points in 60 sec.",
    map: "The map",
    mapSub: "one cell per kanji, in the order you'll learn them",
    mapLabel: (m: number, y: number, l: number, u: number) => `Progress: ${n(m)} mature, ${n(y)} young, ${n(l)} learning, ${n(u)} not seen`,
    legend: { mature: "Mature", young: "Young", learning: "Learning", unseen: "Not seen" },
    calibrate: "Calibrate: which do you already know?",
    kana: "Kana: hiragana and katakana",
    vocab: "Vocabulary: words you can read",
    weakest: "Your weakest kanji",
    settings: "Settings",
    profile: "Settings",
    search: "Search kanji",
  },
  track: {
    summary: (due: number, fresh: number) => (due + fresh ? `${n(due)} reviews · ${n(fresh)} new` : "Nothing waiting. Take some extra new ones if you like."),
    start: "Start session",
    extra: "5 extra new",
    extraSub: "beyond today's allowance",
    practice: "Practise 10 old ›",
    practiceSub: "the cards you're closest to forgetting, even though they aren't due yet",
    reviews: "Reviews",
    dueToday: "due today",
    fresh: "New",
    ofToday: (x: number) => `of ${n(x)} today`,
    progress: "Progress",
    open: "Open",
    kanaTitle: "Kana",
    kanaSub: (started: number, total: number) => `${n(started)} of ${n(total)} started`,
    wordsTitle: "Vocabulary",
    wordsSub: (started: number, unlocked: number) => `${n(started)} started · ${n(unlocked)} unlocked`,
    dueBadge: (x: number) => (x ? `${n(x)} waiting` : "Nothing waiting"),
    tracks: { kanji: "Kanji", kana: "Kana", words: "Words" },
    tracksLabel: "Show statistics for",
    nextDue: "Next review",
    lapses: "Lapses",
  },
  about: {
    title: "About",
    own: "Free software under the GNU General Public License v3. You may use, study, share and change it; changed versions must be shared on the same terms.",
    source: "Source code",
    credits: "Built on",
    edrdg: "This app uses material from JMdict, KANJIDIC2, RADKFILE and KRADFILE in conformance with the licence provisions of the Electronic Dictionary Research and Development Group.",
    roles: { dict: "Kanji and dictionary", components: "Kanji components", strokes: "Stroke order", audio: "Pronunciation recordings", jlpt: "JLPT levels", furigana: "Furigana", glosses: "English meanings", fonts: "Fonts", srs: "Scheduling algorithm" },
    website: "Website",
    dataLicence: "The app's dictionary and stroke data are derived from the above and shared under the same licence (CC BY-SA 4.0, strokes CC BY-SA 3.0). Recordings are fetched from Kanji alive the first time they play.",
    packages: "Open-source packages",
    packagesHelp: "Everything inside the app. Tap for the licence text.",
    noText: "The package ships no licence file; the licence is as declared.",
  },
  welcome: {
    title: "Welcome",
    sub: "Kanjiskole teaches you to read Japanese: kanji inside real words, kana and vocabulary, at your own pace.",
    name: "What should I call you? (optional)",
    where: "Where do you start?",
    newTitle: "I'm completely new",
    newSub: "Start with hiragana and katakana. Kanji come once kana stick.",
    kanaTitle: "I know kana",
    kanaSub: "Start on the first kanji (N5), in words you can read.",
    readsTitle: "I can read a fair few kanji",
    readsSub: "Show me what you know: tap the ones you can read and we'll skip them.",
    later: "You can always calibrate or switch tracks later. Everything stays on your phone.",
  },
  tabs: { home: "Home", kanji: "Kanji", stats: "Stats", blitz: "Blitz", nav: "Main menu" },
  session: {
    unlocked: (x: number) => (x === 1 ? "1 new word unlocked" : `${n(x)} new words unlocked`),
    unlockedGo: "See them in vocabulary ›",
    pause: "Pause",
    newKanji: "New kanji",
    newTest: "New · test",
    again: "Again",
    review: "Review",
    gotIt: "Got it, test me",
    show: "Show answer",
    flashPrompt: "Meaning? And how is the word read?",
    flashPromptNoWord: "Meaning and reading?",
    keysOpts: "1–4 choose · Enter next · Esc pause",
    keysTyped: "Enter check / next · Esc pause",
    keysIntro: "Enter next · Esc pause",
    keysFlash: "Space show · 1–4 answer · Esc pause",
    right: ["正解", "その通り", "完璧"],
    rightSuffix: "correct",
    wrong: "Wrong",
    youWrote: "You wrote",
    correctIs: "correct is",
    alsoRight: (main: string) => `Also correct. The usual reading is ${main}.`,
    guessed: "Guessed",
    next: "Next",
    tooEasy: "Too easy",
    comesBack: "back in a moment",
    alsoValid: "My answer was also a valid reading",
    check: "Check",
    typePlaceholder: "e.g. jikan or じかん",
    finishedTitle: "Done for now",
    finished: (answers: number, fresh: number) => `${answers === 1 ? "1 answer" : `${n(answers)} answers`} today, ${n(fresh)} new kanji. 済 (sumi) means "finished".`,
    back: "Back",
    nothing: "Nothing to do right now.",
  },
  kinds: {
    mean: { label: "Meaning", q: "What does it mean?" },
    which: { label: "Find the kanji", q: "Which kanji means" },
    fill: { label: "Build the word", q: "Which kanji is missing?" },
    read: { label: "Reading", q: "How is it read?" },
    type: { label: "Type the reading", q: "Type the reading (romaji or kana)" },
  },
  why: "Why?",
  howRead: "How it's read",
  audio: {
    play: "Play pronunciation",
    listenQ: "Listen: what did you hear?",
    listenLabel: "Listen",
    again: "Hear again",
    setting: "Read the answer aloud",
    on: "On",
    off: "Off",
    noVoice: "No Japanese voice found. Install one under Android settings → Text-to-speech and audio will appear.",
  },
  part: {
    rendaku: (k: string, base: string, r: string) => `${k} is ${base}, but voices to ${r} inside the word (rendaku).`,
    sokuon: (k: string, base: string, r: string) => `${k} is ${base}, but shortens to ${r} before the next sound (small っ).`,
    whole: (k: string, r: string) => `${k} is read ${r} as a whole, not kanji by kanji.`,
    irregular: (k: string, r: string) => `${k} is read ${r} here: a special reading that belongs to the word.`,
  },
  origin: { on: "on", kun: "kun" },
  styleNote(style: "on" | "kun" | "mixed" | "special", kanji: number, okurigana: boolean): string | null {
    if (style === "on") return kanji > 1 ? "Kanji together without hiragana: on readings, the Chinese ones." : "Here the kanji takes its on reading, the Chinese one.";
    if (style === "kun") {
      if (okurigana) return "A Japanese word: kun readings, the Japanese ones. Hiragana after the kanji (okurigana) is the sign.";
      if (kanji > 1) return "A native Japanese compound: kun readings throughout. It's the exception to \"kanji together = on\" and is learned with the word.";
      return "A kanji standing alone as a word almost always takes its kun reading, the Japanese one.";
    }
    if (style === "mixed") return "The word mixes on and kun. That's rare and learned with the word.";
    return null;
  },
  explain(e: Explanation, h: ExplainHelpers): { tag: string; text: string } {
    const eg = (x?: Example) => (x ? `${x.w} (${x.r})` : "");
    const parts = (cs: string[]) => cs.map((c) => (h.part(c) ? `${c} (${h.part(c)})` : c)).join(" + ");
    switch (e.code) {
      case "other-reading": {
        const like = e.correctIn ? `, as in ${eg(e.correctIn)}` : "";
        const usedAt = e.usedIn ? ` ${e.used} is right in ${eg(e.usedIn)}.` : "";
        if (e.style === "mixed") {
          return { tag: "Mixed word", text: `This word mixes on and kun, which only some words do, so it has to be learned with the word: here ${e.kanji} is ${e.correct}${like}.${usedAt}` };
        }
        if (e.correctOrigin === "on" && e.usedOrigin === "kun") {
          return {
            tag: "Kun instead of on",
            text: `You used the kun reading ${e.used}, the Japanese one. But here ${e.kanji} sits with other kanji and no hiragana in between, and in compounds like that kanji almost always take their on reading, the Chinese one: ${e.correct}${like}.${e.usedIn ? ` ${e.used} is for when ${e.kanji} stands alone or has hiragana after it: ${eg(e.usedIn)}.` : ""}`,
          };
        }
        if (e.correctOrigin === "kun" && e.usedOrigin === "on") {
          const onAt = e.usedIn ? ` The on reading ${e.used} belongs to compounds like ${eg(e.usedIn)}.` : "";
          if (e.okurigana) return { tag: "On instead of kun", text: `Here ${e.kanji} has hiragana after it (okurigana), which marks a Japanese word with a kun reading: ${e.correct}${like}.${onAt}` };
          if (e.compound) return { tag: "On instead of kun", text: `This is one of the compounds that are native Japanese and so use kun readings throughout: ${e.kanji} is ${e.correct}${like}. It's the exception to "kanji together = on", so it's learned with the word.${onAt}` };
          return { tag: "On instead of kun", text: `When ${e.kanji} stands alone as a word, it almost always takes its kun reading: ${e.correct}${like}.${onAt}` };
        }
        if (e.correctOrigin === "on" && e.usedOrigin === "on") {
          return { tag: "Other on reading", text: `${e.used} and ${e.correct} are both on readings of ${e.kanji}. The character came to Japan more than once, from different parts and periods of China, and each word kept its own. Here it's ${e.correct}${like}.${usedAt}` };
        }
        if (e.correctOrigin === "kun" && e.usedOrigin === "kun") {
          return { tag: "Other kun reading", text: `${e.used} and ${e.correct} are both kun readings of ${e.kanji}: different Japanese words written with the same character. Here it's ${e.correct}${like}.${usedAt}` };
        }
        return { tag: "Other reading", text: `${e.used} is a real reading of ${e.kanji}, just not in this word, where it's ${e.correct}${like}.${usedAt}` };
      }
      case "rendaku":
        if (e.missed) return { tag: "Rendaku", text: `When a Japanese word goes after another, its first sound often becomes voiced (k→g, s→z, t→d, h→b): ${e.base} becomes ${e.correct}. That's rendaku.${e.plainIn ? ` On its own it's still ${eg(e.plainIn)}.` : ""}` };
        if (e.blocker) return { tag: "No rendaku", text: `Rendaku almost never happens when the part already has a voiced sound (Lyman's law): ${e.correct} already has ${e.blocker}, so ${e.kanji} stays ${e.correct}.` };
        if (e.isOn) return { tag: "No rendaku", text: `${e.kanji} takes its on reading ${e.correct} here, and on readings rarely voice. Rendaku is mostly something Japanese (kun) words do.` };
        return { tag: "No rendaku", text: `Rendaku is common but not a rule: in this word ${e.kanji} stays ${e.correct}. It's learned with the word.` };
      case "voicing":
        return { tag: "Voicing", text: `The sound should be ${e.shouldBeVoiced ? "voiced" : "unvoiced"}${e.kanji ? `: ${e.kanji} is ${e.reading} here` : ""}, so the word is ${e.correct}. Dakuten (゛) is the difference between k and g, s and z, t and d, h and b, and so between two different words.` };
      case "long-vowel":
        return e.missed
          ? { tag: "Long vowel", text: `${e.kanji ? `${e.kanji} is ${e.reading} here, with a long vowel. ` : ""}${e.isOn ? "Many on readings end in う or い (こう, せい, しょう), and that sound is part of the reading. " : ""}A long vowel lasts an extra beat and makes a different word: おばさん is aunt, おばあさん is grandmother.` }
          : { tag: "Long vowel", text: `${e.kanji ? `${e.kanji} is ${e.reading} here, with a short vowel. ` : ""}There's no long vowel, and an extra one would make a different word: おばさん is aunt, おばあさん is grandmother.` };
      case "sokuon":
        return e.missed
          ? { tag: "Small っ", text: `${e.kanji && e.base ? `${e.kanji} is ${e.base}, but ${e.next ? `before ${e.next}` : "before the next sound"} its ending shrinks to a small っ: ${e.reading}. ` : ""}That happens when an on reading ending in く, き, つ or ち meets a k, s, t or p sound (学校 がっこう, 一緒 いっしょ). っ is a short pause that counts as a beat.` }
          : { tag: "Small っ", text: `There's no っ here${e.kanji ? `: ${e.kanji} is ${e.reading} and doesn't shrink` : ""}. っ only appears when a reading ending in く, き, つ or ち meets a k, s, t or p sound.` };
      case "small-kana":
        return { tag: "Small kana", text: `Correct is ${e.correct}${e.kanji ? ` (${e.kanji} is ${e.reading})` : ""}. A small ゃ, ゅ or ょ merges with the sound before it into one beat: きょ is "kyo". A full-size や, ゆ or よ is a beat of its own: きよ is "ki-yo".` };
      case "whole-word":
        return { tag: "Whole word", text: `${e.parts === e.word ? e.word : `${e.parts} in ${e.word}`} is read ${e.reading} as a whole. The kanji stand for the meaning, not the sounds, so it can't be read character by character. A word like this (jukujikun) is learned as a word.` };
      case "rare-reading":
        return { tag: "Rare reading", text: "That reading exists, but not as the answer for this word. Go with the usual one." };
      case "lookalike": {
        const diff = e.targetOnly.length || e.chosenOnly.length
          ? ` The difference is ${e.targetOnly.length ? `${parts(e.targetOnly)} in ${e.target}` : e.target}${e.chosenOnly.length ? ` against ${parts(e.chosenOnly)} in ${e.chosen}` : ""}.`
          : " The parts are the same, so the difference is the length and position of the strokes.";
        const seen = e.targetIn || e.chosenIn ? ` ${[e.targetIn ? `${e.target} as in ${eg(e.targetIn)}` : "", e.chosenIn ? `${e.chosen} as in ${eg(e.chosenIn)}` : ""].filter(Boolean).join(", ")}.` : "";
        return { tag: "Mix-up", text: `${e.target} (${h.m(e.target)}) and ${e.chosen} (${h.m(e.chosen)}) look alike${e.shared.length ? `: both have ${parts(e.shared)}` : ""}.${diff}${seen}` };
      }
      case "other-word": {
        const built = e.kanji.length ? ` ${e.target.w} is built from ${e.kanji.map((k) => `${k} (${h.m(k)})`).join(" + ")}.` : "";
        const shared = e.shared.length ? ` Both words have ${e.shared.join(" and ")}, which is why they're easy to mix up; the rest of the word tells them apart.` : "";
        return e.heard
          ? { tag: "Other word", text: `You picked ${eg(e.chosen)}, but what was said was ${eg(e.target)}: "${e.target.g}".${shared}` }
          : { tag: "Other word", text: `"${e.chosen.g}" is ${eg(e.chosen)}. ${e.target.w} means "${e.target.g}".${built}${shared}` };
      }
      case "other-kanji":
        return { tag: "Other kanji", text: `You picked ${e.chosen} (${h.m(e.chosen)})${e.chosenIn ? `, as in ${eg(e.chosenIn)}` : ""}. The right one is ${e.target} (${h.m(e.target)})${e.targetParts.length ? `, built from ${parts(e.targetParts)}` : ""}${e.targetIn ? `, as in ${eg(e.targetIn)}` : ""}.` };
    }
  },
  intervals(days: number) {
    if (days === 0) return "now";
    if (days < 31) return `${days} d`;
    if (days < 365) return `${Math.round(days / 30)} mo`;
    return `${(days / 365).toFixed(1)} yr`;
  },
  grades: ["Again", "Hard", "Good", "Easy"],
  panel: {
    strokes: (x: number) => `${x} strokes`,
    freq: (i: number) => `#${n(i + 1)} by frequency`,
    parts: "Parts",
  },
  blitz: {
    title: "Blitz",
    intro: "60 seconds, four options, as many right as you can. Three right in a row gives double points.",
    mine: "Questions come from your own kanji, weighted towards the ones you get wrong.",
    top: "You have fewer than 20 kanji going, so questions come from the first 300 in the course.",
    best: (x: number) => (x ? `Your record: ${n(x)}` : "No record yet."),
    start: "Start",
    points: "points",
    inARow: (x: number) => `${x} in a row · ×2`,
    record: "Record",
    sub: "Blitz · 60 seconds",
    zero: ["Zero points.", "That doesn't count as a record. Or as an effort."],
    newRecord: ["New record.", "You probably won't beat it tomorrow. Prove me wrong."],
    off: (gap: number) => [`${n(gap)} off the record.`, "Not your best. You know that."],
    close: (gap: number) => [`${n(gap)} off the record.`, "Close. Once more?"],
    misses: (x: number) => `Misses (${x})`,
    missesNote: "added to today's reviews",
    again: "Again",
    home: "Home",
  },
  calibrate: {
    enough: "You have enough to get going. Stop whenever you like: you can always carry on calibrating later.",
    title: "Which can you read?",
    body: "Tap the ones where you know the meaning and at least one reading. Be honest: in 3–4 weeks you'll have to type the reading yourself.",
    picked: (x: number, total: number) => `${n(x)} picked · ${n(total)} calibrated so far`,
    next: "Next 25",
    stop: "Save and stop",
    done: "You're through all 2,136. Impressive, or you weren't honest.",
  },
  kanji: {
    parts: "Building blocks",
    useHint: "Use as the start of a mnemonic",
    allLevels: "All",
    allStages: "All stages",
    search: "Kanji, reading or meaning",
    results: (x: number) => `${n(x)} kanji`,
    none: "No kanji match. Try romaji, kana or English.",
    stage: "Stage",
    stages: ["Not seen", "Learning", "Young", "Mature"],
    next: "Next",
    inDays: (d: number) => (d <= 0 ? "today" : `in ${n(d)} d`),
    lapses: "Lapses",
    words: "Words",
    notSeen: "not seen",
    mnemonic: "MNEMONIC",
    mnemonicEmpty: "No mnemonic yet. Write your own; they work best.",
    edit: "Edit",
    save: "Save",
    cancel: "Cancel",
    strokes: "Stroke order",
    queue: "Queue it",
    queued: "Queued",
    leech: "Leech: you've failed this 8+ times. A mnemonic helps.",
  },
  kana: {
    sections: { basic: "Basic", dakuten: "Dakuten and handakuten", yoon: "Combined sounds (yōon)", extended: "Extended, for loanwords" },
    count: (started: number, total: number) => `${n(started)}/${n(total)}`,
    readyTitle: "Ready for your first kanji",
    readySub: "Every hiragana is under way. Kanji are read in words, and the words use hiragana, so you have what you need. Kana reviews carry on alongside.",
    readyGo: "Start with kanji",
    tapHint: "Tap a character to hear it and see how it's going.",
    lookalikes: "Easily confused with",
    sounds: (r: string) => `sounds ${r}`,
    close: "Close",
    solid: "solid",
    title: "Kana",
    intro: "Hiragana and katakana, with the same reviews as kanji. New kana get easy options; the mix-ups (シ/ツ, ソ/ン) come once they stick.",
    hira: "Hiragana",
    kata: "Katakana",
    progress: (started: number, total: number, solid: number) => `${n(started)} of ${n(total)} started · ${n(solid)} solid`,
    due: (x: number) => (x ? `${n(x)} to review today` : "Nothing to review today"),
    practise: "Practise",
    know: "I already know these",
    knowConfirm: (script: string) => `Mark all ${script} as known? They'll be checked by typing in 3–4 weeks, so be honest.`,
    knowYes: "Yes, mark them",
    knowNo: "Cancel",
    marked: (x: number) => `${n(x)} kana marked as known.`,
    readQ: "How is it pronounced?",
    pickQ: "Which kana is it?",
    typeQ: "Type the sound (romaji)",
    readLabel: "Read",
    pickLabel: "Find the kana",
    typeLabel: "Type",
    newKana: "New kana",
    isRead: (k: string, r: string) => `${k} is pronounced ${r}.`,
    mixup: (a: string, ar: string, ac: string | undefined, b: string, br: string, bc: string | undefined) =>
      `${a} (${ar}) and ${b} (${br}) get mixed up a lot.${ac && bc ? ` ${a}: ${ac}. ${b}: ${bc}.` : " Look at the direction of the strokes."}`,
    picked: (p: string, pr: string, k: string, kr: string, sameRow: boolean, sameVowel: boolean) =>
      sameRow ? `${k} and ${p} are in the same row but have different vowels: ${k} is ${kr}, ${p} is ${pr}.`
      : sameVowel ? `${k} and ${p} share a vowel but sit in different rows (consonants): ${k} is ${kr}, ${p} is ${pr}.`
      : `You picked ${p}, which is ${pr}. The right one is ${k}: ${kr}.`,
    placeholder: "e.g. shi",
    done: "Every kana is started. Now it's the reviews that count.",
    chart: "Overview",
  },
  vocab: {
    search: "Word, reading or meaning",
    results: (x: number) => `${n(x)} words`,
    noMatch: "No words match. Try romaji, kana or English.",
    status: { all: "All", active: "Started", ready: "Ready", locked: "Locked", learning: "Learning", young: "Young", mature: "Mature" },
    level: (l: number | null) => (l ? `N${l}` : "No level"),
    allLevels: "All levels",
    levels: "Levels",
    levelLine: (started: number, unlocked: number, total: number) => `${n(started)} started · ${n(unlocked)} unlocked · ${n(total)} words`,
    lockedBy: "Unlocks once you know ",
    kanjiIn: "Kanji in this word",
    notLearned: "not learned yet",
    alsoRead: "Also read",
    unlockedOf: (u: number, total: number) => `${n(u)} of ${n(total)} words unlocked`,
    title: "Vocabulary",
    intro: "A word becomes a card once you know all its kanji: easiest and most common first. So the vocabulary grows out of what you can already read.",
    progress: (started: number, unlocked: number, total: number) => `${n(started)} started · ${n(unlocked)} unlocked of ${n(total)}`,
    due: (x: number) => (x ? `${n(x)} to review today` : "Nothing to review today"),
    none: "No words unlocked yet. Learn or calibrate some kanji first.",
    next: "Next words",
    practise: "Practise",
    meaningQ: "What does it mean?",
    readQ: "How is it read?",
    typeQ: "Type the reading (romaji or kana)",
    spellQ: "How is it written?",
    meaningLabel: "Meaning",
    readLabel: "Reading",
    typeLabel: "Type",
    spellLabel: "Spelling",
    newWord: "New word",
    means: (w: string, g: string) => `${w} means "${g}".`,
    spelled: (w: string, r: string) => `${r} is written ${w}.`,
  },
  stats: {
    thisWeek: "This week",
    started: "Started",
    ofTotal: (x: number) => `of ${n(x)}`,
    minutes: (x: number) => `${n(x)} min`,
    reviewsN: (x: number) => (x === 1 ? "1 answer" : `${n(x)} answers`),
    calendar: "Activity, half a year",
    activeDays: (a: number, d: number, total: number) => `${n(a)} of ${n(d)} days · ${n(total)} answers`,
    today: "today",
    last30: "The last 30 days",
    bestDay: (day: string, x: number) => `best day ${day}: ${n(x)}`,
    right: "right",
    wrong: "wrong",
    coming: "Reviews coming up",
    comingSum: (today: number, tomorrow: number, total: number) => `today ${n(today)} · tomorrow ${n(tomorrow)} · 14 days ${n(total)}`,
    weekly: "Accuracy week by week",
    weeks12: "12 weeks",
    growth: "Growth",
    growthSum: (x: number) => `+${n(x)} in 90 days`,
    matureN: (x: number) => `${n(x)} mature`,
    byKind: "By exercise type",
    days90: "90 days",
    kindNames: { flash: "Flashcard", "kana-read": "Kana: read", "kana-pick": "Kana: find", "kana-type": "Kana: type", "kana-listen": "Kana: listen", "word-meaning": "Word: meaning", "word-read": "Word: reading", "word-type": "Word: type", "word-spell": "Word: spelling", "word-listen": "Word: listen" },
    none: "Nothing to show yet.",
    title: "Stats",
    perDay: "Reviews, 14 days",
    retention: "Accuracy, 30 days",
    streak: "Streak",
    stages: "Stages",
    leeches: "Leeches",
    leechesNone: "No leeches. Yet.",
    weakest: "Weakest right now",
    weakestNone: "Learn some kanji first.",
  },
  settings: {
    title: "Settings",
    reviews: "Reviews",
    reviewsFew: "Fewer",
    reviewsNormal: "Normal",
    reviewsMany: "More",
    reviewsHelp: (r: number) => `Cards are scheduled so you remember about ${Math.round(r * 100)}% of them when they come back. More means shorter gaps and more reviews each day; the change applies to every card straight away.`,
    name: "Your name",
    namePlaceholder: "Optional, for the greeting on the home screen",
    perDay: "New kanji per day",
    style: "Reviews as",
    quiz: "Mixed quiz",
    flash: "Flashcards",
    importTitle: "Import from the prototype",
    importHelp: "Paste the JSON from the old Kanjiskole (or pick the file). Cards, record and settings carry over; importing twice changes nothing.",
    importPick: "Pick file",
    importRun: "Import",
    imported: (x: number, skipped: number) => `${n(x)} cards imported${skipped ? `, ${n(skipped)} skipped` : ""}.`,
    importFailed: "That wasn't a Kanjiskole export.",
    exportTitle: "Export everything",
    exportHelp: "Your whole history as JSON. You're never locked in.",
    exportRun: "Export",
    about: "About and licences",
    language: "Language",
    languages: { da: "Dansk", en: "English" },
    close: "Close",
  },
};
