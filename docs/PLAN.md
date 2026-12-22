# Learn Accelerated: product plan

Status: version 3 is built. See `TASKS.md` for what comes next.

## Goal

A PC app that helps one person become a better inventor in software and hardware. It should build:

1. Deep understanding of how things work, down to first principles.
2. The ability to explain those things simply.
3. The habit of asking why things are the way they are.
4. New ideas that come out of that understanding.
5. The skill to build things, not only talk about them.

It is not a note-taking app or a video course. The user thinks and builds; the app prompts, checks and remembers. It should feel like a product that other people would pay for.

## Principles

- **One path from the bottom to the top.** It starts with one atom and ends with an AI model on the user's own PC. The user always sees where they are and what comes next.
- **Do first, read later.** On a lesson screen there is one thing to do and at most a few sentences. The full text is in the Library, for looking things up.
- **No AI and no running costs.** Every answer is checked by the app itself.
- **Nothing is locked.** The app recommends an order. Whoever already knows a unit takes its checkpoint.
- **Honest progress.** Nothing is awarded for opening the app. Signs of progress stand for something the user has shown, and the rating falls as well as rises.
- **Say it once, ask it in many ways.** Every fact is written down once. The explanation, the sheet and the questions are made from it.

## The lesson: six stages

Every lesson is a question about something real, such as "How can a solid piece of silicon be a switch with no moving parts?"

| Stage | What the user does | Why it is there |
|---|---|---|
| Guess | Picks an answer and says how sure they are, before seeing anything | Trying first, even wrongly, makes the real answer stick better |
| Discover | Watches a short moving scene, gets the idea in three short lines and a comparison, and answers a question about it. Missed tasks come back at the end. Then the guess is resolved | Recalling at once beats watching on. A picture and a voice together beat a page of text. A comparison ties the new thing to a known one |
| Play | Predicts the result, then solves a game with the real mechanism | A wrong prediction shows a gap that reading hides |
| Dig | Taps down a chain of "why" until it ends in a law, a trade-off, a habit or something nobody knows | Goes from surface facts to causes, and shows where invention is possible |
| Teach | Puts the causes in order, finds the mistake in somebody else's explanation, then explains it out loud without the technical words | Unclear explanations reveal unclear understanding |
| Invent | Breaks an assumption, writes one sentence and picks the cheapest test. Can be skipped | Turns knowledge into ideas |

At the end the user gets a **principle**: the idea of the lesson in one line that works in other fields too, such as "Let a small signal control a large flow without being part of it". Principles are the raw material for the Forge. Below it is the **sheet**: the whole lesson on one page, like a page in a notebook, with pictures, words, formulas, causes, typical mistakes and room for an own note. It can be covered for testing oneself, and printed.

Whoever opens a finished stage again gets other questions.

## The rating

It works like in chess. The user and every question have a number on the same scale. A right answer to a hard question gives many points, a right answer to an easy one few, and wrong answers cost points. The chance of guessing is taken into account.

- One overall rating, one for each topic, and one for each of five skills: know it, say why, work it out, use it, spot mistakes. From these the app says what holds the user back and trains exactly that.
- New ratings move fast and carry a question mark until ten answers. After a month without a question they become uncertain again.
- Titles from Newcomer to Inventor need points and breadth, so nobody becomes an Engineer with one topic.
- What counts: questions in Practice, the Climb and checkpoints fully, the questions inside a lesson half. Opening guesses, predictions and cards the user grades alone do not count. The same question twice on one day counts once.
- The next question is chosen to fit: a little easier than the user's level, not asked lately, another skill than the last one. Mistakes come back.
- Limit: the difficulties were set by hand. The rating is a good trend, not an exam. A test with simulated learners checks that it finds their level.

### Where a why chain ends

- **Law of nature**: cannot be changed, only worked around.
- **Trade-off**: chosen because it beat the alternatives under certain conditions. Worth another look when the conditions change.
- **Convention**: done this way because it always was. The best place to look for inventions.
- **Unknown**: nobody knows, or the user does not know yet. Becomes an open question.

## The parts of the app

| Part | What it is for |
|---|---|
| Map | The path through 28 lessons in 8 units, and a short plan for today: recall first, then the next lesson, then one idea |
| Practice | Rated rounds from a pool of about 2,000 kinds of questions, many with new numbers every time. Old questions come back at growing intervals. Also one topic, one skill, weak spots, and the Climb: harder with every right answer, over after three mistakes |
| Checkpoints | Ten mixed questions per unit, eight to pass. Also the way to skip a unit |
| Arcade | All games and code missions, up to three stars each: solving it, predicting right, the best solution |
| Forge | Three cards (a principle the user knows, a real problem, a twist), one sentence, and a first test aimed at the biggest worry |
| Library | One sheet for every lesson, a search over all words and formulas, and behind it the full text, photos, sources and videos |
| Progress | The rating with its history, the five skills and what to work on. Three lights per lesson: learned, practised with fresh problems, still known after weeks. Also how well the user's confidence matches reality |

## The path

| Track | Units |
|---|---|
| Hardware | Matter, Switches, The machine |
| Software | Programs, Systems |
| AI | Learning machines, Language, AI in real life |

## Missions

- **Games**: free, in the app, with the real mechanism and not a quiz in disguise.
- **Code**: free, written by hand in small pieces and checked by tests. They come after the games as expert missions and can be skipped, so that no lesson depends on being able to write code.
- **Parts**: cheap components. Later.

## Later

- A capstone for each track that combines several lessons
- Missions with physical parts, with shopping lists
- An optional tutor through the Claude API. The user does not want this now because it costs money for every use
- Sync between devices

## Technology

- A small Node server and plain JavaScript modules, with no packages to install
- Edge in app mode as the window
- Progress in `data/progress.json`, with a backup of the previous save
- Node's built-in test runner, plus a browser test that drives the real app

Reason: nothing to download, it starts at once, and moving the project to another PC means copying a folder.
