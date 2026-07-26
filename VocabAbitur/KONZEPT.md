# Konzept: Vom Erkennen zum Benutzen

Warum die App eintönig wird — und wie sie stattdessen dafür sorgt, dass die Wörter
im Abi-Aufsatz von selbst aus der Feder fließen.

---

## 1. Die Diagnose

Die App macht aktuell **eine einzige Sache**, und die macht sie gut:
Sie testet, ob du eine englische Form einer Bedeutung *zuordnen* kannst.

Alle drei Fragetypen (`definition`, `word`, `context`) sind Multiple Choice mit
vier Optionen. Das heißt:

- Du **erkennst** wieder, du **produzierst** nie.
- Die Antwort steht immer schon auf dem Bildschirm.
- Der Abruf ist immer gleich schwer und immer gleich strukturiert → Langeweile,
  und schlimmer: dein Gehirn optimiert auf *"welche der vier klingt am
  passendsten"* statt auf *"welches Wort brauche ich hier gerade"*.

Das ist genau der Grund, warum du die Wörter zwar im Quiz kannst, aber beim
Schreiben nicht abrufst. Die Forschung nennt das den Unterschied zwischen
**rezeptivem** und **produktivem** Wortschatzwissen. Rezeptives Wissen entsteht
schnell, produktives Wissen entsteht nur, wenn man produktiv übt — es überträgt
sich nicht automatisch (Webb 2005, 2009).

---

## 2. Die vier Prinzipien, auf denen der Umbau steht

### 2.1 Involvement Load — je mehr geistige Arbeit, desto haltbarer

Laufer & Hulstijn (2001) haben genau das gemessen, was du willst. Drei Gruppen,
dieselben zehn Wörter:

| Aufgabe | Behaltensleistung |
|---|---|
| Text lesen (Wörter kommen vor) | am schlechtesten |
| Text lesen + Lücken füllen | mittel |
| **Aufsatz schreiben mit den Wörtern** | **am besten** |

Ihre Erklärung: Eine Aufgabe erzeugt "Involvement Load" aus drei Zutaten —
**Need** (brauche ich das Wort?), **Search** (muss ich die Form/Bedeutung
suchen?) und **Evaluation** (muss ich abwägen, ob es hier wirklich passt?).
Multiple Choice hat Need = mittel, Search = null, Evaluation = niedrig. Das ist
die schwächstmögliche Aufgabe.

**Konsequenz für die App:** Jedes Wort muss irgendwann durch eine Aufgabe, in
der du es *selbst hinschreibst und selbst entscheidest, ob es passt*.

### 2.2 Rezeptiv ≠ Produktiv — es sind zwei getrennte Fähigkeiten

Webb (2005, 2009) hat fünf Facetten von Wortwissen (Schreibung, Bedeutung,
Grammatik, Assoziationen, Syntax) jeweils rezeptiv **und** produktiv getestet.
Ergebnis: Wer nur rezeptiv übt, baut fast nur rezeptives Wissen auf.
Satz-Produktion war die einzige Aufgabe, die beides gleichzeitig aufgebaut hat.

**Konsequenz:** Ein Wort braucht einen **Reifegrad**, nicht nur ein
SM-2-Intervall. "Kann ich erkennen" und "kann ich benutzen" sind zwei Stufen.

### 2.3 Desirable Difficulties — es muss sich schwerer anfühlen

Bjork & Bjork: Bedingungen, die das Lernen *langsamer* machen, machen das
Behalten *besser*. Die fünf belegten sind: **Spacing, Interleaving, Retrieval
Practice, Generation, Varied Practice**. Deine App hat Spacing (SM-2) und
Retrieval Practice (Quiz). Es fehlen:

- **Generation** — selbst erzeugen statt auswählen (Tippen statt Klicken)
- **Interleaving** — Kategorien mischen statt Blöcke
- **Varied Practice** — wechselnde Aufgabenformate und wechselnde Kontexte

Genau diese drei sind auch die drei, die gegen Monotonie helfen. Das ist kein
Zufall: **Langeweile ist hier das Symptom, dass zu wenig Schwierigkeit da ist.**
Die Abwechslung ist nicht Deko — sie ist der Wirkmechanismus.

