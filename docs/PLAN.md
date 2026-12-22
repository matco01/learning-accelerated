# Learn Accelerated: product plan

Status: version 1 is built. See `TASKS.md` for what comes next.

## Goal

A PC app that helps one person become a better inventor in software and hardware. It should build:

1. Deep understanding of how things work, down to first principles.
2. The ability to explain those things simply.
3. The habit of asking why things are the way they are.
4. New ideas that come out of that understanding.
5. The skill to build things, not only talk about them.

It is not a note-taking app or a video course. The user does the thinking and building; the app prompts, checks and remembers.

## The core loop

Every topic is a question about something real, such as "Why are chips made of silicon?"

| Step | What the user does | Why it is there |
|---|---|---|
| 1. Guess | Writes their own answer before seeing anything | Guessing first exposes gaps and makes the real answer stick |
| 2. Why chain | Answers, then asks why again, until reaching a stopping point | Gets from surface facts to causes |
| 3. Study | Watches a short film that stops to ask, then takes the text in small parts with a task each. Missed tasks come back at the end | Reading alone feels like learning but fades. Answering, sorting and guessing numbers makes it stay |
| 4. Build | Does a small mission that uses the idea, after predicting the result | Using knowledge shows what was not really understood |
| 5. Explain | Explains it from memory as if to a 12-year-old, without jargon | Feynman technique: unclear explanations reveal unclear understanding |
| 6. Challenge | Picks an assumption and asks "what if this were not true?" | Turns knowledge into ideas |
| Later: recall | Answers again from memory days later, at growing intervals | Without this most of it is forgotten |

### Why chain stopping points

Each chain ends in one of these labels. The label shows where invention is possible.

- **Law of nature**: physics, chemistry or maths. Cannot be changed, only worked around.
- **Trade-off**: chosen because it beat the alternatives under certain conditions. Worth revisiting if the conditions changed.
- **Convention or history**: done this way because it always was. The best place to look for inventions.
- **Unknown**: the user does not know yet. Becomes a new question in the queue.

### Build missions

Every topic has at least one mission. Each one has a goal, a prediction made beforehand, steps, and a comparison of the prediction with what happened. A surprise becomes a new why question.

Missions come in three kinds, so money never blocks learning:

- **Simulate**: free, in the app or a free simulator. Example: build an adder from logic gates.
- **Code**: free, on the PC. Written by hand in small pieces, not generated, because the aim is to understand it.
- **Parts**: uses cheap components. Optional in version 1.

Several missions add up to a larger project the user cares about.

### Keeping it fun

- Lessons form a stack from electrons up to AI. The next one is suggested, nothing is locked.
- Gates built in the Gate Lab become parts for the next circuit.
- The user rates their confidence in each guess and sees over time how well it matches reality.
- Progress shows what the user can now build and explain. No points for just opening the app.

### Idea lab

Ideas from the Challenge step are saved with: the assumption they break, why it might work, why it might fail, and the cheapest test that would tell. Questioning alone does not produce inventions; testing does, so every idea needs a next test.

## Knowledge areas

- **Software**: how programs run, operating systems, networks, data
- **AI**: how models work, how they are trained and run, memory, speed and size limits
- **Hardware**: electricity, transistors, logic gates, processors, memory, sensors
- **Chemistry and materials**: atoms and bonds, semiconductors, conductors and insulators, batteries, chip manufacturing

Topics link to each other across areas. Example: app -> processor -> transistor -> doped silicon -> electron bonds.

## Version 1

In:

- 24 lessons in the order hardware (from electrons to processors), software, AI, each with at least one build mission
- The full six-step loop
- Daily review queue
- Idea lab and a list of open questions
- Buttons that copy a tutor prompt, so a normal Claude chat can question the user's explanation without an API key
- All data stored locally on the PC

Later:

- AI tutor that questions the user's answers and finds gaps (version 2; needs a Claude API key, which is billed separately from a Claude subscription)
- Visual knowledge map
- Missions with physical parts, with shopping lists
- Phone version, sync between devices

Version 1 must be fully usable without AI. Keep answer checking behind one interface so the AI tutor can be added without rewriting the loop.

## Technology

- A small Node server and plain JavaScript modules, with no packages to install
- Edge in app mode as the window
- Progress in `data/progress.json`, with a backup of the previous save
- Node's built-in test runner, plus a browser test that drives the real app

Reason: nothing to download, it starts at once, and moving the project to another PC means copying a folder. This replaced the first idea of Electron, React and SQLite.
