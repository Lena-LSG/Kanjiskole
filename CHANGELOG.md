# Changelog

All notable changes. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions
follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Security
- cross-spawn 7.1.2 (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh; Windows-only, build tooling) and ws 7.5.14 / 8.23.1
  (GHSA-37g9-w4hg-h9qr; the dev server and Metro, not the app). Security fixes now skip the two-week wait.

## [1.1.0] - 2026-11-30

Explanations that explain, more practice, new statistics, and updates that never lose data.

### Added
- **"Why?" says why.** Every reading is labelled on or kun, with the rule that decides it (kanji together without
  hiragana take on readings; okurigana marks a kun word; a kanji alone takes its kun reading; native compounds are
  the exception). A wrong reading names a word where *your* reading is right (国 くに) and one with the right reading
  (外国 がいこく). Rendaku explains the voicing and when it doesn't happen (Lyman's law, on readings); the small っ
  says which reading shrinks before which sound; long vowels and small kana are tied to their kanji; whole-word
  readings (今日, 大人) are named as such.
- Look-alike kanji say which component differs and what it means (待 has 彳 step, 侍 has 亻 person), with a word for
  each. A wrong word in vocabulary names the word you picked and the kanji the two share.
- Look-alike kana say what tells them apart (シ: dots on the left, stroke rising; ツ: dots on top, stroke falling);
  other kana slips say whether the row or the vowel was off.
- **Welcome screen** on first launch: language, an optional name, and where to start (brand new → kana, knows kana →
  N5, reads some kanji → calibration). Calibration says when you have enough to start.
- **"Ready for your first kanji"** on the kana screen once every hiragana is under way.
- **Words unlocked**: the end of a session (and each calibration batch) shows the words you can now read.
- **Building blocks** for new kanji (氵 water + 口 mouth + 厶 private → 治): on the introduction, after answers while a
  kanji is new or missed, and as a starting point for your own mnemonic on the kanji page.

- **More practice for what you've learned**: a *Reviews* setting (fewer / normal / more: FSRS aiming at 85, 90 or 95%
  recall), and *Practise 10 old* in every track once the day's work is done: the cards you're closest to forgetting,
  even though they aren't due yet.
- **A learning step for new cards**: after the first right answer, a new card comes back once more later in the same
  session before FSRS takes over.

- **New statistics** per track: headline numbers that count up (accuracy ring, streak, minutes this week, cards
  started), a half-year activity calendar, the last 30 days (right and wrong), reviews coming up over the next two
  weeks, accuracy week by week, growth over 90 days, JLPT levels for kanji, and accuracy by exercise type. Bars grow
  in and numbers count up; with reduced motion switched on in the system they simply appear.

### Changed
- **Updates never lose data.** Reading storage is tolerant (a damaged row or an event from a newer version is
  skipped, kept, and never empties the app), the schema is versioned with additive-only migrations tested on real
  SQLite, the web asks the browser to keep its data, and a CI check refuses a release that changes the package id,
  the database name or the signing setup, or whose versionCode doesn't rise.
- **Sessions are shuffled**: reviews come in random order (cards learned together fall due together and came back in
  the order you learned them), new cards are spread among them, and a new card's quiz and a missed card come back
  after a random two to five cards, so the order can't be learned instead of the cards. The progress bar counts the
  extra answers.

### Fixed
- "1 nye kanji" now reads "1 nyt kanji".

## [1.0.0] - 2026-11-13

The first release: a complete reading trainer for kanji, kana and vocabulary on Android and the web.

### Added
- **Kanji**: calibration, daily sessions with FSRS scheduling, i+1 prompt words, JLPT N5 → N1 curriculum with
  components first, five exercise types with distractors that are realistic mistakes, "Hvorfor?" explanations on
  every answer, kanji pages with readings, words, stroke order and mnemonics, the progress map, Lyntest.
- **Kana**: hiragana and katakana sessions, the full chart coloured by stage with a detail sheet per character,
  look-alike drills, listening, "I already know these" calibration.
- **Vocabulary**: words unlock when their kanji are known; progress by JLPT level; the full list with search and
  status/level filters; a page per word with furigana, sound and its kanji.
- **Audio**: Kanji alive native-speaker recordings for 4,497 words, cached for offline use, and the device's
  Japanese voice for everything else.
- Five extra new cards beyond the daily allowance in every track.
- Statistics per track: accuracy, streak, reviews per day, stages, weakest cards, leeches.
- Danish and English UI; import from the prototype; JSON export.
- About screen with credits and the licence of every open-source package inside the app.

### Security
- Reviewed twice (`docs/SECURITY-REVIEW.md`, S1–S19): only the INTERNET permission, a strict web CSP, lifecycle
  scripts disabled, pinned actions, audit exceptions that expire, measured third-party notices.

### Licence
- Kanjiskole's code is GPL-3.0-only. Data under CC BY-SA 4.0 / 3.0 and CC BY 4.0 as credited in `CREDITS.md`.

[1.1.0]: https://github.com/Lena-LSG/Kanjiskole/releases/tag/v1.1.0
[1.0.0]: https://github.com/Lena-LSG/Kanjiskole/releases/tag/v1.0.0