Kleine Einschränkung zur Ehrlichkeit: Bei *kurzen* Behaltensintervallen schneidet
Multiple Choice manchmal genauso gut ab wie freier Abruf. Der Vorteil des
produktiven Abrufs zeigt sich vor allem über Wochen und Monate — also genau in
deinem Zeithorizont bis 2027.

### 2.4 Nation's Four Strands — Üben allein reicht nicht

Paul Nation: Ein ausgewogener Sprachkurs braucht vier Stränge zu etwa gleichen
Teilen — bedeutungsorientierten **Input** (lesen/hören),
bedeutungsorientierten **Output** (schreiben/sprechen), **bewusstes Lernen**
(Vokabeltraining) und **Flüssigkeits-Training** (schnelles Arbeiten mit
Bekanntem, kein neues Material).

Deine App ist zu 100 % Strang 3. Der Umbau soll Strang 2 (Output) und Strang 4
(Fluency) hineinholen — Strang 1 machst du in der Schule und beim Lesen.

**Bonus (Boers et al. 2006):** Was Sprecher als "eloquent" wahrnehmen, sind
weniger die Einzelwörter als die **Wortverbindungen** — *paramount importance*,
*a pervasive sense of*, *to exacerbate tensions*. Wer Chunks lernt statt Wörter,
klingt kompetenter. Deshalb bekommt die App Kollokationsübungen.

---

## 3. Das Modell: Drei Reifegrade pro Wort

Jedes Wort durchläuft drei Stufen. Der SM-2-Algorithmus bleibt, aber **welcher
Aufgabentyp gestellt wird, hängt an der Stufe.** Ein Wort steigt auf, wenn es auf
der aktuellen Stufe zweimal in Folge richtig war; ein Fehler kann es eine Stufe
zurückwerfen.

### Stufe 1 — ERKENNEN (rezeptiv)

*Ziel: Form ↔ Bedeutung verknüpfen. Schnell, mobil, tippfrei.*

| # | Typ | Was passiert |
|---|---|---|
| 1 | Definition-MCQ | (bestehend) |
| 2 | Wort-MCQ | (bestehend) |
| 3 | Lücken-MCQ | (bestehend) |
| 4 | **Odd one out** | 4 Wörter, 3 bedeutungsverwandt — welches passt nicht? |
| 5 | **Synonym / Antonym** | Nutzt das vorhandene `synonyms`-Feld |
| 6 | **DE → EN (MCQ)** | `germanHint` als Reiz — die produktive Abrufrichtung, noch mit Stützrädern |

### Stufe 2 — ABRUFEN (produktiv, gestützt)

*Ziel: das Wort ohne Vorlage aus dem Kopf holen. Hier passiert der eigentliche
Sprung. Kurze Tipp-Eingaben, mobiltauglich.*

| # | Typ | Was passiert |
|---|---|---|
| 7 | **Lücke tippen** | Beispielsatz mit Lücke, du tippst das Wort. Nach 10 s erscheint der Anfangsbuchstabe, nach 20 s zwei. Tippfehler-Toleranz über Levenshtein-Distanz 1. |
| 8 | **DE → EN tippen** | Der klassische produktive Test nach Webb. Härtester Standardtyp. |
| 9 | **Wortform** | *"ubiquitous → Substantiv?"* → `ubiquity`. Baut grammatisches Wortwissen. |
| 10 | **Kollokation wählen** | *paramount **importance*** vs. *paramount **size*** — welche Verbindung ist idiomatisch? (Boers) |
| 11 | **Register-Upgrade** | Flacher Satz + markiertes Alltagswort → welches der vier gehobenen Wörter passt hier wirklich? Trainiert **Evaluation**, nicht nur Bedeutung. |

### Stufe 3 — ANWENDEN (frei produktiv)

*Ziel: Involvement Load auf Maximum. Das ist die Laufer-&-Hulstijn-Aufsatz-
Bedingung. Nicht täglich — 1–2 Wörter pro Session, längere Blöcke am Wochenende.*

