# Learn Accelerated

A learning app for future inventors, on the PC and as an installable app on Android. Subjects so far: hardware down to transistors, software, and how AI works, each in several volumes (called levels in the code). Many more are planned. Read `docs/VISION.md` first: what the app is for, and the three big changes that are being built. Read `docs/LEARNING.md` before changing how the app teaches. `docs/PLAN.md` describes the app as it is.

## How we work

One Claude Code session works at a time. When one account runs out of usage, the other continues. They cannot message each other, so everything the next one needs must be in this repo.

- **Start:** if there is a remote, `git pull`. Read `TASKS.md`, above all "Handoff".
- **During:** finish one task before starting another. Keep the tests passing, so that stopping at any moment is safe.
- **End, or when usage runs low:** update `TASKS.md`: what is done, what is half done, what is next. Ask the user before you commit and push, unless they have already said so.

## Commands

- `npm start` or `Start Learning.cmd`: start the server on 127.0.0.1:4317 and open the window
- `npm test`: logic, lessons, maps, saved state and the phone build, about 10 seconds, most of it for the small language model that is trained in a test
- `npm run build`: makes the phone version in `dist/`, which is not in git
- `node tools/icons.mjs`: draws the phone icons again after a change of `app/icon.svg`
- `node tools/learners.mjs`: simulated learners, about 2 seconds. Compares what they really know with their rating. Run it before and after every change of `rating.js`, `coach.js` or `choose` in `bank.js`
- `npm run test:browser`: the whole app in hidden Edge windows with throwaway data, about 40 seconds. Options, set as environment variables:
  - `PART=pages`, `games`, `lessons`, `practice` (also the problem sets), `shops` (also the open challenges on the circuit board), `designs` (the other open challenges, about 45 seconds), `flow`, `phone` or `films` runs one part. Parts can run at the same time, but too many at once make a game time out: repeat a failure alone before you believe it. `ONLY=robot` runs one game, `ONLY=sun` one open challenge, `ONLY=coils,filters` everything about these lessons in one browser: film, sheet, both ways through the lesson, games.
  - `SHOTS=<existing folder>` saves pictures and one sheet per film. Look at them after changing a film, a game or the style: the test finds overlapping and cut-off text, but not a drawing that is wrong.
  - The hidden Edge reuses the folders `learn-test-edge-*` in the temp folder of Windows, about 30 MB each. Do not go back to a new one for each run: that filled the user's disk.

There are no packages to install. Keep it that way unless there is a strong reason.

## Where things are

