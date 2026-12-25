# Learn Accelerated: product plan

Status: version 18 is built. New in it: Software 2 and AI 2 have their first units, so every subject has a second volume. In the curriculum every subject is divided into volumes, and Software is about understanding and steering code, not about typing it. Every unit has at least one open challenge, 18 in all, on five kinds of workbenches. Circuits and Matter are the only units with a workshop as well, and seven topics in Circuits still have no challenge. This page describes the app as it is. `VISION.md` says what it should become, `LEARNING.md` how it teaches, `CURRICULUM.md` lists all lessons to come, and `TASKS.md` says what is next.

## Goal

An app for PC and phone that helps people become better inventors. Today it is made for one person and three subjects: hardware, software and AI. It should be able to grow into a product with many subjects. It should build:

1. Deep understanding of how things work, down to first principles.
2. The ability to explain those things simply.
3. The habit of asking why things are the way they are.
4. New ideas that come out of that understanding.
5. The skill to build things, not only talk about them.

It is not a note-taking app or a video course. The user thinks and builds; the app prompts, checks and remembers. It should feel like a product that other people would pay for.

## Principles

- **Every subject is a tree that grows from the bottom up.** Hardware starts with one atom, software with one instruction, AI with a line through some dots. The map shows what builds on what, where the user is and what comes next. Together they lead from an atom to an AI model on the user's own machine.
- **The phone is a full citizen.** Everything can be done with one finger, offline, in the minutes that are free.
- **Do first, read later.** On a lesson screen there is one thing to do and at most a few sentences. The full text is in the Library, for looking things up.
- **No AI and no running costs.** Every answer is checked by the app itself.
- **Nothing is locked.** The app recommends an order. Whoever knows something already proves the topic with a few questions, or takes the checkpoint of a unit.
- **Honest progress.** Nothing is awarded for opening the app. Every point stands for something the user has shown, and the rating falls as well as rises.
- **Say it once, ask it in many ways.** Every fact is written down once. The explanation, the sheet and the questions are made from it.
- **Research before opinion.** What the app does about learning follows from studies, and `LEARNING.md` names them, with their limits.

## The lesson: seven stages

Every lesson is a question about something real, such as "How can a solid piece of silicon be a switch with no moving parts?"

| Stage | What the user does | Why it is there |
|---|---|---|
| Start | Sees the question of the lesson, what they can do afterwards, and how it goes: first learning, then ten questions that count. Nobody is asked anything. Whoever likes can guess the answer first and say how sure they are | Whoever knows the goal learns with a purpose. Guessing helps only for exactly this question, so it is an offer and not a gate |
| Discover | Learns in blocks of four to eight cards: small first steps, one word or one sign at a time, each with an example, short moving scenes, and the idea in three short lines and a comparison. After each block comes a quick check of three to five questions about exactly these cards. After a mistake the explanation is back at once, and the question once more at the end. Then the question of the lesson is answered | Explaining comes before asking. Recalling after a few minutes beats watching on, and works better than answering with the text still in view. Whoever knows the words before the explanation can follow it. A picture and a voice together beat a page of text. A comparison ties the new thing to a known one |
| Play | In newer lessons first works out numbers, with as much help as fits: from a solved example to a new situation without hints. Then predicts the result and solves a game with the real mechanism | Help that shrinks from example to example beats starting with a blank page. A wrong prediction shows a gap that reading hides |
| Dig | Taps down a chain of "why" until it ends in a law, a trade-off, a habit or something nobody knows | Goes from surface facts to causes, and shows where invention is possible |
| Teach | Puts the causes in order, finds the mistake in somebody else's explanation, then explains it out loud without the technical words | Unclear explanations reveal unclear understanding |
| Invent | Breaks an assumption, writes one sentence and picks the cheapest test. Can be skipped | Turns knowledge into ideas |
| Prove | Answers ten questions that fit, without help, none of which came up in the lesson before: every kind of thinking once, the least proven one first, then whatever is unclear, and up to three more after mistakes. **Here it counts** | Right after an explanation everything seems clear. Only questions without help show what is really there |

**How it felt, in two taps.** At the end of a lesson the app asks "How was this lesson?" (too easy, just right, too hard) and "Was it fun?" (yes, a little, no). Nobody has to answer, and another tap changes the answer. It is an opinion, so it never moves the rating: people often feel that they learned less exactly when they learned more. Whoever proves a topic without going through the lesson is not asked. So far the answers are only saved, nothing uses them.