| # | Typ | Was passiert |
|---|---|---|
| 12 | **Eigener Satz** | *"Schreibe einen Satz mit* exacerbate *zum Thema Klimapolitik."* Thema wird zufällig aus den Abi-Kategorien gezogen → **wechselnder Kontext** (varied practice). |
| 13 | **Paraphrase** | Ein banaler Satz wird vorgegeben, du schreibst ihn mit dem Zielwort um. |
| 14 | **Wochen-Absatz** | Am Wochenende: 5 Wörter der Woche in 80–120 Wörtern zu einer Abi-typischen Frage. |

**Bewertung ohne KI (Standard, offline):**
Die App prüft automatisch, was maschinell prüfbar ist — kommt das Wort vor? in
korrekter Form? ist der Satz lang genug? ist er nicht bloß der Beispielsatz
abgeschrieben? Danach zeigt sie eine **Musterlösung** und du bewertest selbst
auf drei Stufen (*passt / halb / daneben*). Selbstbewertung nach dem
Produzieren ist wissenschaftlich völlig in Ordnung — der Lerneffekt entsteht
beim **Erzeugen**, nicht beim Korrigieren.

**Bewertung mit KI (optional, API-Key in den Einstellungen):**
Echtes Feedback: Ist der Gebrauch idiomatisch? Passt das Register? Ein besserer
Alternativvorschlag. Die App funktioniert ohne Key vollständig — der Key macht
Stufe 3 nur schärfer.

---

## 4. Der Transfer: raus aus der App

Das ist der Teil, der über "gut gelernt" hinausgeht. Bjorks *varied context
practice* sagt: Ein Wort, das nur in einem Kontext geübt wurde, wird nur in
diesem Kontext abgerufen. Die App muss dich also aus der App hinaustreiben.

### 4.1 Die Tagesmission

Beim Session-Ende bekommst du **drei Wörter als Mission**: "Benutze diese heute
irgendwo — im Unterricht, in einer Hausaufgabe, in einer Nachricht." Beim
nächsten Öffnen fragt die App nach. Ein Häkchen "benutzt" gibt dem Wort einen
SM-2-Bonus (Intervall × 1,3) und markiert es als *aktiv*.

Das ist die stärkste Einzelmaßnahme im ganzen Konzept, weil sie den maximalen
Involvement Load erzeugt: echter Need, echte Evaluation, echter Kontext.

### 4.2 Sichtungen (*wild sightings*)

Du liest *pervasive* in einem Artikel → ein Tap im Wort-Eintrag, optional mit
dem Satz, in dem es stand. Das verankert das Wort an einer echten Erinnerung
statt an einer Karteikarte und liefert dir gleichzeitig authentische
Beispielsätze.

### 4.3 Der eigene Beispielsatz ersetzt den vorgegebenen

Sobald du in Stufe 3 einen guten eigenen Satz geschrieben hast, wird der
gespeichert und **taucht ab dann in deinen Lücken- und Kontextfragen auf** statt
des Standardsatzes. Selbst erzeugtes, persönlich relevantes Material wird
deutlich besser behalten (Generation Effect + Selbstbezugseffekt) — und es
löst nebenbei das Problem, dass du dieselbe Karte zum zwanzigsten Mal siehst.

### 4.4 Wochen-Export

Ein Button, der dir die Wörter der Woche als Liste mit Definition und deinem
eigenen Satz herausgibt — zum Danebenlegen, wenn du einen Schulaufsatz
schreibst. Das ist kein Schummeln, das ist Nation's Fluency-Strang.

---

## 5. Gegen die Monotonie: Session-Formate

Statt immer "Karteikarten → Quiz" wird jeder Tag ein **Format**. Die App wählt
sinnvoll aus (oder du wählst selbst):

