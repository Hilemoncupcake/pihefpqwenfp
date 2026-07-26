# Claude Code Brief — VocabAbitur 2.0

**How to use this file.** Open Claude Code in the `VocabAbitur` folder. Paste
**Block 0 (Context)** together with **exactly one phase**. Test on the iPhone,
then move on. Never paste several phases at once — you want a working app after
every single step.

Phase 1 is a prerequisite for phases 2-7 and 9. Phases 0 and 8 are independent
and can be done at any time.

**If you only do four: Phase 1 → Phase 3 → Phase 4, and Phase 8 early on.**

Nothing in this brief has been implemented yet. Everything described below is
still to be built.

Companion files:

- `KONZEPT.md` — the reasoning and the research behind all of this (German)
- `VOCAB-ADDITIONS.md` — the upgrade word list and essay phrases used by
  Phase 0 and Phase 4

---

## BLOCK 0 — Context (always include this)

```
PROJECT

VocabAbitur is a personal English vocabulary trainer for a German student who is
already at C1 and is preparing for the Bavarian G9 Abitur 2027 (both written and
oral components). Roughly 75% of the vocabulary targets general eloquence in
everyday English, 25% covers Abitur exam topics.
Typical usage: 5-15 minutes daily, occasionally a longer session at the weekend.

THE ACTUAL PROBLEM TO SOLVE

The learner is not short of vocabulary knowledge. The complaint is: "I always
end up using the same simple words." At C1, the bottleneck is no longer knowing
words — it is that under time pressure the brain reaches for `big`, `important`,
`show`, `a lot of`, because those are the fastest routes to a finished sentence.

Two consequences for every design decision in this project:

1. Teaching rarer words does NOT fix this. What fixes it is building a precise
   alternative right next to the default word, and drilling the SWAP until the
   upgrade becomes the reflex. Phase 4 is where this happens and it is the
   centre of gravity of the whole project.
2. Precision beats sophistication. A misused fancy word costs more marks than a
   plain correct one. Every exercise must train WHICH alternative fits, not
   just that a fancier one exists.

The goal skill is written eloquence — essays, analyses, comment tasks — with the
oral exam as a secondary beneficiary. Do not build the app around speaking.
There is no audio recording anywhere in this app. Text-to-speech OUTPUT is a
small nice-to-have (Phase 2), not an organising principle.

ARCHITECTURE — this is a PWA, not a native app

- Vanilla HTML/CSS/JS. No frameworks, no build step, no npm, no external CDNs.
- IndexedDB for all storage (js/db.js). Fully on-device, no server, no account.
- Service worker (sw.js) caches everything -> works offline.
- Hosted on GitHub Pages (free), installed via Safari "Add to Home Screen".
- Reminders: no push notifications (iOS PWAs cannot do them reliably here).
  Instead a one-time iOS Shortcuts automation that opens the app at a set time.
  The setup guide already lives in the Settings screen.

CURRENT FILE STRUCTURE

VocabAbitur/
├─ index.html            # shell + tab bar, loads every script with <script>
├─ manifest.json, sw.js  # PWA
├─ css/style.css         # all styles, light/dark, animations
├─ js/
│  ├─ db.js              # IndexedDB wrapper (DB object, version 1)
│  ├─ sm2.js             # spaced repetition
│  ├─ quiz.js            # quiz generation
│  ├─ session.js         # daily session state machine
│  ├─ app.js             # init + tab routing
│  ├─ data/vocabulary.js # VOCABULARY_DATA.words[]
│  └─ ui/                # today, library, progress, settings, onboarding,
│                          flashcard, quizQuestion, components
└─ icons/

KEY OBJECTS AND FIELDS

- VOCABULARY_DATA.words[]: id, term, definition, exampleSentence, categoryKey,
  difficulty, partOfSpeech, synonyms[], germanHint
- CATEGORIES (js/ui/components.js): currently 11 keys — eloquent, argumentation,
  academic, descriptive, idiomatic, abstract, conversational, politics, society,
  global, literature
- DB stores: words, progress, stats, settings
- progress record: wordId, categoryKey, easeFactor, interval, repetitions,
  nextReviewDate, isNew, isLearned, isFavorite, lastSeenDate, totalReviews,
  correctReviews
- settings record: id, dailyNewWordCount, showGermanHints, hasCompletedOnboarding
- SM2.review(quality, repetitions, easeFactor, interval)
- SM2.qualityFromAnswer(correct, responseTimeMs) — wrong=1, slow(>5s)=3, fast=5
- QuizGenerator.TYPES = ['definition', 'word', 'context'] — all multiple choice
- SessionManager phases: ready -> flashcards -> review-quiz -> new-quiz -> complete

VERIFIED CURRENT STATE (checked directly — do not assume otherwise)

- js/data/vocabulary.js contains 788 complete word entries across 11 categories.
  It is NOT a 33-word starter set. The original plan called for 960 words across
  12 categories, so roughly 172 words and one category are missing. Phase 0
  handles this.
- Nothing from this brief has been built yet. There is no speech module, no
  stages module, no answer checking, no backup. The app is in its original
  state as described above.

HARD CONSTRAINTS — do not violate

1. Free to build, host and run. No paid accounts, no paid services. The single
   exception is Phase 10, which is explicitly optional and off by default.
2. No build step, no npm packages, no external CDNs. Vanilla stays vanilla.
3. The app must work fully offline. Network access only in the backup module
   (Phase 8) and the optional AI module (Phase 10), and both must fail silently.
4. New file => add a <script> tag in index.html in the correct load order
   (data -> db -> logic -> ui -> app.js last), AND add it to the ASSETS array in
   sw.js, AND bump CACHE_NAME (v1 -> v2 -> ...). If you skip the bump, the
   iPhone keeps serving the cached old version and the change appears to have
   done nothing at all.
5. Never lose user data. Any schema change needs a migration in
   db.js onupgradeneeded that preserves existing progress, streaks and
   favourites.
6. Every new vocabulary field is OPTIONAL. If the data is missing for a word,
   the exercise type that needs it is simply not generated for that word.
   Never crash, never render an empty question.
7. Mobile first: usable one-handed in Safari on an iPhone, including with the
   on-screen keyboard open.
8. UI language is English. Code comments in English.
9. The learner is C1. Distractors must be genuinely plausible — same part of
   speech, similar register, semantically close. Obvious throwaway options make
   the exercise worthless.

WORKING STYLE

Complete one phase fully, then stop and tell me what to test. If something in
this brief conflicts with what you find in the code, say so rather than guessing.
```