**Nobody has to know anything.** The user tried the first coding lessons and said they were too fast and assumed too much. Since then three rules hold. Every word and every sign is explained before a lesson uses it. A step has one idea and one example, so whoever knows it taps once and is through. And a word with a dotted line shows its meaning when it is tapped, also words from earlier lessons.

**Code is read before it is written.** The learner goes through a program line by line and sees what lies in each box, then says what a program will do, fills gaps, puts lines in order, finds the wrong line, and only then writes one line of their own.

**First learning, then testing.** The user tried some lessons and said: "it gets straight to like testing you instead of learning and then testing [...] we gotta balance the two". Until then a lesson opened with a question, and nearly every card after it was rated. Now six stages are for learning. Nothing can be lost there: quick checks, whys, worked problems and explaining do not move the rating, and a mistake is not red at the bottom but brings the explanation back. Whoever leaves in the middle of a check comes back to the explanations it is about. Only two things bring points on the way, a right guess before the lesson and a game that was won. In Prove, the last stage with the yellow bar, the answers count. Each of them counts one and a half times, because ten questions now stand for the whole lesson. With simulated learners the points after weeks are about the same as before (`tools/learners.mjs`). Right after a lesson the points of a single topic are a little less exact, because fewer answers count, and the first recall evens that out.

Whoever knows the topic already goes straight to Prove. Ten questions, and whoever knows 40 of 100 on that day has learned the topic and can skip the lesson.

At the end the user sees how much of the topic they know today, how much of it will be left in a month, in which kinds of thinking, and what is missing most. They also get a **principle**: the idea of the lesson in one line that works in other fields too, such as "Let a small signal control a large flow without being part of it". Principles are the raw material for the Forge. Next to it are one or two free university lectures that go on from here. Below is the **sheet**: the whole lesson on one page, like a page in a notebook, with pictures, words, formulas, causes, typical mistakes and room for an own note. It can be covered for testing oneself, and printed.

Whoever opens a finished stage again gets other questions.

## Why somebody learns this

Every lesson has an entry in `app/content/makers.js`, the learner's reason and the inventor's side of the topic:

- **"After this you can ..."** on the first card: something one can do afterwards, not a topic.
- **"In their place"** in the stage Invent: a real situation of the people who made it, with what they knew then, and a decision. Then what they did and what came of it, with a source. It counts for the rating as "use it".
- **"Still open today"**: a question that nobody has solved well yet, and why it is worth a lot.

## Help that follows the learner

The same help for everybody holds back one of two people: solved examples help beginners and slow down those who know more. So every topic has a help level.

| Level | What the learner gets |
|---|---|
| 0 | A solved example, step by step, and then one to do |
| 1 | An example with the last step missing |
| 2 | Only the first step |
| 3 | The whole problem, with a hint for every step on request |
| 4 | A new situation without hints |

It starts where the points of the topic say. Two problems right at the first try: one level up. Two wrong ones, or the last hint: one level down. After a wrong answer the app says what is wrong with the number, for example "off by a factor of 1,000, look at the units", and there is a second try, but only the first answer counts.

## The problem set

After the lessons of a unit come problems like in the homework of a university course: one for each lesson, mixed, and each needs ideas from several lessons. The learner sees as much of the way as the help level says. The numbers are new each time, and after a week the app suggests the next set.

Every unit has one: 66 problems in all, 16 of them in Circuits. A round takes one problem for each lesson, but four at least and seven at most. A long text shows the situation in normal type and only the question large.

## The workshop

Recognising a right answer is not the same as being able to do something. So a unit ends with a workshop: one real thing, built in 30 to 60 minutes from everything the unit taught.

- The learner decides something at the start, and every number after that follows from it.
- There is nothing to choose from. Numbers are typed, circuits built, crystals grown until they fit.
- Three hints per step, from a nudge to the way itself. After that the app can do the step, but then it does not count as done alone.
- A picture and a data sheet grow with every step. At the end stands an idea of the learner's own, which goes to Build, Ideas.
- Everything is saved at every step.

## The open challenge

In a workshop every step is given. In an open challenge there is only a goal and three to five limits, and many designs are right. It is the only place where the last 22 points of a topic can be won.

