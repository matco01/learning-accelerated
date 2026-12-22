# Learn Accelerated: product plan

Status: draft, waiting for the owner's approval.

## Goal

A PC app that helps one person become a better inventor in software and hardware. It should build:

1. Deep understanding of how things work, down to first principles.
2. The ability to explain those things simply.
3. The habit of asking why things are the way they are.
4. New ideas that come out of that understanding.

It is not a note-taking app or a video course. The user does the thinking and the app prompts, checks and remembers.

## The core loop

Every topic is a question about something real, such as "Why are chips made of silicon?"

| Step | What the user does | Why it is there |
|---|---|---|
| 1. Guess | Writes their own answer before seeing anything | Guessing first exposes gaps and makes the real answer stick |
| 2. Why chain | Answers, then asks why again, until reaching a stopping point | Gets from surface facts to causes |
| 3. Explain | Explains it as if to a 12-year-old, without jargon | Feynman technique: unclear explanations reveal unclear understanding |
| 4. Challenge | Picks an assumption and asks "what if this were not true?" | Turns knowledge into ideas |
| 5. Recall | Answers again from memory days later, at growing intervals | Without this most of it is forgotten |

### Why chain stopping points

Each chain ends in one of these labels. The label shows where invention is possible.

- **Law of nature**: physics, chemistry or maths. Cannot be changed, only worked around.
- **Trade-off**: chosen because it beat the alternatives under certain conditions. Worth revisiting if the conditions changed.
- **Convention or history**: done this way because it always was. The best place to look for inventions.
- **Unknown**: the user does not know yet. Becomes a new question in the queue.

### Idea lab

Ideas from the Challenge step are saved with: the assumption they break, why it might work, why it might fail, and the cheapest test that would tell. Questioning alone does not produce inventions; testing does, so every idea needs a next test.

## Knowledge areas

- **Software**: how programs run, operating systems, networks, data, AI
- **Hardware**: electricity, transistors, logic gates, processors, memory, sensors
- **Chemistry and materials**: atoms and bonds, semiconductors, conductors and insulators, batteries, chip manufacturing

Topics link to each other across areas. Example: app -> processor -> transistor -> doped silicon -> electron bonds.

## Version 1

In:

- Topic library with about 15 starter questions across the three areas
- The full five-step loop
- Daily review queue
- Idea lab
- All data stored locally on the PC

Later:

- AI tutor that questions the user's answers and finds gaps (version 2; needs a Claude API key, which is billed separately from a Claude subscription)
- Visual knowledge map
- Hands-on projects such as building a logic gate
- Phone version, sync between devices

Version 1 must be fully usable without AI. Keep answer checking behind one interface so the AI tutor can be added without rewriting the loop.

## Technology

- Electron, React, TypeScript, Vite
- SQLite for local storage
- Vitest for tests

Reason: everything runs on Node, which is already installed, and one language covers the whole app.