---

## PHASE 0 — Audit and complete the vocabulary

```
PHASE 0. Independent of the other phases, but do the audit early.

Goal: know exactly what vocabulary exists, fix what is broken, and close the gap
to the intended 960 words across 12 categories.

1. Audit. Write a throwaway Node script (tools/audit.js) reporting:
   - total word count and count per categoryKey
   - duplicate terms
   - entries with missing or empty required fields (term, definition,
     exampleSentence, categoryKey, partOfSpeech)
   - entries where exampleSentence does not actually contain term — this breaks
     the fill-in-the-blank type, which does a word-boundary replace
   - distribution of difficulty and partOfSpeech
   Print the report. Change nothing yet.

2. Fix whatever the audit found. If exampleSentence does not contain term,
   rewrite the sentence rather than dropping the word.

3. The 12th category is 'phrasing' — "Essay Craft & Phrasing". Add it to
   CATEGORIES in js/ui/components.js with its own colour variable in
   css/style.css, following the existing --cat-* pattern.
   These entries are multi-word phrases: term is the phrase, partOfSpeech is
   'phrase'. Verify that the library, flashcards and all quiz types render
   multi-word terms correctly — several of them do word-boundary regex
   replacements that were written with single words in mind.

4. Import the content of VOCAB-ADDITIONS.md into js/data/vocabulary.js:
   - Part A (upgrade clusters): each alternative becomes a word entry with
     plainAlternative = the cluster headword, register = as noted, and the
     usage note stored in a new optional field usageNote. Assign categoryKey
     by meaning (most fit 'eloquent', 'academic' or 'argumentation').
   - Part B (essay phrases): entries in the new 'phrasing' category.
   Work in batches of 25, appending in the existing format and id scheme.
   Re-run the audit after each batch. Do not rewrite existing entries.

5. Report the new totals. If we are still short of 960, propose the remaining
   words but do not add them until I have seen the list.
```

---

## PHASE 1 — Foundation: mastery stages, migration, anti-repetition

