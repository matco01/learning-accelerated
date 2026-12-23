# Curriculum

Status: the user agreed to the whole list on 2026-12-23. Built so far: units 1 and 2 of Hardware, **Matter** and **Circuits**, with their workshops. Everything else marked as new is not built yet. A comparison with 14 university courses brought five more proposals. They are at the end, and the user has not decided on them yet.

## Where we stood

Written before units 1 and 2 were built.

The user's verdict: good, but like the knowledge from one short video. Fine for a lesson, too thin for a subject. Measured, that is right:

- 28 lessons, planned for about 15 minutes each: **7 hours for three subjects**. A well-known guide for teaching yourself computer science recommends 100 to 200 hours for a single topic such as computer architecture.
- All detailed lesson texts together have about 7,300 words, roughly 15 printed pages.
- Every lesson has 4 sections, and the later ones hold a whole field each. "Processor" explains pipelines, parallel execution and branch prediction in one paragraph. "Attention" does the same with everything else in a transformer.
- Whole areas are missing: circuits beyond one resistor, clocks and state machines, how caches work inside, data structures, testing, backpropagation step by step, pictures, learning by reward.
- The learner recognises, orders and predicts, but rarely has to work something out over several steps or build something bigger.

What is good and stays: the stages, one idea at a time, games with the real mechanism, the sheet, the rating, and questions that come back. The problem is the amount and the last step, not the form.

## What "deep" means here

Somebody has understood a thing deeply when they can do four things with it. Every new lesson has to cover all four, for **one** idea instead of four:

1. **Why:** follow it down to something that needs no further explanation.
2. **How much:** work out a number by hand, first with a worked example, then with less and less help.
3. **Where it breaks:** say when the idea stops working, and what people use then.
4. **Build:** use it together with the ideas before it.

For the fourth, every unit ends with something new: a **workshop**. It takes 30 to 60 minutes and has several steps, no answers to choose from, and a result that the app checks. Every subject ends with a **capstone** that uses all of it.

Facts in new lessons are checked against a source while writing, and the source is named in the lesson. The 28 existing lessons still need that check.

## The size

| | Lessons now | New | Then | Units |
|---|---|---|---|---|
| Hardware | 11 | 44 | 55 | 9 |
| Software | 8 | 46 | 54 | 8 |
| AI | 9 | 46 | 55 | 8 |
| Together | 28 | 136 | 164 | 25 |

With 15 minutes per lesson that is about 40 hours of lessons, and with up to an hour each about 25 hours of workshops and capstones. Practice and recall come on top. This is an estimate from the length of the lessons today. It is still less than a degree, but it should be enough to read a specialist book afterwards and to design things of your own.

The 28 lessons keep their ids and all progress. Most of them become the overview of a unit: first the big picture, then the parts one by one. **Bold** lessons exist already.

## Hardware: from an atom to a device of your own

Goal: design a small processor from gates, read a circuit diagram and a datasheet, and say with numbers why a chip is fast, hot or expensive.

### 1. Matter (built)
| Lesson | The question it answers |
|---|---|
| **Atoms** | What is everything made of, and what holds it together? |
| **Electricity** | What actually moves when you switch on a light? |
| Energy bands | Why does copper conduct, glass not, and silicon a little? |
| **Silicon** | Why are chips made of it? |
| Diodes, LEDs and solar cells | How can one border inside a crystal block current, make light, or turn light into current? |

Workshop: choose the material, the doping and the resistor for a light in a given colour.

### 2. Circuits (built)
| Lesson | The question it answers |
|---|---|
| Rows and branches | How do voltage and current share themselves out in any circuit? |
| Capacitors | How does a circuit store charge, and how long does it take? |
| Coils and magnets | How does current make motion, and motion make current? |
| Waves and filters | Why does the socket alternate, and how do you separate fast from slow? |
| Amplifiers | How does a weak signal control a strong one exactly, and not only on and off? |
| Power supplies | How do 230 volts become a steady 1 volt? |

Workshop: a lamp that switches on at dusk and does not flicker.

### 3. Switches and logic
| Lesson | The question it answers |
|---|---|
| **Transistor** | How can a solid piece of silicon be a switch? |
| **Bits** | How can on and off say everything? |
| Noise | Why did digital win, and how do you repair a flipped bit? |
| **Logic gates** | How do switches make decisions? |
| Simplifying logic | How do you find the smallest circuit for a rule? |
| **Arithmetic** | How can a pile of switches do maths? |
| Negative numbers and fractions | Why does 0.1 + 0.2 not give 0.3? |

