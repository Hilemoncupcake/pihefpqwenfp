# Vocabulary Additions — Upgrade Pairs & Writing Phrases

Source data for Phase 0 and Phase 4 of `CLAUDE-CODE-BRIEF.md`.

The problem this solves: at C1 the bottleneck is no longer *knowing* words. It is
that under time pressure the brain reaches for `big`, `important`, `show`, `a
lot of` — because those are the fastest routes. Learning rarer words does not
fix this. What fixes it is building a stronger, better-differentiated alternative
right next to the default word, and then practising the swap until the upgrade
becomes the reflex.

So each cluster below is deliberately built around a **plain, overused word**,
with alternatives that are **not interchangeable**. The usage note is the
important part — picking the fanciest option is exactly the mistake this is
meant to prevent. An examiner notices a misused sophisticated word far more than
a plain correct one.

---

## Part A — Upgrade clusters (plain word → precise alternatives)

Format for import into `js/data/vocabulary.js`: each alternative becomes one
word entry, with `plainAlternative` set to the cluster headword and
`register` set as noted. The usage note goes into `definition` or a new
`usageNote` field.

### big / large

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| substantial | neutral-formal | amount, quantity, degree — "a substantial increase" | not for physical objects |
| considerable | formal | notably large amount or degree — "considerable influence" | slightly more abstract than substantial |
| extensive | neutral | wide in range or coverage — "extensive damage", "extensive research" | breadth, not depth |
| profound | formal | depth of effect — "a profound impact on society" | never physical size |
| far-reaching | neutral | consequences spreading widely — "far-reaching reforms" | only for effects/decisions |
| immense | formal | overwhelming scale — "immense pressure" | can sound dramatic; use sparingly |

### small / little

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| marginal | formal | barely significant — "a marginal improvement" | implies "not worth much" |
| modest | neutral | small but respectable — "a modest gain" | politely positive |
| negligible | formal | so small it can be ignored — "a negligible effect" | strong claim, be sure |
| minute | formal | extremely small in size | pronounced /maɪˈnjuːt/ |
| subtle | neutral | small but meaningful, hard to notice — "a subtle shift in tone" | implies sophistication |

### good

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| beneficial | formal | produces a positive effect — "beneficial to the economy" | about effects, not quality |
| compelling | formal | persuasive, hard to resist — "a compelling argument" | for arguments/evidence/stories |
| sound | neutral | logically solid — "a sound approach" | quiet, understated praise |
| commendable | formal | deserving praise — "a commendable effort" | slightly distant, can sound faint |
| exemplary | formal | serving as a model — "exemplary conduct" | strong; do not overuse |

### bad

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| detrimental | formal | actively causing harm — "detrimental to health" | takes "to" |
| flawed | neutral | containing a defect in reasoning or design — "a flawed premise" | very useful in essays |
| deficient | formal | lacking something necessary — "deficient in detail" | takes "in" |
| counterproductive | neutral | achieves the opposite of the intention | excellent for policy arguments |
| dire | formal | extremely serious, urgent — "dire consequences" | strong; reserve it |
| untenable | formal | impossible to defend — "an untenable position" | argumentation gold |

### important

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| pivotal | formal | the point everything turns on — "a pivotal moment" | implies a turning point |
| crucial | neutral | decisive for an outcome | very common, still strong |
| paramount | formal | above all else — "of paramount importance" | almost always with "importance"/"concern" |
| salient | formal | most noticeable, standing out — "the salient point" | means prominent, not valuable |
| instrumental | formal | actively caused the result — "instrumental in securing the deal" | takes "in" + gerund |

### show / prove

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| demonstrate | neutral-formal | show clearly with evidence | the safe default upgrade |
| illustrate | neutral | make clear with an example | needs an example to follow |
| reveal | neutral | show something previously hidden | implies concealment |
| underscore | formal | give added emphasis to — "this underscores the need for" | very useful essay verb |
| attest to | formal | serve as evidence of — "the figures attest to a shift" | takes "to" |
| substantiate | formal | support a claim with proof — "substantiate the allegation" | only for claims |

### say / state

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| assert | formal | state firmly, often without proof | slightly sceptical undertone |
| contend | formal | argue a position in a debate — "critics contend that" | perfect for reporting views |
| maintain | neutral-formal | continue to claim despite challenge | implies persistence |
| posit | formal | put forward as a basis for argument | academic register |
| articulate | formal | express clearly and precisely | about the quality of expression |
| concede | formal | admit a point against your own case | essential for balanced essays |

