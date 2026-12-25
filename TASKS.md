# Tasks

## Handoff

On 2026-12-23 the user agreed to the vision in `docs/VISION.md` and said: "commit and push and then lets do these things". The three big changes are being built, with Circuits as the first unit.

**Built, version 19 (2026-12-24): first learning, then testing.** The user tried some lessons of Hardware 1 and said: "it gets straight to like testing you instead of learning and then testing you know people will care about their points but also want to learn effectively through the app so we gotta balance the two". They were right: a lesson opened with a question before anything was explained, and nearly every card after it was rated. So:

- **The opening asks nothing.** It shows the question of the lesson, what one can do afterwards, and the two parts: first learning, then ten questions that count, with about the points they bring. Guessing first is an offer.
- **Discover explains in blocks** of four to eight cards, and then asks three to five questions in a "Quick check" (`stops` in `app/core/moments.js`). A mistake brings the explanation back at once and the question once more at the end.
- **Nothing can be lost before Prove** (`tried` in `app/store.js`). Only a right guess and a game that was won bring points on the way. Prove has ten questions instead of six, none that came up in the lesson, and each counts one and a half times (`PROVE`).
- 46 questions of the small steps only made sense right below their text. They were rewritten, and a test looks for new ones.
- At the start of a new topic the app now also looks at how good somebody usually is, to choose fitting questions (`levelIn` in `app/core/rating.js`). No point changes through this.
- **Ask the user:** does it feel like learning now? Are four to eight cards before a check too many? Are ten questions at the end too many?

**Proposed on the same day, the user has not decided yet.** They asked whether AI 1 and Software 1 are good enough. Each lesson goes deep enough, but as an overview both are too narrow. AI 1 is nearly only about language models, and 9 of 13 lessons of Software 1 are about code. The proposal, starting with pictures in AI 1:

- **AI 1, 10 lessons more:** how a machine sees; how noise becomes a picture; how it connects pictures and words; how it hears and speaks; learning by trying; when rewards go wrong; why AI makes things up; AI that uses tools and gets things done; where the data comes from, and who is treated unfairly; how to tell whether an AI is any good.
- **Software 1, 8 lessons more:** how an app is put together; how text becomes a page on your screen; why people press the wrong button; how an app knows who you are; how many people change the same code; what happens when a million people come; how software earns money, and who owns it; what you still need to know when AI writes the code.
- The rest of Hardware 2 waits ("lets not worry about that then").

**Version 18 (2026-12-24).** The user said: "Now ai and software should also have more like hardware these subjects are so broad [...] there will be a lot of volumes to go through i reckon but also make sure to make software like ai era friendly we dont have to know exactly how to code but to understand it and there is also much more to software than just code". So:

- **Software 2** starts with the unit **Steering code** (S1, from MIT 6.102 and Carnegie Mellon 17-313): Saying what you want (`promise`), Good tests (`proof`), Reading foreign code (`inspect`), Hunting a fault (`hunt`), Cutting into parts (`parts`). Nothing in it is typed. Five games (`app/core/steering.js`), a problem set, and the challenge "A week of code from a machine".
- **AI 2** starts with the unit **Learning from data** (A1, from Stanford CS229): The best line (`bestline`), Yes or no (`yesno`), Honest tests (`fairtest`), Too many knobs (`wiggle`), Many weak judges (`forest`). Five games (`app/core/evidence.js`), a problem set, and the challenge "A second look", in which real lines and forests learn from invented patients and then meet a clinic they have never seen.
- **The curriculum has volumes:** six for Hardware, six for Software, five for AI. The Software part was planned again: 20 units instead of 13, and about half of them are not about code.
- Writing code by hand is called an extra everywhere now, and can always be left out.
- The start of the app was measured, see `docs/VISION.md`, "Will the app get too big?". Loading one unit at a time can wait until about 150 lessons.
- **Next, after the user has tried it:** "Fast arithmetic" (rest of H8), "Working with AI on software" (S2) or "Order without names" (rest of A1). Ask which subject they want most.
- **Ask the user:** is a second volume too hard, too easy, or right? Is "Steering code" what they meant with AI era?
- No workshops for the three new units yet. Everything in "A second look" is invented, patients, prices and chances, and the challenge says so.

