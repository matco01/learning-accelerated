# Learn Accelerated

A PC learning app for a future inventor. Hardware down to transistors, then software, then how AI works. Read `docs/PLAN.md` before changing how the app teaches.

## How we work

One Claude Code session works at a time. When one account runs out of usage, the other continues. They cannot message each other, so everything the next one needs must be in this repo.

- **Start:** if there is a remote, `git pull`. Read `TASKS.md`, above all "Handoff".
- **During:** finish one task before starting another. Keep the tests passing, so that stopping at any moment is safe.
- **End, or when usage runs low:** update `TASKS.md`: what is done, what is half done, what is next. Ask the user before you commit and push, unless they have already said so.

## Commands

- `npm start` or `Start Learning.cmd`: start the server on 127.0.0.1:4317 and open the window
- `npm test`: logic and lesson checks, about 1 second
- `npm run test:browser`: every page, simulator, mission, film, task and photo in hidden Edge with throwaway data, about 1 minute. `PART=study` runs only films and tasks. `SHOTS=<existing folder>` saves screenshots and one sheet per film. Look at the sheets after changing a film: the test finds overlapping text, but not a drawing that is wrong.

There are no packages to install. Keep it that way unless there is a strong reason.

## Where things are

| Path | Content |
|---|---|
| `server.js` | Serves `app/`, reads and writes `data/progress.json` |
| `app/content/` | The lessons. `index.js` lists tracks and labels |
| `app/core/` | Logic without interface: reviews, gates, tiny computer, AI maths, code missions |
| `app/sims/` | Simulators. Each is `name(root, ctx)`, calls `ctx.done()` when solved, and may return a cleanup function |
| `app/lesson.js` | The six lesson steps and the code editor |
| `app/study.js` | The Study step: film, text in parts with a task each, second round, outside video |
| `app/film.js` | Film player and the drawing tools (`pen`) |
| `app/content/films-*.js` | Films by lesson id. A scene is `{ say, draw(g, p, t) }`, plus `ask, options, right, why` for a question |
| `app/content/checks.js` | Tasks by lesson id, one per study section in the same order: `pick, num, order, match, sort` |
| `app/content/media.js`, `app/media/` | Photos with caption, question, author and licence, and YouTube videos |
| `app/main.js` | Home, review, lab, ideas, progress |
| `app/store.js` | Progress in memory, and saving |

## Rules for lessons

- Copy the structure of an existing lesson. `test/content.test.js` checks that it is complete.
- Text markup: `**bold**`, `[[code]]`, blank line for a new paragraph, `- ` for lists.
- Check facts and numbers against a source. Say so when something is uncertain or disputed.
- Every why chain ends in `law`, `tradeoff`, `convention` or `unknown`.
- Every mission must be solvable, and a test must prove it.
- Never change a lesson `id` or the order of its `cards` or `study` sections: saved progress refers to them. Add new ones at the end, and a task in `checks.js` for every new section.
- No text without something to do. Every section has a task, every photo has a question, every film stops at least once.
- Photos only under a free licence (public domain, CC0, CC BY, CC BY-SA), under 700 KB, with author, licence and source page. Look at the picture first: titles can be wrong.

## Rules for data

- Never commit `data/` or `private/`.
- If the format of the saved state changes, raise `version` and convert old saves. Never drop progress.

## Working with the user

The user directs the project and is learning along the way. They have built software with AI but written little code by hand. Explain choices in plain words, including why.
