# Vision

Written on 2026-12-23. The user agreed to it on the same day. This page comes first: when another document says something else, this one is right.

## What the app is

**An app for people who want to understand things deeply and create something new.** It should make people knowledgeable, not give them the feeling of learning.

- **As easy to start as Duolingo, and as serious as a university.** One clear next step, short sessions, fun. But every unit ends with problems from a real course.
- **For innovators, not for the production line.** School often trains people to follow steps. Here they decide, build, fail and improve.
- **One honest score.** It says how much somebody really knows and will still know in a month. It fades without practice, and people compare it with others who have the app.
- **From good sources.** The content follows the courses of leading universities, and the teaching follows research.
- **Three subjects now, many later:** hardware, software and AI, with the maths they need.

What we take from Duolingo: starting without a hurdle, and always knowing what comes next. What we leave: points for showing up, streaks that punish, and exercises so easy that they teach little.

**What we promise, and what not:** you understand how things really work, and you can prove it. We do not promise a higher IQ, because training of that kind [has not been shown to work](https://pmc.ncbi.nlm.nih.gov/articles/PMC9903001/).

## The three big changes

### 1. The curriculum is built from university courses

**Before:** most of the list was written first and compared with 14 courses afterwards. A lesson gave the idea a lecture starts from, not what a student can do after it.

**Now:** first the course, then its core ideas, then its typical problems. A unit is good when the learner can solve these problems at the end.

- The new list in `CURRICULUM.md`: 55 units with 512 lessons instead of 25 with 164, from about 40 courses instead of 14.
- Every subject has **volumes**, for example Software 1 to Software 6. Volume 1 goes once through everything, the later ones go deep, one part each.
- **Software is about understanding, judging and steering, not about typing code** (user, 2026-12-24). About half of it is not code at all: people, data, running a service, security, teams, law and money.
- Every unit gets a problem set with typical problems. They get harder by taking the help away. Every unit that exists has one since version 12.
- Maths comes at the moment it is needed to build something. It has its own map, shared by all three subjects.
- Before a unit is written, the lectures and problem sets of its course are read, not only the list of titles.

### 2. Inventing gets as much room as understanding

**Before:** a workshop had steps and nothing to choose from. That is how one learns to follow.

**Now:** two kinds of building in every unit.

| | First build | Open challenge |
|---|---|---|
| What is given | Every step | A goal and three to five limits |
| Right answers | One way | Many |
| Help | Three hints per step | None at first, hints cost points |
| Example | A lamp that switches on at dusk | A lamp that lasts all night on the smallest solar cell, for little money |
| What it is for | Seeing how it is done | Doing it alone |

The challenge leaves the decisions to the learner that experts really make: which numbers matter, what to leave out, what to test first, what to expect, and whether it is good enough. `LEARNING.md`, loop 5, has the list and the study behind it.

Three challenges exist, all in Circuits: a lamp that lasts, power for an old radio, and a voice without the whistle.

The app can judge this without AI, because it runs the design: circuits and motors in the simulator, programs against tests, models against data they have not seen.

### 3. The score rewards creating

**Before:** "Build it" was 14 of 100 points, and following the steps was enough.

**Now** (built in version 9, and tested with the simulated learners):

| Kind of thinking | Points before | Points now |
|---|---|---|
| Know it | 18 | 10 |
| Say why | 20 | 15 |
| Work it out | 14 | 20 |
| Use it | 20 | 15 |
| Spot mistakes | 14 | 10 |
| **Build and design** | **14** | **30** |

Of the 30 points, 8 are for the first build and 22 for the open challenge. The challenge counts for every topic that it needs.

How a design is judged:

- **Does it work?** All limits kept: 60 percent of the points. One limit missed: none, but the app says which one and by how much.
- **How good is it?** Up to 30 percent, compared with the best design we know, for example in cost, energy or number of parts.
- **Did you see it coming?** 10 percent for a prediction before the simulation runs.

And three rules, so that the points stay honest:

- **Everybody gets other numbers.** A design from a friend does not fit.
- **It fades like everything else.** After 21 days a new round with other numbers asks whether the skill is still there, then after 60 and 120.
- **A hint costs 8 of 100,** and a design that keeps all limits is always worth at least 40.
- **The app does not score originality,** because it cannot judge that honestly. But it says which way somebody took, and which other ways exist.

Everybody's score changed with this. The app stores what somebody can do and not the points, so the new number was calculated from the old answers. The start page explains it once. A topic without a challenge can bring 78 points at most until its unit has one.

## How the app teaches

`LEARNING.md` has the whole algorithm in five loops, from a single question to an invention, with about 45 studies behind it. Its three most important new parts:

1. **Help that follows the learner.** Beginners get solved examples, advanced learners get hard problems without help. The same help for everybody holds back one of the two.
2. **Using is recalling.** A solved problem also refreshes the older topics it needs. Only so can somebody keep 500 topics alive in a few minutes a day.
3. **The app tests itself.** It measures what is left after 7, 30 and 90 days, and what an hour of learning really brings.

## Will the app get too big?

No. The films are drawn by code instead of being stored as videos, and the questions make their own numbers.

| | Today, 68 lessons | Everything, 512 lessons (estimate) |
|---|---|---|
| Lessons, films, questions, games | 2.7 MB | 13 to 20 MB (25 to 40 KB each) |
| The app itself, fonts, icons | 0.7 MB | 1 to 2 MB |
| Photos | 5 MB (27 photos, 190 KB each) | about 40 MB (one per lesson, 80 KB each) |
| **Together** | **about 8 MB** | **about 60 MB, and 20 MB without photos** |

For comparison: one single minute of HD video at 5 megabits per second has 37 MB.

Three rules keep it that way:

- **No video files.** Films stay code, and lectures are only linked.
- **New photos at most 100 KB,** and only where a photo shows something that a drawing cannot.
- **The phone loads a subject when it is opened,** and can throw it away again.

What really becomes tight, long before the space does:

- **The start.** Today the app loads all lessons at once. Measured on 2026-12-24 with 68 lessons: the start page stands after 0.3 seconds on the PC, 0.7 with a processor slowed down 4 times and 1.1 with one slowed down 6 times, which is like a cheap phone. Ten lessons more cost about 0.1 seconds there. So it has to load one unit at a time when there are about 150 lessons, not earlier.
- **The saved progress.** It grows to an estimated 1 to 2 MB, and the browser keeps [5](https://web.dev/articles/storage-for-the-web) to [10 MB](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) in the place we use. That is enough for now, but the second copy should move elsewhere.
- **The work.** Every lesson needs its facts checked, a film, a game and good problems. That is the real limit, so quality decides the tempo: one unit at a time.

## The order

1. The engine: help levels, problem sets, open challenges, the new score. **Built.**
2. Circuits, the new way. **Built**, the older lessons brought to the same depth, and an open challenge for every unit.
3. Logic, the first unit built completely from its courses.
4. The user tries both. What the numbers say after two weeks decides what is changed.
5. Then unit by unit. The second volume of every subject has its first unit since version 18.

## What is not planned

Decided by the user on 2026-12-23:

- No duels, no level test, no comparison with people who do not have the app.
- No AI in the app, because every use would cost money.
- The phone version is online for the user. Nobody else is invited until the user says so.
