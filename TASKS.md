# Tasks

## Handoff

On 2026-12-23 the user agreed to the vision in `docs/VISION.md` and said: "commit and push and then lets do these things". The three big changes are being built, with Circuits as the first unit.

**Built, version 11 (2026-12-24).** The user said: "lets fix it so we are ar actually prestige university level with the cirixulum and making sense why learning the innovator aspect of things", and then asked for a calendar like the one of GitHub, games that look like the real thing, something against cheating with AI, and a score for a CV.

- **Circuits is complete:** seven new lessons (Any circuit step by step, One source at a time, Any circuit made simple, Ringing, Resistance for waves, Power and heat, Measuring without disturbing), 13 new levels of the circuit board and 7 new problems.
- **Every lesson says why:** what one can do afterwards, a real decision of its inventors, and what is still open. `app/content/makers.js`.
- **Mistakes in older lessons were corrected.** Their numbers were checked, but not every sentence.
- **Games:** the circuit board shows real parts or the diagram, and twelve more games were drawn again.
- **Calendar** on Home and under Rating, Memory.
- **Against looking things up:** `docs/PLAN.md`, "Answers from somewhere else".
- The score for a CV is only a proposal: `docs/PLAN.md`, "A score for a CV". The user has to decide.

**Before that, version 10:** five places, new colours, type and logo. Version 9: 22 of 100 points for designing, help levels, open challenges, problem set. The user liked the look and has not said yet how they like the challenges.

Nothing is half done.

- **Next step:** the user tries Circuits. Then bring the 28 older lessons to the same level, one unit at a time: they have no worked examples with numbers, only one source each on average, and no problem set. Switches first, because it follows Circuits.
- **Decide with the user:** the score for a CV, and publishing, which it needs first.
- **Ask the user after they tried it:** Is a challenge too hard or too easy as the first thing without steps? Do the problem sets feel like the right amount of help?
- Units other than Circuits have no challenge yet, so their topics can bring at most 78 points until then. "How it works" says so.
- The difficulties of the challenges and of the nine problems are estimates. So are the shares 60, 30 and 10 and the 21, 60 and 120 days.
- The best known designs come from searches over many designs, not from a proof. If somebody beats one, the app says so, and the search was not good enough.
- **Lesson from version 7:** ask before building a feature that the user did not mention. "Comparable with other people" meant people who have the app.
- **To decide with the user:** a list of everybody that fills itself. It needs a published app and a free account that only the user can make, see `docs/PLAN.md`, "Comparing with others".
- Saves of version 7 lose the fields of the three parts when they are opened, and nothing of what was learned. Tested with a copy of the save of the user.
- The rating was tuned with simulated learners, `node tools/learners.mjs`. Their abilities and their forgetting are assumptions. After some weeks compare with real answers: `asked` has every question with how often it was asked and right, `rating.first` and `rating.back` the first answers in new topics and those after days away.
- The difficulties of the questions are estimates, too, and can be corrected with the same data.
- Comparing trusts people: whoever changes the own save can send any card. The checksum only finds text that was cut off.
- The user does not want to publish the phone app yet. The curriculum comes first.
- To get it onto the phone, the owner of the repository has to switch on GitHub Pages once: Settings, Pages, Source: GitHub Actions. Then every push to `main` publishes to https://matco01.github.io/learning-accelerated/, and Chrome on the phone offers to install it. Until that is done, the step "Publish the phone version" on GitHub fails, and nothing else is affected.
- Not tried out on a real phone. Tested in Edge as a 360 by 740 phone with touch, Android-like fonts, installing, starting without internet and updating. Look first at: the narrator voice, vibration, full screen of the films, sending a card with the share menu, sending the progress file.
- Progress on PC and phone are separate. Settings, "Your progress on several devices" puts them together with a file.
- The 8 lessons of version 5 name their sources under `more`. The older ones were written from memory. Their texts and facts were read again on 2026-12-24 and mistakes corrected, but not every number was compared with a source. Treat a doubtful number there as unverified.
- The share of light per colour in the workshop "A light in your colour" is read off a chart and rounded, not taken from a table.
- Old test runs left 61 folders `learn-test-XXXXXX` (six random characters) in the temp folder of Windows. They are safe to delete, but only with the OK of the user, who has not answered yet.

## Done