### think / believe

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| perceive | neutral-formal | interpret through a particular lens | about interpretation |
| deem | formal | judge to be — "deemed unacceptable" | usually passive |
| presume | neutral | assume without confirming | implies a gap in evidence |
| be inclined to think | neutral | soften a view politely | good hedging phrase |
| hold the view that | formal | state a considered position | reporting, not asserting |

### a lot of / many

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| a wealth of | formal | abundance of something valuable — "a wealth of evidence" | positive connotation only |
| a raft of | neutral | a large batch of measures/proposals | mainly for policies |
| numerous | neutral | simply many, countable | the plain safe upgrade |
| an array of | neutral | many and varied | emphasises variety |
| a proliferation of | formal | rapid increase in number — "a proliferation of apps" | implies growth over time |

### very

Stop intensifying — replace the pair with one precise word.

| Instead of | Use | Note |
|---|---|---|
| very important | vital, imperative, indispensable | imperative usually takes "that + subjunctive" |
| very big | vast, immense | |
| very bad | appalling, disastrous | |
| very good | outstanding, exceptional | |
| very tired | exhausted, drained | |
| very surprised | astonished, taken aback | |
| very angry | indignant, incensed | indignant = angry at unfairness |
| very interested | intrigued, absorbed | |
| very clear | unequivocal, unambiguous | |
| very likely | all but certain, highly probable | |

### problem

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| shortcoming | neutral | a specific failing in something otherwise fine | measured, fair-minded |
| obstacle | neutral | something blocking progress | concrete |
| predicament | formal | a difficult situation with no easy exit | about situations |
| pitfall | neutral | a hidden danger people fall into | implies it is avoidable |
| drawback | neutral | a disadvantage of an otherwise good option | essential for pro/con essays |
| dilemma | neutral | a choice between two bad options | not just "a hard problem" |

### change (noun & verb)

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| shift | neutral | gradual move in direction — "a shift in attitudes" | |
| transform | neutral-formal | change fundamentally | strong; implies a new form |
| undermine | formal | weaken gradually from below | negative direction only |
| erode | formal | wear away slowly — "erode public trust" | gradual, negative |
| reshape | neutral | give a new form to | more moderate than transform |
| overhaul | neutral | reform thoroughly — "overhaul the system" | for systems, structures |

### cause / lead to

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| give rise to | formal | be the origin of — "give rise to concerns" | slightly detached |
| precipitate | formal | trigger something suddenly | sudden onset |
| exacerbate | formal | make an existing problem worse | requires a pre-existing problem |
| foster | neutral-formal | encourage the growth of — "foster innovation" | positive direction |
| trigger | neutral | set off immediately | abrupt |
| culminate in | formal | build up to a final result | needs a process before it |

### increase / decrease

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| surge | neutral | sharp sudden rise | dramatic |
| escalate | neutral-formal | intensify step by step | usually negative |
| bolster | formal | strengthen deliberately — "bolster confidence" | intentional support |
| dwindle | neutral | shrink gradually to little | slow decline |
| curb | neutral-formal | restrain deliberately — "curb emissions" | policy verb |
| taper off | neutral | decrease gradually and stop | |

### help

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| facilitate | formal | make a process easier | about processes, not people |
| bolster | formal | reinforce something existing | |
| underpin | formal | provide the foundation for — "underpins the argument" | structural support |
| alleviate | formal | make suffering less severe — "alleviate poverty" | for problems/pain |
| accommodate | neutral-formal | adapt to fit someone's needs | |

### people

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| the general public | neutral | society at large, as an audience | |
| proponents / opponents | formal | those for / against a position | essential in argument essays |
| stakeholders | formal | those with an interest at stake | business/policy register |
| policymakers | neutral | those who decide policy | |
| one's peers | neutral | people of the same standing | |

### idea

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| premise | formal | the assumption an argument rests on | |
| notion | neutral-formal | a concept, often one being questioned | mildly sceptical |
| rationale | formal | the reasoning behind a decision | |
| tenet | formal | a core principle of a belief system | |
| conception | formal | the way something is understood | not "conceptions" of objects |

### difference

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| disparity | formal | an unfair inequality — "income disparity" | implies injustice |
| discrepancy | formal | an inconsistency between figures or accounts | factual mismatch |
| divergence | formal | a growing apart of paths or views | |
| nuance | neutral-formal | a fine distinction that matters | |
| distinction | neutral | a clear difference you are drawing | "draw a distinction between" |

