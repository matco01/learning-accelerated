# Tasks

## Handoff

Version 3 is complete and tested. After the first lesson the user said on 2026-12-22: good, the games a lot, the films fine for now. Missing were a page at the end with everything on it to come back to, a rating like in chess that judges more deeply, far more different questions, and better explanations. All four are built. Nothing is half done.

- Waiting for: the user's verdict on the sheet, the rating and the explanation cards. Ask whether the rating feels fair, and whether questions still repeat.
- The difficulties of the questions are estimates. After some weeks `asked` in the saved state shows how often each kind was answered right, and they can be corrected with it.
- The facts in the bank files and the older lesson texts were written from memory and proofread once, not checked against sources one by one. Treat a doubtful number as unverified.
- Not tried out: whether the YouTube videos play inside the app window, and how the narrator voice and sounds come across, because the test browser is silent.
- Old test runs left 61 folders `learn-test-XXXXXX` (six random characters) in the temp folder of Windows, and the disk of the user was full on 2026-12-23. They are compressed now, which freed about 770 MB, but the disk is still nearly full. They are safe to delete, but only with the OK of the user. Tests now reuse the folders `learn-test-edge-0` to `-11` and need 100 MB free.

## Done

- 28 lessons in 8 units: hardware 11, software 8, AI 9. New at the bottom of each track: Atoms, Bits, Programs, Finding rules
- Map with one path from an atom to a local AI model, and a plan for today
- Six stages: guess, discover, play, dig, teach, invent. No typing needed except for one sentence per idea
- 29 games and 9 code missions with up to three stars, all reachable in the Arcade
- One-page sheet for every lesson: at the end of the lesson, on the map, in the Library, on top of a question, and printable on one A4 page
- Explanation cards in Discover: picture, three short lines, a comparison, then the question
- Rating overall, per topic and for five skills, with titles, history, a diagnosis and training for the weak spot
- Pool of about 2,000 kinds of questions, chosen to fit the learner, and other questions when a stage is repeated
- Practice with questions at growing intervals, rated rounds, weak spots and the Climb, and a checkpoint for every unit
- 28 principles, and the Forge, which combines them with 24 real problems and 16 twists
- Library with sheets, a search over words and formulas, and the full text, photos, sources and videos
- New design, light and dark, desktop and phone width
- Old saves are converted when they are opened, and a test proves that nothing is lost

## Next, most useful first

1. Use the app for a week and collect what is confusing or boring. Fix that before adding anything.
2. Check the bank files and the older lesson texts against sources, one track at a time.
3. Better films. The user finds them the weakest part.
4. A capstone for each track that combines several lessons, for example running a local model on this PC and using it from another device.
5. More depth where the user wants it. Candidates: a second level for transistors and chip manufacturing, batteries, circuit boards and power supplies, Linux from boot to service, training a small language model.
6. Missions with real parts, with a shopping list.

## Decisions

- One session works at a time and hands over through this file.
- The app works without AI and without running costs. "Copy for a chat" in the Forge copies a question for a normal Claude chat.
- Answers are chosen, ordered or built, not typed. The app can check those honestly without AI, and it means less writing.
- The full texts moved to the Library instead of being deleted: good for looking up, bad for learning.
- Code missions are optional expert missions after the games, and also in the Arcade, so that a lesson never needs coding skill.
- Nothing is locked. The app suggests an order.
- The rating also falls. The user asked for that, and only then does a rise mean something. Opening the app or finishing a lesson gives no points.
- Titles need breadth as well as points, so that one topic alone does not lead to the top.
- No packages: plain JavaScript on Node.
- Photos come from Wikimedia Commons with author and licence, not from Google Images, because most pictures there are not free to use.
- Films are drawn by code, not stored as video files. They stay small, sharp and easy to correct.