| Path | Content |
|---|---|
| `server.js` | Serves `app/`, reads and writes `data/progress.json` |
| `tools/build.mjs`, `tools/sw.js` | The phone version: adds a version to `index.html`, and a service worker that keeps every file on the phone and checks its fingerprint |
| `.github/workflows/pages.yml` | Tests, builds and publishes the phone version on GitHub Pages after every push to `main` |
| `app/app.webmanifest`, `app/icons/`, `app/fonts/` | Name, icons and shortcuts of the installed app, and the fonts: Instrument Sans for everything, Barlow for films, Kalam for handwriting |
| `app/content/lessons/` | **New lessons: one file each**, with text, film, tasks, facts, problems, worked examples, icon and sources. `index.js` lists them |
| `app/content/basics.js`, `basics-hardware.js`, `basics-circuits.js`, `basics-software.js`, `basics-ai.js` | **The small first steps** of each lesson: one word or idea, one example, one easy question, right before the lesson needs it. The top of `basics.js` explains each field. New lessons keep theirs in their own file, as `basics` |
| `app/content/words.js`, `app/words.js` | Words that can be tapped in an explanation: the terms of all lessons below, and a list of general words. `PLAIN` are words that never get a line |
| `app/content/workshops/` | What is built at the end of a unit, step by step. The top of `index.js` explains each kind of step |
| `app/content/problems/` | The problem set of a unit: problems that need several lessons at once, one file per unit |
| `app/content/challenges/` | **Open challenges**: a goal and limits, no steps. One file each. The top of `index.js` explains every field, `kit.js` has prices and value lists, `gates.js` what the three challenges with gates share. `bench` says what it is built on: the circuit board if it is missing, else `kit`, `gates`, `blocks` or `table` from `app/sims/open.js` |
| `app/content/worked/` | The worked problems of the 28 older lessons, by lesson id. A new lesson has its own in `work` |
| `app/content/` | The older lessons, spread over several files: `foundations.js`, `hardware.js`, `software.js`, `ai.js`. `index.js` lists the subjects (`tracks`), units, the order, and `needs`: what builds on what, which makes the tree of each map |
| `app/content/makers.js` | Why somebody learns this, by lesson id: what they can do afterwards, a decision of the people who made it (with source), and what is still open today. The top of the file explains each field |
| `app/content/play.js` | What makes a lesson playable: guess, wrong answers, cause chain, principle, predictions. The top of the file explains each field |
| `app/content/checks.js` | Tasks by lesson id, one per study section in the same order: `pick, num, order, match, sort` |
| `app/content/bank-hardware.js`, `bank-software.js`, `bank-ai.js` | The facts of every lesson, once: short explanations, words, formulas, facts, mistakes, cases. The explanation cards, the sheet and the question pool are all built from them. The top of `bank-hardware.js` explains each field |
| `app/content/schools.js` | Courses of universities, lecture by lecture, and which lessons each lecture starts from. Shown at the end of the Library |
| `app/content/studies.js` | What research says about learning, as shown under Rating, "How it works". `docs/LEARNING.md` has more |
| `app/content/bank.js`, `because.js` | Joins them, says which film scene belongs to which section, and why a fact is true when no line of the sheet says it |
| `app/content/films-*.js` | Films by lesson id. A scene is `{ say, draw(g, p, t) }`, plus `ask, options, right, why` for a question |
| `app/content/forge.js` | Problems, twists, and worries with their tests |
| `app/content/media.js`, `app/media/` | Photos with caption, question, author and licence, and YouTube videos |
| `app/core/` | Logic without interface. `state.js`: saved state, what counts as learned, and `merge` for the progress of two devices. `tree.js`: where everything goes on a map. `drills.js` and `hard.js`: fresh problems with a difficulty. `bank.js`: makes about 74 kinds of questions per lesson and picks the next one. `games.js`: game rules and levels. Also gates, tiny computer, AI maths, code missions |
| `app/core/rating.js` | The rating: 0 to 100 per topic for what will be left in a month, six kinds of thinking, forgetting, the margin. And the scale of the big number, its meanings and titles. The top of the file explains how it works |
| `app/core/coach.js` | What to do next: which topics to recall when, gaps, open mistakes, strengths and weaknesses, and how many points something brings |
| `app/core/help.js` | How much help somebody gets with a problem, 0 to 4 for each topic, and when it changes |
| `app/core/designs.js` | Open challenges: rounds with own numbers, judging a design, when a challenge comes back, and which decisions are asked |
| `app/core/moments.js` | What counts besides the questions from the pool: a right guess, games, calculations of a problem set, with the difficulty of each. How much a question in Prove counts, and where a lesson stops for a quick check |
| `app/core/compare.js` | Cards for other people who have the app: write, read, let their numbers fade, and rank them |
| `app/core/circuit.js`, `app/core/board.js` | The circuit simulator (`response` measures a circuit at one frequency, exactly and at once), and the circuit board on top of it: parts, and every level with its checks and one solution |
| `app/sims/open.js` | The workbenches of the open challenges besides the circuit board |
| `app/core/sweep.js`, `app/core/tiny.js`, `app/core/naming.js` | What three open challenges run: a robot that cleans rooms, a tiny network that really learns, a machine that invents names |
| `app/core/steps.js`, `app/walker.js` | Goes through a small program line by line: what each line does, what lies in each variable, which lamps are on. `walk` calculates, `runner` shows it. Knows only the parts of JavaScript that the first lessons teach, and a test compares it with real JavaScript |
| `app/core/reader.js`, `app/sims/reader.js` | The game "Lamps by code", with one set of six levels for each of the five first coding lessons: predict, fill gaps, put in order, find the mistake |
| `app/core/minds.js`, `app/sims/minds.js` | The five games about language models: a forecast, blame that flows back, clock hands, a small transformer, and a letter model that really learns. The first file calculates, the second one draws |
| `app/core/realgates.js`, `app/sims/realgates.js` | The five games of "Gates in depth" in Hardware 2: copies of a signal, gates from single transistors, driving a large load, the map of a table, and finding a flipped bit. The first file calculates, the second one draws |
| `app/core/logic.js` | Gates and what they cost. `sure` says whether an output stays certain while an input changes, for "Not even a flicker" |
| `app/core/steering.js`, `app/sims/steering.js` | The five games of "Steering code" in Software 2: a wish with several readings, tests that catch wrong programs, reading foreign code, halving, cutting into parts. The first file calculates, the second one draws |
| `app/core/evidence.js`, `app/sims/evidence.js` | The five games of "Learning from data" in AI 2: the smallest squares, points and the wall, honest tests, knobs of a curve, trees that vote. The first file calculates, the second one draws |
| `app/core/forest.js`, `app/core/clinic.js` | Real decision trees and forests; the invented patients and clinics of the open challenge "A second look" |
| `app/content/lessons/cloud.js` | A field with two axes, points, lines and curves, for the films about data |
| `app/core/physics.js`, `app/core/shops.js` | Rules of the games about crystals, motors and voltage; progress in the workshops |
| `app/symbols.js`, `app/parts.js`, `app/core/rings.js` | Circuit symbols and moving current, for films and the board; the same parts as they really look; the colour rings of a resistor from its value |
| `app/sims/views.js` | Drawings that several games share: a chip, memory, the cut through a transistor, a voltage converter, heat |
| `app/core/days.js`, `app/calendar.js` | The calendar: how much was done on a day, and how it is drawn |
| `app/focus.js` | Notices that somebody left the window while a question was open. `answer` in `store.js` then counts no right answer, unless it is called with `free` |
| `app/keypad.js`, `app/work.js` | Typing numbers with a finger; problems with as much help as the learner needs, for the lessons and the problem sets |
| `app/ideaform.js` | One sentence, the worry about it, and its test: for the Invent stage and the workshops |
| `app/sims/` | Games. Each is `name(root, ctx)`, calls `ctx.done(best, tip)` when solved (`best` is false when a better solution exists), and may return a cleanup function. `kit.js` has levels and shared parts, `index.js` registers them |
| `app/lesson.js` | The seven stages and the end of a lesson |
| `app/sheet.js` | The one-page sheet, on its own page, at the end of a lesson and on top of a question |
| `app/rank.js`, `app/chart.js` | Shows the rating: number, points of an answer, dial of a topic (full colour: left in a month, pale: there today), three lights, six bars, the tile in the sidebar. And its line over time |
| `app/deck.js`, `app/cards.js` | One card at a time with the bar at the bottom, and the kinds of cards. `ask` shows a rated question from the pool |
| `app/mission.js`, `app/code.js` | Prediction, game and stars; the code editor |
| `app/film.js`, `app/draw.js` | Film player, drawing tools (`pen`), shared drawings |
| `app/pages/` | Home (`home.js`), Learn, which is the map of a subject (`map.js`), Practice with the climb, the problem sets and checkpoints, Build with its tabs Projects (`build.js`), Games (`arcade.js`) and Ideas (`forge.js`), Rating (`progress.js`) with its tab Compare (`compare.js`), Library (`notes.js`) with university courses (`schools.js`), settings, a workshop (`workshop.js`), an open challenge (`challenge.js`). `docs/PLAN.md`, "The parts of the app", says what belongs where |
| `app/subjects.js` | What the pages share: `moves`, the list of what is worth doing now, `pageHead`, the name of a page with its tabs, subject cards and tabs, the panel of a lesson |
| `app/main.js`, `app/store.js` | Addresses and the menu (`NAV`, and `PLACE` for pages that belong to one of its places); progress in memory and saving |
| `app/storage.js` | Where progress is kept: through `server.js` on the PC, in the browser's storage in the published app. `HOSTED` says which one it is |
| `app/install.js`, `app/theme.js` | Installing and updating the phone app; light and dark |
| `app/style.css` | Colours at the top, light and dark. `.dark` makes a part dark in both. `--accent` is for text, icons and lines, `--fill` with `--onfill` on it for solid areas and main buttons, `--pt` only for points |
| `test/edge.mjs` | Drives hidden Edge. `test/browser.mjs` has the actual checks, `test/hands.mjs` lays out a design in an open challenge |

