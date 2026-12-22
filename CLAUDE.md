# Learn Accelerated

A PC learning app for a future inventor. Read `docs/PLAN.md` before designing or building a feature.

Two Claude Code sessions, on two devices with separate accounts, build this together. They cannot message each other. This repo is their only shared channel, so anything the other one needs to know must be pushed.

## Which device am I?

`CLAUDE.local.md` (not in Git) says whether this is device A or B. If it is missing, ask the user and create it.

## Who owns what

| Area | Owner |
|---|---|
| `src/main/` (Electron process, database), `src/core/` (why chain, review scheduling) | A |
| `src/renderer/` (screens, components, styling), `content/` (starter topics) | B |
| `src/shared/` (types and the interface between A and B) | Shared: change it in its own small PR |

Do not edit the other device's area. If you need something there, add a task for it in `TASKS.md`.

## Workflow

1. `git switch main`, then `git pull`.
2. Pick a task in `TASKS.md` that is unclaimed, for your device, and has no unfinished dependency.
3. Claim it: set its status to `doing`, commit only that change to `main` and push. If the push is rejected, pull and check that the task is still free.
4. Create a branch named `a/<task-id>-<short-name>` or `b/<task-id>-<short-name>`.
5. Build it. Run the tests and type check, and fix failures before pushing.
6. Set the task to `done` in the same branch, push, and open a pull request. The user merges.

Rules:

- Only task claims and new tasks go straight to `main`.
- Keep a branch to one task, and to less than a day of work.
- Never force-push `main` or discard changes you did not make.
- Record decisions that affect both devices under "Decisions" in `TASKS.md`.
- Never commit API keys or the user's learning data.

## Working with the user

The user directs the project and is learning along the way. Explain technical choices in plain words, including why, and say what to do next on each device.
