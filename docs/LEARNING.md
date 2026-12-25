# How people learn, and how the app teaches

Written in December 2026 from about 45 studies and reviews. Part 1 is the short version, part 2 the algorithm, part 3 the evidence with sources, part 4 what is still missing in the app.

Three labels say how far to trust something:

- **Strong**: many studies together, or large studies in real classes.
- **Medium**: several good studies, or one large one.
- **Weak**: small, single or indirect. We use it because it fits, not because it is proven.

Everything marked **our setting** is a number we chose. The research says which direction is right, not which number. These numbers have to be tuned with real answers.

## 1. The short version

1. **What you do builds memory, not what you see.** Every idea is recalled and used, not only explained.
2. **First try, then get told.** An attempt before the explanation makes the explanation useful, as long as it is short and the basics are there.
3. **Much help at the start, none at the end.** Beginners need solved examples. The same help slows down people who already know the topic. So help has to follow the learner, question by question.
4. **Compare cases.** Two examples that differ in one thing show the principle better than one example explained well.
5. **Wrong ideas have to be named.** It is not enough to say the right thing.
6. **Say why.** Explaining it to yourself or to somebody else shows the gaps.
7. **Come back on other days, without help.** The number of recalls and the nights in between count. The exact calendar hardly does.
8. **Mix what looks alike.** Choosing the method is half of the skill.
9. **Go on when it is right, not when it is over.**
10. **Build with a goal and limits, not with steps.** That is where understanding becomes invention.

## 2. The algorithm

One question drives everything: **what brings this person the most knowledge that is still there in a month, per minute?** The app answers it in five loops, from seconds to weeks.

### What the app has to know about a learner

| Per topic | Status |
|---|---|
| How much is known, in six kinds of thinking, and how sure that is | built |
| How long it will last, and when it was last recalled | built |
| How much help is needed right now (help level 0 to 4) | built |
| Which wrong idea is behind the mistakes | half: wrong answers are stored, but not what they mean |
| Which steps of solving a problem fail: choosing the model, calculating, checking | missing |

### Loop 1: one question (seconds)

1. **Decide what it is for.** Learning something new, recalling, stretching, or testing.
2. **Choose the kind of thinking** with the most to win, and what later topics need counts more.
3. **Choose the difficulty** by the chance of being right (our setting): about 75 of 100 while learning, 85 for a recall, 50 to 60 to stretch. In a test, whatever says most.
4. **Ask how sure they are** in every test and every recall, with one tap.
5. **React to both together:**

| Answer | What it means | What happens |
|---|---|---|
| Right and sure | Known | Short confirmation, next one is harder |
| Right and unsure | Perhaps luck | Show why it is right, ask again another day |
| Wrong and unsure | A gap | Find the step that failed with a smaller question, explain, then the same idea with new numbers |
| Wrong and sure | A wrong idea | Name it, show a case where it fails, explain the right one. Ask again after one night and after a week, because confident mistakes come back |

6. **Every feedback after a mistake says three things:** what was wrong, why it is tempting, and how to notice it next time. "Wrong, it is B" is worth half as much, and praise alone nearly nothing.

### Loop 2: one topic (one sitting, 20 to 30 minutes)

| Step | What the learner does | Why | Left out when |
|---|---|---|---|
| 0. Ground | Recalls in 2 minutes what the topic builds on | Without it the rest does not stick | It is fresh |
| 0b. Words | Gets every new word and sign in a small step of its own, with an example, right before it is needed. Its easy question comes a few cards later | An explanation full of new words cannot be followed | |
| 1. Goal | Sees the real problem the topic solves, and tries it for at most 4 minutes | Curiosity, and the gap becomes visible | The basics are missing. Then the goal is only shown |
| 2. Compare | Gets two or three cases and finds what they have in common | Leads to the principle, not to the surface | |
| 3. Principle | Gets the idea in a moving picture and three short lines. The usual wrong idea is named | Now the explanation has something to answer | |
| 4. Example | Watches a solved problem, finishes one, does one alone | Help that shrinks | Help level 3 or 4 |
| 5. Problems | Solves problems of rising difficulty, until each core skill was right once without help | Going on too early leaves holes | |
| 6. Why | Follows the causes to the bottom, then explains it without technical words | Shows what is only believed to be understood | |
| 7. Elsewhere | Meets the same principle in another field | Makes knowledge usable for new things | |
| 8. Prove | Answers without help, all kinds of thinking. Only here the answers count | Shows what is really there. Before it nothing is at stake, because that would make learning worse | |