## Rules for lessons

- `docs/CURRICULUM.md` is the list of all lessons. It says what a unit consists of. Build one unit at a time, and let the user try it before the next one.
- Before writing a unit, read the lectures **and the problem sets** of its course, and build the unit backwards from the problems a student has to solve. Write every problem and text new: material of MIT OpenCourseWare may not be used commercially.
- **Every lesson starts from zero.** No word, sign or unit is used before it was explained, in this lesson or in one that it needs. That happens in `basics`: three to eight small steps, each with one idea, an example and a question that is easy, so that nobody is bored who knows it already. The question is asked some cards later, with the example but without the text, so it has to make sense on its own. Read a new lesson once as somebody who knows nothing, card by card, before you call it done.
- **Software is about understanding, not typing** (user, 2026-12-24): somebody should understand code, judge it and tell a machine what to write. So code is read, predicted, completed and repaired. Writing it by hand is always an extra that can be left out, and no question or game may need it. About half of the subject is not code: people, data, running a service, security, teams, law. `screen.js` has the drawings for films about code.
- A new lesson is one file in `app/content/lessons/`. Copy the structure of `coils.js`. It covers **one** idea in four ways: why, how much, where it breaks, and build. `test/content.test.js` checks that it is complete.
- Every new lesson has an entry in `makers.js`. A story about real people needs a source that says it, and well-known stories are often wrong.
- Every lesson has two worked examples or more (`work`). The question asks for the result of the last step, because with little help nothing else is typed, and every step is needed for it. Every new lesson also has a game on its own mechanism, and `more` with the sources of its facts.
- Every unit has a problem set: at least one problem for each lesson, or two in a unit with fewer than four lessons, each with four steps or more and ideas from two lessons or more. `test/challenges.test.js` calculates every result in a second way, so a new problem needs an entry there.
- Every unit has at least one open challenge: a goal, 3 to 5 limits, more than one way that works, and a best design we know. The test tries the best design with the numbers of many rounds. Look for a cheaper one with a search before you call it the best. `test/benches.test.js` calculates the rules of a workbench in a second way, so a new one needs an entry there. A number that is an assumption is called one under `facts`.
- Every unit ends with a workshop: 30 to 60 minutes, nothing to choose from, checked by the app, with three hints per step. `test/workshops.test.js` tries every decision a learner can make.
- Text markup: `**bold**`, `[[code]]`, blank line for a new paragraph, `- ` for lists.
- Check facts and numbers against a source. Say so when something is uncertain or disputed.
- Every why chain ends in `law`, `tradeoff`, `convention` or `unknown`.
- Every mission must be solvable, and a test must prove it. A level of the circuit board only needs an entry in `LEVELS` with `cases` and `sol`: the tests and the browser test solve it by themselves. `names` and `units` give parts other names when a circuit stands for something else, such as heat. A new game needs its rules in `app/core/games.js`, a test there, and a solution in `test/browser.mjs`.
- Wrong answers are mistakes that people really make, and about as long as the right one, so that length gives nothing away. In `play.js` the right answer to a why comes first; the app shuffles.
- Everything on the sheet can be asked, and everything asked is on the sheet. So a new fact goes into the bank file of its track and nowhere else. `test/bank.test.js` checks that every lesson has enough of everything.
- Every lesson has fresh problems and harder ones (`drills` and `hard` in its file, older lessons in `drills.js` and `hard.js`), with exactly one right answer and a difficulty between 700 and 1800.
- A printed sheet fits on one A4 page. A test checks it.
- **First learning, then testing** (user, 2026-12-24). In a lesson nothing is asked before it was explained, and nothing can be lost before the last stage, Prove. Answers there go through `tried` in `store.js`, which never moves the rating. `stops` in `moments.js` decides where a quick check comes: after four cards or more.
- Everything else the app can check goes through `answer` in `store.js` and moves the rating. Something that nobody can look up, such as a game, passes `free: true`. A new kind of card needs a kind of thinking, a difficulty, the chance of guessing it, and how much it says about the learner. If it is not a question from the pool, that goes into `moments.js`.
- A new lesson goes into the lectures in `schools.js` that it prepares for. A test names lessons without a lecture.
- Never change a lesson `id` or the order of its `cards` or `study` sections: saved progress refers to them. Add new ones at the end, and a task in `checks.js` for every new section.
- On a lesson screen: one thing to do and a few sentences at most. Longer text belongs in the Library.
- No text without something to do. Every section has a task, every photo has a question, every film stops at least once.
- Photos only under a free licence (public domain, CC0, CC BY, CC BY-SA), under 700 KB, with author, licence and source page. Look at the picture first: titles can be wrong.