- **The numbers are one's own.** They come from the random `id` of the learner, so a design from a friend does not fit.
- **Eight decisions of an engineer,** which experts make and school exercises usually take away: what matters, what may be left out, what to expect. Each challenge asks the four to six that matter for it. In the first challenge of a unit the app asks them one after the other, in the next two rounds it only looks back at the end, and later it does not ask. It counts per unit, because who can design a filter does not know yet what matters in a chip.
- **A prediction before the first test,** then as many tests as one likes. The app runs the design and shows every limit with what was measured.
- **The result:** 60 of 100 for keeping all limits, up to 30 for how good the design is compared with the best one we know, up to 10 for the prediction. Every hint costs 8, and a design that works is worth at least 40. Handing in works only when all limits are kept.
- **Afterwards** the app shows which way was taken, which other ways exist, and why the best known design is good.
- **It comes back** after 21, 60 and 120 days with new numbers. A better design in the same round counts, too.

There are 16, at least one in every unit. A challenge says with `bench` on what it is built:

| Workbench | Challenges |
|---|---|
| Circuit board | A lamp that lasts, Power for an old radio, A voice without the whistle |
| Gates | One stroke of a digit, Four sensors vote, Not even a flicker |
| Kit of choices, with a picture that shows what they do | More from the sun, A chip of your own, From one corner to the other, A place for everything, A shop that never sleeps, The smallest network, Names that do not exist, An assistant that knows the papers, A week of code from a machine, A second look |
| Blocks of a program | Rooms it has never seen |
| Table of numbers | What does "it" mean? |

Nothing on them is made up on the spot: each design is calculated with the same rules that the lessons teach, and a test calculates the important ones in a second way. Where a number is an assumption, the challenge says so under "Good to know". Four of them also test with cases the learner cannot see before (rooms, sentences, new examples, patients of a new clinic), because a design that only fits what is known is the most common mistake in software and AI.

## The rating

One number says how much somebody will still know in a month. The whole app is built around it.

- **It has a scale like in chess, because the user asked for it on 2026-12-24.** It starts at 0. 400 points more mean knowing about twice as much: `400 * log2(1 + sum / 100)`, where the sum of all topics is what somebody knows. So the first lessons bring a lot (about 165 for a good one), and later ones less (about 46 at 800, 23 at 1,200). 800 is meant as average, 1,200 as above average, 1,600 as strong, 2,000 as outstanding, 2,400 as among the best. That is an estimate which nobody has measured, and "How it works" says so. It is about knowledge and not about intelligence.
- **The numbers keep their meaning when the app grows,** because the scale has no end and does not depend on the number of topics. With the 53 topics of today nobody can have more than about 2,270.
- **Every subject has its own number** on the same scale. They do not add up.
- **Behind it is the sum of all topics.** Every topic goes from 0 to 100. 78 of them stand for what somebody knows and can use, 22 for what they design. Half of the 78 means: about half of all questions about it, from easy to hard, would be right in a month, even without any practice until then. So it means something by itself, grows with every lesson, and can be compared between people, subjects and kinds of thinking.
- **In a month, not today.** Right after a lesson everybody knows a lot, and much of it is gone soon. A number from that moment would reward cramming, and two people could not be compared unless they had learned on the same day. What is there today as well is shown as the pale part of every circle.
- **It has a margin.** 1,100 can mean that the true number is most likely between 1,060 and 1,140. The margin comes from few answers, kinds of thinking that were not shown yet, and what nobody can know about a memory. It shrinks with every answer. Only "How it works" shows it, because one plain number is what people look at and compare.
- **Six kinds of thinking share the 100 points:** know it (10), say why (15), work it out (20), use it (15), spot mistakes (10), build and design (30). Of the last 30, games and workshops can bring 8, and only open challenges the other 22. A kind that was never shown counts at most half. So easy facts alone lead nowhere.
- **Only what is proven counts.** Like in chess, the learner and every question are on the same scale, and a hard question says more than an easy one. The app counts from the careful end of what is likely. A new topic starts at 0.
- **Learning costs nothing, showing counts.** In a lesson only the last stage counts, see "First learning, then testing". Practice, problem sets, workshops and designs count too. How much depends on the difficulty, on the chance of guessing it, and on the help. A question that was asked before counts only half at first, because the answer may be remembered instead of the topic. "I don't know" costs less than a wrong answer.
- **It fades.** The points follow the forgetting curve, down to a third. A right answer brings them back, and every recall after a night or longer makes them stay longer. What somebody knew before the lesson has lasted for a while already, so it fades more slowly than what is new today. Three lights show it: days, weeks, months.
- **It checks itself.** Before every answer without help the app writes down how likely it is right. Rating, "How it works" shows both: what was expected and what happened. If the number is true, they agree.
- **Titles** from Newcomer to Inventor stand at fixed numbers of the scale. The highest ones need the larger curriculum.