### hard / difficult

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| demanding | neutral | requiring much effort | |
| formidable | formal | difficult in an impressive way | implies respect |
| intractable | formal | resisting all attempts at solution | for long-running problems |
| onerous | formal | burdensome, heavy to bear | duties, obligations |
| contentious | formal | causing disagreement — "a contentious issue" | about debate, not effort |

### clear / obvious

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| evident | neutral-formal | plain from the evidence | |
| unequivocal | formal | admitting no doubt at all | strong |
| conspicuous | formal | standing out visibly | can be negative |
| self-evident | formal | needing no proof | do not use to dodge proving things |
| discernible | formal | perceptible if you look carefully | subtle but detectable |

### old / new

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| long-standing | neutral | existing for a long time — "a long-standing tradition" | |
| entrenched | formal | firmly established and hard to change | usually negative |
| outdated / obsolete | neutral / formal | no longer useful / entirely superseded | obsolete is stronger |
| emerging | neutral | newly appearing — "an emerging trend" | |
| unprecedented | formal | never having happened before | overused since 2020; use precisely |
| nascent | formal | just beginning to develop | academic |

### strong / weak (for arguments)

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| cogent | formal | clear, logical and convincing | |
| robust | neutral-formal | able to withstand challenge | also for data/systems |
| tenuous | formal | very weak, barely holding — "a tenuous link" | |
| specious | formal | superficially plausible but actually wrong | strong criticism |
| unsubstantiated | formal | asserted without evidence | |

### effect / result

| Word | Register | Use it when | Watch out |
|---|---|---|---|
| ramifications | formal | complex consequences spreading outward | usually plural, often negative |
| implications | neutral-formal | what follows logically from something | |
| repercussions | formal | serious after-effects | negative |
| upshot | neutral | the practical outcome | slightly informal |
| corollary | formal | something that follows necessarily | academic |

---

## Part B — Writing phrases (new category: `phrasing`)

Suggested 12th category — **"Essay Craft & Phrasing"**. These are stored as
normal word entries where `term` is the phrase and `partOfSpeech` is `phrase`.

At C1, phrasing is usually what separates a solid essay from an eloquent one.
Boers et al. (2006) found that command of formulaic sequences is what makes a
learner *sound* proficient, more than individual word choice.

**Framing a topic**

- has become a focal point of debate
- lies at the heart of the discussion
- warrants closer examination
- raises the question of whether
- is frequently invoked in discussions of
- the issue is far from clear-cut

**Structuring and sequencing**

- it is worth considering, first, that
- this brings us to a further point
- a second, related concern is
- having established that, we can turn to
- before addressing X, it is necessary to clarify Y

**Adding and reinforcing**

- what is more
- not least because
- this is compounded by
- adding weight to this
- a further consideration is

**Contrasting**

- by contrast
- conversely
- whereas X emphasises A, Y prioritises B
- this stands in stark contrast to
- the reverse is arguably true

**Conceding, then countering** — the single most valuable move in argumentation

- while it is true that X, this overlooks Y
- admittedly, ... . That said, ...
- there is some merit in this view, yet
- proponents have a point when they argue X; the difficulty is that Y
- this argument holds only insofar as
- granted, ... . Even so, ...

**Exemplifying and specifying**

- a case in point is
- this is borne out by
- as illustrated by
- to take one example among many
- more specifically

**Cause and consequence**

- consequently
- as a direct result of
- this in turn gives rise to
- the knock-on effect of this is
- with the consequence that

**Hedging and qualifying** — the clearest C1→C2 marker

- it would be an overstatement to claim that
- the evidence points tentatively towards
- this is arguably the case, though
- to a considerable extent
- there is reason to believe, albeit not conclusively
- one might reasonably argue that
- it is difficult to say with certainty whether

**Emphasising and evaluating**

- what is striking is that
- crucially
- this is precisely why
- the significance of this lies in
- it is telling that

**Concluding**

- on balance
- taken together, these considerations suggest
- the weight of evidence favours
- rather than a definitive answer, what emerges is
- if any conclusion can be drawn, it is that

---

## Implementation note for Claude Code

Do not dump these in as 250 new flashcards. That defeats the purpose — the
learner already knows what `substantial` means. The value is in the **swap**,
so:

1. Add the alternatives as normal word entries **with** `plainAlternative`,
   `register` and the usage note filled in.
2. Add the Part B phrases as entries in the new `phrasing` category.
3. Build the upgrade exercise types described in Phase 4 of the brief. Those
   exercises, not the flashcards, are what actually changes the reflex.
