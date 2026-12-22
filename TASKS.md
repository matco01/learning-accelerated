# Tasks

## Handoff

Version 2 is complete and tested. On 2026-12-22 the user said the app was too simple, had too much writing, no clear place to start, and should look like a commercial product with doing as a game. The whole learning flow and the look were rebuilt for that. No AI in the app: the user does not want to pay for an API. Nothing is half done.

- Waiting for: the user's verdict after a few lessons. Ask which stage felt slow or like reading.
- The older lesson texts were written from memory and not checked line by line. In the four new lessons, the dates and changing numbers were checked against sources. The wrong answers and short facts in `play.js` were not checked one by one. Treat a doubtful number as unverified.
- Not tried out: whether the YouTube videos play inside the app window, and how the narrator voice and sounds come across, because the test browser is silent.
- Every browser test run leaves a folder `learn-test-...` in the temp folder of Windows and prints its name. It is safe to delete.

## Done

- 28 lessons in 8 units: hardware 11, software 8, AI 9. New at the bottom of each track: Atoms, Bits, Programs, Finding rules
- Map with one path from an atom to a local AI model, and a plan for today
- Six stages: guess, discover, play, dig, teach, invent. No typing needed except for one sentence per idea
- 29 games and 9 code missions with up to three stars, all reachable in the Arcade
- Practice with questions at growing intervals and fresh problems for every lesson, and a checkpoint for every unit
- 28 principles, and the Forge, which combines them with 24 real problems and 16 twists
- Library with the full text, photos, sources and videos
- New design, light and dark, desktop and phone width
- Old saves are converted when they are opened, and a test proves that nothing is lost

## Next, most useful first

1. Use the app for a week and collect what is confusing or boring. Fix that before adding anything.
2. Check the older lesson texts against sources, one track at a time.
3. A capstone for each track that combines several lessons, for example running a local model on this PC and using it from another device.
4. More depth where the user wants it. Candidates: a second level for transistors and chip manufacturing, batteries, circuit boards and power supplies, Linux from boot to service, training a small language model.
5. Missions with real parts, with a shopping list.

## Decisions

- One session works at a time and hands over through this file.
- The app works without AI and without running costs. "Copy for a chat" in the Forge copies a question for a normal Claude chat.
- Answers are chosen, ordered or built, not typed. The app can check those honestly without AI, and it means less writing.
- The full texts moved to the Library instead of being deleted: good for looking up, bad for learning.
- Code missions are optional expert missions after the games, and also in the Arcade, so that a lesson never needs coding skill.
- Nothing is locked. The app suggests an order.
- No packages: plain JavaScript on Node.
- Photos come from Wikimedia Commons with author and licence, not from Google Images, because most pictures there are not free to use.
- Films are drawn by code, not stored as video files. They stay small, sharp and easy to correct.