What the app makes of it:

- **The coach** always has a list of what to do next, with the points and the minutes of each: recall what fades, the next lesson, open mistakes, weak topics, and gaps that later lessons build on. It leads Home, the rating page and the end of every round.
- **The next question fits.** It is chosen a little below the learner's level, so that about 7 of 10 are right, whoever is learning. Mistakes come back on another day until they are right.
- **Strengths and weaknesses.** A kind of thinking counts as weak when it is clearly below the learner's own level, not because it is harder for everybody.
- **How somebody learns** is shown apart from what they know: how fast they catch on, how deep they go, what stays, and whether they know what they know.

How far it can be trusted: `tools/learners.mjs` simulates learners whose knowledge is known. For them the number is usually a little below the truth, and too high in 3 to 12 of 100 topics. A lesson without a single mistake brings about 33 points: about 65 are known that day, and the rest would fade. With recall, more than three times as much is left after 90 days as with lessons alone, for about 55 percent more time. But these learners are a model. The difficulty of every own question was set by hand, too. Only real answers can tell whether both are right. The table in "How it works" collects them, and `asked` in the saved state has every question.

Tried and left out: a forgetting speed for every single person. It sounds right, but it needs far more answers than anybody gives in the first months, and until then it made the numbers worse, not better. The margin contains it instead.

## The days somebody learned

A calendar with one square per day, on Home and under Rating, Memory. The more was learned on a day, the greener it is: `app/core/days.js` weighs a question as 1, a stage of a lesson as 3, a problem set or a checkpoint as 8, a workshop as 20 and an open challenge as 25. From 15, 45 and 90 on the green gets stronger. It says how much somebody worked, not how much they know, so it brings no points and there is no streak to lose.

## Answers from somewhere else

The score is worth nothing when an AI answers. What the app does about it, without a camera and without blaming anybody:

- **Whoever leaves the window for more than four seconds while a question is open** gets no points for a right answer. A wrong one counts as always, or leaving would be a way out. The next question counts again. Games, workshops and challenges are free, because nobody can look those up. `app/focus.js` watches, `answer` in `store.js` decides.
- **The text of a question cannot be marked and copied,** and code from outside cannot be pasted into the editor.
- **It fades, and it comes back with other numbers.** Whoever looks everything up has to do that every week.

