# Tasks

Status: `todo`, `doing`, `done`. See `CLAUDE.md` for how to claim a task.

## Phase 1: foundation (device A only; B waits)

| ID | Task | Device | Needs | Status |
|---|---|---|---|---|
| T1 | Set up Electron, React, TypeScript, Vite and Vitest so an empty window opens | A | - | todo |
| T2 | Define shared types in `src/shared/`: topic, why chain, explanation, idea, review; plus the functions the screens can call | A | T1 | todo |
| T3 | Add fake data behind those functions so B can build screens without the real database | A | T2 | todo |

## Phase 2: both devices in parallel

| ID | Task | Device | Needs | Status |
|---|---|---|---|---|
| T4 | SQLite storage for all shared types | A | T3 | todo |
| T5 | Why chain logic, including the four stopping points | A | T3 | todo |
| T6 | Review scheduling with growing intervals | A | T3 | todo |
| T7 | App layout, navigation and visual style | B | T3 | todo |
| T8 | Topic library screen | B | T7 | todo |
| T9 | Learning loop screens: guess, why chain, explain, challenge | B | T7 | todo |
| T10 | About 15 starter topics in `content/`, fact-checked with sources | B | T3 | todo |
| T11 | Daily review screen | B | T7 | todo |
| T12 | Idea lab screen | B | T7 | todo |

## Phase 3: finish version 1

| ID | Task | Device | Needs | Status |
|---|---|---|---|---|
| T13 | Replace the fake data with the real storage and logic | A | T4, T5, T6 | todo |
| T14 | Test the full loop in the running app and fix problems | B | T8-T13 | todo |
| T15 | Windows installer | A | T14 | todo |

## Decisions

- Version 1 works without AI. The AI tutor comes in version 2.