Workshop: the calculating unit of a processor, with add, subtract, compare and select.

### 4. Remembering and keeping time
| Lesson | The question it answers |
|---|---|
| **Memory cells** | How can electricity remember something? |
| The clock | Why does everything in a chip move in step? |
| Registers and counters | How do single bits become a number that can be kept and counted? |
| State machines | How does a circuit follow a procedure? |
| The slowest path | What decides how many gigahertz a circuit can take? |

Workshop: the control of a traffic light with a button for pedestrians.

### 5. The processor
| Lesson | The question it answers |
|---|---|
| **Processor** | How does a chip follow instructions? |
| Machine language | What does a program look like to the chip? |
| Data path and control | Which wires carry what in each instruction? |
| Functions in the machine | How does a processor find its way back? |
| Interrupts and devices | How does a key press get in while the chip is busy? |
| Pipelines | How do you start an instruction before the last one is done? |
| Guessing ahead | How can a processor be right more than 90 percent of the time about the future? |
| Out of order | How does a chip run a program in another order without changing the result? |

Workshop: your own processor from the parts of units 3 and 4. It runs a program you wrote.

### 6. Memory and moving data
| Lesson | The question it answers |
|---|---|
| **Memory speed** | Why does a fast processor spend so much time waiting? |
| Inside main memory | What happens between a request and the answer? |
| Inside a cache | How does a cache know what it holds, and what does it throw out? |
| Virtual memory | Why does every program believe that it has the memory for itself? |
| Flash and drives | How does data survive without power, and why does flash wear out? |
| Connections | What do USB, PCIe and memory channels have in common? |

Workshop: find the bottleneck of three computers and say what is worth buying.

### 7. Many at once (all new)
| Lesson | The question it answers |
|---|---|
| Several cores | How do cores agree on what is in memory? |
| One order, many numbers | How does one instruction calculate 16 results? |
| Graphics processors | How do thousands of simple units stay busy? |
| Chips for AI | What do you leave out if a chip only has to multiply matrices? |
| Measuring speed | Which number on the box is honest? |

Workshop: spread a calculation over cores and vectors, and explain why it is not as fast as hoped.

### 8. Making a chip
| Lesson | The question it answers |
|---|---|
| **Making chips** | Why can't we just keep making chips smaller and faster? |
| Printing with light | How do you draw lines thinner than the light you draw with? |
| Layer by layer | How do a hundred steps become billions of transistors and their wires? |
| Yield and cost | Why does a chip twice the size cost more than twice as much? |
| Designing a chip | How do people design billions of parts without drawing them? |
| Chips you can rewire | When is an FPGA better than a finished chip? |

Workshop: plan a chip within a budget of area, power and money.

### 9. Real devices (all new)
| Lesson | The question it answers |
|---|---|
| Microcontrollers | What is a whole computer for the price of a coffee good for? |
| Sensors | How does warmth, light or movement become a number? |
| Chips that talk | How do two chips talk over two or three wires? |
| Motors and heavy loads | How does a chip that gives milliamps move a machine? |
| Batteries | How long will it run, and why do batteries age? |
| Boards and datasheets | How do you get from an idea to a board that works the first time? |
| Radio | How does a message travel through the air? |

Capstone: design a device of your own, with parts list, diagram, energy budget and program. Later with real parts.

## Software: from one instruction to systems that people rely on

Goal: write, read and take apart programs, choose the right structure for a problem, and build a small system that is quick, safe and loses nothing.

### 1. Programming
| Lesson | The question it answers |
|---|---|
| **Programs** | What is a program, really? |
| Decisions and loops | How do you know that a loop ends, and with the right result? |
| Functions | How do you give a thought a name and reuse it? |
| Lists, maps and text | Which container fits which data? |
| **Program memory** | Where do your variables actually live? |
| Recursion | How can a function solve a problem by calling itself? |
| Finding bugs | How do you find a mistake without guessing? |

Workshop: a small tool, written by hand from an empty page.