## Levels of a subject

A subject can have several levels, each with a map of its own, for example Hardware 1 and Hardware 2. `docs/CURRICULUM.md` calls them volumes, and its table says which units belong to which.

- A unit with `level: 2` in `units` of `app/content/index.js` belongs to the second one. A unit without it belongs to the first. Lessons get their level from the unit.
- The entry of the subject in `tracks` needs one item in `more` for each level above the first: `about` for the first lines, `ground` for the line below the first lesson.
- Use `mapOf(unit or lesson)` for a link to the right map, `levelName` for "Hardware 2", and `unitsOf` or `lessonsOf(track, level)` for what is in it. A subject with one level looks as before.
- Level 1 goes once through the whole subject and explains how it works. Level 2 goes over it again and calculates it the way people do who build it. It may build on everything in level 1, but new words still get their first steps.

## Adding a subject

1. In `app/content/index.js`: an entry in `tracks`, its units, and `needs` for every lesson.
2. In `app/style.css`: a colour like `--hw` in each of the three lines at the top (light, dark, dark because the device says so), and a line with the id of the subject that sets `--accent`, `--fill`, `--onfill` and `--deep`, next to the existing three. `--accent` has to be readable as text, `--fill` is the bright one with dark text on it.
3. The lessons, one file each in `app/content/lessons/`, added to its `index.js`. A workshop for each unit in `app/content/workshops/`.

