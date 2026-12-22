# Tasks

## Handoff

Version 1 is complete and tested. On 2026-12-22 the user said that the learning part was too much like reading from paper and would not stay in the head. The Study step was rebuilt for that reason: films, tasks, photos and videos. Nothing is half done.

- Waiting for: the user's verdict on the new Study step. Ask what still feels like reading before adding more.
- The lesson texts were written from memory and not checked line by line. Captions with numbers and dates were partly checked. Treat a doubtful number as unverified.
- Not tried out: whether the YouTube videos play inside the app window. Only their existence was checked. Each has a link to YouTube as a fallback.

## Done

- 24 lessons: 9 hardware, 7 software, 8 AI
- 28 build missions: 19 with simulators and 9 where the user writes code by hand
- Study step with 24 narrated animated films that stop to ask, 95 small tasks with a second round for missed ones, 27 photos with a question each, and one YouTube video per lesson
- Six-step lesson flow, spaced reviews, ideas, open questions, progress, export and import
- Light and dark theme, usable at phone width

## Next, most useful first

1. Use the app for a week and collect what is confusing or boring. Fix that before adding anything.
2. More depth where the user wants it. Candidates: a second level for transistors and chip manufacturing, chemistry of batteries, circuit boards and power supplies, Linux from boot to service, training a small language model.
3. A capstone for each track that combines several lessons, for example running a local model on this PC and using it from another device.
4. Missions with real parts, with a shopping list.
5. A tutor inside the app through the Claude API (billed separately from a Claude subscription).
6. A map that shows how lessons depend on each other.

## Decisions

- One session works at a time and hands over through this file.
- Version 1 works without AI. The tutor button copies a prompt for a normal Claude chat.
- Every lesson includes a build mission. Free missions (simulate or code) come first.
- No packages: plain JavaScript on Node.
- Nothing is locked. The app suggests an order.
- Photos come from Wikimedia Commons with author and licence, not from Google Images, because most pictures there are not free to use.
- Films are drawn by code, not stored as video files. They stay small, sharp and easy to correct.