```
PHASE 1 of 10.

Goal: every word gets a productive mastery stage. From now on the exercise type
is chosen by that stage rather than at random. Almost nothing is visible yet —
this is the rail everything else runs on.

Why: all three current quiz types are multiple choice, so the app only trains
recognition. Research on receptive vs productive vocabulary knowledge
(Webb 2005, 2009) shows recognition does not transfer to active use on its own.
Staging forces each word through progressively more productive retrieval.

1. DB migration to version 2 (js/db.js)
   - version: 2. onupgradeneeded must migrate 1 -> 2 WITHOUT data loss: add the
     new fields to every existing progress record.
   - New fields on each progress record:
       stage: 1                 // 1 = recognise, 2 = retrieve, 3 = use
       stageStreak: 0           // consecutive correct answers at current stage
       lastQuestionType: null
       recentQuestionTypes: []  // last 3, for variety
       personalSentence: null   // the learner's own example (Phase 5)
       personalSentenceDate: null
       sightings: 0             // Phase 6
       lastSightingDate: null
       missionUses: 0           // Phase 6
       typedCorrect: 0          // correct answers on productive types
       typedTotal: 0
       upgradeCorrect: 0        // Phase 4
       upgradeTotal: 0
   - Create two more object stores now, so no second migration is needed later:
       writings   keyPath 'id'
       missions   keyPath 'date'
   - Update importVocabulary() and resetAllProgress() to set the new defaults.
   - Add a DEFAULT_SETTINGS object to the DB module and make getSettings() merge
     any missing keys into an existing settings record before returning it.
     Every later phase adds settings; without this, existing users end up with
     undefined values. Do this now, once.

2. New module js/stages.js
   const Stages = {
     THRESHOLD: 2,
     update(progress, correct, questionStage) { ... }
   }
   Rules:
   - Correct at the current stage -> stageStreak++. When stageStreak reaches
     THRESHOLD and stage < 3 -> stage++, stageStreak = 0.
   - Wrong -> stageStreak = 0. If it was a stage 2 or 3 question, drop stage by
     1 (minimum 1).
   - A word with isNew = true always starts at stage 1.

3. Rework js/quiz.js
   - Replace the fixed TYPES array with a type registry:
       TYPE_REGISTRY = [
         { id:'definition', stage:1, inputMode:'choice',
           canBuild(word, all) {...}, build(word, all, ctx) {...} },
         { id:'word',    stage:1, inputMode:'choice', ... },
         { id:'context', stage:1, inputMode:'choice', ... },
       ]
     Port the three existing types into this shape with identical behaviour.
     Every later phase only ADDS entries here. This is the single extension
     point — keep it clean.
   - generate(targetWordId, allWords, progress) now selects like this:
       a) candidates = types where type.stage === progress.stage
          and canBuild(word) === true
       b) if empty, fall back to the next lower stage
       c) filter out types listed in progress.recentQuestionTypes, unless that
          would leave nothing
       d) pick randomly from what remains
   - Every returned question object also carries: typeId, stage, inputMode.
   - _getDistractors: shuffle properly. It currently takes same-category words
     deterministically, so the same three distractors keep reappearing. Instead
     draw roughly 2 from same category + same part of speech, 1 from same part
     of speech in other categories, top up from the rest, all randomised.
     Same part of speech is mandatory — at C1 the distractors must stay hard.

4. Update js/session.js
   - Pass progress into QuizGenerator.generate().
   - In answerQuestion(): call Stages.update() and persist stage, stageStreak,
     lastQuestionType and recentQuestionTypes (capped at 3) via
     DB.updateProgress().
   - INTERLEAVING: in startReviewPhase() and startNewWordsQuiz(), reorder the
     word list so two words of the same categoryKey are never adjacent where
     avoidable. Interleaving is a documented desirable difficulty and it also
     makes sessions feel less repetitive.

5. js/ui/progress.js
   - New "Mastery" section: three bars showing how many words sit at stage 1 / 2
     / 3, labelled "Recognise", "Retrieve", "Use".

When done, tell me how to verify my existing progress survived the migration.
```

---

## PHASE 2 — Variety in recognition (plus optional audio)