**Version 17 (2026-12-24).** The user said: "i still feeling there is too little maybe we could have like hardware 1 which has what we have now and then hardware 2 going more deep and into more hard stuff etc and do all that". So a subject can have **levels**, each with a map of its own. Hardware 1 is everything from before, Hardware 2 starts with its first unit, **Gates in depth** (H8 in `docs/CURRICULUM.md`, built from MIT 6.004 and ETH Zurich DDCA):

- **Five lessons:** Clean signals (`margins`), Gates from transistors (`pairs`), How long a gate takes (`delay`), Simplifying logic (`simplify`), Repairing flipped bits (`repair`). Each starts from zero, has two worked problems and a game of its own (`app/core/realgates.js`, `app/sims/realgates.js`, `test/realgates.test.js`).
- **A problem set** with five problems, and **two open challenges:** "From one corner to the other" (64 bits across a chip with as little energy as possible) and "Not even a flicker" (a small, fast circuit whose output never twitches).
- The gate lab has two new parts, the complex gates AOI and OAI, and can tell whether an output may flicker (`sure` in `app/core/logic.js`).
- Reading all five lessons as a beginner at the end found three wrong or contradictory places and four words that came too early. All repaired. Do that with every unit.
- **Next in Hardware 2:** the second unit, "Fast arithmetic": negative numbers, fast adding, multiplying, and why 0.1 + 0.2 is not 0.3, with an adder for 16 bits as the challenge. Then H9 (state and time) and H10 (the processor). A new volume needs only a unit with its `level` and a line in `more` of the subject.
- No workshop for this unit yet. Numbers in "From one corner to the other" (energy of a wire, noise, size of repeaters) are rounded, and the challenge says so.

**Version 16 (2026-12-24).** The user said the points are fine, but one earns too few, and the scale should be "little like in chess like 800 should be like average knowledge/intteligence then 1200 should be like above average kinda good and so on". So the big number has a new scale, 400 points more for about twice as much knowledge (`docs/PLAN.md`, "The rating"). How knowledge is measured did not change, topics still go from 0 to 100, and nothing in a save or on a card was converted. The start page explains it once, and Rating, "How it works" has a table of what the numbers mean.

- **Open:** 800 as average is an estimate. Check it as soon as some people have the app: the middle of their numbers after a few weeks. The constants are `STEP` and `BASE` in `app/core/rating.js`.
- Wrong answers also move a low number more than before. If beginners find that harsh, talk to the user.

**Version 15.1 (2026-12-24).** The user asked whether the app could measure how long people take, their mistakes, and whether they enjoy it or really learn. Of three proposals (time and points per hour, reacting to guessing and tiredness, one tap after a lesson) they chose: "just do this one", the tap. So the end of a lesson asks how hard it was and whether it was fun (`feltBox` in `app/lesson.js`). It is saved as `lessons[id].felt = { level: ['easy' | 'right' | 'hard', day], fun: ['yes' | 'some' | 'no', day] }` and never moves the rating. Nothing shows or uses the answers yet: ask the user before building that, or time.

**Version 15 (2026-12-24).** The user asked whether the AI lessons are okay. Our own reading found six wrong or unexplained places (repaired, pushed as `3db15b7`) and one large gap: between "Deep networks" and "Attention", and after it, lessons were missing. The user said "Okay lets fix it then". So there are five new AI lessons, each complete: first steps, film, tasks, sheet, worked problems, decision of a maker, sources, and a problem in the problem set of its unit.

- **Measuring error** (`chances`): surprise in bits, softmax, cross-entropy, share minus truth.
- **Backpropagation** (`blame`): the three rules for the way back, one round of training, why blame vanishes.
- **Order** (`places`): a bag of words, a pattern for each place, clock hands, RoPE.
- **Transformer** (`stack`): the way of a text, look around and think, the shortcut, induction heads, counting the weights of GPT-2.
- **Training a language model** (`sentences`): what is learned first, reading the two curves, size and amount of text.
- **Five games on new mechanisms** (`app/core/minds.js`, `app/sims/minds.js`). In them a transformer is wired by hand and really goes on with patterns, and a small letter model with about 6,000 weights really learns in the browser, from the explanations of this app. `test/minds.test.js` calculates everything in a second way.
- "Writing text" now comes after them on the map. Nobody loses progress: nothing is locked, and no id has changed.

