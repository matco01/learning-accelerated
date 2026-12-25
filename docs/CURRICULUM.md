# Curriculum

Third version, 2026-12-24: every subject has volumes, and Software was planned again. The second one, a day earlier, was built from university courses. The first one had 164 lessons, was mostly written first and compared with university courses afterwards. Since then we go the other way round: **take the courses, find their core ideas and typical problems, and build every unit so that the learner can solve these problems at the end.**

Built so far: 68 lessons and 2 workshops. **Bold** lessons exist already.

## The volumes

Every subject has **volumes**, each with a map of its own. In the app and in the code they are called levels: Hardware 1, Hardware 2 and so on. Volume 1 goes once through the whole subject and explains how it works. Every later volume takes one part of it and goes as deep as the people who build it. Volume 1 comes first, after that the order is free, except where a lesson says that it needs another one.

| | Volume | Units | Now |
|---|---|---|---|
| **Hardware 1** | From an atom to a computer | the first lessons of nearly all units, and all of H3 | done, 26 lessons |
| **Hardware 2** | The digital machine, calculated | H8, H9, H10, H12 | first unit done |
| **Hardware 3** | Fields, signals and power | H2, H4, H6, H7 | |
| **Hardware 4** | Matter, and how a chip is made | H1, H5, H14 | |
| **Hardware 5** | Fast machines and chips of your own | H11, H13, H15 | |
| **Hardware 6** | Devices of your own | H16, H17, H18 | |
| **Software 1** | From an instruction to the internet | the first lessons of nearly all units | 13 lessons, 9 of them about code. 8 more are proposed, see `TASKS.md` |
| **Software 2** | Making software today: with AI, for people | S1, S2, S3, S4 | first unit done |
| **Software 3** | Software that runs: data, service, safety, web | S5, S6, S7, S8 | |
| **Software 4** | The ideas underneath | S9, S10, S11 | |
| **Software 5** | Under the hood | S12, S13, S14, S15 | |
| **Software 6** | Large systems, and what they do to the world | S16 to S20 | |
| **AI 1** | From a neuron to an assistant | the first lessons of nearly all units, and most of A4 | 14 lessons, nearly all about language models. 10 more are proposed, see `TASKS.md` |
| **AI 2** | Learning, calculated | A1, A2 | first unit done |
| **AI 3** | Language machines | the rest of A4, A5, A6 | |
| **AI 4** | Seeing, hearing, acting | A3, A7, A9 | |
| **AI 5** | Building with AI, and understanding it | A8, A10, A11, A12 | |

Maths has no volumes. It comes at the moment when something needs it.

## The size

| | Units | Lessons | Built |
|---|---|---|---|
| Maths, shared by all three | 5 | 48 | 0 |
| Hardware | 18 | 164 | 31 |
| Software | 20 | 191 | 18 |
| AI | 12 | 109 | 19 |
| **Together** | **55** | **512** | **68** |

The time, without recall. A lesson takes about 18 minutes, a problem set 40, a first build 30 and an open challenge 45:

| | Lessons | Problems and building | Together |
|---|---|---|---|
| Maths | 14 h | 10 h | 24 h |
| Hardware | 49 h | 34 h | 84 h |
| Software | 57 h | 38 h | 95 h |
| AI | 33 h | 23 h | 56 h |
| **Everything** | 154 h | 105 h | **about 260 h** |