```
PHASE 2 of 10. Requires Phase 1.

Goal: stage 1 stops being three near-identical multiple-choice formats. Small
phase, immediately noticeable.

1. Three new stage-1 types in TYPE_REGISTRY, all inputMode 'choice'
   - 'odd-one-out'
     canBuild: word.synonyms.length >= 2
     Show 4 words: the target + 2 of its synonyms + 1 word from a different
     categoryKey with the same partOfSpeech. "Which word does NOT belong?"
     In the feedback ALWAYS explain the grouping, e.g. "ubiquitous, omnipresent
     and pervasive all mean 'found everywhere'." Without that, this type teaches
     nothing.
   - 'synonym'
     canBuild: word.synonyms.length >= 1
     "Which word is closest in meaning to <term>?" Correct = a synonym.
     Distractors must share the part of speech.
   - 'de-en-choice'
     canBuild: !!word.germanHint
     German hint as prompt, four English options. Trains the productive
     retrieval direction while still offering support.
     NOTE: generate this type even when settings.showGermanHints is false —
     that setting controls hints on flashcards only. Make this clear in the
     settings label.

2. Text-to-speech — a small extra, not a headline feature
   Build js/speech.js exposing:
     Speech.supported()
     Speech.init(settings) / Speech.applySettings(settings)
     Speech.speak(text, { rate, onend })
     Speech.cancel() / Speech.isSpeaking()
     Speech.getEnglishVoices() / Speech.onVoicesReady(cb)
     Speech.button(text, opts) -> HTML string for a speaker button
     Speech.bind(rootElement) -> wires every [data-speak] button inside

   iOS Safari is unreliable here, so handle all of the following:
   a) getVoices() is often empty on the first call. Listen for voiceschanged,
      cache the list, and poll a few times as a backup. If nothing ever arrives,
      speak without an explicit voice and only set lang = 'en-GB'. Never assume
      a specific voice exists.
   b) The very first utterance must come from a real user gesture, or nothing
      happens. Unlock on the first tap anywhere in the app with a silent
      utterance. Never speak automatically on page load.
   c) Known iOS bug: if Safari is backgrounded mid-utterance the engine stays
      dead afterwards. Call speechSynthesis.cancel() on visibilitychange to
      'hidden' and on pagehide.
   d) Always cancel() before a new speak(), or utterances queue up.
   e) Add a pause/resume watchdog for longer utterances, which can stall.
   Prefer an en-GB voice when the list is available.

   Wiring:
   - Speech.init(settings) in app.js after getSettings().
   - Speaker button on the flashcard next to the term, and next to the example
     sentence at rate 0.8. Call Speech.bind() after setting innerHTML. The card
     flips on click, so the button handler must stopPropagation — verify the
     flip does not fire.
   - Speaker button in wordDetail() in components.js; bind after the modal is
     inserted.
   - Leave wordRow() alone; the rows are already tap-to-open.
   - New "Audio" section in settings.js: toggle "Read the word aloud after each
     answer" (autoSpeak, default off), speed select Slow 0.7 / Normal 0.9 /
     Natural 1.05 (speechRate), and a "Test voice" button.
     A voice select populated from getEnglishVoices() — but if the list is empty
     (common on iOS) HIDE the select and show one line of help instead: "Your
     device chooses the voice. For a better one, install an Enhanced English
     voice under Settings > Accessibility > Spoken Content > Voices."
     Hide the whole Audio section if Speech.supported() is false.
   - CSS: .speak-btn as a circular icon button using a --speak-size custom
     property, colour var(--text-secondary), active state var(--accent), a
     subtle pulse for .speaking, touch target at least 44x44px, correct in both
     light and dark mode.

   Be realistic about this: the built-in iOS voices are intelligible but
   robotic. This is a convenience for checking pronunciation, nothing more.
   Do not build any exercise type that depends on audio.
```

---

## PHASE 3 — Productive typing

```
PHASE 3 of 10. Requires Phase 1. Together with Phase 4, this is the core.

Goal: stop clicking one of four, start producing the word from memory.
Productive retrieval builds productive knowledge; receptive retrieval does not
(Webb 2005). This is what turns "I recognise it" into "I can use it".

1. New input mode in the quiz UI
   - QuizQuestionUI (js/ui/quizQuestion.js) must render two modes:
     inputMode 'choice' (as now) and inputMode 'type'.
   - 'type' renders a single text input plus a Check button; Enter submits.
   - The input needs autocapitalize="off" autocorrect="off" spellcheck="false"
     autocomplete="off" inputmode="text" — otherwise iOS silently rewrites the
     answer and the exercise is worthless.
   - Do NOT autofocus on render (the keyboard should not jump up unasked), but
     tapping the field focuses it.
   - The Check button must stay visible above the on-screen keyboard. Test this
     on a real iPhone, not only in a desktop browser.

2. New module js/answerCheck.js
   const AnswerCheck = {
     normalise(s),          // trim, lowercase, collapse spaces, strip accents
     levenshtein(a, b),
     check(input, expected, alternatives = [])
       -> { verdict: 'exact' | 'typo' | 'wrong', matched }
   }
   Rules:
   - exact match after normalise -> 'exact'
   - Levenshtein distance 1 on words of 5+ characters -> 'typo'
   - match against alternatives (synonyms, US/UK spellings) -> 'exact'
   - otherwise 'wrong'

3. Extend js/sm2.js
   qualityFromAnswer(correct, responseTimeMs, opts = {})
   - opts.verdict === 'typo' -> quality 4
   - opts.hintsUsed > 0 -> reduce quality by hintsUsed, floor 3
   - opts.productive === true and exact -> quality 5 regardless of time
     (response time is meaningless when the answer has to be typed)
   - multiple choice: unchanged behaviour
   The existing two-argument signature must keep working.

4. Three new stage-2 types, all inputMode 'type'
   - 'cloze-type'
     canBuild: !!word.exampleSentence
     Example sentence with a gap, type the word. If a personalSentence exists
     (Phase 5), use that instead.
     GRADED HINTS: after 10s show the first letter, after 20s the first two,
     after 35s the first three plus the word length as underscores. Each hint
     level counts as hintsUsed and lowers the SM-2 quality. A "Show hint" button
     does the same on demand.
   - 'de-en-type'
     canBuild: !!word.germanHint
     German hint as prompt, type the English word. Same graded hints.
   - 'word-form'
     canBuild: word.wordForms && Object.keys(word.wordForms).length > 0
     "Give the NOUN form of 'ubiquitous'" -> expects word.wordForms.noun.
     Silently skipped until Phase 9 supplies the data.

5. Feedback on typed answers
   - 'exact': green, "Correct".
   - 'typo': amber, "Almost — watch the spelling: <b>ubiquitous</b>".
     Counts as correct.
   - 'wrong': red, show the correct answer large AND the full example sentence
     with the word highlighted underneath. The moment right after a failed
     retrieval is when the correct answer sticks best — do not waste it.
   - After a 'wrong', require the word to be typed once correctly before
     continuing. Short, and it works.

6. Track typedCorrect / typedTotal on each progress record and surface it in
   js/ui/progress.js as "Productive accuracy", next to the existing accuracy.
   Seeing those two numbers diverge is the point.
```

