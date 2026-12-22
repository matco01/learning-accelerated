# Learn Accelerated

A PC learning app for a future inventor. Hardware down to transistors, then software, then how AI works. Read `docs/PLAN.md` before changing how the app teaches.

## How we work

One Claude Code session works at a time. When one account runs out of usage, the other continues. They cannot message each other, so everything the next one needs must be in this repo.

- **Start:** if there is a remote, `git pull`. Read `TASKS.md`, above all "Handoff".
- **During:** finish one task before starting another. Keep the tests passing, so that stopping at any moment is safe.
- **End, or when usage runs low:** update `TASKS.md`: what is done, what is half done, what is next. Ask the user before you commit and push, unless they have already said so.

## Commands

- `npm start` or `Start Learning.cmd`: start the server on 127.0.0.1:4317 and open the window
- `npm test`: logic, lessons and saved state, about 1 second
- `npm run test:browser`: the whole app in hidden Edge windows with throwaway data, about 40 seconds. Options, set as environment variables:
  - `PART=pages`, `games`, `lessons`, `flow` or `films` runs one part. `ONLY=robot` runs one game.
  - `SHOTS=<existing folder>` saves pictures and one sheet per film. Look at them after changing a film, a game or the style: the test finds overlapping and cut-off text, but not a drawing that is wrong.

There are no packages to install. Keep it that way unless there is a strong reason.

## Where things are

| Path | Content |
|---|---|
| `server.js` | Serves `app/`, reads and writes `data/progress.json` |
| `app/content/` | The lessons. `index.js` lists tracks, units and the order |
| `app/content/play.js` | What makes a lesson playable: guess, wrong answers, cause chain, principle, predictions. The top of the file explains each field |
| `app/content/checks.js` | Tasks by lesson id, one per study section in the same order: `pick, num, order, match, sort` |
| `app/content/films-*.js` | Films by lesson id. A scene is `{ say, draw(g, p, t) }`, plus `ask, options, right, why` for a question |
| `app/content/forge.js` | Problems, twists, and worries with their tests |
| `app/content/media.js`, `app/media/` | Photos with caption, question, author and licence, and YouTube videos |
| `app/core/` | Logic without interface. `state.js`: saved state and what counts as learned. `drills.js`: fresh problems. `games.js`: game rules and levels. Also reviews, gates, tiny computer, AI maths, code missions |
| `app/sims/` | Games. Each is `name(root, ctx)`, calls `ctx.done(best, tip)` when solved (`best` is false when a better solution exists), and may return a cleanup function. `kit.js` has levels and shared parts, `index.js` registers them |
| `app/lesson.js` | The six stages |
| `app/deck.js`, `app/cards.js` | One card at a time with the bar at the bottom, and the kinds of cards |
| `app/mission.js`, `app/code.js` | Prediction, game and stars; the code editor |
| `app/film.js`, `app/draw.js` | Film player, drawing tools (`pen`), shared drawings |
| `app/pages/` | Map, practice and checkpoints, arcade, forge, library (`notes.js`), progress |
| `app/main.js`, `app/store.js` | Addresses and navigation; progress in memory and saving |
| `app/style.css` | Colours at the top, light and dark. `.dark` makes a part dark in both |
| `test/edge.mjs` | Drives hidden Edge. `test/browser.mjs` has the actual checks |

## Rules for lessons

- Copy the structure of an existing lesson. `test/content.test.js` checks that it is complete.
- Text markup: `**bold**`, `[[code]]`, blank line for a new paragraph, `- ` for lists.
- Check facts and numbers against a source. Say so when something is uncertain or disputed.
- Every why chain ends in `law`, `tradeoff`, `convention` or `unknown`.
- Every mission must be solvable, and a test must prove it. A new game needs its rules in `app/core/games.js`, a test there, and a solution in `test/browser.mjs`.
- Wrong answers are mistakes that people really make, and about as long as the right one, so that length gives nothing away. In `play.js` the right answer to a why comes first; the app shuffles.
- Every lesson has fresh problems in `drills.js` with exactly one right answer.
- Never change a lesson `id` or the order of its `cards` or `study` sections: saved progress refers to them. Add new ones at the end, and a task in `checks.js` for every new section.
- On a lesson screen: one thing to do and a few sentences at most. Longer text belongs in the Library.
- No text without something to do. Every section has a task, every photo has a question, every film stops at least once.
- Photos only under a free licence (public domain, CC0, CC BY, CC BY-SA), under 700 KB, with author, licence and source page. Look at the picture first: titles can be wrong.

## Rules for data

- Never commit `data/` or `private/`.
- If the format of the saved state changes, raise `version` (now 2) and convert old saves in `app/core/state.js`. Never drop progress.

## Working with the user

The user directs the project and is learning along the way. They have built software with AI but written little code by hand. Explain choices in plain words, including why.