What it cannot stop: a second phone, or somebody who changes the own save. In 49 studies, tests without supervision gave higher results by 0.20 standard deviations, less when the answers were hard to find on the internet ([Steger, Schroeders and Gnambs 2020](https://econtent.hogrefe.com/doi/10.1027/1015-5759/a000494)).

## A score for a CV (idea of the user, not decided)

The user would like the number to become a standard that people can put on a CV (2026-12-24). A number that everybody can write into the own save cannot do that. Three steps, each only when the one before works:

1. **Show the work.** A page with the designs from the open challenges, the points per topic and the days. LinkedIn ended its skill tests and gave as the reason that employers prefer examples of applied skills ([LinkedIn](https://www.linkedin.com/help/learning/answer/a1690529)). Needs the published app.
2. **A checked score.** The questions of one sitting come from a server with own numbers and a time limit, and a second sitting a month later has to agree. The CV gets a link with a date that anybody can open, and the number there fades as well. Needs a server and accounts.
3. **Supervised.** A camera, an identity document and people who look at the recording, like the Duolingo English Test does. Costs money for each test and brings legal duties for personal data.

This must not become the level test that the user rejected: nobody has to take it, and it does not change the rating in the app.

## Comparing with others

The number says how much somebody really learned, and people who have the app compare exactly that. Nothing else: no quiz against each other and no comparison with people who do not use the app. The user decided this on 2026-12-23, after version 7 had both for one day.

- **The number is the same for everybody.** The same topics, the same 100 points for each, and what will be left in a month. So it does not matter who learned yesterday and who learned in summer.
- **A card** is a short text with name, points, and the points of every topic. The learner sends it with any chat program, and whoever has the app pastes it in. Then this person is in the list.
- **Everybody fades.** The card also says how much would be left after 3, 10, 30, 60, 120 and 365 days without practice. So an old card does not keep somebody on top who stopped learning. A new card shows what was learned since.
- **Side by side** shows who knows more about which topic. That is the useful part: it says what one could learn from the other.
- Everybody has a random `id`, so two people with the same name stay two people, and one person with two devices stays one.

**A list of everybody that fills itself** is the next step, and the cards are ready for it: the app would send the same text to a small service and get the texts of the others back. It needs two things that only the user can do: publish the app, because nobody else can have it before that, and a free account for the place where the list is kept. At the end of 2026 Cloudflare allows 100,000 requests a day without cost, which is enough for thousands of people. Then also to decide: who may be seen by whom, a name that is not the real one, how somebody deletes their entry, and what to do about invented numbers. Everybody can write any number into their own save, and only answers that are checked on a server would prevent that.

## What research says about learning

The studies, what the app does because of them, and the whole teaching algorithm are in `LEARNING.md`.

Where the ideas for the calculation come from:

- Ability and difficulty on one scale, in learning apps: [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf), and in use at [Math Garden](https://dare.uva.nl/id/67ab8977-5e36-4f9f-962d-be294f2b8c09)
- Keeping how sure the number is: [TrueSkill](https://en.wikipedia.org/wiki/TrueSkill)
- The forgetting curve and how recall makes memory last longer: [FSRS](https://expertium.github.io/Algorithm.html)
- Finding out with few questions what somebody knows, because topics build on each other: [ALEKS](https://arxiv.org/pdf/1511.06757) and [Math Academy](https://www.justinmath.com/individualized-spaced-repetition-in-hierarchical-knowledge-structures)
- Tests that stop as soon as the result is clear: [Welch and Frick 1993](https://tedfrick.sitehost.iu.edu/cat/WelchFrick1993.pdf)

### Where a why chain ends

- **Law of nature**: cannot be changed, only worked around.
- **Trade-off**: chosen because it beat the alternatives under certain conditions. Worth another look when the conditions change.
- **Convention**: done this way because it always was. The best place to look for inventions.
- **Unknown**: nobody knows, or the user does not know yet. Becomes an open question.

## The parts of the app

Five places, on the left on a PC and at the bottom on a phone. Everything has exactly one place, named after what one does there. The Library and the settings are apart, because they are for looking something up.

| Place | What is there |
|---|---|
| **Home** | The best thing to do now on a dark stage: the topics that fade with a bar for each, what will be built, or a scene from the next lesson. Below: what comes after that with points and minutes, the people around you in the ranking, the calendar of your days, and a card for every subject |
| **Learn** | The map of a subject, opened where you were last: a tree like a circuit board. A subject with **levels** has one map for each, with tabs on top, for example Hardware 1 and Hardware 2. Level 1 goes once through everything and explains how it works, level 2 goes over it again with the calculations and limits of people who build it. Nothing is locked, and the points of all levels go into the same number. A tap on a lesson shows its stages and what it builds on. Current flows where something is learned. After the lessons of a unit come the **problem set**, the **workshop**, the **open challenge** and the **checkpoint** (ten mixed questions, eight to pass, also the way to skip a unit) |
| **Practice** | A round the coach puts together from a pool of about 5,200 kinds of questions, many with new numbers every time: what fades, what went wrong, what is missing most. Also one topic, one kind of thinking, all open mistakes, problem sets, and the Climb: harder with every right answer, over after three mistakes |
| **Build** | Three tabs. **Projects:** the open challenges (a goal and limits, an own design, a test) and the workshops (one bigger thing per unit, step by step), each with its picture, points and time. **Games:** all games, and code missions as an extra for those who like to write code themselves, up to three stars each: solving it, predicting right, the best solution. **Ideas:** three cards (a principle the user knows, a real problem, a twist), one sentence, and a first test aimed at the biggest worry |
| **Rating** | Five tabs. **Overview:** the number, its history, what brings it up most, and the six kinds of thinking. **Topics:** every topic by every kind of thinking, one tap away from training exactly that. **Memory:** when each topic comes back, how somebody learns, the calendar, and the principles collected. **Compare:** the own card, the list of all people one has a card of, and two people side by side. **How it works:** the rules, whether the number is true, and the studies |
| Library | One sheet for every lesson, a search over all words and formulas, and behind it the full text, photos, sources and videos. At the end 18 university courses, and which lessons prepare for each lecture |

## How it looks

The user asked on 2026-12-24 for a professional look in which everything has a place that makes sense. The rules since then:

- **A colour always means something.** Orange, green and violet are the subjects. Yellow is points, and nothing else. Black on light and yellow on dark is the main thing to do. Red and green in an answer are wrong and right. The only other green is the calendar of the days, because the user asked for it like that.
- **One loud thing per page.** At most one dark stage with one solid button. Everything else is a calm surface with a thin line, without shadows.
- **Numbers of points** are yellow pills, or yellow on dark. The learner's own number is always at the same place: bottom left on a PC, top right on a phone and in every lesson.
- **One typeface**, Instrument Sans, which the app brings along, so it looks the same everywhere. Films keep the narrow Barlow, because their drawings are made for it.
- **In a lesson** the seven stages are one line in seven pieces, and the current piece fills with every card. Nothing else distracts.
- Between a phone and a full window (761 to 1060 pixels) the menu is a strip of icons.

## The path

| Track | Units |
|---|---|
| Hardware | Matter, Circuits, Switches, The machine |
| Software | Programs, Systems |
| AI | Learning machines, Language, AI in real life |

## Missions

- **Games**: free, in the app, with the real mechanism and not a quiz in disguise. They look like the thing they are about: resistors have the colour rings of their value, a chip has cores that get hot, memory has rows of capacitors. The circuit board can switch between real parts and the diagram an engineer draws.
- **Code**: free, written by hand in small pieces and checked by tests. They come after the games as expert missions and can be skipped, so that no lesson depends on being able to write code.
- **Parts**: cheap components. Later.

## From one user to a product

The order matters: first find out whether it teaches, then make it bigger, then sell it.

1. **One user, two devices.** Built. The phone version is a website that can be installed. It costs nothing to run and needs no app store.
2. **Five to ten testers.** Send them the address. Watch where they stop, and whether they still know things after two weeks. The rating and `asked` in the saved state show it, and the real answers correct the difficulties of the questions.
3. **More subjects.** The app is ready for them, the work is the content: every lesson needs its text, a film, a game, tasks and a page of facts that somebody has checked. Good next ones build on what is there: electronics to build with, networks and security, maths for inventors, physics.
4. **Accounts and sync.** Needed as soon as people pay, use two devices every day, or want a ranking with strangers. Such a ranking also needs answers that are checked on a server, because everybody can write any number into their own save. This is the first thing with running costs and with personal data, so also the first with legal duties. With it, the answers of all learners would also show how hard every question really is.
5. **Google Play.** The same app in a thin wrapper (a Trusted Web Activity). Needs a developer account, a privacy policy, and a test period with real testers for new personal accounts. Check the current rules before planning it.
6. **Price.** Open. Fits the idea: the first unit of every subject is free, the rest costs once or per month.

Before anything is sold: check every fact against a source, check the licence of every photo again, decide whether the code should stay public, and move to another web host, because the terms of GitHub Pages do not allow running a business on it.

## Later

- A capstone for each track that combines several lessons
- Missions with physical parts, with shopping lists
- An optional tutor through the Claude API. The user does not want this now because it costs money for every use
- Automatic sync between devices. Until then the settings can put two saves together

## Technology

- A small Node server and plain JavaScript modules, with no packages to install
- On the PC: Edge in app mode as the window, and progress in `data/progress.json`, with a backup of the previous save
- On the phone: the same files as an installable web app (PWA) on GitHub Pages. A service worker keeps them on the phone, and progress stays in the browser's storage, with a backup once a day
- Node's built-in test runner, plus a browser test that drives the real app

Reason: nothing to download, it starts at once, and moving the project to another PC means copying a folder. One set of files serves PC and phone, so a new lesson is on both at once. A native Android app would mean writing everything twice.