---

## PHASE 4 — The Upgrade Engine

```
PHASE 4 of 10. Requires Phase 1; much better after Phase 3.

THIS IS THE CENTRE OF THE PROJECT. Read the intro in VOCAB-ADDITIONS.md first.

Goal: fix the actual complaint — "I always use the same simple words." The
learner does not need more words, they need the upgrade to fire automatically
instead of the default word. So we train the SWAP directly, in both directions,
until it becomes the reflex.

Design principle throughout: the skill being trained is CHOOSING THE RIGHT
alternative, not knowing that a fancier one exists. Every distractor is itself a
sophisticated word. Picking the fanciest option must never be a winning
strategy. Getting this wrong makes the whole phase counterproductive.

1. Data model
   New optional fields (populate from VOCAB-ADDITIONS.md in Phase 0):
     plainAlternative: "big"          // the default word this upgrades
     register: "formal" | "neutral-formal" | "neutral" | "informal"
     usageNote: "amount or degree, not physical size"
   Words sharing a plainAlternative form an "upgrade cluster". Build a lookup
   of clusters once at startup — several exercises need siblings from the same
   cluster, and they make the best distractors precisely because they are close.

2. 'upgrade-choice' — stage 1, inputMode 'choice'
   canBuild: !!word.plainAlternative && !!word.exampleSentence
   Show the example sentence with the target word replaced by its
   plainAlternative and highlighted:
     "The reform had a <mark>big</mark> impact on rural communities."
   "Choose the most precise upgrade."
   Options: the correct word plus 3 siblings from the SAME cluster where
   possible, otherwise same-register words of the same part of speech.
   Feedback must always show the usageNote of the correct answer AND explain
   why the nearest wrong option does not fit here. That explanation is the
   whole lesson.

3. 'upgrade-type' — stage 2, inputMode 'type'
   Same prompt, no options. Type the upgrade.
   Accept any sibling from the same cluster that genuinely fits — check against
   the cluster list, not just the one target word. Mark a correct-but-different
   sibling as right, then show: "Also good. The entry we had in mind was X,
   because <usageNote>." Rejecting a valid answer here would be actively
   harmful.
   Graded hints as in Phase 3.

4. 'register-check' — stage 2, inputMode 'choice'
   canBuild: cluster has 3+ members with differing register or usageNote
   Give a short context with a register cue:
     "In a formal essay on economic policy: 'The measure produced a ___ rise in
      unemployment.'"
   Four cluster siblings, only one of which fits that context. This is the
   discrimination exercise — the hardest and most valuable type in the app.

5. 'phrase-slot' — stage 2, inputMode 'choice'
   canBuild: word.categoryKey === 'phrasing'
   Give two sentences with a logical relationship and ask for the phrase that
   joins them correctly. Distractors are phrases with the WRONG discourse
   function (adding instead of conceding, etc.). Trains what the phrase DOES,
   which is what actually goes wrong in essays.

6. "Upgrade Radar" — a small tool tab, not an exercise
   A textarea where the learner pastes a paragraph of their own writing. On
   submit, the app scans for any word that appears as a plainAlternative in the
   vocabulary and highlights it, listing the available upgrades with their usage
   notes underneath.
   - Purely local string matching, no AI, no network.
   - Word boundaries, case-insensitive, tolerate simple inflections.
   - Do not auto-rewrite anything and do not score the text. It points, the
     learner decides.
   - Any word actually swapped can be marked "used", feeding the same counter as
     Phase 6 missions.
   This is the bridge between the app and real essays, and it is the single most
   direct answer to the complaint. Keep it simple; it is a highlighter, not a
   grammar checker.

7. Track upgradeCorrect / upgradeTotal per word and add an "Upgrade accuracy"
   figure to js/ui/progress.js.
```

---

## PHASE 5 — Free written production