### 2. Algorithms and data structures
| Lesson | The question it answers |
|---|---|
| **Algorithms** | Why can a slow computer beat a fast one? |
| Arrays and linked lists | Why is the clever list usually slower? |
| Hash tables | How do you find something without searching? |
| Trees and heaps | How do you keep things in order while they change? |
| Sorting | Why can no comparison sort beat n × log n? |
| Graphs | How does a navigation app find the way? |
| Dynamic programming | How do you avoid solving the same problem a million times? |
| What no computer can do | Which questions can no program answer, and which only far too slowly? |

Workshop: a route planner that explains its choice.

### 3. How languages work
| Lesson | The question it answers |
|---|---|
| **Code** | How does text you type become something a chip can run? |
| Reading code like a machine | How does a flat text become a tree? |
| Types | Which mistakes can be ruled out before a program runs? |
| Cleaning up memory | Who throws away what nobody needs any more? |
| Interpreters and compilers at run time | Why does JavaScript get faster while it runs? |
| Ways of thinking | When do objects, pure functions or events fit? |

Workshop: a small language of your own that runs your programs.

### 4. Building well (all new)
| Lesson | The question it answers |
|---|---|
| Cutting a system into parts | What makes software easy to change? |
| Tests | How do you prove to yourself that it works? |
| Git | How do many people change the same code without losing anything? |
| Interfaces for others | How do you make a promise that you can keep for years? |
| Changing old code | How do you change something you do not understand yet? |
| Working with code from an AI | How do you specify, check and own code that you did not write? |

Workshop: take over a messy program, secure it with tests, and add a feature.

### 5. Operating systems
| Lesson | The question it answers |
|---|---|
| **Operating system** | How can one chip run hundreds of programs at once? |
| Processes and threads | What is shared and what is separate? |
| Races and locks | Why does a program fail once in a million times? |
| Files | How does a drive full of numbers become folders, even after a power cut? |
| Containers and virtual machines | How do you put a whole computer into a box? |
| Linux by hand | How do you run a machine without a mouse? |

Workshop: a scheduler that keeps four kinds of programs happy.

### 6. Networks and the web
| Lesson | The question it answers |
|---|---|
| **Networks** | How does a message cross the world on wires nobody controls? |
| Addresses and routes | How does a router know the way without a map? |
| Reliable over unreliable | How does TCP build something safe out of lost packets? |
| Names and the web | What happens between pressing Enter and the first byte? |
| How a browser draws | How do text, style and code become pixels 60 times a second? |
| Fast over long distances | How do you beat the speed of light, or at least hide it? |

Workshop: a web server from the bare connection up.

### 7. Data that must not get lost
| Lesson | The question it answers |
|---|---|
| **Databases** | How does a database find one row in a billion? |
| Shaping data | How do you store a fact exactly once, and ask for it? |
| Inside an index | What does a fast search cost when you write? |
| Transactions | What if two people buy the last ticket at the same moment? |
| The log | How does a database survive a power cut in the middle of a sentence? |
| Copies and pieces | How do several machines agree when some of them fail? |
| From one user to a million | What breaks first, and what comes next? |

Workshop: a tiny database that survives when the app pulls the plug.

### 8. Security
| Lesson | The question it answers |
|---|---|
| **Encryption** | How can two strangers share a secret in public? |
| Hashes and passwords | How do you check a password that you never stored? |
| Encryption inside | How does a key turn text into noise and back? |
| Keys and signatures | How do you prove who you are without giving anything away? |
| Certificates | Why does your browser trust a stranger? |
| Logging in | How does a system remember you, and what may you do? |
| How systems get broken | Which few mistakes are behind most break-ins, and how do you close them? |
| Thinking about threats | Whom do you protect against, and what is that worth? |

Capstone: a small online service with login, storage, tests and a list of its own weak points.

## AI: from a line through some dots to a model of your own

Goal: calculate by hand what a model does, train a small one, and judge for any new model or paper what is new, what it costs and what is only advertising. The maths comes when it is needed, not all at the start.

### 1. First models
| Lesson | The question it answers |
|---|---|
| **Finding rules** | How can a machine find a rule nobody told it? |
| Vectors and matrices | How do you calculate with many numbers at once? |
| **Neuron** | What is an AI model, really? |
| Slopes | How do you know which way is down? |
| **Learning** | How does a machine learn from its mistakes? |
| Chance | How do you calculate with "probably"? |
| Measuring error | Why is a confident mistake so expensive? |

Workshop: a model that predicts prices, calculated and trained by you.