Today's seven stages already have steps 1, 3, 5, 6 and 8. Step 0, step 2 and step 7 are new. Step 4 follows the learner since version 9, and step 0b is in every lesson since version 14.

**Help levels** (our setting, built in `app/core/help.js`):

| Level | What the learner gets | Starts at |
|---|---|---|
| 0 | A solved example to read, with one question about it | below 15 points |
| 1 | An example with the last step missing | 15 |
| 2 | Only the first step is given | 30 |
| 3 | The whole problem, with hints on request | 50 |
| 4 | The whole problem in a new situation, no hints | 70 |

Up after two problems in a row that were right at the first try. Down after two wrong ones, or when the last hint was needed. The last hint shows the way, so that problem does not count.

### Loop 3: memory (days to years)

1. **First recall after one night.** Something answered right after the explanation does not count as recall.
2. **Then whenever the topic starts to fade** (our setting: 7 of 100 points gone). Every recall without help makes it last longer.
3. **Using is recalling.** Solving a problem in a new topic also refreshes the older topics it needs. Without this rule the recalls would pile up. With it, and with breaks that have grown to three to five months, even 472 topics need only about 3 to 5 recalls a day.
4. **Mix, and put alike things side by side:** capacitor and coil, queue and stack, bias and variance.
5. **Never the same question twice in a row.** Other numbers, another situation, another kind of thinking.
6. **Mistakes come back** after one night, after about a week, and until they were right on two different days.

### Loop 4: one unit (one to three weeks)

1. **Show the last problem first:** what you will be able to build and solve at the end.
2. **The topics,** each with loop 2.
3. **The problem set:** typical problems of the university course, mixed, without saying which method belongs to which problem.
4. **The first build:** step by step. It is the solved example for building.
5. **The open challenge:** a goal and limits, no steps. See loop 5.
6. **The exam:** on another day, without help, eight of ten.
7. **Repair instead of repeating:** whoever misses it gets exactly the topics that failed, not the whole unit again.
8. **Again after a month:** three problems from the exam with new numbers. That is what the rating stands for.

Nothing is locked. The app says what it recommends and why, and the learner decides.

### Loop 5: from understanding to inventing

Researchers asked 52 successful scientists and engineers how they solved a real problem. In all fields they made the same 29 decisions. Most exercises in school have already made these decisions for the pupil. So the open challenge leaves them to the learner, one at a time:

| Decision | Share of the experts who mentioned it | What the learner does in the app |
|---|---|---|
| What are the goal and the limits, in numbers? | 100% | Turns "lasts long and is cheap" into numbers |
| Which information matters? | 100% | Picks from more data than needed |
| Which model tells me what will happen? | 100% | Chooses the principle or formula |
| What may I simplify? | 81% | Says what is left out |
| Which parts does the problem have? | 68% | Cuts it into pieces |
| What is hardest or least certain? | 90% | Tests this first |
| Does the result fit what I expected? | 100% | Predicts a number **before** the simulation runs, then compares |
| Is it good enough, and what would be better? | 100% | Improves it, or says why not |

In the first challenges of a subject the app asks these questions one after the other. Later it only asks at the end which ones were skipped. In the last ones it asks nothing.

After the challenge comes an idea of one's own (Build, Ideas): the same principle in a field that has nothing to do with it. Ideas from distant fields are less finished and clearly more new.

### One session

About 25 minutes: 5 minutes of recall, chosen so that it prepares the new topic, 15 minutes of something new, 5 minutes of problems or building. When answers get clearly worse than expected, the app says so and proposes to stop, because the night does part of the work.

### Motivation, without tricks