**Version 14.** The user tried the software lessons and said: the look is nearly perfect, but "the coding lessons is kinda fast and i dont think it fully explains some stuff and i think this is a case in more lessons we should asume that the person doesnt know anything". Two causes were found, and both are repaired:

- **Five lessons were missing.** The map went from "What is a program" straight to memory, algorithms and compilers. New, right after the first lesson: Lines of code, Decisions, Loops, Functions, Lists. Each is complete: film, tasks, sheet, worked problems, a game ("Lamps by code"), one line of code to write, its decision of a maker, and new problems in the problem set of Programs.
- **Nearly every lesson used words before they were explained.** Since then every lesson has small first steps (`basics`): one idea, one example, one easy question, right before it is needed. Words with a dotted line show their meaning when they are tapped.
- **A code viewer** (`app/walker.js`) goes through a program line by line and shows what lies in each box.
- The rule for all future lessons stands in `CLAUDE.md`: every lesson starts from zero.

**Version 13.** The user asked for an honest rating of the app, heard "6 of 10, and weakest at making inventors", and said: "lets make it better".

- **11 new open challenges, 14 in all,** so every unit has at least one: a solar cell, one stroke of a digit, sensors that vote, a whole chip, a cleaning robot for rooms it has never seen, a place for a lot of data, a shop that survives when machines die, the smallest network, what "it" means, names that do not exist, and an assistant that knows the papers.
- **Four new workbenches** besides the circuit board (`app/sims/open.js`): a kit of choices, logic gates, a program of blocks, and a table of numbers. Everything is really calculated: the network really learns, the robot really drives, the queue in front of the shop is a formula that a test compares with 60,000 visitors.
- **Guidance counts per unit now,** not over all challenges: the first challenge of each unit goes through every decision.
- **The map** only says "you are ready" for a challenge when its lessons are learned.

**Version 12:** two worked problems for each of the 28 older lessons, numbers and limits in their texts, and a problem set for every unit (51 problems).

**Before that, version 11:** Circuits complete with seven new lessons, `makers.js` says why every lesson matters, games that look like the real thing, the calendar, no points for answers looked up elsewhere (`docs/PLAN.md`, "Answers from somewhere else"), and a proposal for a CV score that the user has to decide (`docs/PLAN.md`, "A score for a CV").

**Version 10:** five places, new colours, type and logo. Version 9: 22 of 100 points for designing, help levels, open challenges, problem set. The user liked the look and has not said yet how they like the challenges.

Nothing is half done.