### 2. Deep networks
| Lesson | The question it answers |
|---|---|
| **Deep networks** | Why do many simple neurons together become powerful? |
| Backpropagation | How does every weight find out its share of the blame? |
| Better steps | How do you get down a valley faster than with small steps? |
| Keeping signals alive | Why did very deep networks not learn at all, and what changed that? |
| Learning by heart | How do you stop a model from memorising? |
| Data and honest tests | How do people fool themselves with good results? |
| Without neural networks | When is a simple method better? |
| When training fails | How do you read the curves and find the fault? |

Workshop: a network that reads handwritten digits, with every part chosen by you.

### 3. Pictures and sound (all new)
| Lesson | The question it answers |
|---|---|
| Looking with a small window | Why does one small filter work everywhere in a picture? |
| What a network sees | How do edges become eyes and eyes become faces? |
| The essence of a thing | How do you squeeze a picture into 100 numbers? |
| Pictures from noise | How does removing noise turn into painting? |
| Sound and speech | How does a wave in the air become words? |
| Pictures and words together | How does a model know that this picture shows a dog? |

Workshop: build a filter that finds something, then let a network find a better one.

### 4. Language
| Lesson | The question it answers |
|---|---|
| Cutting text into pieces | Why does a model see "strawberry" differently from you? |
| **Words as numbers** | How can a computer work with the meaning of words? |
| Guessing the next letter | How far do you get by counting? |
| **Attention** | How does a model know what "it" refers to? |
| Many heads | What do you gain from looking in several ways at once? |
| Order | How does a model know which word came first? |
| The whole transformer | How do all the parts fit together? |
| Training a small language model | What happens in it between nonsense and sentences? |
| **Writing text** | How does predicting the next word turn into writing? |

Workshop: a tiny language model that trains in the app and writes in the style of your text.

### 5. Learning by trying (all new)
| Lesson | The question it answers |
|---|---|
| Rewards | How do you learn when nobody tells you the right answer? |
| The value of a move | How do you judge a step whose result comes much later? |
| Learning a behaviour | How do you make good decisions more likely? |
| Playing against yourself | How did a program get better than every human teacher? |

Workshop: teach a robot to cross a room, and catch it when it cheats.

### 6. From text predictor to assistant
| Lesson | The question it answers |
|---|---|
| **Assistants** | How does a text predictor become a helpful assistant? |
| Bigger and better | Can you predict how good a model will be before you train it? |
| Where the text comes from | What do you feed a model, and what do you leave out? |
| Adapting a model | How do you teach a large model something new on a small machine? |
| Learning from judgements | How do people's preferences become a training signal? |
| Learning to think first | Why does it help a model to write down its steps? |
| Measuring models | How do you know that one model is better than another? |
| Making things up | Why does a model state wrong things with confidence? |

Workshop: compare two assistants with a test of your own that you can defend.

### 7. Making models run
| Lesson | The question it answers |
|---|---|
| **Running models** | Why is it hard to run a big model on a small machine? |
| Memory and speed | Which one number tells you how fast it will write? |
| Fewer bits | How far can you round a weight before a model gets stupid? |
| Only the experts you need | How can a model be huge and still quick? |
| Small learns from big | How does a small model learn from a large one? |
| Serving many people | Why do thousands of users share one chip? |
| Training on many machines | How do a thousand chips learn one model together? |

Workshop: plan a computer and a model for a given task and budget.

### 8. Building with AI (all new)
| Lesson | The question it answers |
|---|---|
| Your own documents | How does a model answer from texts it was never trained on? |
| Tools and agents | How does something that writes text get things done? |
| When it matters | How do you build something reliable from a part that is sometimes wrong? |
| Looking inside | Can we find out why a model said something? |
| Safety | What can go wrong, by accident and on purpose? |
| Open questions | What does nobody know yet? |

Capstone: an assistant on your own machine that knows your documents, with a test that shows how good it is.

## What the app needs for this

- **Loading by subject.** Today all lessons load at the start. With six times as many, a phone should load only the subject that is open.
- **Maps in sections.** With 9 units, a map shows the current unit large and the finished ones folded.
- **Workshops** as a new kind of page: several steps, saved in between, checked by the app. Built.
- **Titles** that leave room: 164 lessons are worth 16,400 points. Built: the highest title stands at 8,000.
- **Depth within a topic.** The question pool gets a harder level for people who come back after finishing a unit.

