// Source data for Phase 0, step 4 — imported into js/data/vocabulary.js by
// tools/merge-additions.js. Derived from VOCAB-ADDITIONS.md.
//
// Part A: upgrade clusters. Each cluster has a `plain` headword (the overused
// default word) and `members`. Every member carries register + usageNote; new
// members also carry def/ex/de/pos/d/cat so a full entry can be created.
// Existing entries (matched by normalized term) are only ENRICHED with
// plainAlternative/register/usageNote — their other fields are left untouched.
//
// Part B: essay phrases -> new entries in the `phrasing` category.

const CLUSTERS = [
  { plain: 'big', members: [
    { t:'substantial', pos:'adjective', d:2, reg:'neutral-formal', note:'Amount, quantity or degree — not physical size.', def:'Large in amount, value or degree.', ex:'The reform brought about a substantial increase in productivity.', de:'beträchtlich, erheblich', cat:'eloquent' },
    { t:'considerable', pos:'adjective', d:2, reg:'formal', note:'A notably large amount or degree; slightly more abstract than substantial.', def:'Notably large in size, amount or extent.', ex:'The policy had a considerable influence on public opinion.', de:'beträchtlich, erheblich', cat:'eloquent' },
    { t:'extensive', pos:'adjective', d:2, reg:'neutral', note:'Wide in range or coverage — breadth, not depth.', def:'Covering a large area or range; wide-ranging.', ex:'The storm caused extensive damage across the region.', de:'umfangreich, weitreichend', cat:'eloquent' },
    { t:'profound', reg:'formal', note:'Depth of effect — never physical size.' },
    { t:'far-reaching', pos:'adjective', d:2, reg:'neutral', note:'Consequences spreading widely; only for effects or decisions.', def:'Having a wide-ranging influence or effect.', ex:'The ruling had far-reaching consequences for privacy law.', de:'weitreichend', cat:'eloquent' },
    { t:'immense', pos:'adjective', d:2, reg:'formal', note:'Overwhelming scale; can sound dramatic, use sparingly.', def:'Extremely large in scale or degree.', ex:'The volunteers worked under immense pressure after the earthquake.', de:'immens, gewaltig', cat:'eloquent' },
  ]},
  { plain: 'small', members: [
    { t:'marginal', pos:'adjective', d:2, reg:'formal', note:'Barely significant; implies "not worth much".', def:'So small as to be barely significant.', ex:'The new drug produced only a marginal improvement in patients.', de:'geringfügig, marginal', cat:'eloquent' },
    { t:'modest', pos:'adjective', d:1, reg:'neutral', note:'Small but respectable; politely positive.', def:'Comparatively small but not negligible.', ex:'The company reported a modest gain in quarterly profits.', de:'bescheiden, mäßig', cat:'eloquent' },
    { t:'negligible', pos:'adjective', d:2, reg:'formal', note:'So small it can be ignored; a strong claim, be sure.', def:'Too small or unimportant to be worth considering.', ex:'The tax change had a negligible effect on low earners.', de:'vernachlässigbar', cat:'eloquent' },
    { t:'minute', pos:'adjective', d:2, reg:'formal', note:'Extremely small in size; pronounced /maɪˈnjuːt/.', def:'Extremely small; tiny.', ex:'Scientists detected minute traces of the chemical in the water.', de:'winzig', cat:'eloquent' },
    { t:'subtle', pos:'adjective', d:2, reg:'neutral', note:'Small but meaningful and hard to notice; implies sophistication.', def:'So delicate or precise as to be difficult to notice.', ex:'There was a subtle shift in the tone of the negotiations.', de:'subtil, fein', cat:'eloquent' },
  ]},
  { plain: 'good', members: [
    { t:'beneficial', pos:'adjective', d:2, reg:'formal', note:'About effects, not quality; often "beneficial to".', def:'Producing good or helpful results.', ex:'Regular exercise is beneficial to both body and mind.', de:'vorteilhaft, förderlich', cat:'eloquent' },
    { t:'compelling', reg:'formal', note:'For arguments, evidence or stories — persuasive, hard to resist.' },
    { t:'sound', pos:'adjective', d:1, reg:'neutral', note:'Logically solid; quiet, understated praise.', def:'Based on valid reasoning; reliable.', ex:'The committee put forward a sound argument for reform.', de:'fundiert, stichhaltig', cat:'eloquent' },
    { t:'commendable', pos:'adjective', d:2, reg:'formal', note:'Deserving praise; can sound slightly faint.', def:'Deserving praise; admirable.', ex:'Their commendable effort to house refugees deserves recognition.', de:'lobenswert', cat:'eloquent' },
    { t:'exemplary', pos:'adjective', d:3, reg:'formal', note:'Serving as a model; strong, do not overuse.', def:'Serving as a desirable model; outstanding.', ex:'The student received an award for exemplary conduct.', de:'vorbildlich, beispielhaft', cat:'eloquent' },
  ]},
  { plain: 'bad', members: [
    { t:'detrimental', reg:'formal', note:'Actively causing harm; takes "to".' },
    { t:'flawed', reg:'neutral', note:'Containing a defect in reasoning or design; very useful in essays.' },
    { t:'deficient', pos:'adjective', d:2, reg:'formal', note:'Lacking something necessary; takes "in".', def:'Not having enough of a necessary quality or element.', ex:'The report was deficient in reliable evidence.', de:'mangelhaft, unzureichend', cat:'eloquent' },
    { t:'counterproductive', pos:'adjective', d:2, reg:'neutral', note:'Achieves the opposite of the intention; excellent for policy arguments.', def:'Having the opposite of the desired effect.', ex:'Harsh punishment can be counterproductive in reducing crime.', de:'kontraproduktiv', cat:'argumentation' },
    { t:'dire', pos:'adjective', d:2, reg:'formal', note:'Extremely serious or urgent; strong, reserve it.', def:'Extremely serious or urgent.', ex:'Failure to act now will have dire consequences for the climate.', de:'verheerend, drastisch', cat:'eloquent' },
    { t:'untenable', pos:'adjective', d:3, reg:'formal', note:'Impossible to defend; argumentation gold.', def:'Impossible to defend against objection.', ex:"The minister's position became untenable after the scandal.", de:'unhaltbar', cat:'argumentation' },
  ]},
  { plain: 'important', members: [
    { t:'pivotal', reg:'formal', note:'Implies a turning point everything turns on.' },
    { t:'crucial', reg:'neutral', note:'Decisive for an outcome; common but still strong.' },
    { t:'paramount', reg:'formal', note:'Above all else; almost always with "importance"/"concern".' },
    { t:'salient', reg:'formal', note:'Most noticeable, standing out — means prominent, not valuable.' },
    { t:'instrumental', pos:'adjective', d:3, reg:'formal', note:'Actively caused the result; takes "in" + gerund.', def:'Serving as a key means of bringing something about.', ex:'She was instrumental in securing the peace agreement.', de:'maßgeblich beteiligt', cat:'eloquent' },
  ]},
  { plain: 'show', members: [
    { t:'demonstrate', pos:'verb', d:2, reg:'neutral-formal', note:'The safe default upgrade — show clearly with evidence.', def:'To show clearly through evidence or example.', ex:'These figures demonstrate the scale of the problem.', de:'aufzeigen, nachweisen', cat:'argumentation' },
    { t:'illustrate', reg:'neutral', note:'Make clear with an example — needs an example to follow.' },
    { t:'reveal', pos:'verb', d:1, reg:'neutral', note:'Show something previously hidden; implies concealment.', def:'To make previously hidden information known.', ex:'The data reveal deep inequalities in access to healthcare.', de:'offenbaren, enthüllen', cat:'argumentation' },
    { t:'underscore', reg:'formal', note:'Give added emphasis to — "this underscores the need for".' },
    { t:'attest to', pos:'phrase', d:3, reg:'formal', note:'Serve as evidence of; takes "to".', def:'To serve as clear evidence of something.', ex:'The figures attest to a fundamental shift in voting habits.', de:'belegen, bezeugen', cat:'argumentation' },
    { t:'substantiate', reg:'formal', note:'Support a claim with proof — only for claims.' },
  ]},
  { plain: 'say', members: [
    { t:'assert', pos:'verb', d:2, reg:'formal', note:'State firmly, often without proof; slightly sceptical undertone.', def:'To state a claim firmly and confidently.', ex:'Critics assert that the reform will deepen inequality.', de:'behaupten, geltend machen', cat:'argumentation' },
    { t:'contend', pos:'verb', d:2, reg:'formal', note:'Argue a position in a debate; perfect for reporting views.', def:'To argue or maintain a position in debate.', ex:'Many economists contend that free trade reduces poverty.', de:'behaupten, argumentieren', cat:'argumentation' },
    { t:'maintain', reg:'neutral-formal', note:'Continue to claim despite challenge; implies persistence.' },
    { t:'posit', reg:'formal', note:'Put forward as a basis for argument; academic register.' },
    { t:'articulate', reg:'formal', note:'Express clearly and precisely; about the quality of expression.' },
    { t:'concede', reg:'formal', note:'Admit a point against your own case; essential for balanced essays.' },
  ]},
  { plain: 'think', members: [
    { t:'perceive', pos:'verb', d:2, reg:'neutral-formal', note:'Interpret through a particular lens; about interpretation.', def:'To interpret or regard in a particular way.', ex:'Younger voters perceive the issue very differently from their parents.', de:'wahrnehmen, auffassen', cat:'academic' },
    { t:'deem', pos:'verb', d:2, reg:'formal', note:'Judge to be; usually passive.', def:'To judge or consider in a specified way.', ex:'The proposal was deemed unacceptable by the committee.', de:'erachten, halten für', cat:'academic' },
    { t:'presume', pos:'verb', d:2, reg:'neutral', note:'Assume without confirming; implies a gap in evidence.', def:'To assume something to be true without proof.', ex:'We should not presume that all readers share the same background.', de:'annehmen, voraussetzen', cat:'academic' },
    { t:'be inclined to think', pos:'phrase', d:2, reg:'neutral', note:'A polite way to soften a view; good hedging.', def:'To hold a tentative opinion.', ex:'I am inclined to think that the evidence has been overstated.', de:'dazu neigen zu denken', cat:'argumentation' },
    { t:'hold the view that', pos:'phrase', d:2, reg:'formal', note:'State a considered position; reporting, not asserting.', def:'To maintain a particular considered opinion.', ex:'Many historians hold the view that the war was avoidable.', de:'die Auffassung vertreten, dass', cat:'argumentation' },
  ]},
  { plain: 'a lot of', members: [
    { t:'a wealth of', pos:'phrase', d:2, reg:'formal', note:'Abundance of something valuable; positive only.', def:'A large and valuable quantity of something.', ex:'The archive offers a wealth of evidence for historians.', de:'eine Fülle von', cat:'eloquent' },
    { t:'a raft of', pos:'phrase', d:2, reg:'neutral', note:'A large batch of measures or proposals; mainly for policies.', def:'A large collection, especially of measures or proposals.', ex:'The government announced a raft of measures to curb inflation.', de:'eine ganze Reihe von', cat:'eloquent' },
    { t:'numerous', pos:'adjective', d:1, reg:'neutral', note:'Simply many, countable; the plain safe upgrade.', def:'Great in number; many.', ex:'The report cites numerous studies on the subject.', de:'zahlreiche', cat:'eloquent' },
    { t:'an array of', pos:'phrase', d:2, reg:'neutral', note:'Many and varied; emphasises variety.', def:'A wide and impressive range of something.', ex:'The festival featured an array of international performers.', de:'eine Vielzahl von', cat:'eloquent' },
    { t:'a proliferation of', pos:'phrase', d:3, reg:'formal', note:'Rapid increase in number; implies growth over time.', def:'A rapid increase in the number of something.', ex:'The decade saw a proliferation of social media platforms.', de:'eine starke Zunahme von', cat:'eloquent' },
  ]},
  { plain: 'very important', members: [
    { t:'vital', pos:'adjective', d:1, reg:'neutral', note:'Absolutely necessary for success or survival.', def:'Absolutely necessary; essential.', ex:'Public trust is vital to the functioning of a democracy.', de:'unerlässlich, entscheidend', cat:'eloquent' },
    { t:'imperative', pos:'adjective', d:3, reg:'formal', note:'Urgently necessary; often "it is imperative that" + subjunctive.', def:'Of the utmost importance; urgently necessary.', ex:'It is imperative that governments act on emissions now.', de:'zwingend erforderlich, geboten', cat:'eloquent' },
    { t:'indispensable', reg:'formal', note:'So necessary it cannot be done without.' },
  ]},
  { plain: 'very big', members: [
    { t:'vast', pos:'adjective', d:2, reg:'neutral', note:'Enormous in extent or quantity.', def:'Of very great extent or quantity.', ex:'The internet gives access to a vast amount of information.', de:'riesig, gewaltig', cat:'eloquent' },
  ]},
  { plain: 'very bad', members: [
    { t:'appalling', pos:'adjective', d:2, reg:'neutral', note:'Shockingly bad; morally as well as qualitatively.', def:'Causing shock or dismay; dreadful.', ex:'The refugees were living in appalling conditions.', de:'entsetzlich, erschreckend', cat:'eloquent' },
    { t:'disastrous', pos:'adjective', d:2, reg:'neutral', note:'Causing great damage or failure.', def:'Extremely harmful in its consequences.', ex:'The policy proved disastrous for small businesses.', de:'katastrophal, verheerend', cat:'eloquent' },
  ]},
  { plain: 'very good', members: [
    { t:'outstanding', pos:'adjective', d:1, reg:'neutral', note:'Clearly better than the rest.', def:'Exceptionally good; standing out from the rest.', ex:'She gave an outstanding performance in the debate.', de:'hervorragend, herausragend', cat:'eloquent' },
    { t:'exceptional', pos:'adjective', d:2, reg:'neutral', note:'Unusually good; a cut above the ordinary.', def:'Unusually good; far above average.', ex:'The essay showed an exceptional command of language.', de:'außergewöhnlich', cat:'eloquent' },
  ]},
  { plain: 'very tired', members: [
    { t:'exhausted', pos:'adjective', d:1, reg:'neutral', note:'Completely drained of energy.', def:'Extremely tired; drained of strength.', ex:'After the night shift the nurses were utterly exhausted.', de:'erschöpft', cat:'descriptive' },
    { t:'drained', pos:'adjective', d:2, reg:'neutral', note:'Emptied of energy, often emotionally.', def:'Emotionally or physically emptied of energy.', ex:'Weeks of caring for her father left her emotionally drained.', de:'ausgelaugt, erschöpft', cat:'descriptive' },
  ]},
  { plain: 'very surprised', members: [
    { t:'astonished', pos:'adjective', d:2, reg:'neutral', note:'Greatly surprised, almost disbelieving.', def:'Greatly surprised or amazed.', ex:'Researchers were astonished by the speed of the change.', de:'erstaunt, verblüfft', cat:'descriptive' },
    { t:'taken aback', pos:'phrase', d:2, reg:'neutral', note:'Momentarily shocked or disconcerted.', def:'Surprised or disconcerted by something unexpected.', ex:'She was taken aback by the hostility of the response.', de:'überrascht, bestürzt', cat:'descriptive' },
  ]},
  { plain: 'very angry', members: [
    { t:'indignant', pos:'adjective', d:2, reg:'neutral', note:'Angry at something perceived as unfair.', def:'Angry at what is seen as unjust treatment.', ex:'Residents were indignant at being excluded from the decision.', de:'empört, entrüstet', cat:'descriptive' },
    { t:'incensed', pos:'adjective', d:3, reg:'formal', note:'Extremely angry; stronger than indignant.', def:'Extremely angry; enraged.', ex:'Voters were incensed by the sudden rise in fuel prices.', de:'wütend, aufgebracht', cat:'descriptive' },
  ]},
  { plain: 'very interested', members: [
    { t:'intrigued', pos:'adjective', d:2, reg:'neutral', note:'Curious and fascinated by something puzzling.', def:'Very curious and fascinated.', ex:'Scientists were intrigued by the unexpected result.', de:'fasziniert, neugierig', cat:'descriptive' },
    { t:'absorbed', pos:'adjective', d:2, reg:'neutral', note:'Completely engrossed in something.', def:'Completely engrossed in an activity.', ex:'He was so absorbed in the book that he missed his stop.', de:'vertieft, versunken', cat:'descriptive' },
  ]},
  { plain: 'very clear', members: [
    { t:'unequivocal', reg:'formal', note:'Admitting no doubt at all; strong.' },
    { t:'unambiguous', pos:'adjective', d:3, reg:'formal', note:'Open to only one interpretation.', def:'Not open to more than one interpretation.', ex:'The evidence points to an unambiguous conclusion.', de:'eindeutig, unmissverständlich', cat:'eloquent' },
  ]},
  { plain: 'very likely', members: [
    { t:'all but certain', pos:'phrase', d:2, reg:'neutral', note:'So probable it is practically certain.', def:'Almost completely certain.', ex:'A second referendum now looks all but certain.', de:'so gut wie sicher', cat:'eloquent' },
    { t:'highly probable', pos:'phrase', d:2, reg:'neutral-formal', note:'Very likely on the available evidence.', def:'Very likely to happen or be the case.', ex:'It is highly probable that prices will continue to rise.', de:'höchstwahrscheinlich', cat:'eloquent' },
  ]},
  { plain: 'problem', members: [
    { t:'shortcoming', pos:'noun', d:2, reg:'neutral', note:'A specific failing in something otherwise fine; measured.', def:'A fault or failure to meet a standard.', ex:'The main shortcoming of the plan is its cost.', de:'Schwäche, Mangel', cat:'eloquent' },
    { t:'obstacle', pos:'noun', d:1, reg:'neutral', note:'Something concrete blocking progress.', def:'Something that blocks progress or achievement.', ex:'Language remains the biggest obstacle to integration.', de:'Hindernis', cat:'eloquent' },
    { t:'predicament', pos:'noun', d:3, reg:'formal', note:'A difficult situation with no easy exit.', def:'A difficult, unpleasant situation.', ex:'Rising rents have left many families in a real predicament.', de:'Zwangslage, missliche Lage', cat:'eloquent' },
    { t:'pitfall', pos:'noun', d:2, reg:'neutral', note:'A hidden danger people fall into; implies avoidable.', def:'A hidden or unexpected danger or difficulty.', ex:'One pitfall of online learning is the lack of interaction.', de:'Fallstrick, Tücke', cat:'eloquent' },
    { t:'drawback', pos:'noun', d:1, reg:'neutral', note:'A disadvantage of an otherwise good option; essential for pro/con essays.', def:'A disadvantage or negative feature.', ex:'The main drawback of solar power is its intermittency.', de:'Nachteil', cat:'eloquent' },
    { t:'dilemma', pos:'noun', d:2, reg:'neutral', note:'A choice between two bad options — not just "a hard problem".', def:'A difficult choice between two undesirable options.', ex:'Voters face the dilemma of choosing between two flawed candidates.', de:'Dilemma, Zwickmühle', cat:'eloquent' },
  ]},
  { plain: 'change', members: [
    { t:'shift', pos:'noun', d:1, reg:'neutral', note:'A gradual move in direction — "a shift in attitudes".', def:'A gradual change in position or direction.', ex:'There has been a marked shift in public attitudes to privacy.', de:'Verschiebung, Wandel', cat:'eloquent' },
    { t:'transform', pos:'verb', d:2, reg:'neutral-formal', note:'Change fundamentally; implies a new form.', def:'To change something completely and for the better.', ex:'Digital technology has transformed the way we work.', de:'umgestalten, verwandeln', cat:'eloquent' },
    { t:'undermine', reg:'formal', note:'Weaken gradually from below; negative direction only.' },
    { t:'erode', pos:'verb', d:2, reg:'formal', note:'Wear away slowly; gradual and negative.', def:'To gradually wear away or weaken.', ex:'Repeated scandals erode public trust in institutions.', de:'untergraben, aushöhlen', cat:'eloquent' },
    { t:'reshape', pos:'verb', d:2, reg:'neutral', note:'Give a new form to; more moderate than transform.', def:'To change the form or character of something.', ex:'The pandemic has reshaped attitudes to remote work.', de:'umformen, neu gestalten', cat:'eloquent' },
    { t:'overhaul', pos:'verb', d:2, reg:'neutral', note:'Reform thoroughly; for systems and structures.', def:'To thoroughly reform or renovate a system.', ex:'Experts are calling on the government to overhaul the tax system.', de:'grundlegend reformieren, überarbeiten', cat:'eloquent' },
  ]},
  { plain: 'cause', members: [
    { t:'give rise to', reg:'formal', note:'Be the origin of — "give rise to concerns"; slightly detached.' },
    { t:'precipitate', reg:'formal', note:'Trigger something suddenly; sudden onset.' },
    { t:'exacerbate', reg:'formal', note:'Make an existing problem worse; requires a pre-existing problem.' },
    { t:'foster', pos:'verb', d:2, reg:'neutral-formal', note:'Encourage the growth of; positive direction.', def:'To encourage the development of something.', ex:'Small classes can foster closer relationships between staff and pupils.', de:'fördern, begünstigen', cat:'eloquent' },
    { t:'trigger', pos:'verb', d:1, reg:'neutral', note:'Set off immediately; abrupt.', def:'To cause something to start suddenly.', ex:'The assassination triggered a wave of unrest.', de:'auslösen', cat:'eloquent' },
    { t:'culminate in', pos:'phrase', d:3, reg:'formal', note:'Build up to a final result; needs a process before it.', def:'To reach a final point after a gradual build-up.', ex:'Months of protest culminated in the fall of the government.', de:'gipfeln in, münden in', cat:'eloquent' },
  ]},
  { plain: 'increase', members: [
    { t:'surge', pos:'noun', d:2, reg:'neutral', note:'A sharp sudden rise; dramatic.', def:'A sudden strong increase.', ex:'The city saw a surge in cycling during the pandemic.', de:'starker Anstieg, Welle', cat:'eloquent' },
    { t:'escalate', pos:'verb', d:2, reg:'neutral-formal', note:'Intensify step by step; usually negative.', def:'To increase or intensify, often rapidly.', ex:'A minor dispute quickly escalated into open conflict.', de:'eskalieren, sich zuspitzen', cat:'eloquent' },
    { t:'bolster', reg:'formal', note:'Strengthen deliberately — "bolster confidence".' },
    { t:'dwindle', reg:'neutral', note:'Shrink gradually to little; slow decline.' },
    { t:'curb', pos:'verb', d:2, reg:'neutral-formal', note:'Restrain deliberately — a policy verb.', def:'To restrain or keep something in check.', ex:'New regulations aim to curb carbon emissions.', de:'eindämmen, drosseln', cat:'eloquent' },
    { t:'taper off', pos:'phrase', d:2, reg:'neutral', note:'Decrease gradually and stop.', def:'To gradually lessen and then cease.', ex:'Demand for the product began to taper off after the holidays.', de:'allmählich nachlassen', cat:'eloquent' },
  ]},
  { plain: 'help', members: [
    { t:'facilitate', reg:'formal', note:'Make a process easier; about processes, not people.' },
    { t:'underpin', reg:'formal', note:'Provide the foundation for — "underpins the argument".' },
    { t:'alleviate', reg:'formal', note:'Make suffering less severe — "alleviate poverty".' },
    { t:'accommodate', pos:'verb', d:2, reg:'neutral-formal', note:'Adapt to fit someone’s needs.', def:'To adapt or make room for a need or view.', ex:'Schools must accommodate pupils with a wide range of abilities.', de:'entgegenkommen, Rücksicht nehmen auf', cat:'eloquent' },
  ]},
  { plain: 'people', members: [
    { t:'the general public', pos:'phrase', d:1, reg:'neutral', note:'Society at large, as an audience.', def:'Ordinary people as a whole.', ex:'The findings were made available to the general public.', de:'die breite Öffentlichkeit', cat:'society' },
    { t:'proponents', pos:'noun', d:2, reg:'formal', note:'Those in favour of a position; essential in argument essays.', def:'People who advocate for a theory or cause.', ex:'Proponents of the reform argue that it will boost growth.', de:'Befürworter', cat:'argumentation' },
    { t:'opponents', pos:'noun', d:1, reg:'neutral', note:'Those against a position.', def:'People who disagree with or resist something.', ex:'Opponents of the plan warn of hidden costs.', de:'Gegner', cat:'argumentation' },
    { t:'stakeholders', pos:'noun', d:2, reg:'formal', note:'Those with an interest at stake; business/policy register.', def:'People with an interest or concern in something.', ex:'The consultation involved all the relevant stakeholders.', de:'Interessengruppen, Beteiligte', cat:'society' },
    { t:'policymakers', pos:'noun', d:2, reg:'neutral', note:'Those who decide policy.', def:'People responsible for making policy.', ex:'Policymakers must weigh economic and social costs alike.', de:'politische Entscheidungsträger', cat:'society' },
    { t:"one's peers", pos:'phrase', d:2, reg:'neutral', note:'People of the same standing.', def:'People of the same age, status or ability.', ex:'Teenagers are strongly influenced by their peers.', de:'Gleichaltrige, Ihresgleichen', cat:'society' },
  ]},
  { plain: 'idea', members: [
    { t:'premise', reg:'formal', note:'The assumption an argument rests on.' },
    { t:'notion', pos:'noun', d:2, reg:'neutral-formal', note:'A concept, often one being questioned; mildly sceptical.', def:'A concept or belief, often loosely held.', ex:'The notion that money brings happiness is easily challenged.', de:'Vorstellung, Auffassung', cat:'abstract' },
    { t:'rationale', pos:'noun', d:2, reg:'formal', note:'The reasoning behind a decision.', def:'The set of reasons behind a decision or belief.', ex:'The rationale for the tax was never clearly explained.', de:'Begründung, Grundgedanke', cat:'abstract' },
    { t:'tenet', reg:'formal', note:'A core principle of a belief system.' },
    { t:'conception', pos:'noun', d:3, reg:'formal', note:'The way something is understood.', def:'A way of understanding or interpreting something.', ex:'Their conception of freedom differs sharply from ours.', de:'Vorstellung, Konzeption', cat:'abstract' },
  ]},
  { plain: 'difference', members: [
    { t:'disparity', reg:'formal', note:'An unfair inequality — "income disparity"; implies injustice.' },
    { t:'discrepancy', reg:'formal', note:'An inconsistency between figures or accounts; factual mismatch.' },
    { t:'divergence', pos:'noun', d:3, reg:'formal', note:'A growing apart of paths or views.', def:'A difference or moving apart between things.', ex:'There is a growing divergence between rich and poor regions.', de:'Divergenz, Auseinanderentwicklung', cat:'abstract' },
    { t:'nuance', reg:'neutral-formal', note:'A fine distinction that matters.' },
    { t:'distinction', pos:'noun', d:2, reg:'neutral', note:'A clear difference you are drawing — "draw a distinction between".', def:'A clear difference or contrast between things.', ex:'It is important to draw a distinction between cause and correlation.', de:'Unterscheidung', cat:'abstract' },
  ]},
  { plain: 'difficult', members: [
    { t:'demanding', pos:'adjective', d:2, reg:'neutral', note:'Requiring much effort.', def:'Requiring much skill, effort or attention.', ex:'Medicine is one of the most demanding degree courses.', de:'anspruchsvoll, fordernd', cat:'descriptive' },
    { t:'formidable', reg:'formal', note:'Difficult in an impressive way; implies respect.' },
    { t:'intractable', pos:'adjective', d:3, reg:'formal', note:'Resisting all attempts at solution; for long-running problems.', def:'Hard to control, manage or solve.', ex:'Poverty remains one of the most intractable problems of our age.', de:'hartnäckig, unlösbar', cat:'eloquent' },
    { t:'onerous', pos:'adjective', d:3, reg:'formal', note:'Burdensome; for duties and obligations.', def:'Involving a heavy burden or obligation.', ex:'Small firms complain that the new rules are onerous.', de:'beschwerlich, belastend', cat:'eloquent' },
    { t:'contentious', reg:'formal', note:'Causing disagreement — "a contentious issue".' },
  ]},
  { plain: 'clear', members: [
    { t:'evident', pos:'adjective', d:2, reg:'neutral-formal', note:'Plain from the evidence.', def:'Clearly seen or understood; obvious.', ex:'It is evident from the data that the policy has failed.', de:'offensichtlich, ersichtlich', cat:'eloquent' },
    { t:'conspicuous', pos:'adjective', d:3, reg:'formal', note:'Standing out visibly; can be negative.', def:'Clearly visible; attracting notice.', ex:'There was a conspicuous absence of women on the panel.', de:'auffällig, deutlich sichtbar', cat:'eloquent' },
    { t:'self-evident', pos:'adjective', d:2, reg:'formal', note:'Needing no proof; do not use to dodge proving things.', def:'Obvious without needing explanation or proof.', ex:'The authors treat as self-evident what actually needs arguing.', de:'selbstverständlich, offenkundig', cat:'eloquent' },
    { t:'discernible', pos:'adjective', d:3, reg:'formal', note:'Perceptible if you look carefully; subtle but detectable.', def:'Able to be perceived or recognised.', ex:'There is no discernible link between the two events.', de:'erkennbar, wahrnehmbar', cat:'eloquent' },
  ]},
  { plain: 'old', members: [
    { t:'long-standing', pos:'adjective', d:2, reg:'neutral', note:'Existing for a long time — "a long-standing tradition".', def:'Having existed for a long time.', ex:'The two nations have a long-standing trade relationship.', de:'langjährig, alteingesessen', cat:'eloquent' },
    { t:'entrenched', reg:'formal', note:'Firmly established and hard to change; usually negative.' },
    { t:'obsolete', pos:'adjective', d:2, reg:'formal', note:'Entirely superseded; stronger than outdated.', def:'No longer produced or used; out of date.', ex:'The technology became obsolete within a decade.', de:'veraltet, überholt', cat:'eloquent' },
    { t:'emerging', pos:'adjective', d:1, reg:'neutral', note:'Newly appearing — "an emerging trend".', def:'Becoming apparent or coming into existence.', ex:'The report examines emerging trends in renewable energy.', de:'aufkommend, sich abzeichnend', cat:'eloquent' },
    { t:'unprecedented', reg:'formal', note:'Never having happened before; use precisely, it is overused.' },
    { t:'nascent', pos:'adjective', d:3, reg:'formal', note:'Just beginning to develop; academic.', def:'Just coming into existence and beginning to develop.', ex:'The nascent industry still depends heavily on subsidies.', de:'entstehend, im Entstehen begriffen', cat:'academic' },
  ]},
  { plain: 'strong', members: [
    { t:'cogent', reg:'formal', note:'Clear, logical and convincing.' },
    { t:'robust', pos:'adjective', d:2, reg:'neutral-formal', note:'Able to withstand challenge; also for data or systems.', def:'Strong and able to withstand challenge.', ex:'The study is based on robust statistical evidence.', de:'robust, belastbar', cat:'eloquent' },
    { t:'tenuous', reg:'formal', note:'Very weak, barely holding — "a tenuous link".' },
    { t:'specious', pos:'adjective', d:3, reg:'formal', note:'Superficially plausible but actually wrong; strong criticism.', def:'Seeming reasonable but actually false.', ex:'The argument rests on a specious comparison.', de:'trügerisch, scheinbar plausibel', cat:'argumentation' },
    { t:'unsubstantiated', pos:'adjective', d:3, reg:'formal', note:'Asserted without evidence.', def:'Not supported or proven by evidence.', ex:'The article makes several unsubstantiated claims.', de:'unbelegt, unbegründet', cat:'argumentation' },
  ]},
  { plain: 'result', members: [
    { t:'ramifications', reg:'formal', note:'Complex consequences spreading outward; usually plural, often negative.' },
    { t:'implications', pos:'noun', d:2, reg:'neutral-formal', note:'What follows logically from something.', def:'The likely consequences of an action or decision.', ex:'The ruling has serious implications for free speech.', de:'Auswirkungen, Implikationen', cat:'academic' },
    { t:'repercussions', pos:'noun', d:3, reg:'formal', note:'Serious after-effects; negative.', def:'Unintended and usually harmful consequences.', ex:'The decision had lasting repercussions for the whole region.', de:'Nachwirkungen, Folgen', cat:'academic' },
    { t:'upshot', pos:'noun', d:2, reg:'neutral', note:'The practical outcome; slightly informal.', def:'The eventual outcome or conclusion.', ex:'The upshot of the negotiations was a fragile compromise.', de:'Ergebnis, Fazit', cat:'academic' },
    { t:'corollary', reg:'formal', note:'Something that follows necessarily; academic.' },
  ]},
];