- The score is honest, and it is the reward. No points for opening the app, no streak that punishes a day off.
- It says what a mistake is worth: a gap that was found.
- It says that learning feels hard when it works. People who had to think themselves learned more and believed that they had learned less.
- The learner chooses: the subject, the challenge, the next step.

### How we find out whether it works

Studies are about other people and other material. So the app has to test itself:

1. **What is left** after 7, 30 and 90 days, without help.
2. **Is the number true?** Expected and real answers side by side. Built.
3. **New problems** that look different from everything practised.
4. **Points in a month per hour of learning.** The most important number of all.
5. **Experiments inside one learner:** half of the topics, by chance, get way A, the others way B. After some weeks the app knows which way works better here. This also works with a single user.

Before that, every change runs through the simulated learners in `tools/learners.mjs`.

## 3. The evidence

**How to read the numbers.** An effect of 0.5 means: somebody in the middle of the group with the method is better than 69 of 100 people without it. 0.2 means 58, 0.8 means 79. The numbers of different studies cannot be added up. Small studies often show too large effects.

### Practising and remembering

| Result | What the app does with it | Trust, and limits |
|---|---|---|
| Quizzes in class help by 0.50, in 222 studies with 48,000 students. For concepts 0.64, for using knowledge 0.45. Three times or more helps more (0.64) than once (0.44), and with feedback more (0.54) than without (0.37). All kinds of questions work ([Yang and others 2021](https://gwern.net/doc/psychology/spaced-repetition/2021-yang.pdf)) | Everything is asked, several times, always with an explanation | Strong |
| Recalls spread over time beat recalls in one go by 0.74. Whether the breaks grow or stay equal makes nearly no difference: 0.03 ([Latimier and others 2021](https://link.springer.com/10.1007/s10648-020-09572-8)) | Days in between matter. We do not waste effort on a perfect calendar | Strong |
| The best break grows with the time one wants to remember: 20 to 40 percent of one week, 5 to 10 percent of one year ([Cepeda and others 2008](https://pubmed.ncbi.nlm.nih.gov/19076480/), over 1,350 people) | First recall after one night, then later | Medium. Single facts |
| Recalling until it is right, on several days, beats learning longer once: 0.5 to 1.1 ([Rawson and Dunlosky 2022](https://journals.sagepub.com/doi/full/10.1177/09637214221100484)) | Mistakes come back until they are right on two days | Medium. Mostly terms and definitions |
| Reviews chosen for each pupil: 16.5 percent better at the end of the school year than learning in blocks, 10 percent better than the same plan for everybody ([Lindsey and others 2014](https://journals.sagepub.com/doi/abs/10.1177/0956797613504302), 179 pupils) | The coach decides per person | Medium. Vocabulary |
| Sleep between two sessions halved the practice that was needed ([Mazza and others 2016](https://www.psychologicalscience.org/news/releases/sleep-makes-relearning-faster-and-longer-lasting.html)) | A topic is spread over two days | Weak. 60 people, 16 words |
| Mixing topics helps by 0.42, more when they look alike. Not for reading texts or learning words ([Brunmair and Richter 2019](https://pubmed.ncbi.nlm.nih.gov/31556629/), 59 studies). In 54 maths classes: 61 of 100 problems right after a month instead of 38 ([Rohrer and others](https://ies.ed.gov/use-work/awards/efficacy-study-interleaved-mathematics-practice)) | Mixed problem sets, alike topics side by side | Strong for problems |
| What somebody can do right after learning says little about what stays ([Soderstrom and Bjork 2015](https://pubmed.ncbi.nlm.nih.gov/25910388/)) | The rating counts what is left in a month | Strong |
| Rereading and underlining are among the weakest ways to learn, testing oneself and spreading it over time the best ([Dunlosky and others 2013](https://www.psychologicalscience.org/journals/pspi/1529100612453266/)) | No page is only for reading | Strong |

### Understanding

| Result | What the app does with it | Trust, and limits |
|---|---|---|
| Knowing the names and the parts before the explanation helps: 0.85 in the middle (Mayer, "pre-training principle", in the Cambridge Handbook of Multimedia Learning) | Small first steps in every lesson, `basics` | Medium. Mostly short lessons in a laboratory, and mainly for beginners |
| Practice questions teach less when something is at stake. People who were paid for right answers remembered less of what was tested a week later, although testing still beat reading again ([Kuhbandner and others 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4740952/)). Two experiments with pressure instead of money found the same direction ([Hinze and Rapp 2014](https://doi.org/10.1002/acp.3032), we could only read quotes of the summary) | In a lesson nothing counts before the last stage | Medium. Word lists and short texts, money and pressure instead of points in an app |
| Practice tests lower the fear of tests, by about 0.5 ([Yang and others 2023](https://link.springer.com/article/10.1007/s10648-023-09801-w), 24 studies, 3,374 participants) | Quick checks after every few cards, easy ones first | Medium. Many small studies, and fear was asked for and not measured |
| Classes that first predicted and explored programs, and wrote their own only later, did better in the test than classes taught as usual ([Sentance and others 2019](https://core.ac.uk/download/201007016.pdf), 13 schools, 493 pupils aged 11 to 14) | Predict, watch line by line, change, then write | Medium. One study, with one age group |
| Beginners who learned to go through code line by line, and to write down what is in each variable, did 15 percent better at such problems ([Xie and others 2018](https://faculty.washington.edu/ajko/papers/Xie2018TracingStrategies.pdf)) | The code viewer shows the line, what it does, and every box | Low. Only 24 students. So the app asks for a prediction first, because only watching does little |
| Beginners learn better with much help (0.51), people who know the topic better with little (0.43 in the other direction) ([Tetzlaff and others 2025](https://doi.org/10.1016/j.learninstruc.2025.102142), 60 studies, 5,924 people) | Help levels that change with every answer. **The most important thing the app still lacks** | Strong. Less clear for young children and for languages |
| Solved examples help in maths by 0.48. Correct ones alone help more than wrong ones or a mix. Asking for explanations at the same time made the effect smaller ([Barbieri and others 2023](https://link.springer.com/content/pdf/10.1007/s10648-023-09745-1.pdf)) | First correct examples. "Find the mistake" and "explain why" come later, not on top | Strong for school maths |
| Explaining to oneself: 0.55 ([Bisra and others 2018](https://doi.org/10.1007/s10648-018-9434-x), 64 reports) | Why-chains, "Say why" as a kind of thinking | Strong. Mostly students |
| Teaching others: 0.56, only preparing for it 0.35 ([Kobayashi 2019](https://doi.org/10.1111/jpr.12221), 28 studies). A newer summary by the same author finds less, 0.27 overall | The stage "Teach" | Medium. Better with a real listener |
| Trying a problem before the explanation: 0.36 ([Sinha and Kapur 2021](https://phys.org/news/2021-09-productively-wiser.html), 53 studies). Guessing an answer first: 0.54 for exactly this question, nearly 0 for the rest of the material ([St. Hilaire and others 2024](https://doi.org/10.3758/s13423-023-02353-8)) | The question of the lesson can be guessed first, but nobody has to. Every game starts with a prediction | Strong. Not for young children |
| Pupils who first had to find the formula from well-chosen cases could calculate as well as others, but understood the structure better and used it in other topics more often ([Schwartz and others 2011](https://www.compadre.org/portal/items/detail.cfm?ID=11526), 128 and 120 pupils) | Step 2, "Compare", before step 3, "Principle" | Medium |
| Comparing cases: 0.50. Looking for what they have in common and getting the principle afterwards works best ([Alfieri and others 2013](https://doi.org/10.1080/00461520.2013.775712), 57 experiments) | The same | Strong |
| Experts sort problems by the principle, beginners by what they look like ([Chi and others 1981](https://www.compadre.org/portal/items/detail.cfm?ID=2341)) | Problem sets do not say which method is needed | Medium. Small, but often repeated |
| Naming a wrong idea and refuting it: 0.41 ([Schroeder and Kucera 2022](https://link.springer.com/article/10.1007/s10648-021-09656-z), 44 comparisons) | Every topic has its usual wrong ideas | Strong |
| Mistakes made with confidence are corrected best if the right answer follows ([Metcalfe and Finn](https://pmc.ncbi.nlm.nih.gov/articles/PMC3079415)). After a week they are the first to return ([Butler and others 2011](https://pubmed.ncbi.nlm.nih.gov/21989771/)) | Asking how sure somebody is, and coming back after a week | Medium |
| Exploring helps with guidance: 0.50 for what is learned, 0.71 for how well it is done ([Lazonder and Harmsen 2016](https://www.clearinghouse.edu.tum.de/wp-content/uploads/2018/12/CHU_KR-5_Lazonder-Harmsen_2016_Forschendes-Lernen.pdf), 72 studies) | Games and challenges have a goal, limits and hints on request | Strong |
| Good pictures and films help, above all with difficult material ([Noetel and others 2022](https://acuresearchbank.acu.edu.au/item/8zqy4/multimedia-design-for-learning-an-overview-of-reviews-with-meta-meta-analysis), 29 reviews) | Films in short pieces, with voice, and nothing extra on the screen | Strong |

### Feedback, tempo and tutoring

| Result | What the app does with it | Trust, and limits |
|---|---|---|
| Feedback helps by 0.48. With much information 0.99, only right or wrong 0.46, praise and blame 0.24 ([Wisniewski and others 2020](https://www.frontiersin.org/articles/10.3389/fpsyg.2019.03087/full), 435 studies) | Three sentences after every mistake | Strong. The effects differ a lot |
| Going on only after mastering something: 0.52 ([Kulik and others 1990](https://typeset.io/pdf/effectiveness-of-mastery-learning-programs-a-meta-analysis-45bgwh1byb.pdf), 108 studies) | Loop 4: eight of ten, and repair | Strong, but old |
| Learning programs that react to every step: 0.66 in the middle ([Kulik and Fletcher 2016](https://journals.sagepub.com/doi/abs/10.3102/0034654315581420), 50 studies). In tests that were not made for the program [only 0.13](https://arxiv.org/pdf/1812.09628) | The reason for this app, and a warning: test with problems that were not practised | Strong |
| A new skill takes about 7 to 8 tries, and people differ mostly in what they know at the start ([Koedinger and others 2023](https://www.cmu.edu/news/stories/archives/2023/march/the-myth-of-the-fast-learner), 1.3 million answers) | Enough problems per skill. No word about talent | Medium. Doubted in [2026](https://arxiv.org/abs/2605.01690) |
| Classes where students do something: 74 instead of 41 points in the same test after one week ([Deslauriers and others 2011](https://science.ubc.ca/node/15691)). True in 225 studies ([Freeman and others 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4060654/)), although students believe that they learned less ([Deslauriers and others 2019](https://pubmed.ncbi.nlm.nih.gov/31484770/)) | Doing first. The app says that hard is good | Strong. With a teacher in the room |
| Learning is fastest when some answers are wrong. 85 percent right was shown for simple tasks only ([Wilson and others 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579)) | 50 to 85 of 100, depending on the purpose | Weak. No number is proven for topics like ours |
| Curious people remember more, even things that happen to be next to it ([Gruber and others 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4252494)) | Every topic starts with a real question | Weak. Small study in a scanner |
| Game elements help by 0.49 with learning ([Sailer and Homner 2020](https://link.springer.com/article/10.1007/s10648-019-09498-w)), in a newer summary by 0.26 ([2023](https://link.springer.com/article/10.1007/s11423-023-10337-7)) | Games yes, but the mechanism of the game is the thing to learn | Medium |
| Pupils with an AI that gives answers were 17 percent worse once it was taken away. With an AI that only gives hints the damage nearly disappeared ([Bastani and others 2025](https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html), nearly 1,000 pupils) | Hints before solutions. No answers on demand | Medium. One school |

### Creating something new

| Result | What the app does with it | Trust, and limits |
|---|---|---|
| Experts in all fields make the same 29 decisions when they solve a real problem ([Price and others 2021](https://arxiv.org/abs/2005.11463), 52 experts) | Loop 5 | Medium. From interviews |
| Building to a goal with limits ("design-based learning") also improves knowledge: 0.60 ([Delen and Sen 2023](https://narst.org/sites/default/files/2023-10/Delen_Sen_2023_60_2_330-356.pdf), 37 studies) | An open challenge in every unit | Medium. School age |
| Some limits make people more creative, too many less ([Acar and others 2019](https://repub.eur.nl/pub/111454), a review) | Three to five limits per challenge (our setting) | Medium |
| The most successful research is mostly ordinary knowledge with a small share of unusual combinations. Such papers were twice as likely to be among the most cited ([Uzzi and others 2013](https://www.kellogg.northwestern.edu/academics-research/research/detail/2013/atypical-combinations-and-scientific-impact/), 17.9 million papers) | First deep knowledge, then the Forge | Strong as an observation. It does not prove the cause |
| Solutions from people in a distant but similar field were clearly newer, though less ready to use ([Franke and others 2014](https://pubsonline.informs.org/doi/10.1287/mnsc.2013.1805), 213 people) | Step 7, "Elsewhere" | Medium |
| Inventors need more and more knowledge before their first invention ([Jones 2009](https://www.nber.org/papers/w11360.pdf)) | Depth first. No shortcut to creativity | Medium |
| Who becomes an inventor depends a lot on who meets inventions as a child, and only little on early test scores ([Bell and others 2019](https://academic.oup.com/qje/article/134/2/647/5218522), 1.2 million inventors) | Show how real inventions came about, and with which mistakes | Strong for the observation. An app is not a childhood |
| Problems that learners find themselves help creativity most ([Zhan and others 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10902447), 19 studies) | At the end of a subject the learner chooses the problem | Medium |
| Creativity training alone: 0.53 at first sight, but there are clear signs that weak results were not published ([Sio and Lortie-Forgues 2024](https://eprints.whiterose.ac.uk/id/eprint/209749/), 169 studies) | No creativity exercises without content | Strong as a warning |
| A physics game could measure creativity from what players built, and it fitted other tests ([Shute and others 2021](https://myweb.fsu.edu/vshute/pdf/creativity_CHB.pdf), 167 pupils) | Designs can be judged by a program, within limits | Weak. One study |

### What does not work, and what we do not promise

- **Training that makes you smarter in general.** Chess, music and memory training make people better at chess, music and memory tasks ([Gobet and Sala 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9903001/)). So the app promises knowledge and the ability to use it, not a higher IQ.
- **Learning styles.** There is no good evidence that people learn better when they are taught as "visual" or "auditory" types ([Pashler and others 2008](https://pubmed.ncbi.nlm.nih.gov/26162104/)).
- **Whoever knows more also learns faster.** Those who know more at the start also know more at the end (0.53), but they do not gain more (-0.06) ([Simonsmeier and others 2021](https://www.uni-trier.de/fileadmin/fb1/prof/PSY/PAE/Team/Schneider/SimonsmeierEtAl2021.pdf)). So starting late is no reason to give up.
- Whether choosing an answer is worse than typing one is [not settled](https://pmc.ncbi.nlm.nih.gov/articles/PMC6288371). The app mixes both.

**Limits of all this:** most studies are about pupils and students, many about words and school maths, and few run longer than a term. Nobody has tested this app.

## 4. What is missing in the app

Built in version 9: help levels (1), open challenges with the eight decisions and points for a good design (2), and mixed problem sets (3), these two for Circuits only. Since version 12 every unit has a problem set, and every lesson has worked problems. Since version 13 every unit has an open challenge.

The most useful of the rest first.

| | What | Loop |
|---|---|---|
| 4 | "How sure are you?" in every recall and test, not only before a lesson | 1 |
| 5 | Using is recalling: a solved problem also refreshes the topics below it | 3 |
| 6 | Feedback in three parts, and wrong answers that know which wrong idea they stand for | 1 |
| 7 | "Compare" before the explanation, "Elsewhere" after it | 2 |
| 8 | A two-minute recall of what the lesson builds on | 2 |
| 9 | The exam on another day, repair, and three problems again after a month | 4 |
| 10 | Experiments inside one learner | all |