## Order of building

One unit at a time, each one finished, tested and tried out by the user before the next. The verdict on one unit improves all that follow.

1. Hardware 1 and 2, Matter and Circuits: 8 new lessons and 2 workshops. Built on 2026-12-23. The user tried them and liked them.
2. Then one unit from each subject in turn, or one subject to the end, as the user likes.
3. Before each unit: check its existing lessons against sources, and look into the lectures of the courses below that belong to it.

## Compared with the courses of universities

In December 2026 the lists of lectures of 14 courses were read and compared with our lessons, one lecture after the other. All of them are free to read or watch. The result is in `app/content/schools.js`, with a link to every lecture, and the learner sees it under Compare, Universities.

"Starts here" means that one of our 36 lessons explains the main idea of the lecture. The lecture itself then adds mathematics and exercises. So these numbers say where our lessons lead, not that they replace a course.

| Course | Starts here | Missing, but on the list above | Missing, and not on the list |
|---|---|---|---|
| MIT 6.002, Circuits and Electronics | 17 of 24 | | Splitting a circuit into simple ones, small signals, op amps |
| MIT 6.012, Microelectronic Devices and Circuits | 12 of 25 | Image sensors (as sensors) | Diffusion, bipolar transistors, amplifiers of several stages |
| MIT 6.004, Computation Structures | 18 of 21 | State machines, measuring speed, connections | |
| Berkeley CS61C, Great Ideas in Computer Architecture | 20 of 35 | Fractions, machine language, data path, pipelines, caches, many at once, virtual memory | |
| From Nand to Tetris | 10 of 12 | A small language of your own | |
| MIT 3.091, Introduction to Solid-State Chemistry | 7 of 34 | | Electron shells and the periodic table, crystals and their faults, diffusion, glass, plastics, acids |
| Harvard CS50x, Introduction to Computer Science | 9 of 10 | A web server | |
| MIT 6.006, Introduction to Algorithms | 5 of 19 | Trees and heaps, graphs, shortest ways, dynamic programming, what no computer can do | |
| MIT 6.033, Computer System Engineering | 13 of 25 | Virtual machines, routes, transactions, copies and pieces, attacks | Queues inside the network, staying anonymous |
| Karpathy, Neural Networks: Zero to Hero | 5 of 8 | Backpropagation, keeping signals alive | |
| Stanford CS224N, Natural Language Processing | 9 of 15 | Measuring models, learning to think first, looking inside, safety, pictures and words | |
| Stanford CS336, Language Modeling from Scratch | 7 of 17 | Training on many machines, bigger and better, where the text comes from, measuring | |
| Stanford CS229, Machine Learning | 6 of 19 | Without neural networks, learning by trying | |
| Stanford CS231n, Computer Vision | 4 of 17 | The unit on pictures and sound | 3D vision, video |

142 of 281 lectures start here. What is missing in software and AI is nearly all on our list already, although the list was made before most of these courses were read. In hardware there are real gaps at the bottom.

### Five proposals

The user has not decided on them yet. With them it would be 169 lessons instead of 164.

| Lesson | The question it answers | Unit | Why |
|---|---|---|---|
| Any circuit made simple | How do you calculate a circuit that you cannot look into? | Hardware 2 | MIT teaches this in the third lecture, before the first transistor. Sensors and amplifiers need it |
| One part that adds, compares and amplifies | Why do so many measuring devices contain the same small triangle? | Hardware 2 | Op amps: three lectures at MIT, and the heart of most circuits with sensors. "Amplifiers" already explains the idea of correcting oneself behind it |
| Why the elements repeat | Why do phosphorus and arsenic do the same job in silicon? | Hardware 1 | Electron shells and the periodic table: lectures 2 to 8 of the chemistry course. Doping makes sense only with them |
| Crystals and their faults | Why would a perfect crystal be useless for a chip? | Hardware 1 | Crystals and defects: lectures 18 to 24. Doping is a fault that is made on purpose |
| How atoms wander | How do foreign atoms get into solid silicon? | Hardware 8 | Diffusion comes up in two of the courses, and "Layer by layer" needs it |

### Also used

- Teach Yourself Computer Science, https://teachyourselfcs.com (hours, choice of topics)

The units on real devices, building well, security and building with AI were chosen without a course to compare with. Look for a good one before writing each of them.