| Format | Dauer | Inhalt |
|---|---|---|
| **Standard** | 8 Min | Neue Wörter + fällige Wiederholungen, gemischte Typen |
| **Speed Round** | 3 Min | Nur Stufe-1-Typen, 8-Sekunden-Timer pro Frage, keine neuen Wörter → Nation's Fluency-Strang |
| **Deep Dive** | 12 Min | 5 Wörter, dafür Stufe 2 + 3 mit Schreibaufgaben |
| **Themen-Session** | 8 Min | Nur eine Kategorie, z. B. *Politics & Government* — vor einer Klausur zum Thema |
| **Fehlerjagd** | 6 Min | Nur Wörter mit Trefferquote < 60 % |
| **Wiedersehen** | 5 Min | Wörter, die du seit über 30 Tagen nicht gesehen hast |
| **Wochen-Werkstatt** | 20 Min | Sa/So: der Wochen-Absatz + Rückblick |

Dazu drei Regeln, die die Wiederholung von Frageformaten brechen:

1. **Nie zweimal derselbe Fragetyp für dasselbe Wort hintereinander** (wird pro
   Wort gespeichert).
2. **Interleaving:** Kategorien innerhalb einer Session mischen statt
   blockweise abarbeiten.
3. **Wechselnde Distraktoren:** Der Ablenker-Pool wird pro Durchgang neu
   gezogen, damit nicht dieselbe Vierer-Konstellation wiederkehrt.

---

## 6. Was das an Daten braucht

Für die neuen Aufgabentypen fehlen im aktuellen `vocabulary.js` ein paar Felder.
Wichtig: **alle optional**. Ein Aufgabentyp wird schlicht nicht generiert, wenn
die Daten für ein Wort fehlen — die App bleibt jederzeit lauffähig.

| Feld | Für Aufgabentyp | Beispiel |
|---|---|---|
| `collocations` | 10 | `["paramount importance", "of paramount concern"]` |
| `wordForms` | 9 | `{"noun": "ubiquity", "adverb": "ubiquitously"}` |
| `antonyms` | 5 | `["scarce", "rare"]` |
| `register` | 11 | `"formal"` |
| `plainAlternative` | 11 | `"everywhere"` — das Alltagswort, das ersetzt wird |
| `topics` | 12 | `["technology", "society"]` |
| `ipa` | Aussprache | `"/juːˈbɪkwɪtəs/"` |
| `secondExample` | 3, 7 | zweiter Beispielsatz für Variation |

Die 788 Wörter füllt man am besten in einem Rutsch mit einem Skript nach — das
ist im Auftrag als eigene Phase drin.

**Aussprache:** Das Vorlesen macht die `speechSynthesis`-Schnittstelle des
Browsers. Die ist auf dem iPhone eingebaut, kostenlos, offline und braucht
keine KI. Zusätzlich das IPA-Feld für die Lautschrift.

---

## 7. Der Kern: das Upgrade-Prinzip

Nach der Präzisierung deines Ziels steht der eigentliche Hebel fest — und er ist
nicht "mehr Wörter".

Dein Problem ist kein Wissensproblem. Du *weißt*, was `substantial` heißt. Das
Problem ist, dass unter Zeitdruck `big` schneller abrufbar ist. Das Gehirn nimmt
immer die kürzeste Route zum fertigen Satz. Neue, seltenere Wörter zu lernen
ändert daran nichts — sie liegen nur noch weiter weg.

Was daran etwas ändert: **den Tausch selbst trainieren.** Nicht "was heißt
*substantial*", sondern "hier steht *big* — was wäre präziser?" Und zwar so oft,
bis die Alternative genauso schnell verfügbar ist wie das Standardwort.

Zwei Konsequenzen, die im Brief an mehreren Stellen als Regel stehen:

**Präzision schlägt Niveau.** Ein falsch verwendetes gehobenes Wort kostet in
einer Korrektur mehr als ein einfaches richtiges. `profound` passt bei Wirkung,
nicht bei Größe. `exacerbate` braucht ein bereits bestehendes Problem. Deshalb
sind in den Upgrade-Übungen **alle** Ablenker gehobene Wörter — "nimm das
schickste" darf nie funktionieren, sonst trainiert die Übung genau den Fehler,
den sie verhindern soll.