// Part B — essay phrases, grouped by discourse function (stored in usageNote).
const PHRASES = [
  { fn:'Framing a topic', items:[
    { t:'has become a focal point of debate', ex:'Immigration has become a focal point of debate across Europe.', de:'ist zu einem zentralen Streitpunkt geworden' },
    { t:'lies at the heart of the discussion', ex:'The question of fairness lies at the heart of the discussion.', de:'steht im Zentrum der Diskussion' },
    { t:'warrants closer examination', ex:'This assumption warrants closer examination.', de:'verdient eine genauere Betrachtung' },
    { t:'raises the question of whether', ex:'The case raises the question of whether privacy can survive online.', de:'wirft die Frage auf, ob' },
    { t:'the issue is far from clear-cut', ex:'When it comes to censorship, the issue is far from clear-cut.', de:'die Frage ist alles andere als eindeutig' },
  ]},
  { fn:'Structuring and sequencing', items:[
    { t:'it is worth considering, first, that', ex:'It is worth considering, first, that the data are incomplete.', de:'zunächst ist zu bedenken, dass' },
    { t:'this brings us to a further point', ex:'This brings us to a further point about accountability.', de:'dies führt uns zu einem weiteren Punkt' },
    { t:'a second, related concern is', ex:'A second, related concern is the cost to taxpayers.', de:'ein zweites, damit verbundenes Anliegen ist' },
    { t:'having established that, we can turn to', ex:'Having established that, we can turn to the counterarguments.', de:'nachdem dies geklärt ist, können wir uns zuwenden' },
  ]},
  { fn:'Adding and reinforcing', items:[
    { t:'what is more', ex:'The plan is costly; what is more, it is unlikely to work.', de:'darüber hinaus, überdies' },
    { t:'not least because', ex:'The reform matters, not least because it affects millions.', de:'nicht zuletzt, weil' },
    { t:'this is compounded by', ex:'The housing shortage is compounded by rising interest rates.', de:'dies wird noch verschärft durch' },
    { t:'a further consideration is', ex:'A further consideration is the impact on rural areas.', de:'ein weiterer Gesichtspunkt ist' },
  ]},
  { fn:'Contrasting', items:[
    { t:'by contrast', ex:'Southern regions grew quickly; by contrast, the north stagnated.', de:'im Gegensatz dazu' },
    { t:'conversely', ex:'Conversely, stricter rules may drive activity underground.', de:'umgekehrt' },
    { t:'this stands in stark contrast to', ex:'This stands in stark contrast to the official figures.', de:'dies steht in scharfem Gegensatz zu' },
    { t:'the reverse is arguably true', ex:'Far from helping, the reverse is arguably true.', de:'das Gegenteil trifft wohl eher zu' },
  ]},
  { fn:'Conceding, then countering', items:[
    { t:'while it is true that', ex:'While it is true that costs are high, the long-term savings are greater.', de:'zwar trifft es zu, dass' },
    { t:'admittedly', ex:'Admittedly, the evidence is mixed; that said, the trend is clear.', de:'zugegebenermaßen' },
    { t:'there is some merit in this view, yet', ex:'There is some merit in this view, yet it overlooks the human cost.', de:'an dieser Ansicht ist etwas dran, doch' },
    { t:'this argument holds only insofar as', ex:'This argument holds only insofar as the data remain reliable.', de:'dieses Argument gilt nur insofern, als' },
    { t:'granted', ex:'Granted, the reform is imperfect; even so, it is a step forward.', de:'gewiss, freilich' },
  ]},
  { fn:'Exemplifying and specifying', items:[
    { t:'a case in point is', ex:'A case in point is the collapse of the local textile industry.', de:'ein Paradebeispiel dafür ist' },
    { t:'this is borne out by', ex:'This is borne out by decades of research.', de:'dies wird bestätigt durch' },
    { t:'as illustrated by', ex:'As illustrated by recent events, trust is easily lost.', de:'wie verdeutlicht durch' },
    { t:'to take one example among many', ex:'To take one example among many, consider the fishing industry.', de:'um nur ein Beispiel von vielen zu nennen' },
    { t:'more specifically', ex:'More specifically, the policy targets first-time buyers.', de:'genauer gesagt' },
  ]},
  { fn:'Cause and consequence', items:[
    { t:'consequently', ex:'Funding was cut; consequently, waiting lists grew.', de:'folglich, infolgedessen' },
    { t:'as a direct result of', ex:'As a direct result of the strike, deliveries were delayed.', de:'als unmittelbare Folge von' },
    { t:'this in turn gives rise to', ex:'Automation displaces workers, which in turn gives rise to new tensions.', de:'dies wiederum führt zu' },
    { t:'the knock-on effect of this is', ex:'The knock-on effect of this is higher prices for consumers.', de:'die Folgewirkung davon ist' },
    { t:'with the consequence that', ex:'The border closed, with the consequence that trade collapsed.', de:'mit der Folge, dass' },
  ]},
  { fn:'Hedging and qualifying', items:[
    { t:'it would be an overstatement to claim that', ex:'It would be an overstatement to claim that the crisis is over.', de:'es wäre übertrieben zu behaupten, dass' },
    { t:'the evidence points tentatively towards', ex:'The evidence points tentatively towards a modest recovery.', de:'die Belege deuten vorsichtig auf ... hin' },
    { t:'to a considerable extent', ex:'The outcome depends, to a considerable extent, on funding.', de:'in erheblichem Maße' },
    { t:'one might reasonably argue that', ex:'One might reasonably argue that the risks were foreseeable.', de:'man könnte mit gutem Grund argumentieren, dass' },
    { t:'it is difficult to say with certainty whether', ex:'It is difficult to say with certainty whether the trend will last.', de:'es lässt sich nur schwer mit Sicherheit sagen, ob' },
  ]},
  { fn:'Emphasising and evaluating', items:[
    { t:'what is striking is that', ex:'What is striking is that the pattern repeats across countries.', de:'auffällig ist, dass' },
    { t:'crucially', ex:'Crucially, the reform leaves the poorest untouched.', de:'entscheidend ist' },
    { t:'this is precisely why', ex:'This is precisely why oversight matters so much.', de:'genau deshalb' },
    { t:'the significance of this lies in', ex:'The significance of this lies in its long-term effects.', de:'die Bedeutung liegt darin' },
    { t:'it is telling that', ex:'It is telling that no official was willing to comment.', de:'es ist bezeichnend, dass' },
  ]},
  { fn:'Concluding', items:[
    { t:'on balance', ex:'On balance, the benefits outweigh the drawbacks.', de:'alles in allem, unterm Strich' },
    { t:'taken together, these considerations suggest', ex:'Taken together, these considerations suggest a cautious approach.', de:'zusammengenommen legen diese Überlegungen nahe' },
    { t:'the weight of evidence favours', ex:'The weight of evidence favours early intervention.', de:'die Beweislage spricht für' },
    { t:'if any conclusion can be drawn, it is that', ex:'If any conclusion can be drawn, it is that reform is overdue.', de:'wenn überhaupt ein Schluss möglich ist, dann der, dass' },
  ]},
];

module.exports = { CLUSTERS, PHRASES };
