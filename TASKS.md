# Tasks

## Handoff

Version 4 is complete and tested. The user asked on 2026-12-22 for a phone app for Android with a good interface that fits the screen, a map of its own for each subject (Hardware, Software, AI, and later many more), and a rating that says how well somebody grasps things. They use it alone for now, but want something that could be sold one day. All of this is built. Nothing is half done.

- To get it onto the phone, the owner of the repository has to switch on GitHub Pages once: Settings, Pages, Source: GitHub Actions. Then every push to `main` publishes to https://matco01.github.io/learning-accelerated/, and Chrome on the phone offers to install it. Until that is done, the step "Publish the phone version" on GitHub fails, and nothing else is affected.
- Not tried out on a real phone. Tested in Edge as a 360 by 740 phone with touch, Android-like fonts, installing, starting without internet and updating. Look first at: the narrator voice, vibration, full screen of the films, sending the progress file.
- Waiting for: the user's verdict on the phone app, and still on the sheet, the rating and the explanation cards from version 3. Ask whether the rating feels fair, and whether questions still repeat.
- Progress on PC and phone are separate. Settings, "Your progress on several devices" puts them together with a file.
- The difficulties of the questions are estimates. After some weeks `asked` in the saved state shows how often each kind was answered right, and they can be corrected with it.
- The facts in the bank files and the older lesson texts were written from memory and proofread once, not checked against sources one by one. Treat a doubtful number as unverified.
- Old test runs left 61 folders `learn-test-XXXXXX` (six random characters) in the temp folder of Windows. They are compressed, but the disk of the user is nearly full (about 1.3 GB free on 2026-12-23). They are safe to delete, but only with the OK of the user, who has not answered yet.

## Done

- 28 lessons in 8 units: hardware 11, software 8, AI 9. New at the bottom of each track: Atoms, Bits, Programs, Finding rules
- Start page with a plan for today and a card per subject. A tree map for each subject that shows what builds on what
- Android app: installable, offline, with its own icon, updates, and progress stored on the phone. Built and published by GitHub
- Every page, game and film laid out for a narrow screen and fingers, also with the phone on its side
- Settings: colours, sound, narrator, vibration, installing, and putting the progress of two devices together
- Six stages: guess, discover, play, dig, teach, invent. No typing needed except for one sentence per idea
- 29 games and 9 code missions with up to three stars, all reachable in the Arcade
- One-page sheet for every lesson: at the end of the lesson, on the map, in the Library, on top of a question, and printable on one A4 page
- Explanation cards in Discover: picture, three short lines, a comparison, then the question
- Rating overall, per subject, per topic, for five skills and for how well new things are grasped (fast, deep, lasting), with titles, history, a diagnosis and training for the weak spot
- Pool of about 2,000 kinds of questions, chosen to fit the learner, and other questions when a stage is repeated
- Practice with questions at growing intervals, rated rounds, also for one subject, weak spots and the Climb, and a checkpoint for every unit
- 28 principles, and the Forge, which combines them with 24 real problems and 16 twists
- Library with sheets, a search over words and formulas, and the full text, photos, sources and videos
- Design for light and dark
- Old saves are converted when they are opened, and a test proves that nothing is lost

## Next, most useful first

1. Install it on the phone, use it for a week and collect what is confusing or boring. Fix that before adding anything.
2. Check the bank files and the older lesson texts against sources, one track at a time.
3. Better films. The user finds them the weakest part.
4. A capstone for each track that combines several lessons, for example running a local model on this PC and using it from another device.
5. More depth where the user wants it. Candidates: a second level for transistors and chip manufacturing, batteries, circuit boards and power supplies, Linux from boot to service, training a small language model.
6. A first new subject, to prove that the app can grow. `CLAUDE.md` says how. The user chooses which.
7. Missions with real parts, with a shopping list.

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
- The phone app is an installable website and not a native app: one set of files for PC and phone, no app store, no running costs, and it still works offline. It can go into Google Play later in a thin wrapper.
- No account and no server for progress yet. That would bring running costs and duties for personal data, and one user does not need it.
- The start page shows subjects, and each has its own map, because one long path does not scale to many subjects.
- Photos come from Wikimedia Commons with author and licence, not from Google Images, because most pictures there are not free to use.
- Films are drawn by code, not stored as video files. They stay small, sharp and easy to correct.