- **Next step:** the user tries "Measuring error" or "Transformer", and one of the coding lessons. Is the tempo right now? Is anything still unexplained? Are the small steps too many or too easy? Only then the next unit.
- **What is still thin in AI,** from A2 and A4 in `docs/CURRICULUM.md`: a good start, keeping numbers in shape, cutting text into pieces, many heads. Their ideas appear inside other lessons, but have none of their own.
- "Measuring error", "Backpropagation", "Order" and "Transformer" are not part of an open challenge yet, so they can bring at most 78 points. "Training a language model" belongs to "Names that do not exist". Good next challenge: a transformer with a fixed number of weights.
- The letter model in the game learns letter patterns and short words, not sentences. The lesson says so. Its levels depend on the texts of the app: if many lessons change, `test/minds.test.js` says when a level no longer works.
- **Only read by us:** the first steps were written and checked by the one who wrote the lessons. Whether somebody who knows nothing can really follow, only such a person can say. Best: a friend of the user tries one lesson, and the user watches where they stop.
- "Lines of code" and "Functions" are not part of an open challenge yet, so they can bring at most 78 points, like the seven topics in Circuits.
- The user has not said yet how they like the open challenges of version 13.
- **Decide with the user:** the score for a CV, and when others may join.
- **Ask the user after they tried it:** Is a challenge too hard or too easy as the first thing without steps? Do the problem sets feel like the right amount of help?
- Seven topics in Circuits have no challenge yet (nodes, overlay, blackbox, ringing, impedance, meters, heat), so they can bring at most 78 points. "How it works" says so.
- **Assumptions in the new challenges,** said openly under "Good to know" in each: prices, error rates of language models, days to write a program, how fast perovskite ages, times of gates. The directions are right, the numbers are rounded or guessed. An expert should look at them before anybody else learns with the app.
- The difficulties of the challenges and of all worked and mixed problems are estimates. So are the shares 60, 30 and 10 and the 21, 60 and 120 days.
- The best known designs come from searches over many designs, not from a proof. If somebody beats one, the app says so, and the search was not good enough.
- **Lesson from version 7:** ask before building a feature that the user did not mention. "Comparable with other people" meant people who have the app.
- **To decide with the user:** a list of everybody that fills itself. It needs a published app and a free account that only the user can make, see `docs/PLAN.md`, "Comparing with others".
- Saves of version 7 lose the fields of the three parts when they are opened, and nothing of what was learned. Tested with a copy of the save of the user.
- The rating was tuned with simulated learners, `node tools/learners.mjs`. Their abilities and their forgetting are assumptions. After some weeks compare with real answers: `asked` has every question with how often it was asked and right, `rating.first` and `rating.back` the first answers in new topics and those after days away.
- The difficulties of the questions are estimates, too, and can be corrected with the same data.
- Comparing trusts people: whoever changes the own save can send any card. The checksum only finds text that was cut off.
- **The phone version is online** since 2026-12-24, because the user switched on GitHub Pages: https://matco01.github.io/learning-accelerated/. Every push to `main` updates it. It is only for the user so far, and anybody with the address can open it. Check after a push that it really arrived: on 2026-12-24 tests and build passed, but the last step failed with "No artifacts named github-pages were found". That was GitHub and not the app. Then start it again: on GitHub under Actions, the failed run, "Re-run jobs", or with the next push.
- **Updates on the phone** (version 0.18.1): the user did not get 0.18, because a new version waited for a tap in the settings. Now a version that was downloaded is used the next time the app is opened, about two seconds after the start, and Home shows a button if the app is open. A phone that still has 0.18 or older needs that tap, or a full close, one last time.
- Installing: open the address in Chrome on the phone and choose "Install app". The progress on the phone starts empty. The file in the settings brings it over from the PC.
- Not tried out on a real phone. Tested in Edge as a 360 by 740 phone with touch, Android-like fonts, installing, starting without internet and updating. Look first at: the narrator voice, vibration, full screen of the films, sending a card with the share menu, sending the progress file.
- Progress on PC and phone are separate. Settings, "Your progress on several devices" puts them together with a file.
- Every lesson names sources under `more`. The older ones were first written from memory. Their texts were read again on 2026-12-24 and mistakes corrected, and the numbers of the new problems that looked doubtful were compared with a source, but not every number. Treat a doubtful one as unverified.
- The share of light per colour in the workshop "A light in your colour" is read off a chart and rounded, not taken from a table.
- Old test runs left 61 folders `learn-test-XXXXXX` (six random characters) in the temp folder of Windows. They are safe to delete, but only with the OK of the user, who has not answered yet.

## Done