The map, start page, tabs, rating, practice and library follow by themselves. The tests name everything that is missing.

## Rules for the look

`docs/PLAN.md`, "How it looks", has the reasons.

- A colour means something: subject colours for subjects, yellow (`--pt`) only for points, `--good` and `--bad` only for right and wrong. The calendar has its own greens, `--d1` to `--d4`, because the user asked for it.
- One dark stage and one main button (`btn primary main`) per page at most. Everything else is quiet: `var(--panel)` with `var(--shadow)`, which is a thin line.
- A new page belongs to one of the five places. Do not add a sixth to the menu: a phone has no room for it.
- Big numbers use the normal digits. `tabular-nums` is only for tables, because these digits are narrow in our font.

## Rules for phones

- Every screen has to work at 360 pixels wide, with a finger, and with the phone on its side. The browser test checks width, names and overlapping text, not looks: use `SHOTS` and look.
- A thing to tap is at least 44 pixels high. Text in drawings is at least 9 pixels on the screen. Films and canvas games get this from `growth` and `g.grow` in `film.js`. An SVG drawing needs its own narrow layout, see `small()`.
- Nothing may need a mouse or a keyboard. Something that is dragged inside a drawing needs `grab` from `kit.js`, or the page scrolls instead.
- All styles are in one file and names are shared by all pages. Before you give a new class a name, search for it. `part` was once used twice, and the maps tore the sheets apart.
- Addresses inside the app never start with `/`, because the published app lives in a subfolder.
- A new kind of file in `app/` needs its type in `server.js`. The build takes every file by itself.

## Rules for data

- Never commit `data/` or `private/`.
- Progress on the PC and on the phone are separate. They are put together with a file in the settings. `merge` must lose nothing and change nothing the second time: a new field in the saved state needs a line there, and in its test.
- If the format of the saved state changes, raise `version` (now 5) and convert old saves in `app/core/state.js`. Never drop progress. A new field that may be missing in old saves only needs a default in `blank()`.
- `asked` in the saved state refers to question ids such as `atoms/case2`, made from the position in the bank file. So add new facts at the end of a list.
- A card holds three letters for each lesson id. If its format changes, use a new mark instead of `LA5`, so that older ones are recognised. `LA1` to `LA4` were earlier formats.
- `me` in the saved state is who somebody is for others: a random `id` and a name. Two devices of one person keep the same `id` after `merge`.
- Everything in the saved state, in `rating.js` and on the cards is the plain sum of topics. Only what people see is on the scale: `rating()`, `gain()` and `points()` in `rank.js`, `scaled`, `brings` and `seenDay` in `rating.js`. A place that shows a plain sum as points is a mistake. Topics always show 0 to 100.
- The rating is stored as ability, uncertainty and memory per topic, not as points. So a better formula also corrects the points of the past. If that changes the number a learner knows, tell them once on the start page, like `rating.was` does.

## Working with the user

The app has one purpose: people really learn, one number shows how much, and they compare that number with others who have the app. Do not add features beyond what the user asked for. If something else seems useful, name it in a sentence and wait for the answer.

The user directs the project and is learning along the way. They have built software with AI but written little code by hand. Explain choices in plain words, including why.