- 43 lessons in 9 units: hardware 26, software 8, AI 9
- 14 university courses with 281 lectures, and 7 studies about learning, each with its source
- 2 workshops: a light in a colour of your own, and a garden lamp that switches on at dusk. Several steps, nothing to choose from, three hints per step, saved in between, with a data sheet at the end
- 3 open challenges and a set of 16 problems, all in Circuits, with other numbers for everybody and every round
- Circuit board: 38 levels with a real simulator, drawn with real parts or as a diagram, a scope, burnt LEDs and short circuits
- Problems with a keypad and five levels of help, from a solved example to a new situation without hints
- Home with the best thing to do now, what comes after, the people around you, and a card per subject. A tree map for each subject that shows what builds on what
- Android app: installable, offline, with its own icon, updates, and progress stored on the phone. Built and published by GitHub
- Every page, game and film laid out for a narrow screen and fingers, also with the phone on its side
- Settings: colours, sound, narrator, vibration, installing, and putting the progress of two devices together
- Seven stages: guess, discover, play, dig, teach, invent, prove. No typing needed except for one sentence per idea. Whoever knows a topic can prove it without the lesson
- 46 games and 9 code missions with up to three stars, all reachable under Build, Games
- One-page sheet for every lesson: at the end of the lesson, on the map, in the Library, on top of a question, and printable on one A4 page
- Explanation cards in Discover: picture, three short lines, a comparison, then the question
- One rating: the sum of all topics, 100 points each, from six kinds of thinking. It counts everything the app can check, only what is proven, and only what will be left in a month. 22 of the 100 points can only be won by designing something. With a check of itself, titles, history, a table of every topic by every kind of thinking, strengths and weaknesses, and how somebody learns
- A coach that says what to do next, with points and minutes: recall, next lesson, mistakes, weak topics, gaps
- A calendar of the days somebody learned
- No points for right answers after leaving the window, no copying of questions, no pasting of code
- Comparing with others who have the app: a card as a short text, a list ranked by the number, and two people side by side
- Simulated learners that show whether the rating tells the truth
- Pool of about 3,200 kinds of questions, chosen to fit the learner, and other questions when a stage is repeated
- Practice: a round the coach puts together, one topic, one kind of thinking, open mistakes, the Climb, and a checkpoint for every unit
- 43 principles, and Build, Ideas, which combines them with 24 real problems and 16 twists
- Library with sheets, a search over words and formulas, and the full text, photos, sources and videos
- Design for light and dark
- Old saves are converted when they are opened, and a test proves that nothing is lost

## Next, most useful first

1. The verdict of the user on version 11.
2. The older lessons at the level of Circuits, unit by unit: Switches, Matter, The machine, then Software and AI.
3. The rest of the engine: "How sure are you?" everywhere, and using is recalling. `docs/LEARNING.md`, part 4, has the full list. Run `tools/learners.mjs` before and after.
4. Loading one unit at a time instead of all lessons at the start, and folded units on the map. Before the third new unit.
5. Logic, the first unit built completely from its courses, see the end of `docs/CURRICULUM.md`.
6. Check the bank files and the older lesson texts against sources, always for the unit that is built next.
7. Better films. The user finds them the weakest part.
8. The list of everybody that fills itself and installing on the phone, as soon as the user wants to publish.
9. More subjects, to prove that the app can grow. `CLAUDE.md` says how. The user chooses which.
10. Missions with real parts, with a shopping list.

## Decisions

- An open challenge brings points only when every limit is kept. Points for a design that almost works would say that somebody can build it, and they cannot yet.
- The app does not judge how original a design is, because it cannot do that honestly.
- In a problem only the first answer counts, but there is a second try with a word about the mistake. So trying again teaches something and cannot be used to collect points.
- The app is for people who want to understand deeply and create, not for following steps. Inventing gets as much room as understanding (user, 2026-12-23).
- The curriculum starts from the problems of university courses, not from a list of our own (user, 2026-12-23).
- Films stay code and are never stored as video. So the whole curriculum stays at about 60 MB.
- One file per lesson since version 5. With hundreds of lessons, facts, film and tasks of one lesson belong together, and a session can write one without touching the others.
- The circuit board calculates with a real simulator instead of prepared answers. So every circuit a learner thinks of behaves as it would on a table, and one game serves many lessons.
- In a workshop the app helps in three steps and can also do a step itself. Nobody gets stuck, but such a step does not count as done alone.
- One session works at a time and hands over through this file.
- The app works without AI and without running costs. "Copy for a chat" under Build, Ideas copies a question for a normal Claude chat.
- Answers are chosen, ordered or built, not typed. The app can check those honestly without AI, and it means less writing.
- The full texts moved to the Library instead of being deleted: good for looking up, bad for learning.
- Code missions are optional expert missions after the games, and also under Build, Games, so that a lesson never needs coding skill.
- Nothing is locked. The app suggests an order.
- Somebody who leaves the window keeps the question and only loses the points of a right answer. The doorbell must not feel like a punishment.
- The rating also falls. The user asked for that, and only then does a rise mean something. Opening the app or finishing a lesson gives no points, only answers do.
- The rating is a sum of topics and not a chess number. A chess number says how somebody compares with opponents, and here are none. A sum has a meaning of its own, grows with every lesson, needs breadth by itself, and can be split into subjects and kinds of thinking.
- It counts from the careful end of what is likely. Too low is corrected by the next answers. Too high would tell people that they know something they do not.
- It counts what will be left in a month and not what is there today. Only then can two people be compared who learned at different times, and only then does cramming bring nothing.
- People who have the app compare their numbers, and nothing else. The user rejected duels, a level test and a comparison with people from studies on 2026-12-23. Do not bring them back.
- One plain number without a margin next to it. The margin is still calculated, and "How it works" shows it.
- The number of others fades, too. Otherwise somebody who stopped learning would stay on top with an old card.
- No forgetting speed for each person. It was tried with simulated learners and made the number worse, because it needs far more answers than anybody gives in the first months.
- A university lecture counts as "you would be ready", never as known.
- Comparing works with texts that people send themselves. That needs no account, costs nothing, and nothing leaves the device without the learner.
- No packages: plain JavaScript on Node.
- The phone app is an installable website and not a native app: one set of files for PC and phone, no app store, no running costs, and it still works offline. It can go into Google Play later in a thin wrapper.
- No account and no server for progress yet. That would bring running costs and duties for personal data, and one user does not need it.
- The start page shows subjects, and each has its own map, because one long path does not scale to many subjects.
- Photos come from Wikimedia Commons with author and licence, not from Google Images, because most pictures there are not free to use.
- Films are drawn by code, not stored as video files. They stay small, sharp and easy to correct.