```
PHASE 5 of 10. Requires Phase 3.

Goal: the highest level of engagement with a word — using it in a
self-generated sentence. Laufer & Hulstijn (2001) compared reading vs gap-fill
vs writing a composition with the target words; retention was far highest for
the composition. Generating beats selecting.

Written only. No speaking prompts, no recording.

1. New type 'produce-sentence' — stage 3, inputMode 'write'
   - Prompt: "Write one sentence using <b>exacerbate</b> — topic: <b>climate
     policy</b>."
   - Topics come from a fixed list in js/data/topics.js (14-16 Abitur-typical
     topics: social media, climate policy, migration, education, artificial
     intelligence, freedom of speech, inequality, globalisation, democracy,
     identity, work and automation, youth culture, literature, tradition vs
     progress, privacy, surveillance).
     Rotating the topic per encounter is deliberate — same word, varying
     context is one of the documented desirable difficulties.
   - Textarea at least 4 rows, no character limit.

2. Automatic pre-check — js/writeCheck.js
     check(text, word) -> { ok, issues[] }
   - Does term (or one of its wordForms) appear? Word boundaries,
     case-insensitive, tolerate -s -ed -ing -ly -ness endings.
   - At least 6 words?
   - Not near-identical to word.exampleSentence? Levenshtein similarity above
     85% -> "That's the example sentence — write your own."
   - Starts with a capital, ends with punctuation? (hint only)
   Issues are shown as hints and do not block. The one exception is the
   copied-example case: disable Continue there.

3. Model answer and self-rating
   - Only after submitting, reveal a "Model answer": the example sentence, plus
     collocations as "Common patterns" if available (Phase 9).
   - Three large buttons: "Nailed it" / "Roughly right" / "Not really",
     mapping to SM-2 quality 5 / 3 / 1.
   - On "Nailed it": ask "Save this as your example for <term>?" -> if yes,
     store in progress.personalSentence.
   - From then on 'context' and 'cloze-type' use personalSentence instead of
     word.exampleSentence. A self-generated, personally relevant sentence is
     recalled better, and it stops the same card reappearing verbatim forever.

4. Second type 'paraphrase' — stage 3, inputMode 'write'
   canBuild: !!word.plainAlternative
   Show the flat version of the sentence (term replaced by plainAlternative) and
   ask for a rewrite using the target word — with a real change, not just a word
   swap. Same flow: pre-check, model answer, self-rating.

5. Storage
   - Every submission goes into the writings store:
     { id, wordId, type, topic, text, selfRating, date }
   - New section in js/ui/progress.js: "My sentences" — chronological, filterable
     by word, deletable. This doubles as revision material before the exam.

6. Dosage — this matters more than it sounds
   - At most 2 writing tasks per standard session, and only at the end, after
     the fast questions. If the daily 5-minute habit starts feeling like
     homework, the whole app gets abandoned.
   - New setting "Writing tasks per session": 0 / 1 / 2 / 3, default 2.
```

---

## PHASE 6 — Transfer out of the app

```
PHASE 6 of 10. Requires Phase 1, works without Phase 5.

Goal: get the words out of the quiz context and into real writing. A word
practised in only one context gets retrieved in only that context.

1. Daily mission
   - At the end of each session: "Your mission today" with 3 words. Pick words
     with stage >= 2 and good accuracy — words already known, now to be used.
   - Store in the missions store: { date, wordIds[], usedIds[], completed }
   - Next time the app opens, if yesterday's or today's mission is still open,
     show a card at the top of the Today tab: "Did you use these?" with a toggle
     per word.
   - Confirming a word: progress.missionUses++ and multiply its SM-2 interval by
     1.3 (recompute nextReviewDate, cap at 365 days). Real use is the strongest
     possible review and the scheduler should reward it.
   - No guilt mechanics. Unused words produce no warning; they quietly roll into
     tomorrow's mission.
   - Word the prompt around writing: "Use it in a homework text, an email, a
     class discussion."

2. Sightings ("I saw this in the wild")
   - Button in the library word detail and in the quiz feedback.
   - Opens a small optional field: "Where? (optional)" — e.g. "Guardian article
     on housing".
   - Stores sightings++, lastSightingDate, and the context text in the writings
     store with type 'sighting'.
   - Words with sightings get a small badge in the library.

3. Weekly export
   - Button in the Progress tab: "Export this week".
   - Plain Markdown listing every word learned or reviewed in the last 7 days:
     term, part of speech, definition, plainAlternative and usageNote if
     present, collocations if present, the learner's own sentence if present.
   - Copy via navigator.clipboard.writeText with a textarea-overlay fallback,
     because iOS Safari is unreliable here.
   - Purpose: a crib sheet to keep open while writing a school essay.

4. Soften the streak logic
   - SessionManager.completeSession() currently resets the streak to 1 after a
     single missed day. Replace with one "freeze" per week that bridges a missed
     day (track freezesAvailable and lastFreezeReset in stats).
   - A broken streak is the most common reason people abandon an app like this.
```