- 68 lessons in 12 units: hardware 31 (26 and 5 in the second volume), software 18 (13 and 5), AI 19 (14 and 5). Each starts from zero, with 343 small first steps in all
- Levels: a subject can have several maps, for example Hardware 1 and Hardware 2. All three subjects have two. Nothing is locked, and the app opens the level where the learner is
- 18 university courses with 355 lectures, and 9 studies about learning, each with its source
- 2 workshops: a light in a colour of your own, and a garden lamp that switches on at dusk. Several steps, nothing to choose from, three hints per step, saved in between, with a data sheet at the end
- 18 open challenges, at least one in every unit, and a problem set for each of the 12 units, 76 problems in all, with other numbers for everybody and every round
- Two worked problems or more in every lesson
- Circuit board: 38 levels with a real simulator, drawn with real parts or as a diagram, a scope, burnt LEDs and short circuits
- Problems with a keypad and five levels of help, from a solved example to a new situation without hints
- Home with the best thing to do now, what comes after, the people around you, and a card per subject. A tree map for each subject that shows what builds on what
- Android app: installable, offline, with its own icon, updates, and progress stored on the phone. Built and published by GitHub
- Every page, game and film laid out for a narrow screen and fingers, also with the phone on its side
- Settings: colours, sound, narrator, vibration, installing, and putting the progress of two devices together
- Seven stages: start, discover, play, dig, teach, invent, prove. Six are for learning, and only in the last one something is at stake. No typing needed except for one sentence per idea. Whoever knows a topic can prove it without the lesson
- 71 games, and 14 code missions as an extra, with up to three stars, all reachable under Build, Games
- One-page sheet for every lesson: at the end of the lesson, on the map, in the Library, on top of a question, and printable on one A4 page
- Explanation cards in Discover: picture, three short lines, a comparison. After every few cards a quick check
- One rating on a scale like in chess, made from all topics, 0 to 100 each, from six kinds of thinking. It counts only what was shown without help, and only what will be left in a month. 22 of the 100 points can only be won by designing something. With a check of itself, titles, history, a table of every topic by every kind of thinking, strengths and weaknesses, and how somebody learns
- A coach that says what to do next, with points and minutes: recall, next lesson, mistakes, weak topics, gaps
- A calendar of the days somebody learned
- No points for right answers after leaving the window, no copying of questions, no pasting of code
- Comparing with others who have the app: a card as a short text, a list ranked by the number, and two people side by side
- Simulated learners that show whether the rating tells the truth
- Pool of about 5,200 kinds of questions, chosen to fit the learner, and other questions when a stage is repeated
- Practice: a round the coach puts together, one topic, one kind of thinking, open mistakes, the Climb, and a checkpoint for every unit
- 68 principles, and Build, Ideas, which combines them with 24 real problems and 16 twists
- Library with sheets, a search over words and formulas, and the full text, photos, sources and videos
- Design for light and dark
- Old saves are converted when they are opened, and a test proves that nothing is lost

## Next, most useful first

1. The verdict of the user on the second volumes, and on the challenges since version 13.
2. Challenges for the seven topics in Circuits that have none, and workshops for the units other than Matter and Circuits.
3. The rest of the engine: "How sure are you?" everywhere, and using is recalling. `docs/LEARNING.md`, part 4, has the full list. Run `tools/learners.mjs` before and after.
4. Folded units on the map, as soon as a volume has more than about five. Loading one unit at a time at about 150 lessons.
5. The next unit of a second volume, see "Handoff".
6. Check the bank files and the older lesson texts against sources, always for the unit that is built next.
7. Better films. The user finds them the weakest part.
8. The list of everybody that fills itself, as soon as others use the app.
9. More subjects, to prove that the app can grow. `CLAUDE.md` says how. The user chooses which.
10. Missions with real parts, with a shopping list.

## Decisions

- An open challenge brings points only when every limit is kept. Points for a design that almost works would say that somebody can build it, and they cannot yet.
- The app does not judge how original a design is, because it cannot do that honestly.
- In a problem only the first answer counts, but there is a second try with a word about the mistake. So trying again teaches something and cannot be used to collect points.
- The app is for people who want to understand deeply and create, not for following steps. Inventing gets as much room as understanding (user, 2026-12-23).
- The curriculum starts from the problems of university courses, not from a list of our own (user, 2026-12-23).
- Software teaches to understand, judge and steer code, and everything around it. Nobody has to be able to type it (user, 2026-12-24).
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
- The rating looks like a chess number since version 16, but it is made from a sum of topics. A real chess number says how somebody compares with opponents, and here are none. A sum has a meaning of its own, grows with every lesson, needs breadth by itself, and can be split into subjects and kinds of thinking.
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
