// Danish UI copy. Keys, not inline strings, so English can be added later as a second dictionary.
import type { Example, Explanation } from "@kanjiskole/core";

const n = (x: number) => x.toLocaleString("da-DK");

/** What "Hvorfor?" needs from the data to phrase an explanation: a kanji's meaning, a component's meaning. */
export interface ExplainHelpers { m: (k: string) => string; part: (c: string) => string }

export const da = {
  locale: "da-DK",
  num: n,
  misc: {
    flashcard: "Flashcard",
    kanjiNo: (i: number) => `Kanji #${n(i)}`,
    grade: (g: number) => `${g}. klasse`,
    dataVersion: (v: string) => `Data ${v}`,
  },
  error: {
    title: "Noget gik i stykker.",
    body: "Dine fremskridt er gemt. Det er kun skærmen, der faldt.",
    retry: "Prøv igen",
  },
  greeting(hour: number): string {
    if (hour >= 4 && hour < 10) return "God morgen";
    if (hour < 17 && hour >= 10) return "God dag";
    if (hour < 23 && hour >= 17) return "God aften";
    return "Det er sent";
  },
  home: {
    waiting: (x: number) => (x === 1 ? "1 kanji venter på dig" : `${n(x)} kanji venter på dig`),
    doneTitle: "Færdig for i dag",
    doneSub: "Intet forfalder før i morgen. Du kan tage fem ekstra nye, hvis du keder dig.",
    summary: (due: number, fresh: number, min: number) => `${n(due)} repetitioner · ${n(fresh)} nye · ca. ${n(min)} min`,
    start: "Start session",
    extra: "5 ekstra nye",
    reviews: "Repetition",
    dueToday: "forfalder i dag",
    fresh: "Nye",
    ofToday: (x: number) => `af ${n(x)} i dag`,
    accuracy: "Træfsikkerhed",
    streak: "Stime",
    streakSub: (x: number): string => (x === 1 ? "dag i træk" : "dage i træk"),
    known: "Kendte kanji",
    knownSub: (total: number) => `af ${n(total)} jōyō`,
    blitzBest: "Lyntest-rekord",
    blitzSub: "point på 60 sek.",
    map: "Kortet",
    mapSub: "én celle pr. kanji, i den rækkefølge du lærer dem",
    mapLabel: (m: number, y: number, l: number, u: number) => `Fremskridt: ${n(m)} modne, ${n(y)} unge, ${n(l)} i gang, ${n(u)} ikke set`,
    legend: { mature: "Moden", young: "Ung", learning: "I gang", unseen: "Ikke set" },
    calibrate: "Kalibrér: hvilke kan du allerede?",
    kana: "Kana: hiragana og katakana",
    vocab: "Ordforråd: ord du kan læse",
    weakest: "Dine svageste kanji",
    settings: "Indstillinger",
    profile: "Indstillinger",
    search: "Søg kanji",
  },
  track: {
    summary: (due: number, fresh: number) => (due + fresh ? `${n(due)} repetitioner · ${n(fresh)} nye` : "Intet venter. Tag nogle ekstra nye, hvis du har lyst."),
    start: "Start session",
    extra: "5 ekstra nye",
    extraSub: "ud over dagens kvote",
    practice: "Øv 10 gamle ›",
    practiceSub: "de kort, du er tættest på at glemme, selvom de ikke er forfaldet endnu",
    reviews: "Repetition",
    dueToday: "forfalder i dag",
    fresh: "Nye",
    ofToday: (x: number) => `af ${n(x)} i dag`,
    progress: "Fremskridt",
    open: "Åbn",
    kanaTitle: "Kana",
    kanaSub: (started: number, total: number) => `${n(started)} af ${n(total)} tegn i gang`,
    wordsTitle: "Ordforråd",
    wordsSub: (started: number, unlocked: number) => `${n(started)} i gang · ${n(unlocked)} låst op`,
    dueBadge: (x: number) => (x ? `${n(x)} venter` : "Intet venter"),
    tracks: { kanji: "Kanji", kana: "Kana", words: "Ord" },
    tracksLabel: "Vis statistik for",
    nextDue: "Næste repetition",
    lapses: "Fejl",
  },
  about: {
    title: "Om appen",
    own: "Fri software under GNU General Public License v3. Du må bruge, studere, dele og ændre den; ændrede udgaver skal deles på samme vilkår.",
    source: "Kildekode",
    credits: "Bygget på",
    edrdg: "Denne app bruger materiale fra JMdict, KANJIDIC2, RADKFILE og KRADFILE i overensstemmelse med licensbestemmelserne fra Electronic Dictionary Research and Development Group.",
    roles: { dict: "Kanji og ordbog", components: "Kanjikomponenter", strokes: "Stregrækkefølge", audio: "Udtaleoptagelser", jlpt: "JLPT-niveauer", furigana: "Furigana", glosses: "Engelske betydninger", fonts: "Skrifttyper", srs: "Repetitionsalgoritme" },
    website: "Hjemmeside",
    dataLicence: "Appens ordbogs- og stregdata er afledt af ovenstående og deles under samme licens (CC BY-SA 4.0, stregerne CC BY-SA 3.0). Optagelserne hentes fra Kanji alive første gang, de afspilles.",
    packages: "Open source-pakker",
    packagesHelp: "Alt, hvad der ligger inde i appen. Tryk for at se licensteksten.",
    noText: "Pakken indeholder ingen licensfil; licensen er den angivne.",
  },
  welcome: {
    title: "Velkommen",
    sub: "Kanjiskole lærer dig at læse japansk: kanji inde i rigtige ord, kana og ordforråd, i dit eget tempo.",
    name: "Hvad skal jeg kalde dig? (valgfrit)",
    where: "Hvor starter du?",
    newTitle: "Jeg er helt ny",
    newSub: "Start med hiragana og katakana. Kanji kommer, når kana sidder.",
    kanaTitle: "Jeg kan kana",
    kanaSub: "Start på de første kanji (N5), i ord du kan læse.",
    readsTitle: "Jeg kan læse en del kanji",
    readsSub: "Vis mig, hvad du kan: tryk på dem, du kender, så springer vi dem over.",
    later: "Du kan altid kalibrere eller skifte spor senere. Alt bliver på din telefon.",
  },
  tabs: { home: "Hjem", kanji: "Kanji", stats: "Statistik", blitz: "Lyntest", nav: "Hovedmenu" },
  session: {
    unlocked: (x: number) => (x === 1 ? "1 nyt ord låst op" : `${n(x)} nye ord låst op`),
    unlockedGo: "Se dem i ordforrådet ›",
    pause: "Pause",
    newKanji: "Ny kanji",
    newTest: "Ny · test",
    again: "Igen",
    review: "Repetition",
    gotIt: "Forstået, test mig",
    show: "Vis svar",
    flashPrompt: "Betydning? Og hvordan læses ordet?",
    flashPromptNoWord: "Betydning og læsning?",
    keysOpts: "1–4 vælg · Enter videre · Esc pause",
    keysTyped: "Enter tjek / videre · Esc pause",
    keysIntro: "Enter videre · Esc pause",
    keysFlash: "Mellemrum vis · 1–4 svar · Esc pause",
    right: ["正解", "その通り", "完璧"],
    rightSuffix: "rigtigt",
    wrong: "Forkert",
    youWrote: "Du skrev",
    correctIs: "rigtigt er",
    alsoRight: (main: string) => `Også rigtigt. Den almindelige læsning er ${main}.`,
    guessed: "Gættede",
    next: "Videre",
    tooEasy: "For let",
    comesBack: "kommer igen om lidt",
    alsoValid: "Mit svar var også en gyldig læsning",
    check: "Tjek",
    typePlaceholder: "fx jikan eller じかん",
    finishedTitle: "Færdig for nu",
    finished: (answers: number, fresh: number) => `${n(answers)} svar i dag, ${fresh === 1 ? "1 nyt" : `${n(fresh)} nye`} kanji. 済 (sumi) betyder "afsluttet".`,
    back: "Tilbage",
    nothing: "Intet at lave lige nu.",
  },
  kinds: {
    mean: { label: "Betydning", q: "Hvad betyder den?" },
    which: { label: "Find kanjien", q: "Hvilken kanji betyder" },
    fill: { label: "Byg ordet", q: "Hvilken kanji mangler?" },
    read: { label: "Læsning", q: "Hvordan læses det?" },
    type: { label: "Skriv læsningen", q: "Skriv læsningen (romaji eller kana)" },
  },
  why: "Hvorfor?",
  howRead: "Sådan læses det",
  audio: {
    play: "Afspil udtale",
    listenQ: "Lyt: hvad hørte du?",
    listenLabel: "Lyt",
    again: "Hør igen",
    setting: "Læs svaret op",
    on: "Til",
    off: "Fra",
    noVoice: "Ingen japansk stemme fundet. Installér en under Android-indstillinger → Tekst-til-tale, så kommer lyden.",
  },
  part: {
    rendaku: (k: string, base: string, r: string) => `${k} er ${base}, men stemmes til ${r} inde i ordet (rendaku).`,
    sokuon: (k: string, base: string, r: string) => `${k} er ${base}, men forkortes til ${r} foran næste lyd (lille っ).`,
    whole: (k: string, r: string) => `${k} læses ${r} som ét hele, ikke kanji for kanji.`,
    irregular: (k: string, r: string) => `${k} læses ${r} her: en særlig læsning, der hører til ordet.`,
  },
  origin: { on: "on", kun: "kun" },
  /** Why the word's kanji take the readings they do, by kind of word. */
  styleNote(style: "on" | "kun" | "mixed" | "special", kanji: number, okurigana: boolean): string | null {
    if (style === "on") return kanji > 1 ? "Kanji sammen uden hiragana: on-læsninger, de kinesiske." : "Her bruger kanjiet sin on-læsning, den kinesiske.";
    if (style === "kun") {
      if (okurigana) return "Et japansk ord: kun-læsninger, de japanske. Hiragana efter kanjiet (okurigana) er tegnet på det.";
      if (kanji > 1) return "Et oprindeligt japansk sammensat ord: kun-læsninger hele vejen. Det er undtagelsen fra \"kanji sammen = on\" og læres med ordet.";
      return "Et kanji, der står alene som ord, bruger næsten altid sin kun-læsning, den japanske.";
    }
    if (style === "mixed") return "Ordet blander on og kun. Det er sjældent og læres med ordet.";
    return null;
  },
  explain(e: Explanation, h: ExplainHelpers): { tag: string; text: string } {
    const eg = (x?: Example) => (x ? `${x.w} (${x.r})` : "");
    const parts = (cs: string[]) => cs.map((c) => (h.part(c) ? `${c} (${h.part(c)})` : c)).join(" + ");
    switch (e.code) {
      case "other-reading": {
        const like = e.correctIn ? `, ligesom i ${eg(e.correctIn)}` : "";
        const usedAt = e.usedIn ? ` ${e.used} er rigtig i ${eg(e.usedIn)}.` : "";
        if (e.style === "mixed") {
          return { tag: "Blandet ord", text: `Dette ord blander on og kun, hvilket kun sker i nogle ord, så det må læres med ordet: her er ${e.kanji} ${e.correct}${like}.${usedAt}` };
        }
        if (e.correctOrigin === "on" && e.usedOrigin === "kun") {
          return {
            tag: "Kun i stedet for on",
            text: `Du brugte kun-læsningen ${e.used}, den japanske. Men her står ${e.kanji} sammen med andre kanji uden hiragana imellem, og i den slags sammensatte ord bruger kanji næsten altid on-læsningen, den kinesiske: ${e.correct}${like}.${e.usedIn ? ` ${e.used} hører til, når ${e.kanji} står alene eller har hiragana efter sig: ${eg(e.usedIn)}.` : ""}`,
          };
        }
        if (e.correctOrigin === "kun" && e.usedOrigin === "on") {
          const onAt = e.usedIn ? ` On-læsningen ${e.used} hører til sammensatte ord som ${eg(e.usedIn)}.` : "";
          if (e.okurigana) return { tag: "On i stedet for kun", text: `Her har ${e.kanji} hiragana efter sig (okurigana), og det er tegnet på et japansk ord med kun-læsning: ${e.correct}${like}.${onAt}` };
          if (e.compound) return { tag: "On i stedet for kun", text: `Dette er et af de sammensatte ord, der er oprindeligt japanske og derfor bruger kun-læsninger hele vejen: ${e.kanji} er ${e.correct}${like}. Det er undtagelsen fra "kanji sammen = on", så den skal læres med ordet.${onAt}` };
          return { tag: "On i stedet for kun", text: `Står ${e.kanji} alene som et ord, er det næsten altid kun-læsningen: ${e.correct}${like}.${onAt}` };
        }
        if (e.correctOrigin === "on" && e.usedOrigin === "on") {
          return { tag: "Anden on-læsning", text: `Både ${e.used} og ${e.correct} er on-læsninger af ${e.kanji}. Tegnet kom til Japan flere gange, fra forskellige dele og perioder af Kina, og hvert ord har beholdt sin. Her er det ${e.correct}${like}.${usedAt}` };
        }
        if (e.correctOrigin === "kun" && e.usedOrigin === "kun") {
          return { tag: "Anden kun-læsning", text: `Både ${e.used} og ${e.correct} er kun-læsninger af ${e.kanji}, altså forskellige japanske ord skrevet med samme tegn. Her er det ${e.correct}${like}.${usedAt}` };
        }
        return { tag: "Anden læsning", text: `${e.used} er en rigtig læsning af ${e.kanji}, bare ikke i dette ord, hvor den er ${e.correct}${like}.${usedAt}` };
      }
      case "rendaku":
        if (e.missed) return { tag: "Rendaku", text: `Når et japansk ord sættes bag et andet, bliver dets første lyd ofte stemt (k→g, s→z, t→d, h→b): ${e.base} bliver ${e.correct}. Det hedder rendaku.${e.plainIn ? ` For sig selv er det stadig ${eg(e.plainIn)}.` : ""}` };
        if (e.blocker) return { tag: "Ingen rendaku", text: `Rendaku sker næsten aldrig, når delen allerede har en stemt lyd (Lymans lov): ${e.correct} har allerede ${e.blocker}, så ${e.kanji} forbliver ${e.correct}.` };
        if (e.isOn) return { tag: "Ingen rendaku", text: `${e.kanji} har on-læsningen ${e.correct} her, og on-læsninger bliver sjældent stemt. Rendaku er mest noget, japanske ord (kun) gør.` };
        return { tag: "Ingen rendaku", text: `Rendaku er almindeligt, men ikke en regel: i dette ord forbliver ${e.kanji} ${e.correct}. Det må læres med ordet.` };
      case "voicing":
        return { tag: "Stemthed", text: `Lyden skal være ${e.shouldBeVoiced ? "stemt" : "ustemt"}${e.kanji ? `: ${e.kanji} er ${e.reading} her` : ""}, så ordet er ${e.correct}. Dakuten (゛) er forskellen på k og g, s og z, t og d, h og b, og dermed på to forskellige ord.` };
      case "long-vowel":
        return e.missed
          ? { tag: "Lang vokal", text: `${e.kanji ? `${e.kanji} er ${e.reading} her, med lang vokal. ` : ""}${e.isOn ? "Mange on-læsninger ender på う eller い (こう, せい, しょう), og den lyd hører til læsningen. " : ""}En lang vokal varer et ekstra slag og giver et andet ord: おばさん er tante, おばあさん er bedstemor.` }
          : { tag: "Lang vokal", text: `${e.kanji ? `${e.kanji} er ${e.reading} her, med kort vokal. ` : ""}Der er ingen lang vokal, og en ekstra ville give et andet ord: おばさん er tante, おばあさん er bedstemor.` };
      case "sokuon":
        return e.missed
          ? { tag: "Lille っ", text: `${e.kanji && e.base ? `${e.kanji} er ${e.base}, men ${e.next ? `foran ${e.next}` : "foran næste lyd"} bliver slutningen til en lille っ: ${e.reading}. ` : ""}Det sker, når en on-læsning på く, き, つ eller ち møder en k-, s-, t- eller p-lyd (学校 がっこう, 一緒 いっしょ). っ er en kort pause, der tæller som et slag.` }
          : { tag: "Lille っ", text: `Der er ingen っ her${e.kanji ? `: ${e.kanji} er ${e.reading} og forkortes ikke` : ""}. っ opstår kun, når en læsning på く, き, つ eller ち møder en k-, s-, t- eller p-lyd.` };
      case "small-kana":
        return { tag: "Små kana", text: `Rigtigt er ${e.correct}${e.kanji ? ` (${e.kanji} er ${e.reading})` : ""}. En lille ゃ, ゅ eller ょ smelter sammen med lyden foran til ét slag: きょ er "kyo". En stor や, ゆ eller よ er sit eget slag: きよ er "ki-yo".` };
      case "whole-word":
        return { tag: "Hele ordet", text: `${e.parts === e.word ? e.word : `${e.parts} i ${e.word}`} læses ${e.reading} som ét hele. Kanjiene står for betydningen, ikke for lydene, så det kan ikke læses tegn for tegn. Sådan et ord (jukujikun) lærer man som et ord.` };
      case "rare-reading":
        return { tag: "Sjælden læsning", text: "Den læsning findes, men ikke som svaret på dette ord. Tag den almindelige." };
      case "lookalike": {
        const diff = e.targetOnly.length || e.chosenOnly.length
          ? ` Forskellen er ${e.targetOnly.length ? `${parts(e.targetOnly)} i ${e.target}` : e.target}${e.chosenOnly.length ? ` mod ${parts(e.chosenOnly)} i ${e.chosen}` : ""}.`
          : " Delene er de samme, så forskellen er stregernes længde og placering.";
        const seen = e.targetIn || e.chosenIn ? ` ${[e.targetIn ? `${e.target} som i ${eg(e.targetIn)}` : "", e.chosenIn ? `${e.chosen} som i ${eg(e.chosenIn)}` : ""].filter(Boolean).join(", ")}.` : "";
        return { tag: "Forveksling", text: `${e.target} (${h.m(e.target)}) og ${e.chosen} (${h.m(e.chosen)}) ligner hinanden${e.shared.length ? `: begge har ${parts(e.shared)}` : ""}.${diff}${seen}` };
      }
      case "other-word": {
        const built = e.kanji.length ? ` ${e.target.w} er bygget af ${e.kanji.map((k) => `${k} (${h.m(k)})`).join(" + ")}.` : "";
        const shared = e.shared.length ? ` Begge ord har ${e.shared.join(" og ")}, så de er lette at blande sammen; resten af ordet skiller dem ad.` : "";
        return e.heard
          ? { tag: "Andet ord", text: `Du valgte ${eg(e.chosen)}, men det, der blev sagt, var ${eg(e.target)}: "${e.target.g}".${shared}` }
          : { tag: "Andet ord", text: `"${e.chosen.g}" er ${eg(e.chosen)}. ${e.target.w} betyder "${e.target.g}".${built}${shared}` };
      }
      case "other-kanji":
        return { tag: "Andet kanji", text: `Du valgte ${e.chosen} (${h.m(e.chosen)})${e.chosenIn ? `, som i ${eg(e.chosenIn)}` : ""}. Rigtigt er ${e.target} (${h.m(e.target)})${e.targetParts.length ? `, bygget af ${parts(e.targetParts)}` : ""}${e.targetIn ? `, som i ${eg(e.targetIn)}` : ""}.` };
    }
  },
  intervals(days: number) {
    if (days === 0) return "nu";
    if (days < 31) return `${days} d`;
    if (days < 365) return `${Math.round(days / 30)} md`;
    return `${(days / 365).toFixed(1).replace(".", ",")} år`;
  },
  grades: ["Igen", "Svært", "Godt", "Let"] as readonly string[],
  panel: {
    strokes: (x: number) => `${x} streger`,
    freq: (i: number) => `#${n(i + 1)} i hyppighed`,
    parts: "Dele",
  },
  blitz: {
    title: "Lyntest",
    intro: "60 sekunder, fire valgmuligheder, så mange rigtige som muligt. Tre rigtige i træk giver dobbelt point.",
    mine: "Spørgsmålene kommer fra dine egne kanji, med vægt på dem du fejler.",
    top: "Du har under 20 kanji i gang, så spørgsmålene kommer fra de første 300 i pensum.",
    best: (x: number) => (x ? `Din rekord: ${n(x)}` : "Ingen rekord endnu."),
    start: "Start",
    points: "point",
    inARow: (x: number) => `${x} i træk · ×2`,
    record: "Rekord",
    sub: "Lyntest · 60 sekunder",
    zero: ["Nul point.", "Det tæller ikke som en rekord. Heller ikke som en indsats."],
    newRecord: ["Ny rekord.", "Den slår du nok ikke i morgen. Bevis det modsatte."],
    off: (gap: number) => [`${n(gap)} fra rekorden.`, "Det var ikke din bedste. Det ved du godt."],
    close: (gap: number) => [`${n(gap)} fra rekorden.`, "Tæt på. Én gang til?"],
    misses: (x: number) => `Fejl (${x})`,
    missesNote: "kommer med i dagens repetition",
    again: "Igen",
    home: "Til forsiden",
  },
  calibrate: {
    enough: "Du har nok til at komme i gang. Stop, når du vil: du kan altid fortsætte kalibreringen senere.",
    title: "Hvilke kan du læse?",
    body: "Tryk på dem, hvor du kender betydningen og mindst én læsning. Vær ærlig: om 3–4 uger skal du selv skrive læsningen.",
    picked: (x: number, total: number) => `${n(x)} valgt · ${n(total)} kalibreret indtil nu`,
    next: "Næste 25",
    stop: "Gem og stop",
    done: "Du er igennem alle 2.136. Imponerende, eller også var du ikke ærlig.",
  },
  kanji: {
    parts: "Byggesten",
    useHint: "Brug som start på en huskeregel",
    allLevels: "Alle",
    allStages: "Alle stadier",
    search: "Kanji, læsning eller betydning",
    results: (x: number) => `${n(x)} kanji`,
    none: "Ingen kanji passer. Prøv romaji, kana eller engelsk.",
    stage: "Stadie",
    stages: ["Ikke set", "I gang", "Ung", "Moden"] as readonly string[],
    next: "Næste",
    inDays: (d: number) => (d <= 0 ? "i dag" : `om ${n(d)} d`),
    lapses: "Fejl",
    words: "Ord",
    notSeen: "ikke set",
    mnemonic: "HUSKEREGEL",
    mnemonicEmpty: "Ingen huskeregel endnu. Skriv din egen; de virker bedst.",
    edit: "Rediger",
    save: "Gem",
    cancel: "Fortryd",
    strokes: "Stregrækkefølge",
    queue: "Sæt i kø",
    queued: "I køen",
    leech: "Igle: du har fejlet denne 8+ gange. En huskeregel hjælper.",
  },
  kana: {
    sections: { basic: "Grundtegn", dakuten: "Dakuten og handakuten", yoon: "Sammensatte lyde (yōon)", extended: "Udvidede, til låneord" } as Record<string, string>,
    count: (started: number, total: number) => `${n(started)}/${n(total)}`,
    readyTitle: "Klar til de første kanji",
    readySub: "Alle hiragana er i gang. Kanji læses i ord, og ordene bruger hiragana, så du har det, du skal bruge. Kana-repetitionerne fortsætter ved siden af.",
    readyGo: "Start med kanji",
    tapHint: "Tryk på et tegn for at høre det og se, hvordan det går.",
    lookalikes: "Forveksles med",
    sounds: (r: string) => `udtales ${r}`,
    close: "Luk",
    solid: "sidder fast",
    title: "Kana",
    intro: "Hiragana og katakana, med samme repetition som kanji. Nye kana får lette svarmuligheder; forvekslingerne (シ/ツ, ソ/ン) kommer, når de sidder fast.",
    hira: "Hiragana",
    kata: "Katakana",
    progress: (started: number, total: number, solid: number) => `${n(started)} af ${n(total)} i gang · ${n(solid)} sidder fast`,
    due: (x: number) => (x ? `${n(x)} til repetition i dag` : "Intet til repetition i dag"),
    practise: "Øv",
    know: "Jeg kan dem allerede",
    knowConfirm: (script: string) => `Markér alle ${script} som kendt? De bliver tjekket med indtastning om 3–4 uger, så vær ærlig.`,
    knowYes: "Ja, markér dem",
    knowNo: "Fortryd",
    marked: (x: number) => `${n(x)} kana markeret som kendt.`,
    readQ: "Hvordan udtales den?",
    pickQ: "Hvilken kana er det?",
    typeQ: "Skriv udtalen (romaji)",
    readLabel: "Læs",
    pickLabel: "Find kanaen",
    typeLabel: "Skriv",
    newKana: "Ny kana",
    isRead: (k: string, r: string) => `${k} udtales ${r}.`,
    mixup: (a: string, ar: string, ac: string | undefined, b: string, br: string, bc: string | undefined) =>
      `${a} (${ar}) og ${b} (${br}) forveksles tit.${ac && bc ? ` ${a}: ${ac}. ${b}: ${bc}.` : " Se på stregernes retning."}`,
    /** Kana sit in a grid: the consonant gives the row, the vowel the column. Say which one slipped. */
    picked: (p: string, pr: string, k: string, kr: string, sameRow: boolean, sameVowel: boolean) =>
      sameRow ? `${k} og ${p} er i samme række, men har forskellig vokal: ${k} er ${kr}, ${p} er ${pr}.`
      : sameVowel ? `${k} og ${p} har samme vokal, men står i forskellige rækker (konsonanter): ${k} er ${kr}, ${p} er ${pr}.`
      : `Du valgte ${p}, som er ${pr}. Den rigtige er ${k}: ${kr}.`,
    placeholder: "fx shi",
    done: "Alle kana er i gang. Nu er det repetition, der tæller.",
    chart: "Oversigt",
  },
  vocab: {
    search: "Ord, læsning eller betydning",
    results: (x: number) => `${n(x)} ord`,
    noMatch: "Ingen ord passer. Prøv romaji, kana eller engelsk.",
    status: { all: "Alle", active: "I gang", ready: "Klar", locked: "Låst", learning: "I gang", young: "Ung", mature: "Moden" } as Record<string, string>,
    level: (l: number | null) => (l ? `N${l}` : "Uden niveau"),
    allLevels: "Alle niveauer",
    levels: "Niveauer",
    levelLine: (started: number, unlocked: number, total: number) => `${n(started)} i gang · ${n(unlocked)} låst op · ${n(total)} ord`,
    lockedBy: "Låses op, når du kender ",
    kanjiIn: "Kanji i ordet",
    notLearned: "ikke lært endnu",
    alsoRead: "Læses også",
    unlockedOf: (u: number, total: number) => `${n(u)} af ${n(total)} ord låst op`,
    title: "Ordforråd",
    intro: "Et ord bliver et kort, når du kender alle dets kanji: de letteste og mest almindelige først. Ordforrådet vokser altså ud af det, du allerede kan læse.",
    progress: (started: number, unlocked: number, total: number) => `${n(started)} i gang · ${n(unlocked)} låst op af ${n(total)}`,
    due: (x: number) => (x ? `${n(x)} til repetition i dag` : "Intet til repetition i dag"),
    none: "Ingen ord er låst op endnu. Lær eller kalibrér nogle kanji først.",
    next: "Næste ord",
    practise: "Øv",
    meaningQ: "Hvad betyder det?",
    readQ: "Hvordan læses det?",
    typeQ: "Skriv læsningen (romaji eller kana)",
    spellQ: "Hvordan staves det?",
    meaningLabel: "Betydning",
    readLabel: "Læsning",
    typeLabel: "Skriv",
    spellLabel: "Stavning",
    newWord: "Nyt ord",
    means: (w: string, g: string) => `${w} betyder "${g}".`,
    spelled: (w: string, r: string) => `${r} staves ${w}.`,
  },
  stats: {
    thisWeek: "Denne uge",
    started: "I gang",
    ofTotal: (x: number) => `af ${n(x)}`,
    minutes: (x: number) => `${n(x)} min`,
    reviewsN: (x: number) => (x === 1 ? "1 svar" : `${n(x)} svar`),
    calendar: "Aktivitet, et halvt år",
    activeDays: (a: number, d: number, total: number) => `${n(a)} af ${n(d)} dage · ${n(total)} svar`,
    today: "i dag",
    last30: "De sidste 30 dage",
    bestDay: (day: string, x: number) => `bedste dag ${day}: ${n(x)}`,
    right: "rigtige",
    wrong: "forkerte",
    coming: "Kommende repetitioner",
    comingSum: (today: number, tomorrow: number, total: number) => `i dag ${n(today)} · i morgen ${n(tomorrow)} · 14 dage ${n(total)}`,
    weekly: "Træfsikkerhed uge for uge",
    weeks12: "12 uger",
    growth: "Vækst",
    growthSum: (x: number) => `+${n(x)} på 90 dage`,
    matureN: (x: number) => `${n(x)} modne`,
    byKind: "Pr. øvelsestype",
    days90: "90 dage",
    kindNames: { flash: "Flashcard", "kana-read": "Kana: læs", "kana-pick": "Kana: find", "kana-type": "Kana: skriv", "kana-listen": "Kana: lyt", "word-meaning": "Ord: betydning", "word-read": "Ord: læsning", "word-type": "Ord: skriv", "word-spell": "Ord: stavning", "word-listen": "Ord: lyt" } as Record<string, string>,
    none: "Ingen at vise endnu.",
    title: "Statistik",
    perDay: "Repetitioner, 14 dage",
    retention: "Træfsikkerhed, 30 dage",
    streak: "Stime",
    stages: "Stadier",
    leeches: "Igler",
    leechesNone: "Ingen igler. Endnu.",
    weakest: "Svageste lige nu",
    weakestNone: "Lær nogle kanji først.",
  },
  settings: {
    title: "Indstillinger",
    reviews: "Repetitioner",
    reviewsFew: "Færre",
    reviewsNormal: "Normal",
    reviewsMany: "Flere",
    reviewsHelp: (r: number) => `Kortene planlægges, så du husker ca. ${Math.round(r * 100)} % af dem, når de kommer igen. Flere betyder kortere mellemrum og flere repetitioner hver dag; skiftet gælder med det samme for alle kort.`,
    name: "Dit navn",
    namePlaceholder: "Valgfrit, til hilsenen på forsiden",
    perDay: "Nye kanji pr. dag",
    style: "Repetitioner som",
    quiz: "Blandet quiz",
    flash: "Flashcards",
    importTitle: "Importér fra prototypen",
    importHelp: "Indsæt JSON fra den gamle Kanjiskole (eller vælg filen). Kort, rekord og indstillinger flyttes over; at importere to gange ændrer intet.",
    importPick: "Vælg fil",
    importRun: "Importér",
    imported: (x: number, skipped: number) => `${n(x)} kort importeret${skipped ? `, ${n(skipped)} sprunget over` : ""}.`,
    importFailed: "Det var ikke en Kanjiskole-eksport.",
    exportTitle: "Eksportér alt",
    exportHelp: "Hele din historik som JSON. Du er aldrig låst inde.",
    exportRun: "Eksportér",
    about: "Om appen og licenser",
    language: "Sprog",
    languages: { da: "Dansk", en: "English" },
    close: "Luk",
  },
};

export type Strings = typeof da;