So one subject is about 60 to 100 hours, or half an hour a day for four to seven months, and one volume 10 to 20 hours. Recall comes on top, a few minutes a day. These minutes are estimates until real learners have been timed. A first version of this page said 430 hours. That was too much, because it gave every problem set and every challenge two hours. For comparison: one full course at MIT is meant to take [about 168 hours](https://registrar.mit.edu/faculty-curriculum-support/curriculum-schedule-planning/proposing-subject/calculating-instructional) (12 units of 14 hours). So this is not the same as having taken all these courses. It is their core: the ideas that everything else stands on, and the problems that show whether somebody has understood them. Whoever wants more in one field gets the **deep set** of a unit.

## What every unit consists of

1. **The goal first.** The last problem and the last build are shown at the start.
2. **Lessons.** One idea each, taught as described in `LEARNING.md`. Each starts from zero: every word and every sign is explained before it is used, in small first steps.
3. **The problem set.** Eight to twelve typical problems, mixed, without saying which method is needed. They count under "Work it out" and "Use it".
4. **The deep set.** Four to six problems as hard as in an exam of the course. Optional, and only for these the last points of a topic can be won.
5. **The first build.** Step by step, checked by the app.
6. **The open challenge.** A goal and limits, no steps, many right answers. The app tests the result.
7. **The exam.** On another day, without help, and three problems again after a month.

**Before a unit is written:** read the lectures and the problem sets of its course, list the ideas a student needs for them, and correct the unit below. So far only the lists of lectures and projects were read, not the problems themselves. The problems below are ours and show the level.

**Our own words, always.** The material of MIT OpenCourseWare may [not be used commercially](https://ocw.mit.edu/terms). Ideas, facts and the order of topics are free, texts, pictures and problems are not. So every problem is written new, with own numbers and situations.

**Maths is not a fourth subject.** It has its own map, but nobody has to work through it first. A lesson that needs a tool leads to it at that moment, and it comes back in the other subjects. In the guidelines for degrees in computer science, maths is [the largest block of all](https://csed.acm.org/mockup-cs2023/): 55 of 270 hours.

---

## Maths: the tools for all three

### M1. Numbers and models
From: the start of MIT 18.01, and what every engineering course expects.
You can then: estimate the energy a phone uses in a year; find the mistake in a formula by its units; read a value from a graph with a logarithmic scale.
- Estimating: How do you get close to the truth without looking anything up?
- Units: How do units find mistakes for you?
- Powers of ten and logarithms: How do you compare an atom with a planet on one page?
- Turning a formula around: How do you get the number you need out of a formula made for another one?
- Reading graphs: What does the shape of a curve tell you before any number?
- Angles and waves: How does a circle become a wave?
- How exact is a result: Which digits of a result mean anything?

First build: an estimate with five steps, checked against the real value. Challenge: estimate something nobody has told you, and stay within a factor of two.

### M2. Change
From: MIT 18.01 (all five parts), the start of 18.02.
You can then: find the size of a can that needs the least metal; say when a cooling cup reaches 40 degrees; replace a curve by a line and give the error.
- Slope at a point: How fast is something changing right now?
- Rules for slopes: How do you find the slope of any formula?
- Chains of functions: How does a change travel through several steps?
- Growth that feeds itself: Why does the number e show up everywhere?
- Adding up: How do you add up something that never stops changing?
- Slope and area: Why are these two the same thing backwards?
- Equations about change: How do you predict a whole future from one rule?
- Curves as lines: Why can engineers treat nearly everything as straight?
- Many directions at once: How do you find the steepest way down in 1,000 dimensions?
- The best under limits: How do you find the best design when you cannot have everything?
- Numbers that turn: How does a number with two parts describe a wave?

First build: a simulation of a cooling cup. Challenge: a tank shape that loses the least heat for a given volume and height.

### M3. Many numbers at once
From: MIT 18.06, units I to III.
You can then: solve a circuit with three unknowns; fit a line through ten points by hand and by matrix; say what a network does to a direction.
- Vectors: How do you put a thing with many properties into one arrow?
- How alike are two things: How does one multiplication measure similarity?
- Matrices as machines: What does a table of numbers do to space?
- Many equations at once: How do you solve 1,000 equations in the right order?
- None or endlessly many: How do you see that a problem has no single answer?
- The best answer when none fits: How do you fit a line through points that disagree?
- Directions that stay: Which directions does a machine not turn?
- After a thousand steps: Where does a system end up?
- Taking a matrix apart: What are the most important directions in any table?
- Compressing: How do you throw away 90 percent and keep the picture?

First build: compress a picture by hand-picked directions. Challenge: the smallest description of 50 faces that keeps them apart.

### M4. Chance and data
From: MIT 18.05, all parts.
You can then: say how likely an illness is after a positive test; decide whether a coin is fair; give a result with its uncertainty.
- Counting ways: How many passwords are there?
- Probability: How do you calculate with "probably"?
- New evidence: How should a new fact change your mind?
- Average and spread: Why is the average not enough?
- Common patterns of chance: Which few shapes does chance take?
- The bell curve: Why do so many things look the same when you add them up?
- Going together: When does "A and B rise together" mean that A causes B?
- The model that fits best: Which explanation makes the data least surprising?
- Is it just luck: How do you test a claim fairly?
- How sure is an estimate: How far off can a poll be?
- Surprise in numbers: How do you measure information?

First build: a spam filter calculated by hand. Challenge: plan an experiment that finds a small effect with as few people as possible.

### M5. Exact thinking
From: MIT 6.042J, units 1 to 3.
You can then: prove that a game cannot be won; show that a loop always ends; find the last digit of 7 to the power of 1,000.
- Saying exactly what you mean: What is the exact opposite of "everybody has a key"?
- Proof: How do you become certain for ever?
- The domino proof: How do you prove something for all numbers at once?
- What never changes: How does one fixed quantity show that something is impossible?
- Sets and functions: What does it mean that two things have the same size?
- Remainders: Why does a clock help with secrets?
- Networks of points: What do friendships, roads and wires have in common?
- Rules that call themselves: How do you calculate the cost of a process that contains itself?
- How fast things grow: Which of two methods wins in the end?

First build: a proof put together from its steps. Challenge: a puzzle with sliding tiles. Solve it, or prove that it cannot be solved.

---

## Hardware: from an atom to a device of your own

Goal: understand every layer between an atom and a computer, design a small processor and a real device, and say with numbers why something is fast, hot or expensive.

### H1. Matter
From: MIT 3.091, lectures 2 to 24.
You can then: say which atoms make silicon conduct better, and how many you need; find the colour of light from an energy gap; explain why diamond is hard and graphite soft.
- **Atoms**: What is everything made of, and what holds it together?
- Light from atoms: How do we know what stars are made of?
- Why the elements repeat: Why do phosphorus and arsenic do the same job in silicon?
- Bonds: Why do some atoms share, some give and some take?
- **Electricity**: What actually moves when you switch on a light?
- **Energy bands**: Why does copper conduct, glass not, and silicon a little?
- Crystals and their faults: Why would a perfect crystal be useless for a chip?
- **Silicon**: Why are chips made of it?
- How many are free to move: Why does one foreign atom in a million change everything?
- **Diodes, LEDs and solar cells**: How can one border inside a crystal block current, make light, or turn light into current?

First build (exists): a light in a colour of your own. Challenge: a solar cell for the light of a room, with a given voltage and the smallest area.

### H2. Fields
From: MIT 8.02, all 36 sessions.
You can then: calculate the force between two charges; say how strong a coil has to be to lift a paper clip; explain why a radio wave needs no wire.
- Charge and field: How does a charge reach something it does not touch?
- Voltage as a landscape: Why do charges roll downhill?
- Metal in a field: Why are you safe in a car during a storm?
- Storing charge: How does the shape of two plates decide how much fits in?
- Current makes magnetism: Why does a wire move a compass?
- The force on a moving charge: How does a field bend a path?
- Changing magnetism makes voltage: How does nearly all our electricity come about?
- Iron: Why does a core make a coil a thousand times stronger?
- Light is a field: What happens when both fields feed each other?

First build: a shield that protects a chip. Challenge: a wireless charger with a given distance, the least copper and enough power.

### H3. Circuits
From: MIT 6.002, lectures 1 to 3, 12 to 18 and 22, and its labs 1 and 3.
You can then: replace a box of ten parts by two; say how long a circuit rings; choose parts for a filter of a given frequency.
- **Rows and branches**: How do voltage and current share themselves out in any circuit?
- **Any circuit step by step:** Which method never fails?
- **One source at a time:** How do you cut a circuit with several sources into simple ones?
- **Any circuit made simple:** How do you calculate a circuit that you cannot look into?
- **Capacitors**: How does a circuit store charge, and how long does it take?
- **Coils and magnets**: How does current make motion, and motion make current?
- **Ringing:** Why does a circuit overshoot, and how do you calm it down?
- **Waves and filters**: How do you separate fast from slow?
- **Resistance for waves:** How does one number replace a whole wave?
- **Power and heat:** Where does the energy go, and what gets hot?
- **Measuring without disturbing:** Why does every meter change what it measures?

First build (exists): a lamp that switches on at dusk. Challenge: the same lamp with at most six parts that runs twice as long.

### H4. Analog
From: MIT 6.002, lectures 7 to 11 and 19 to 21, 6.012, lectures 17 to 24, and lab 4, the audio system.
You can then: set the gain of an amplifier with two resistors; say why an amplifier starts to whistle; choose a converter for a sensor.
- **Amplifiers**: How does a weak signal control a strong one exactly?
- Small signals: How do you make a curved part behave like a straight one?
- One part for everything: How can one small triangle add, compare and amplify?
- Correcting yourself: How do you build something exact from parts that are not?
- When correcting goes wrong: Why does a microphone whistle?
- Comparing and deciding: How does a circuit make up its mind without flickering?
- Making a beat: How does a circuit swing by itself?
- Noise: What is the smallest signal you can still hear?
- From voltage to number: How many bits does a thermometer need?
- From number to voltage: How do bits become music?

First build: a small audio amplifier. Challenge: an amplifier for a heartbeat that hides the hum of the socket.

### H5. Inside the devices
From: MIT 6.012, lectures 1 to 16 and 25.
You can then: calculate the current of a transistor from its size; say why it leaks; estimate the voltage of a solar cell.
- Drifting and spreading: Which two forces move charges in silicon?
- The border in numbers: Where does the 0.7 volts of a diode come from?
- A gate without contact: How does a voltage call electrons to a surface?
- **Transistor**: How can a solid piece of silicon be a switch?
- The curves of a transistor: How much current for how much voltage?
- The leak: Why is a switch never completely off?
- The other transistor: What can the older one do better?
- Fins and sheets: Why did transistors have to stand up?
- Seeing with silicon: How does a camera chip count light?

First build: a transistor from its layers. Challenge: a transistor that is fast enough and leaks less than allowed.

### H6. Signals
From: MIT 6.003, all 25 sessions.
You can then: say which sampling rate a sound needs; remove a hum without hurting the music; set a controller so that a motor does not overshoot.
- What a system does: How do you describe a machine only by its answers?
- Every signal is a sum of waves: How do you see the notes in a sound?
- One answer explains all: Why is it enough to hit a system once?
- Sampling: How can a list of numbers be music?
- Too few samples: Why do wheels turn backwards in films?
- Filters made of numbers: How do you clean a signal with additions?
- Holding a value: How does a cruise control know how much gas to give?
- Stable or not: How do you see in advance that a system will run away?
- Riding on a wave: How do a hundred stations share the air?

First build: an equaliser. Challenge: a controller that keeps a drone level, with late sensors.

### H7. Power
From: MIT 6.622 (power electronics), and the motors of 8.02.
You can then: design a converter from 12 to 5 volts; say how hot a part gets; calculate how long a bicycle battery lasts.
- **Power supplies**: How do 230 volts become a steady 1 volt?
- Switching instead of burning: How do you lower a voltage without wasting it?
- Raising a voltage: How do you get 12 volts out of 3?
- Coils that carry power: How big does a magnetic part have to be?
- Getting rid of heat: How does heat leave a chip?
- Motors: How do you choose a motor and drive it?
- Batteries: How long will it run, and why do batteries age?
- Power from the sun: How do you always get the most out of a panel?

First build: a converter from 12 to 5 volts. Challenge: a solar charger that is 90 percent efficient and stays below 60 degrees.

### H8. Logic
From: MIT 6.004, chapters 1 to 4 and 8, ETH Zurich DDCA, lectures 4 and 5, Nand to Tetris, projects 1 and 2.
You can then: build any rule from one kind of gate; find the delay of a circuit; explain why 0.1 + 0.2 is not 0.3.
- **Bits**: How can on and off say everything?
- **Clean signals**: How do you copy something a million times without a mistake?
- **Repairing flipped bits**: How can a message find its own mistakes?
- **Logic gates**: How do switches make decisions?
- **Gates from transistors**: Why does every gate need two kinds?
- **Simplifying logic**: How do you find the smallest circuit for a rule?
- **How long a gate takes**: Why does everything behind a gate make it slower?
- **Arithmetic**: How can a pile of switches do maths?
- Fast adding: How do you avoid waiting for the carry?
- Multiplying: Why is multiplying so much more expensive than adding?
- Negative numbers and fractions: Why does 0.1 + 0.2 not give 0.3?
- Hardware as text: How do you describe a circuit instead of drawing it?

Built as two units of Hardware 2. The first, "Gates in depth", exists: the five bold lessons above that are not in Hardware 1, a problem set, and the challenges "From one corner to the other" and "Not even a flicker". The second, "Fast arithmetic", comes next, with fast adding, multiplying, negative numbers and fractions.

First build: the calculating unit of a processor. Challenge: an adder for 16 bits, as fast as possible with at most 200 gates.

### H9. State and time
From: MIT 6.004, chapters 5 to 7, ETH Zurich DDCA, lectures 6 to 8, Nand to Tetris, project 3.
You can then: draw the state machine of a ticket machine; find the highest clock rate; say why a signal from outside is dangerous.
- **Memory cells**: How can electricity remember something?
- The clock: Why does everything in a chip move in step?
- Registers and counters: How do single bits become a number that can be kept and counted?
- State machines: How does a circuit follow a procedure?
- The slowest path: What decides how many gigahertz a circuit can take?
- Two clocks: What happens when a signal arrives at the wrong moment?
- Assembly lines: How do you finish more without being faster?
- Testing a circuit: How do you find a fault you cannot see?

First build: a traffic light with a button for pedestrians. Challenge: a lock with a code that cannot be tricked, with at most eight memory cells.

### H10. The processor
From: MIT 6.004, chapters 9 to 13, 15 and 18, Berkeley CS61C, RISC-V and datapath, Nand to Tetris, projects 4 to 6.
You can then: translate a loop into machine instructions; say which wires are active in an instruction; count the clock cycles of a program.
- **Processor**: How does a chip follow instructions?
- Machine language: What does a program look like to the chip?
- Instructions as bits: How does a whole command fit into 32 bits?
- Decisions and loops in the machine: How does a chip jump?
- Functions in the machine: How does a processor find its way back?
- The data path: Which wires carry what in each instruction?
- Control: Who tells the parts what to do?
- Pipelines: How do you start an instruction before the last one is done?
- Traffic jams in the pipeline: What if one instruction needs the result of the one before?
- Interrupts and devices: How does a key press get in while the chip is busy?

First build: your own processor, running a program you wrote. Challenge: a processor that runs a given program in the fewest cycles, with a limited number of gates.

### H11. Fast processors
From: ETH Zurich DDCA, lectures 14 to 18, Berkeley CS61C, performance, MIT 6.1810, the lecture on Meltdown.
You can then: calculate how much a better guess brings; find the hidden order in a program; judge an honest and a dishonest speed test.
- Measuring speed: Which number on the box is honest?
- Guessing ahead: How can a processor be right more than 90 percent of the time about the future?
- Several at once: How many instructions can one core really do at the same time?
- Out of order: How does a chip run a program in another order without changing the result?
- Taking it back: What happens to work that should never have been done?
- One order, many numbers: How does one instruction calculate 16 results?
- Energy per instruction: Why is moving data more expensive than calculating?
- Secrets that leak through speed: How did guessing ahead become a security hole?

First build: a predictor for jumps. Challenge: the best predictor with 1,000 bits of memory.

### H12. Memory
From: Berkeley CS61C, caches and virtual memory, MIT 6.004, chapters 14, 16 and 20, ETH Zurich DDCA, lectures 21 to 24.
You can then: calculate how many requests miss a cache; rewrite a loop so that it runs five times faster; follow an address through all tables.
- **Memory speed**: Why does a fast processor spend so much time waiting?
- Inside main memory: What happens between a request and the answer?
- Inside a cache: How does a cache know what it holds?
- What to throw out: Which data will you need least?
- Writing: When does a change reach the main memory?
- Programs that respect the cache: Why does the order of two loops matter so much?
- Virtual memory: Why does every program believe that it has the memory for itself?
- The table of addresses: How do you translate every address without losing time?
- Flash and drives: How does data survive without power, and why does flash wear out?
- Connections: What do USB, PCIe and memory channels have in common?

First build: a cache. Challenge: the best cache for three given programs, with 4 KB of storage.

### H13. Many at once
From: Berkeley CS61C, parallelism, ETH Zurich DDCA, lectures 18 to 20 and 23, MIT 6.004, chapter 21.
You can then: say how much 16 cores really bring; find the program that is wrong once in a million times; explain why a graphics chip loves pictures.
- The limit of many: Why do 100 cores not make a program 100 times faster?
- Several cores, one memory: How do cores agree on what is in memory?
- Who saw what first: Why do two cores disagree about the order of events?
- Graphics processors: How do thousands of simple units stay busy?
- Chips for AI: What do you leave out if a chip only has to multiply matrices?
- Roads on a chip: How do a hundred parts talk without a traffic jam?
- Several chips in one: Why are big chips cut into small ones again?

First build: spread a calculation over cores and vectors. Challenge: a chip plan for two very different programs, with a fixed area.

### H14. Making chips
From: MIT 6.152J, all 25 lectures, 3.091, lectures on diffusion, 6.012, lecture 16.
You can then: put the steps of a transistor in order; say how long an oxide has to grow; calculate the price of a good chip.
- **Making chips**: Why can't we just keep making chips smaller and faster?
- From sand to wafer: How do you make the purest thing in the world?
- Growing glass on silicon: How do you make a layer of 50 atoms, everywhere the same?
- Printing with light: How do you draw lines thinner than the light you draw with?
- Extreme light: Why does one machine need a tin drop and a laser?
- How foreign atoms get in: How do you shoot atoms exactly 100 nanometres deep?
- Putting on and taking away: How do you cut a trench with straight walls?
- Wires in many floors: How do you connect billions of parts?
- Measuring what you cannot see: How do you check a line of 20 atoms?
- Yield and cost: Why does a chip twice the size cost more than twice as much?
- Putting it into a package: How does a chip get out of the clean room and stay cool?

First build: a transistor, step by step through the factory. Challenge: a process for a pressure sensor with the fewest masks.

### H15. Designing chips
From: Berkeley EECS 151 (design of digital circuits, with its FPGA and ASIC labs), MIT 6.004, chapter 8.
You can then: read a report about timing; say what an FPGA costs in speed; plan the power of a chip.
- From text to gates: How does a description become a circuit?
- Where everything goes: How do you place a million parts?
- On time everywhere: How do you repair a path that is too slow?
- Proving that it works: How do you test something you can only make once?
- Chips you can rewire: When is an FPGA better than a finished chip?
- Saving power: How do you switch off what nobody needs?
- Made to be tested: How does a chip show its own faults?
- What a chip costs: When is it worth making your own?

First build: a small circuit from text to layout. Challenge: the same circuit in half the area or with half the power.

### H16. Devices
From: MIT "How to Make (Almost) Anything", weeks on electronics, inputs, outputs and networks.
You can then: read a datasheet; choose a sensor and connect it; calculate how long a device runs on a coin cell.
- Microcontrollers: What is a whole computer for the price of a coffee good for?
- Pins: How does a program switch on a light?
- Sensors: How does warmth, light or movement become a number?
- Trusting a sensor: How do you get a good value from bad measurements?
- Chips that talk: How do two chips talk over two or three wires?
- On time, every time: How does a device never miss a moment?
- Moving things: How does a chip that gives milliamps move a machine?
- A year on one battery: How does a device sleep nearly all the time?
- Datasheets: How do you find the one line that matters?
- Boards: How do you get from an idea to a board that works the first time?
- Finding the fault: How do you debug something without a screen?

First build: a weather station. Challenge: a sensor for a plant that runs for two years on one coin cell.

### H17. Radio and light
From: MIT 6.003, lectures on modulation, 8.02, waves, Berkeley CS168, wireless.
You can then: say how far a transmitter reaches; choose an antenna; explain why 5 GHz stops at the wall.
- Antennas: How does a piece of wire send into space?
- How far it reaches: Where does the power of a transmitter go?
- Bits on a wave: How do you pack 8 bits into one swing?
- Sharing the air: How do a hundred phones not disturb each other?
- Light in a glass thread: How does a fibre carry a whole city?
- Finding your place: How does a phone know where it is?

First build: a radio link across a field. Challenge: a link over 5 kilometres with a tenth of a watt.

### H18. From an idea to a product
From: MIT 2.009, its six milestones, and "How to Make (Almost) Anything", the final project.
You can then: turn a wish into numbers; find the riskiest part of an idea; say what 1,000 pieces cost.
- Finding a problem worth solving: How do you see what everybody has got used to?
- Wishes into numbers: What exactly does "small and long-lasting" mean?
- The cheapest test: What could prove you wrong this afternoon?
- Choosing between ideas: How do you decide without falling in love?
- When things fail: How do you find the weak point before the customer does?
- Making a thousand: Why is the first one easy and the thousandth hard?
- What already exists: How do you read a patent?

Capstone: a device of your own, with the problem, the numbers, the circuit, the energy budget, the program and the price. Later with real parts.

---

## Software: from one instruction to systems that people rely on

Goal: understand what any piece of software does and why it fails, say exactly what a new one should do, judge what a person or an AI has built, and design systems that are useful, quick, safe and lose nothing.

**Understanding, not typing.** The user decided this on 2026-12-24: "make software like ai era friendly we dont have to know exactly how to code but to understand it and there is also much more to software than just code". AI writes most lines today. What stays with people is to know what is wanted, to see whether it is right, and to decide. So for every lesson of this subject:

- **Code is read, predicted, judged and repaired.** Writing it by hand is an extra for those who like it. It never stands between somebody and a point.
- **Every idea starts from a system, not from a language:** a shop, a map, a game, a clinic. Code only shows how the idea works inside.
- **The hard questions come from the work that is left:** what is missing in this wish, which test would find the mistake, where will it break with a million people, who is harmed by it.
- **About half of the subject is not code at all:** people, data, running a service, security, teams, law and money.

### S1. Steering code
From: MIT 6.102 (before: 6.031), readings 1 to 29, Carnegie Mellon 17-313.
You can then: write down a wish so that nobody can misread it; find the test that is missing; cut a system so that a change stays small.
- **Saying what you want**: Why do you get what you said, and not what you meant?
- **Good tests**: How can five tests say more than five thousand?
- **Reading foreign code**: What do you look for in code that you did not write?
- **Hunting a fault**: How do you find one wrong step among a thousand?
- **Cutting into parts**: What makes software easy to change?
- What must always be true: How does a system protect itself against nonsense?
- Promises for years: How do you change something that strangers rely on?
- Old systems: How do you change something that nobody understands any more?
- The slow part: Why is it never where you think?

The first five are built, with a problem set and the challenge "A week of code from a machine". First build: take over a messy program, secure it with tests, and have a feature added.

### S2. Working with AI on software
From: Stanford CS146S, all ten weeks, 2026. The field changes quickly: read the course again before writing.
You can then: cut a task so that a helper can do it; say what it has to be told; decide what may go out without a person reading it.
- The helper that writes code: What happens between your sentence and the finished change?
- What it has to know: Why does the same question bring a good and a bad answer?
- How large a step: Which task is small enough to be checked?
- Checks that never get tired: What can a machine stop before anybody has to read it?
- Going back: How do ten people and ten machines work on one thing without losing anything?
- Orders in the text: How can a web page take over your helper?
- Several helpers at once: When do two get more done than one, and when do they only make a mess?
- What stays with you: Which decisions should you never hand over?

First build: a plan of steps and checks for a given feature. Challenge: get a feature built by a simulated helper that makes mistakes, with as little reading as possible and no mistake shipped.

### S3. What is worth building
From: MIT 6.1040 (software design, 2024), Carnegie Mellon 17-313, lectures on requirements, estimates and teams.
You can then: find the problem behind a wish; describe an app by its ideas and not by its buttons; say why a plan will take twice as long.
- The problem behind the wish: Why do people ask for a button when they need something else?
- Ideas inside an app: What do people have to understand before they can use it?
- One idea, one job: Why do some apps feel right at once, and others never?
- Many ways before one: How do you find the tenth idea?
- The smallest version: What can you leave out and still learn something?
- Why it takes longer: How do you estimate something nobody has done before?
- More people, slower: Why does a late project get later with more helpers?
- Debt: What do you pay for a quick solution, and when is it worth it?
- Who else is there: Who is affected and never asked?

First build: the design of an app for a problem in your own street. Challenge: a plan for a budget that keeps its promise when three things go wrong.

### S4. Made for people
From: MIT 6.813 (user interfaces, 2018), readings 1 to 19.
You can then: find out why people press the wrong button; repair a screen without making it prettier; plan a test with five people.
- What a screen says without words: How do you see what you can do here?
- The picture in the head: Why do people expect something else than you built?
- Mistakes: How do you build something in which a slip does no harm?
- Fast for experts: How do you save a second a thousand times a day?
- What the eye finds first: How do size, colour and distance guide you?
- Fingers and targets: How large and how near does a button have to be?
- Paper first: How do you test an app that does not exist yet?
- Watching five people: What do they show you that you never thought of?
- For everybody: How do you use an app without seeing it?
- Other places, other habits: What breaks when your app travels?

First build: a screen for one hand. Challenge: a screen that nine of ten simulated visitors use without a mistake.

### S5. Data you can rely on
From: CMU 15-445, the parts on design, queries and transactions, MIT 6.033, lectures 15 to 18.
You can then: sort a pile of facts so that none can contradict another; ask a question over three tables; say why no money gets lost.
- One place for every fact: How do you store something so that it cannot contradict itself?
- Asking questions: How do you say what you want and not how to get it?
- Putting tables together: How do you connect a million customers with their orders?
- Quick to find, slow to write: What does a fast search cost?
- All or nothing: What if two people buy the last ticket at the same moment?
- Remembering changes: How do you know what was true last March?
- Moving a full house: How do you change the shape of data while everybody uses it?
- Dirty data: How do you notice that half of it is wrong?
- What you should not keep: Why is the safest data the data you never stored?

First build: the tables of a small library. Challenge: tables for a clinic that answer eight questions in time and keep no name that nobody needs.

### S6. Running a real service
From: Google's book on site reliability engineering, chapters 3 to 17, 20 to 22 and 26, MIT 6.033, systems and performance.
You can then: say how good is good enough; find the cause of a failure from its traces; calculate a service on one page.
- Good enough: Why does nobody want to pay for 100 percent?
- How big: How do you calculate a service on one page?
- Out into the world: How does something new get out without breaking everything?
- Seeing inside: How do you know that something is wrong before the users do?
- Alarms: Which ones wake you up for good reason?
- Three in the morning: How do you repair before you understand?
- Learning from failure: Why do good teams never ask who it was?
- Too many at once: How do you say no to some so that it works for the others?
- Falling dominoes: How does one slow part pull everything down?
- A copy is not a rescue: How do you know that you could really get your data back?
- The bill: Why does one slow question show up in the costs?

First build: a service with a dashboard. Challenge: keep it running through a simulated week, with a limited budget for repairs.

### S7. Safe enough
From: Berkeley CS161, lectures on design, the web and passwords, MIT 6.033, lectures 20 to 25.
You can then: say whom you protect against and what that is worth; find the open door in a plan; build a login that holds.
- **Encryption**: How can two strangers share a secret in public?
- Whom do you fear: How do you protect the right thing against the right people?
- Passwords: How do you check a password that you never stored?
- Who may do what: How does a system remember you, and what may you do?
- Questions that become commands: Why did one apostrophe open a database?
- A comment that steals: How can a visitor attack all the others?
- Trusting a stranger: How does your browser know who is on the other side?
- Code from strangers: What do you bring in with a finished part?
- Walls inside: How do you limit the damage when somebody is in?
- People: Why is the phone call still the best attack?

First build: a login that holds. Challenge: a small shop with six holes. Find all of them, while everything keeps working.

### S8. How the web works
From: Berkeley CS168, lectures on layers, reliability, names, the web and data centres, MIT 6.033, lectures 8 to 12.
You can then: say what happens between a tap and the picture; find where a connection breaks; make a page twice as fast without buying anything.
- **Networks**: How does a message cross the world on wires nobody controls?
- Layers: Why does a website not need to know about cables?
- Names: What happens between typing and the first byte?
- Safe over unsafe: How do you build something reliable out of lost packets?
- Sharing a line: How do millions of computers share it without talking about it?
- Question and answer: What do a browser and a server say to each other?
- From text to pixels: How does a page become a picture 60 times a second?
- Closer to you: Why is an old answer sometimes better than a new one?
- Doors for programs: How do two companies let their programs talk?
- Fast over long distances: How do you hide the speed of light?

First build: follow one tap through all layers. Challenge: a page that shows up in one second on a poor line at the other end of the world.

### S9. The right shape for data
From: Berkeley CS61B, lectures 3 to 32, MIT 6.006, lectures 2 to 8.
You can then: choose a structure from what a program does most; say how many steps a search in a million takes; see at once why something gets slow.
- **Lists**: How does a program handle a thousand things at once?
- **Algorithms**: Why can a slow computer beat a fast one?
- In a row or in a chain: Why is the clever list usually slower?
- Growing without pain: How can a list double and still be cheap?
- Who comes next: What do a row of people and a pile of plates have to do with programs?
- Finding without searching: How do you know where something is before you look?
- Order that stays: How do you keep things sorted while they change?
- The most important one: How do you always find it at once?
- Which belong together: How do you merge groups in nearly no time?
- Finishing your word: How does a phone know what you are going to type?
- Choosing a shape: Which question comes before every program?

First build: a dictionary that suggests words. Challenge: the same with half the memory.

### S10. Ways to a solution
From: MIT 6.006, lectures 3 to 19, Berkeley CS61B, lectures 22 to 39.
You can then: find the shortest way by hand; recognise a problem that nobody can solve quickly; say when "good enough" is the right answer.
- Sorting: How do you put a million things in order?
- The limit of sorting: Why can no comparing method be faster?
- Exploring: How do you find your way out of any maze?
- The shortest way: How does a navigation app find the way?
- Connecting everything cheaply: Which cables do you need, and which not?
- Taking the best at once: When is being greedy right?
- Never twice: How do you avoid solving the same problem a million times?
- Small problems inside a big one: How do you find them?
- What has changed: How does a program compare two texts?
- Making things smaller: How do you store the same with fewer bits?
- Chance as a tool: Why is a coin sometimes the best adviser?
- Problems that stay hard: Which can everybody check and nobody solve quickly?
- Good enough: What do you do when perfect takes for ever?
- What no computer can do: Which questions can no program answer?

First build: a route planner that explains its choice. Challenge: a delivery tour that is at most 5 percent longer than the best one known.

### S11. What code can say
From: Berkeley CS61A, lectures 1 to 25, MIT 6.100L, lectures 1 to 11.
You can then: read nearly any program and say what it does; see why a value changes that nobody touched; recognise four styles of building.
- **Programs**: What is a program, really?
- **Lines of code**: How can x = x + 1 make sense?
- **Decisions**: How does a machine without opinions decide something?
- **Loops**: How do three lines do a million steps?
- **Functions**: How do you teach a computer a new word?
- **Program memory**: Where do your variables actually live?
- Who sees which name: Why can two boxes have the same name?
- Changing from afar: Why does a change here show up over there?
- Work as a thing: What if a function can hand you another function?
- Solving it with itself: How can something be explained by itself and still end?
- Things that know what they can do: How do you put data and actions together?
- When the world is not as expected: What should a program do when something is missing?
- Waiting without standing still: How does a program do something else in the meantime?
- Text: Why is an emoji longer than a letter?
- Ways of thinking: When do objects, pure functions or events fit?

First build: a small tool, put together from parts and explained line by line. Challenge: a player for a dice game that beats ours.

### S12. How languages work
From: Crafting Interpreters, chapters 4 to 30, Berkeley CS61A, interpreters, MIT 6.004, chapter 11, Nand to Tetris, projects 7 to 11.
You can then: draw the tree of a line of code; say which mistakes a language finds by itself; choose a language for a job.
- **Code**: How does text you type become something a chip can run?
- Cutting code into words: How does a machine see where a word ends?
- From flat text to a tree: How does a machine know that times comes before plus?
- Running a tree: How can a program run another program?
- Names and what they remember: How does a function keep a value after everything is over?
- Types: Which mistakes can be ruled out before a program runs?
- A machine that is not real: Why do many languages invent their own processor?
- Cleaning up memory: Who throws away what nobody needs any more?
- Faster while it runs: Why does JavaScript get faster the longer it runs?
- Improving code: How does a compiler write better code than people?
- Choosing a language: Why are there hundreds, and which one fits?

First build: a small language of your own. Challenge: make it run a given program ten times faster.

### S13. Operating systems
From: MIT 6.1810, lectures 1 to 22 and its nine labs, Berkeley CS61C, lectures on threads.
You can then: follow a key press to the program; find the moment when two programs disturb each other; say what is on the drive after a power cut.
- **Operating system**: How can one chip run hundreds of programs at once?
- Processes: What does a program get from the system?
- Asking the system: How does a program do something it is not allowed to?
- Small tools, big work: How do you connect programs like pipes?
- Pages: How does a program get memory that is not there?
- Copy only when needed: How can you copy a gigabyte in no time?
- Drivers: How does the system talk to a device nobody has seen before?
- Races and locks: Why does a program fail once in a million times?
- Waiting for each other: How do four programs block each other for ever?
- Who gets the chip: What is a fair turn?
- Files: How do numbers on a drive become folders?
- After a power cut: How does a drive never end up half written?
- A computer in a box: How do you put a whole computer into a file?

First build: a scheduler. Challenge: one that keeps music, a game, a backup and a slow program happy at once.

### S14. Inside a database
From: CMU 15-445, storage to recovery.
You can then: say which index helps and what it costs; read the plan of a question; explain how nothing gets lost in a power cut.
- **Databases**: How does a database find one row in a billion?
- On the drive: How do rows get onto pages?
- What stays in memory: Which pages do you keep?
- Inside an index: How does a tree stay flat with a billion entries?
- Planning a question: How does a database find the quick way by itself?
- Locks or versions: How can everybody read while somebody writes?
- The log: How does it survive a power cut in the middle of a sentence?
- Rows or columns: Why does the same data need two forms?

First build: a tiny database that survives when the app pulls the plug. Challenge: make it answer 100 mixed questions in a fixed time.

### S15. The roads below the web
From: Berkeley CS168, lectures 1 to 27.
You can then: calculate how fast a download can be; say why a wrong entry cut off half a country; build something reliable on lost packets.
- The next box: How do two machines on one cable talk?
- Addresses: How does the network know where you are?
- Finding the way: How does a box know the way without a map?
- Between companies: Who decides which way your data takes?
- Not too fast: How does a sender notice that the road is full?
- Wireless: Why is Wi-Fi slower than it says?
- Inside a data centre: How do 100,000 machines talk at once?

First build: a tiny network that repairs its own ways. Challenge: send a film over a line that loses every tenth packet.

### S16. Many machines
From: MIT 6.5840, lectures 1 to 21 and its labs, 6.033, lectures 14 to 19.
You can then: say what a system does when a line breaks; find the moment when two machines both believe that they are in charge; calculate how many copies you need.
- Calling a machine far away: What do you do when no answer comes?
- What happened first: Why can machines not trust their clocks?
- Copies: How do you lose a machine and nothing else?
- Agreeing: How do five machines decide when two are gone?
- What a copy may show: How old may an answer be?
- Cutting data into pieces: Who has what?
- One change on several machines: How do all do it, or none?
- Big work in small pieces: How do 1,000 machines count one library?
- Waiting lines: How do you survive a rush?
- When machines lie: How do you agree with a cheat in the room?
- From one user to a million: What breaks first, and what comes next?

First build: five machines that agree. Challenge: keep a shop open while the app breaks lines and machines.

### S17. Secrets and attacks
From: Berkeley CS161, lectures 1 to 26 and its three projects.
You can then: break a program of ours in a sandbox, and close the hole; check a signature by hand; say who knows which pages you visit.
- Scrambling: How does a key turn text into noise and back?
- Fingerprints: How do you see that somebody has changed one letter?
- Keys and signatures: How do you prove who you are without giving anything away?
- Writing over the edge: How does too much text become a command?
- Attacks on the line: What can somebody do who sits in between?
- Staying unknown: Who knows which pages you visit?
- Proving without showing: How do you show that you know something, and not what?

First build: a message that only one person can read. Challenge: a way to vote that is secret and can still be checked.

### S18. Pictures and worlds
From: the area "Graphics" of the ACM/IEEE guidelines 2023. A course still has to be chosen.
You can then: turn a cube on the screen; say why a game stutters; build a small world with its own laws.
- From points to pictures: How does a list of numbers become a room?
- Light and shadow: How does a computer know how something shines?
- Following a ray: Why did films look real long before games did?
- Falling and bouncing: How does a program let a ball fall?
- Moving naturally: How does a drawn person learn to walk?
- A world out of a rule: How do you grow a mountain from ten lines?

First build: a cube with light on it. Challenge: a small world that looks natural with at most five rules.

### S19. Software and the world
From: Stanford CS182 (ethics, public policy and technological change), its four units, Carnegie Mellon 17-313, lectures on open source, law and safety.
You can then: say what a free program allows you; find out how an app earns its money; judge a decision that a machine makes about people.
- Who owns code: Why do companies give away their best work?
- Where the money comes from: Who pays when something is free?
- One takes it all: Why is there one large network and not ten?
- When a mistake kills: How did a program give people a deadly dose?
- Machines that decide about people: What is fair, and who may ask for reasons?
- What they know about you: Which law protects your data, and what does it not do?
- Made to hold you: How does an app keep you longer than you wanted?
- Work: Which jobs change when machines write?

First build: take an app apart by its money and its data. Challenge: rules for a platform that people cannot get around by lunchtime.

### S20. Your own system
From: the final projects of the courses above.
You can then: plan, have built and defend something of your own.
- Finding a problem: What do people do by hand that nobody should?
- Writing it down: How does one page of text save a month?
- Judging a design: Which questions break most plans?
- The first ten users: How do you find out whether anybody needs it?

Capstone: a small online service with login, storage, tests and a list of its own weak points, built with any help you like, and defended without help.

---

## AI: from a line through some dots to a model of your own

Goal: calculate by hand what a model does, train a small one, and judge for any new model or paper what is new, what it costs and what is only advertising.

### A1. Learning from data
From: Stanford CS229, lectures 1 to 9 and 13 to 15.
You can then: calculate the line that fits best; read from two curves whether a model learns by heart; choose a simple method that beats a complicated one.
- **Finding rules**: How can a machine find a rule nobody told it?
- **Learning**: How does a machine learn from its mistakes?
- **The best line**: How do you find the best line at one stroke?
- **Yes or no**: When should a machine say yes, if it is never sure?
- **Measuring error**: Why is a confident mistake so expensive?
- **Too many knobs**: When does a model learn too much?
- **Honest tests**: Why does a perfect test result smell of a mistake?
- Counting instead of calculating: How far do simple chances get you?
- The widest gap: How do you separate two groups as safely as possible?
- **Many weak judges**: Why do a hundred poor judges beat one good one?
- Groups without names: How do you find order that nobody has marked?
- What really matters: How do you make 100 columns into 3?
- Practical advice: What do you try first when it does not work?

Built as two units of AI 2. The first, "Learning from data", exists: the five bold lessons above that are not in AI 1, a problem set, and the challenge "A second look". The second, "Order without names", has the rest.

First build: a model that predicts prices, calculated and trained by you. Challenge: beat our model on data that neither has seen.

### A2. Neural networks
From: Karpathy, Zero to Hero, videos 1 to 5, Stanford CS231n, lectures 2 to 4 and assignments 1 and 2, CS229, lectures 10 to 12.
You can then: calculate the share of every weight in a mistake by hand; say why a deep network does not learn; read a training curve.
- **Neuron**: What is an AI model, really?
- **Deep networks**: Why do many simple neurons together become powerful?
- The bend: Why is a network without a bend only a line?
- **Backpropagation**: How does every weight find out its share of the blame?
- A good start: Why must the first weights be neither big nor small nor equal?
- Better steps: How do you get down a valley faster than with small steps?
- Keeping signals alive: Why did very deep networks not learn at all, and what changed that?
- Keeping numbers in shape: How do you stop a layer from running away?
- Forgetting on purpose: Why does it help to switch off half of the network?
- When training fails: How do you read the curves and find the fault?

First build: a network that reads handwritten digits. Challenge: the same result with a tenth of the weights.

### A3. Seeing
From: Stanford CS231n, lectures 5 to 17 and assignments 2 and 3.
You can then: calculate the size of a layer; say what a filter reacts to; explain why a model mistakes a dog for a muffin.
- Looking with a small window: Why does one small filter work everywhere in a picture?
- Building an eye: How do layers of filters fit together?
- What a network sees: How do edges become eyes and eyes become faces?
- Standing on shoulders: How do you teach a trained network something new with 100 pictures?
- Where is it: How does a model draw a box around a car?
- Every single pixel: How does a car know what is road?
- Fooling an eye: How can invisible noise turn a panda into something else?
- The essence of a thing: How do you squeeze a picture into 100 numbers?
- Learning without labels: How do you learn from pictures that nobody has described?
- Pictures from noise: How does removing noise turn into painting?
- Pictures and words together: How does a model know that this picture shows a dog?
- Depth and movement: How do flat pictures become a room?

First build: a filter that finds something, then a network that finds a better one. Challenge: recognise ten things with 50 pictures of each.

### A4. Language
From: Stanford CS224N, lectures 1 to 5 and 12, Karpathy, videos 2, 7 and 8, Stanford CS336, assignment 1.
You can then: calculate attention for three words by hand; follow the shapes through a transformer; say why a model cannot count the letters of a word.
- Cutting text into pieces: Why does a model see "strawberry" differently from you?
- **Words as numbers**: How can a computer work with the meaning of words?
- Guessing the next letter: How far do you get by counting?
- Reading one after the other: Why did models forget the start of a sentence?
- **Attention**: How does a model know what "it" refers to?
- Many heads: What do you gain from looking in several ways at once?
- **Order**: How does a model know which word came first?
- **The whole transformer**: How do all the parts fit together?
- **Training a small language model**: What happens in it between nonsense and sentences?
- **Writing text**: How does predicting the next word turn into writing?

First build: a tiny language model that trains in the app and writes in the style of your text. Challenge: the best model with 10,000 weights.

### A5. Large models
From: Stanford CS336, lectures 2 to 14 and assignments 2 to 4.
You can then: calculate the memory and the time of a training; predict from three small models how good a large one will be; say what is wrong with a pile of data.
- What a model costs: How do you calculate a training before you pay for it?
- Bigger and better: Can you predict how good a model will be before you train it?
- Where the text comes from: What do you feed a model?
- Cleaning the data: What do you leave out, and who decides?
- What changed in the blueprint: Which parts of the transformer were replaced, and why?
- Only the experts you need: How can a model be huge and still quick?
- Long memory: What does it cost to read a whole book at once?
- Training on many machines: How do a thousand chips learn one model together?
- Rounding while learning: How many digits does learning need?

First build: the plan of a training with a fixed budget. Challenge: the best mix of size, data and time for that budget, tested against measured curves.

### A6. From text predictor to assistant
From: Stanford CS224N, lectures 6, 7, 9 to 11, CS336, lectures 12, 15 and 16 and assignment 5.
You can then: build a test that shows which of two models is better; explain why a model invents a source; say what a reward really rewards.
- **Assistants**: How does a text predictor become a helpful assistant?
- Learning from examples: What do 1,000 good answers change?
- Adapting a model: How do you teach a large model something new on a small machine?
- Learning from judgements: How do people's preferences become a training signal?
- Learning to think first: Why does it help a model to write down its steps?
- Learning from checks: What if a program can say whether the answer is right?
- Making things up: Why does a model state wrong things with confidence?
- Measuring models: How do you know that one model is better than another?
- Tests that lie: Why does a high score sometimes mean nothing?

First build: a comparison of two assistants. Challenge: a test with 30 questions that finds the better one of two in nine of ten cases.

### A7. Learning by trying
From: Berkeley CS285, lectures 2 to 20 and its five homeworks, Stanford CS229, lectures 16 to 19.
You can then: calculate the value of every field on a small board; say why a robot spins in circles for points; choose between trying and using.
- Copying a teacher: Why does imitating go wrong after the first mistake?
- Trying or using: When do you go to a new restaurant?
- The value of a place: How do you judge a step whose result comes much later?
- Learning from surprise: How do you learn values without knowing the rules?
- Learning a behaviour: How do you make good decisions more likely?
- The player and the critic: Why do two networks learn better than one?
- Thinking ahead: How do you plan with a model of the world?
- Playing against yourself: How did a program get better than every human teacher?
- Learning from old records: How do you learn without being allowed to try?
- Rewards that go wrong: What happens when you reward the wrong thing?

First build: teach a robot to cross a room, and catch it when it cheats. Challenge: a reward that gets the robot home from every start without a single trick.

### A8. Small and fast
From: MIT 6.5940, lectures 3 to 16 and its five labs, Stanford CS336, inference.
You can then: say how fast a model writes on your machine; make a model four times smaller and measure what was lost.
- **Running models**: Why is it hard to run a big model on a small machine?
- Memory and speed: Which one number tells you how fast it will write?
- Fewer bits: How far can you round a weight before a model gets stupid?
- Cutting away: Which weights does nobody miss?
- Small learns from big: How does a small model learn from a large one?
- Not calculating twice: What does a model remember while it writes?
- A quick helper: How can a small model speed up a large one?
- Serving many people: Why do thousands of users share one chip?
- AI on a chip for a coffee: How does a model fit into 256 kilobytes?

First build: a plan of computer and model for a given task and budget. Challenge: a model for a doorbell that runs on a coin cell.

### A9. Sound and robots
From: Stanford CS224S (speech, 2025), MIT 6.4210 (robotic manipulation, 2026), chapters 2 to 6 and 11, MIT 6.003 and Berkeley CS285 for the basics.
You can then: read a picture of a sound; find a robot's place from two bad sensors.
- A picture of a sound: How does a wave in the air become something a network can see?
- Understanding speech: How do sounds become words?
- Speaking: How does text get a voice?
- Where am I: How do two bad sensors make one good position?
- Planning a way: How does an arm reach a cup without knocking over the bottle?
- From the simulation into the world: Why does a robot fail that was perfect on the screen?

First build: recognise five spoken words. Challenge: a robot that finds its way with broken sensors.

### A10. Building with AI
From: Stanford CS224N, the lecture on agents, tools and own documents, CS336, evaluation. The field changes quickly: check it again before writing.
You can then: say why an assistant found the wrong page; build a check that stops a wrong answer; calculate what a thousand questions cost.
- Your own documents: How does a model answer from texts it was never trained on?
- Finding by meaning: How do you search a million texts for a thought?
- Asking well: What does a model need to know from you?
- Tools and agents: How does something that writes text get things done?
- When it matters: How do you build something reliable from a part that is sometimes wrong?
- Testing what is never the same: How do you test an answer that is different every time?
- People in the loop: Which decisions should a person make?
- The price of an answer: When is a small model the better one?

First build: an assistant that knows your documents, on your own machine. Challenge: 50 questions, no invented answer, and "I don't know" where that is right.

### A11. Understanding and safety
From: Stanford CS224N, interpretability and social impacts, Berkeley CS161, secure AI, CS231n, human-centred AI.
You can then: find the place in a small network that does one job; show that a model treats two groups differently; think of three ways to misuse an idea.
- Looking inside: Can we find out why a model said something?
- One part, one job: How do you prove what a neuron does?
- Unfair without meaning to: How does a model learn what nobody wanted?
- What a model gives away: Can you get the training data out again?
- Attacks with words: How does a sentence on a website give your assistant orders?
- Wanting the right thing: Why is it hard to say what we want?
- Who is affected: Who gains, who loses, and who decides?

First build: take a small network apart. Challenge: find the hidden bad habit that we trained into a model.

### A12. Doing research
From: the final projects of CS224N, CS231n and CS336.
You can then: read a paper in 30 minutes and say what it really shows; plan an experiment that could prove you wrong.
- Reading a paper: What do you read first, and what last?
- Doing it again: Why do so many results not come out a second time?
- Changing one thing: How do you find out which part does the work?
- Asking a new question: What makes a question good enough for a month?
- Telling others: How do you explain a result on one page?
- Open questions: What does nobody know yet?

Capstone: an experiment of your own with a small model, with a question, a prediction, a result and a doubt.

---

## The courses behind it

The lists of lectures or readings of these courses were read in December 2026, and where a page showed them, also the labs and projects. "In the app" means that `app/content/schools.js` holds every lecture with a link.

| Field | Courses |
|---|---|
| Maths | [MIT 18.01SC](https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/syllabus/), [18.06SC](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/pages/syllabus/), [18.05](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/pages/syllabus/), [6.042J](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/pages/syllabus/) |
| Hardware, in the app | MIT 6.002, 6.012, 6.004 and 3.091, Berkeley CS61C, Nand to Tetris |
| Hardware, new | MIT [8.02](https://ocw.mit.edu/courses/8-02-physics-ii-electricity-and-magnetism-spring-2007/pages/class-topics/), [6.003](https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/pages/lecture-notes/), [6.152J](https://ocw.mit.edu/courses/6-152j-micro-nano-processing-technology-fall-2005/pages/lecture-notes/), [How to Make (Almost) Anything](https://fab.cba.mit.edu/classes/863.24/), [2.009](https://2009.mit.edu/project-workflow), [ETH Zurich DDCA](https://safari.ethz.ch/digitaltechnik/spring2020/doku.php?id=schedule) |
| Software, in the app | Harvard CS50x, MIT 6.006, 6.033 and 6.102, Carnegie Mellon 17-313, Stanford CS146S |
| Software, new | Berkeley [CS61A](https://cs61a.org/), [CS61B](https://sp24.datastructur.es/), [CS161](https://sp24.cs161.org/) and [CS168](https://sp25.cs168.io/), MIT [6.1810](https://pdos.csail.mit.edu/6.1810/2024/schedule.html), [6.5840](https://pdos.csail.mit.edu/6.824/schedule.html), [6.1040](https://61040-fa24.github.io/schedule) (software design) and [6.813](https://web.mit.edu/6.813/www/sp18/) (user interfaces), Stanford [CS182](https://bulletin.stanford.edu/courses/cs-182) (ethics and policy), [Crafting Interpreters](https://craftinginterpreters.com/contents.html), and Google's free book on [running services](https://sre.google/sre-book/table-of-contents/) |
| AI, in the app | Karpathy, Stanford CS224N, CS336, CS229 and CS231n |
| AI, new | Stanford [CS224S](https://web.stanford.edu/class/cs224s/semesters/2025-spring/syllabus) (speech), [MIT 6.4210](https://manipulation.mit.edu/) (robots), Berkeley [CS285](https://rail.eecs.berkeley.edu/deeprlcourse/), [MIT 6.5940](https://hanlab.mit.edu/courses/2024-fall-65940), and the assignments of [CS336](https://cs336.stanford.edu/) and [CS231n](https://cs231n.stanford.edu/assignments.html) |
| Whole degrees | [ACM/IEEE guidelines 2023](https://csed.acm.org/knowledge-areas/) for computer science, with 17 areas and 270 hours that everybody should have |

**Only partly read:** [CMU 15-445](https://15445.courses.cs.cmu.edu/fall2022/schedule.html) (databases), [MIT 6.622](https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/pages/lecture-notes) (power electronics) and Berkeley EECS 151 (chip design, behind a login). Read them properly before S5 and S14, H7 and H15. Of Stanford CS182 only the description with its four units was read, not the lectures.

**No course chosen yet:** S18.

**Not free to copy:** the book on running services is under a licence without commercial use and without changes, like the material of MIT OpenCourseWare. Ideas are free, sentences and examples are not.

## What changes for the lessons that exist

- All lessons keep their ids, and all progress stays.
- Nearly all of them stay the first or the overview lesson of their idea. Later lessons take over the details.
- Units get new names and a new order, for example "Rows and branches" stays in Circuits, and "Transistor" moves from Switches to "Inside the devices". The checkpoints that were passed have to be carried over.
- The five lessons that the comparison with the courses had suggested are part of this list now.

## Order of building

One unit at a time, finished, tested and tried out by the user before the next.

1. **The engine:** help levels, problem sets, open challenges and the new score, see `VISION.md`. Built.
2. **Volume 1 of all three subjects.** Built: 53 lessons that start from zero, a problem set and an open challenge for every unit. Workshops for the units other than Matter and Circuits are still to come.
3. **The first unit of each second volume,** built completely from its courses: H8 "Gates in depth" (version 17), S1 "Steering code" and A1 "Learning from data" (version 18).
4. The verdict of the user, and what the numbers say after two weeks.
5. Then one unit from each subject in turn, or one subject to the end, as the user likes. Next in line: "Fast arithmetic" (rest of H8), S2 "Working with AI on software", and "Order without names" (rest of A1).
