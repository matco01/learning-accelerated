# Learn Accelerated: product plan

Status: version 2 is built. See `TASKS.md` for what comes next.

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
- **Honest progress.** Nothing is awarded for opening the app. Signs of progress stand for something the user has shown.

## The lesson: six stages

Every lesson is a question about something real, such as "How can a solid piece of silicon be a switch with no moving parts?"

| Stage | What the user does | Why it is there |
|---|---|---|
| Guess | Picks an answer and says how sure they are, before seeing anything | Trying first, even wrongly, makes the real answer stick better |
| Discover | Watches short moving scenes and answers something after almost every one. Missed tasks come back at the end. Then the guess is resolved | Recalling at once beats watching on. A picture and a voice together beat a page of text |
| Play | Predicts the result, then solves a game with the real mechanism | A wrong prediction shows a gap that reading hides |
| Dig | Taps down a chain of "why" until it ends in a law, a trade-off, a habit or something nobody knows | Goes from surface facts to causes, and shows where invention is possible |
| Teach | Puts the causes in order, finds the mistake in somebody else's explanation, then explains it out loud without the technical words | Unclear explanations reveal unclear understanding |
| Invent | Breaks an assumption, writes one sentence and picks the cheapest test. Can be skipped | Turns knowledge into ideas |

At the end the user gets a **principle**: the idea of the lesson in one line that works in other fields too, such as "Let a small signal control a large flow without being part of it". Principles are the raw material for the Forge.

### Where a why chain ends

- **Law of nature**: cannot be changed, only worked around.
- **Trade-off**: chosen because it beat the alternatives under certain conditions. Worth another look when the conditions change.
- **Convention**: done this way because it always was. The best place to look for inventions.
- **Unknown**: nobody knows, or the user does not know yet. Becomes an open question.

## The parts of the app

| Part | What it is for |
|---|---|
| Map | The path through 28 lessons in 8 units, and a short plan for today: recall first, then the next lesson, then one idea |
| Practice | Questions that come back at growing intervals, mixed across lessons, together with fresh problems whose numbers change every time |
| Checkpoints | Ten mixed questions per unit, eight to pass. Also the way to skip a unit |
| Arcade | All games and code missions, up to three stars each: solving it, predicting right, the best solution |
| Forge | Three cards (a principle the user knows, a real problem, a twist), one sentence, and a first test aimed at the biggest worry |
| Library | The full text, photos, sources and videos of every lesson |
| Progress | Three lights per lesson: learned, practised with fresh problems, still known after weeks. Also how well the user's confidence matches reality |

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