---

## PHASE 7 — Session formats

```
PHASE 7 of 10. Requires Phase 1; much better with Phases 3 and 4.

Goal: not the same routine every single day. The variety is not decoration —
varied practice is itself one of the mechanisms that improves retention.

1. New module js/formats.js, one definition per entry:
   { id, label, description, durationHint, build(ctx) -> word list + options }

   - 'standard'    As now: new words plus due reviews, mixed types.
   - 'speed'       3 minutes. Stage-1 types only, 8-second countdown per
                   question, no new words, only well-known ones. Trains fluency,
                   i.e. fast access to what you already know. A timeout counts
                   as "too slow", not as an error, and does not damage the SM-2
                   record.
   - 'deep'        5 words, stage 2 and 3 tasks only.
   - 'upgrade'     Only Phase 4 types. Use before writing an essay.
   - 'topic'       A single categoryKey, chosen up front.
   - 'weakspots'   Only words with correctReviews / totalReviews < 0.6 and
                   totalReviews >= 3.
   - 'revisit'     Words with lastSeenDate older than 30 days.

   Two longer weekend formats — BOTH must exist, and the learner chooses:
   - 'workshop'    ~20 min, written. 5 words of the week, then one extended
                   writing task: an Abitur-style question answered in 80-120
                   words using all 5 words. Automatic check of which words
                   appear, then self-rating as in Phase 5.
   - 'free speech' ~15 min, spoken. An exam-style question to answer out loud
                   for about a minute using 5 target words. Nothing is recorded
                   and nothing is checked — a "Done" button and a self-rating.
                   Deliberately low-tech; the value is in speaking, not in the
                   app measuring it.

2. Today tab (js/ui/today.js)
   - Format picker before starting: the recommended format large, the others as
     a small row underneath. At the weekend, present 'workshop' and
     'free speech' side by side as an explicit either/or rather than picking
     one automatically.
   - Recommendation logic: more than 20 reviews due -> 'standard'. Already did a
     session today -> 'speed' or 'weakspots'. Otherwise rotate, so the same
     format is not suggested three days running.
   - SessionManager must accept a format instead of always building its word
     list the same way.

3. Variable reward
   - Occasionally (roughly every 7th question, randomised) insert a "Bonus
     round": a question one stage above the word's current stage, visually
     marked. Correct -> the word jumps a stage immediately. Wrong -> no penalty
     and no SM-2 damage.
```

---

## PHASE 8 — Backup and data safety

```
PHASE 8 of 10. Independent of everything else. Worth doing EARLY.

The problem: all progress lives in IndexedDB on one iPhone. Home-screen PWAs are
exempt from Safari's 7-day storage eviction, so the data is not in constant
danger — but it is lost for good if the icon is deleted, if "Clear History and
Website Data" is used, if iOS evicts under storage pressure, or if the phone is
replaced. Over 18 months until the exam, that is a real risk.

This is BACKUP, not sync. One device only. Do not build conflict resolution,
do not build multi-device merging. Restore is an explicit, deliberate action.

1. js/backup.js — the payload
     Backup.export()  -> a plain object:
       { schemaVersion, appVersion, exportedAt, progress[], stats, settings,
         writings[], missions[] }
     Never include the words store (it is regenerated from vocabulary.js) and
     never include any API token or the GitHub token itself.
     Backup.import(payload, mode)
       mode 'replace' — wipe and restore exactly
       mode 'merge'   — per wordId, keep whichever record has the later
                        lastSeenDate
     Validate the payload before touching the database. A malformed file must
     fail loudly and change nothing.

2. Manual export / import — build this first, it is the safety net
   - Settings button "Export backup" -> downloads vocababitur-backup-<date>.json
     On iOS this opens the Share sheet, so the file can be saved to Files or
     iCloud Drive.
   - "Restore from file" -> a file input, then a confirmation dialog showing
     what the file contains (date, number of words, streak) before doing
     anything.
   - This path must work with no network and no account, forever.

3. Automatic backup to a private GitHub Gist
   Chosen because the GitHub account already exists for Pages hosting, it is
   free, it keeps a version history, and it needs exactly one API call.
   - Settings field "GitHub token (optional)", type password. Help text: create
     a fine-grained personal access token with ONLY the "Gists" read+write
     permission, nothing else. Worst case if it leaks, someone can read a
     vocabulary progress file.
   - First run creates a private gist with one file and stores its id in
     settings. Later runs PATCH that gist.
     POST/PATCH https://api.github.com/gists , headers:
       Authorization: Bearer <token>
       Accept: application/vnd.github+json
     api.github.com sends permissive CORS headers, so this works from a static
     page — verify this still holds rather than assuming it.
   - Trigger: once at the end of a completed session, and only if something
     changed. Never on every answer.
   - Debounce to at most one upload per hour.
   - MUST fail silently. No network, no token, rate limit, error status: the
     session completes normally and the failure is recorded quietly. Learning
     must never depend on a network connection.
   - The service worker must not cache api.github.com requests.

4. Visibility in Settings
   - "Last backup: 2 days ago" with a green/amber/red dot.
   - Amber after 7 days without a backup, red after 21, with a one-line nudge to
     export manually. No pop-ups.
   - A "Back up now" button for a manual trigger.
   - A "Restore from GitHub" button that lists the gist's revisions by date and
     lets one be chosen. This is where the version history earns its keep.

5. Do NOT move hosting to Netlify for this. The data lives in the browser
   regardless of who serves the page, so a host change solves nothing here.
```