**Der Weg zurück in echte Texte.** Das "Upgrade Radar" (Phase 4) ist der
direkteste Teil des ganzen Konzepts: Du fügst einen eigenen Absatz ein, die App
markiert jedes Wort, für das eine präzisere Alternative existiert, und zeigt sie
mit Verwendungshinweis. Kein Umschreiben, keine Bewertung, keine KI — nur ein
Textmarker. Die Entscheidung bleibt bei dir, und genau das ist die Übung.

---

## 8. In welcher Reihenfolge

| Phase | Inhalt | Aufwand | Wirkung |
|---|---|---|---|
| **0** | Vokabel-Audit, 12. Kategorie `phrasing`, Upgrade-Liste importieren | mittel | Datengrundlage |
| **1** | Datenmodell + Stufen-System + Anti-Wiederholung | mittel | Fundament |
| **2** | Mehr rezeptive Typen, Interleaving, (kleine) Sprachausgabe | klein | sofort weniger eintönig |
| **3** | **Stufe-2-Tipptypen** | mittel | **aus Erkennen wird Können** |
| **4** | **Upgrade-Engine + Upgrade Radar** | mittel | **dein eigentliches Problem** |
| **5** | Freies Schreiben (Satz + Paraphrase + Selbstbewertung) | mittel | produktives Wissen |
| **6** | Tagesmission + Sichtungen + Wochen-Export | klein | Transfer in echte Texte |
| **7** | Session-Formate | klein | Abwechslung |
| **8** | **Backup (Gist + Export/Import)** | klein | **Datensicherheit — früh machen** |
| **9** | Datenanreicherung (`collocations` etc.) | groß | Chunks |
| **10** | Optionales KI-Feedback | klein | Feinschliff |

**Wenn du nur wenig machen willst: 1 → 3 → 4, und 8 früh.**
Phase 3 macht aus Wiedererkennen Können. Phase 4 sorgt dafür, dass das gekonnte
Wort auch tatsächlich statt des einfachen kommt. Phase 8 schützt anderthalb
Jahre Fortschritt.

---

## Quellen

- [Hulstijn, J. & Laufer, B. (2001). Some Empirical Evidence for the Involvement Load Hypothesis in Vocabulary Acquisition. *Language Learning* 51](https://onlinelibrary.wiley.com/doi/abs/10.1111/0023-8333.00164)
- [Laufer, B. & Hulstijn, J. (2001). Incidental vocabulary acquisition in a second language: the construct of task-induced involvement](https://www.academia.edu/102560013/The_involvement_load_hypothesis_an_inquiry_into_vocabulary_learning)
- [Webb, S. (2005). Receptive and Productive Vocabulary Learning: The Effects of Reading and Writing on Word Knowledge. *SSLA* 27](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/DDF362AE7B13D1949B1CD591DA2F3414/S0272263105050023a.pdf/receptive_and_productive_vocabulary_learning_the_effects_of_reading_and_writing_on_word_knowledge.pdf)
- [Webb, S. (2009). The Effects of Receptive and Productive Learning of Word Pairs on Vocabulary Knowledge. *RELC Journal* 40](https://journals.sagepub.com/doi/10.1177/0033688209343854)
- [Bjork, E. & Bjork, R. (2011). Making Things Hard on Yourself, But in a Good Way: Creating Desirable Difficulties to Enhance Learning](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-introducing-desirable-difficulties-into-practice-and-instruction-bjork-and-bjork.pdf)
- [Nation, P. (2007). The Four Strands. *Innovation in Language Learning and Teaching* 1](https://www.tandfonline.com/doi/abs/10.2167/illt039.0)
- [Boers, F. et al. (2006). Formulaic sequences and perceived oral proficiency: putting a Lexical Approach to the test. *Language Teaching Research* 10](https://journals.sagepub.com/doi/10.1191/1362168806lr195oa)
- [Goossens, N. et al. (2014). The Effect of Retrieval Practice in Primary School Vocabulary Learning](https://www.researchgate.net/publication/259679706_The_Effect_of_Retrieval_Practice_in_Primary_School_Vocabulary_Learning)