---

## PHASE 9 — Enrich the vocabulary data

```
PHASE 9 of 10.

Goal: fill in the remaining optional fields that 'word-form', 'collocation' and
richer feedback depend on. plainAlternative, register and usageNote are already
in place for the upgrade clusters from Phase 0.

1. Remaining optional fields per word:
     collocations: ["paramount importance", "of paramount concern"]
     wordForms: { noun: "ubiquity", adverb: "ubiquitously" }
     antonyms: ["scarce"]
     topics: ["technology", "society"]
     ipa: "/juːˈbɪkwɪtəs/"
     secondExample: "..."

   collocations matter most. Sounding natural in an essay is mostly about word
   partnerships, not about knowing rarer words — command of formulaic sequences
   is what makes a learner read as proficient (Boers et al. 2006).

2. Write a Node script tools/enrich.js that:
   - reads vocabulary.js,
   - emits words in batches of 25 as JSON (id, term, definition, partOfSpeech,
     exampleSentence only),
   - merges returned additions back in WITHOUT overwriting existing fields,
   - backs up the original file first.
   Fill batches in stages. 900+ words in one go is not realistic.
   Start with the 100 words I get wrong most often — use the progress export
   from Phase 8 to identify them.

3. New type 'collocation' — stage 2, inputMode 'choice'
   canBuild: collocations.length >= 1
   "Which combination sounds natural?" Correct = a real collocation.
   Distractors = plausible but unidiomatic pairings built from nouns of other
   words in the same category.
```

---

## PHASE 10 — Optional AI feedback

```
PHASE 10 of 10. Requires Phase 5. Entirely optional.

Note upfront: this is the ONE part that breaks the "free to run" constraint,
because API calls cost money per use. It must be off by default and the app must
remain fully usable without it, permanently.

Goal: real feedback on produced sentences — is this idiomatic, does the register
fit, is the chosen upgrade the right one for this context.

1. New module js/ai.js, cleanly isolated:
     const AI = {
       isEnabled(),
       async evaluateSentence(word, text, topic) -> {
         verdict: 'good' | 'ok' | 'off',
         idiomatic: boolean,
         registerFit: string,
         comment: string,        // max 2 sentences
         betterVersion: string
       }
     }
   - Calls the Anthropic Messages API. From a browser this needs the
     anthropic-dangerous-direct-browser-access: true header — check the current
     documentation, this may have changed.
   - Use a small cheap model, keep max_tokens low.
   - Ask for JSON and parse defensively.
   - The prompt should judge precision and register fit for written academic
     English at C1/C2 — not whether the sentence is impressive.

2. Failure behaviour is the most important part
   - No key, no network, timeout (8s), error status, unparseable response:
     every one of these falls back silently to the offline Phase 5 flow
     (model answer plus self-rating). Never an error that blocks the session.
     At most a quiet "AI feedback unavailable" line.
   - The service worker must not cache API calls.

3. Settings
   - "Anthropic API key (optional)", type password, stored in the settings
     store, excluded from backups. Clear help text: stays on this device, is
     only sent to the API, costs money per use, the app works fine without it.
   - Toggle "Use AI feedback for writing tasks", default off.
   - "Test key" button with a minimal call.

4. Order of operations
   - Write first, then AI feedback, then self-rate anyway. The self-rating stays
     the input to SM-2, not the AI. Learning progress must never depend on a
     network connection.
```

---

## Test checklist — run after every phase

- Did existing data survive? Streak, words learned, favourites still there?
- Airplane mode: does the app start and does a full session run end to end?
- iPhone Safari: text fields not autocorrecting, keyboard not covering the
  Check/Continue button?
- A word missing the new optional fields — skipped cleanly, no error?
- A multi-word `phrasing` entry — renders correctly in flashcards, library and
  every quiz type that does a regex replace?
- CACHE_NAME bumped and every new file listed in sw.js ASSETS?
- Phase 4 specifically: is there any exercise where "pick the fanciest option"
  is a winning strategy? If so, the distractors are wrong.
