// One small task for each study section, in the same order as the sections.
// P pick one, N guess a number, O put in order, M match pairs, S sort into two groups. P and N come before the text, the others after it.
const P = (q, o, a, y) => ({ type: 'pick', q, o, a, y }), N = (q, min, max, a, unit, y, log = false) => ({ type: 'num', q, min, max, a, unit, y, log }), O = (q, items, y) => ({ type: 'order', q, items, y }), M = (q, pairs, y) => ({ type: 'match', q, pairs, y }), S = (q, bins, items, y) => ({ type: 'sort', q, bins, items, y });
export default {
electricity: [
  M('Connect each quantity with its picture.', [['Voltage', 'how hard you push'], ['Current', 'how much flows'], ['Resistance', 'how narrow the path is']], 'Push, flow, obstacle. You need these three for everything that follows.'),
  N('An electron in a wire: how many centimetres does it drift in one hour?', 1, 100000, 26, 'cm', 'About 26 cm. A snail is much faster.', true),
  P('You send twice the current through the same wire. What happens to the heat?', ['It doubles', 'It becomes four times as much', 'It stays the same'], 1, 'Power = current² × resistance, and 2² = 4.'),
  P('You connect a 2-volt LED directly to 5 volts. What happens?', ['It shines a little brighter', 'It takes only the current it needs', 'It burns out'], 2, 'Just above its voltage, almost nothing limits the current. That is why it needs a resistor.'),
],
silicon: [
  S('Large or small band gap?', ['Easy to free electrons', 'Nearly impossible'], [['Germanium (0.67 eV)', 0], ['Silicon dioxide (9 eV)', 1], ['Silicon (1.12 eV)', 0], ['Glass', 1]], 'Silicon sits in the useful range: controllable, but calm at room temperature.'),
  N('You replace one silicon atom in a million. How many times better does it conduct?', 1, 100000000, 5000000, 'times', 'Around five million times more free electrons, because pure silicon has so very few.', true),
  P('You connect plus to the N side of a diode. What happens at the border?', ['The empty zone gets wider and nothing flows', 'Current flows', 'The diode turns into a resistor'], 0, 'Plus pulls the electrons away from the border. The zone without carriers grows.'),
  O('Put the way from beach to chip in order.', ['Sand', 'Raw silicon', 'Purified silicon', 'One large crystal', 'Thin wafers'], 'It is the purest material that people make in large amounts.'),
],
transistor: [
  M('Which part does what?', [['Source', 'electrons come from here'], ['Drain', 'electrons go here'], ['Gate', 'controls without touching'], ['Channel', 'appears and disappears']], 'Four parts, and nothing in them moves except electrons.'),
  S('NMOS or PMOS?', ['NMOS', 'PMOS'], [['On when the gate is high', 0], ['On when the gate is low', 1], ['Holes carry the current', 1], ['Electrons carry the current', 0]], 'Mirror images. Together they make logic that uses almost no power when idle.'),
  P('You lower the voltage to half. How much energy does one switch need now?', ['Half', 'A quarter', 'The same'], 1, 'Energy goes with V². This is why chip designers fight for every tenth of a volt.'),
  N('In a "3 nm" chip, how many nanometres lie between one gate and the next?', 1, 200, 48, 'nm', 'Around 45 to 50 nm. "3 nm" is the name of a product generation, not a measurement.', true),
],
gates: [
  P('In a NAND gate, A = 1 and B = 0. What does the output connect to?', ['Power, so it is 1', 'Ground, so it is 0', 'Nothing'], 0, 'The path to ground needs both. B = 0 breaks it and at the same time opens a path to power.'),
  N('A circuit has 5 inputs. How many rows does its truth table have?', 5, 64, 32, 'rows', '2 to the power of 5. Every further input doubles the table.'),
  P('"You may not (drink and drive)." Which sentence says the same?', ['You may not drink, and you may not drive', 'You do not drink, or you do not drive', 'You may drink if you drive'], 1, 'That is De Morgan\'s rule: not (A and B) = (not A) or (not B). You use it all the time.'),
  P('What limits how fast the clock of a chip can tick?', ['The average gate', 'The longest chain of gates', 'The number of gates'], 1, 'Everybody waits for the slowest path, like a group on a hike.'),
],
adder: [
  N('What number is binary 1011?', 0, 16, 11, '', '8 + 0 + 2 + 1 = 11.'),
  M('Which gate for which job?', [['Sum digit', 'XOR'], ['Carry', 'AND'], ['A carry from either step', 'OR']], 'Three gates you know, and now they calculate.'),
  P('You go from 16-bit to 8-bit numbers. How much smaller does the multiplier get?', ['Half the size', 'About a quarter', 'A tenth'], 1, 'Its size grows with the square of the bits. That is a big reason why AI uses small numbers.'),
  P('What does a computer usually give for 0.1 + 0.2?', ['0.3', '0.30000000000000004', 'An error'], 1, '0.1 cannot be written exactly in binary, so a tiny rounding error remains.'),
],
memory: [
  O('A latch stores a 1. Put the steps in order.', ['Set goes to 0 for a moment', 'The output becomes 1', 'The output holds the other gate at 0', 'Set goes back to 1', 'The output stays 1'], 'The last step is the magic one: the cause is gone and the effect remains.'),
  P('Why do chips use a clock at all?', ['To know what time it is', 'So that nobody uses half-finished results', 'To save power'], 1, 'Signals arrive at different moments. The tick says: now everything is ready.'),
  P('Which is faster in main memory?', ['Reading 1,000 neighbours in a row', 'Reading 1,000 random places', 'Both are the same'], 0, 'A whole row is opened at once. Neighbours are then almost free.'),
  S('Does it survive when you pull the plug?', ['Forgets', 'Remembers'], [['SRAM in the cache', 0], ['Flash in an SSD', 1], ['DRAM, main memory', 0], ['A USB stick', 1]], 'Fast memory forgets, slow memory remembers. No one has properly combined the two yet.'),
],
cpu: [
  O('One round of the processor, in order.', ['Read the instruction', 'Work out what it means', 'Do it', 'Move on to the next address'], 'Billions of times each second, and nothing else.'),
  M('Which instruction set runs where?', [['x86', 'most Windows PCs'], ['ARM', 'phones and newer Macs'], ['RISC-V', 'free for anyone to use']], 'The set is a contract. What is inside may change completely.'),
  P('The chip guesses which way a jump will go, and it guesses wrong. What then?', ['The program crashes', 'It throws the work away and starts again', 'It continues with the wrong result'], 1, 'You only lose time, about 10 to 20 cycles. Because it is right well over 90% of the time, guessing pays off.'),
  S('CPU or GPU?', ['CPU', 'GPU'], [['Each step depends on the last', 0], ['A million pixels at once', 1], ['Multiplying big tables of numbers', 1], ['Many decisions, one after another', 0]], 'A few clever workers, or thousands of simple ones.'),
],
hierarchy: [
  O('From fastest to slowest.', ['Level 1 cache', 'Level 2 cache', 'Level 3 cache', 'Main memory', 'SSD'], 'From about 1 nanosecond to 100,000.'),
  S('Latency or bandwidth?', ['Latency', 'Bandwidth'], [['Time until the first byte', 0], ['Gigabytes per second', 1], ['A lorry full of hard drives has a lot of it', 1], ['Set by distance', 0]], 'Two different questions: how soon, and how much.'),
  N('Fetching a number from main memory needs how many times more energy than adding it?', 1, 10000, 640, 'times', 'About 640 times in the classic measurement. Most of the energy goes into transport.', true),
  P('What do HBM, shared memory and small number formats have in common?', ['They calculate faster', 'They bring data closer or move less of it', 'They store more'], 1, 'If transport is the problem, then transport is where you must improve.'),
],
limits: [
  O('How one layer of a chip is made.', ['Coat the wafer with light-sensitive film', 'Shine light through the mask', 'Wash away part of the film', 'Etch or dope what is uncovered'], 'And then again, for dozens of layers.'),
  N('An EUV machine shoots at tiny drops of tin. How many per second?', 10, 1000000, 50000, 'drops', 'About 50,000, and it hits every single one.', true),
  P('Two chips of the same total area as one big chip. Why are they cheaper to make?', ['They need less silicon', 'A speck of dust ruins only one of them', 'They need less light'], 1, 'With one flaw you lose half instead of everything. That is the idea behind chiplets.'),
  N('10% of a job cannot be split up. You have a million cores. How many times faster can it get, at most?', 1, 1000, 10, 'times', 'Ten. The part that cannot be split always takes its time.', true),
],
code: [
  O('What does a compiler do, in order?', ['Cut the text into tokens', 'Build a tree', 'Check that it makes sense', 'Improve it', 'Write instructions'], 'You will see this live in the build step.'),
  P('Your app is strangely slow and your code looks fine. Where do you look?', ['At the same code, more carefully', 'One layer below: database, memory, network', 'You buy a faster computer'], 1, 'Layers hide details, and they hide causes too.'),
  P('What is the main difference between a compiler and an AI that writes code?', ['The compiler is exact, the AI guesses what you mean', 'The AI is faster', 'There is none'], 0, 'So with AI you must be able to check the result. That is why you write code by hand here.'),
],
variables: [
  P('a = [1, 2]; b = a; What was copied?', ['The list', 'The address of the list', 'Nothing'], 1, 'Both names now lead to the same place.'),
  P('A function keeps calling itself and never stops. What happens?', ['It runs forever', 'The stack overflows', 'The computer calculates faster'], 1, 'Every call puts another block on the pile until there is no room left.'),
  N('What share of the serious security bugs at Microsoft and Google were memory mistakes?', 0, 100, 70, '%', 'Around 70%. Where data lives decides who controls the machine.'),
  P('An array and a linked list with the same numbers. Which one do you read faster?', ['The array', 'The linked list', 'Both the same'], 0, 'Neighbours come along for free with every trip to memory. You know this from the cache.'),
],
algorithms: [
  O('From the best growth to the worst.', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'], 'If you see a loop inside a loop, think of the last one.'),
  P('A million items, O(n²), a billion steps per second. How long does it take?', ['1 second', '17 minutes', '3 days'], 1, 'A million times a million steps. The good method needs 20 milliseconds.'),
  P('How does a hash table find "Brno" among a million names?', ['It halves the list 20 times', 'It calculates the place from the name', 'It asks an index tree'], 1, 'The name itself says which box to look in. One step.'),
  P('You need to sort 20 items. Which method is fastest?', ['Always the one with the best Big O', 'Possibly the simplest one', 'It makes no difference at all'], 1, 'Big O describes large amounts. For small ones, simplicity often wins.'),
],
os: [
  M('Who does what?', [['Kernel', 'shares out time and memory'], ['Driver', 'speaks to one piece of hardware'], ['Desktop', 'what you see and click']], 'People who build "their own system" nearly always start with the Linux kernel.'),
  P('What costs the most when switching between programs?', ['Saving the registers', 'The caches are full of the wrong data', 'Changing the window'], 1, 'The switch itself is quick. Getting warm again takes longer.'),
  O('You press the power button.', ['Firmware wakes up', 'Bootloader is loaded', 'Kernel starts', 'First program starts', 'You see the desktop'], 'A device with one job can do this in a few seconds.'),
  P('A counter shows 5. Two threads each add 1 to it at the same moment. What does it show?', ['7', '6', 'It depends on the timing'], 2, 'Usually 7, sometimes 6. Bugs that depend on timing are the nastiest of all.'),
],
networks: [
  M('Which layer takes care of it?', [['Wi-Fi', 'to the next device'], ['IP', 'across networks to the right address'], ['TCP', 'complete and in order'], ['HTTP', 'requests and answers of the web']], 'You can replace one layer without touching the others.'),
  O('You open a website.', ['Look up the name (DNS)', 'Open a connection', 'Agree on encryption', 'Send the request', 'Receive the page'], 'Every step costs a round trip. Distance adds up.'),
  P('Your phone and PC share one public address. How does an answer reach the right device?', ['It is sent to all devices', 'The router remembers who asked', 'The provider knows'], 1, 'The router keeps a small table of who is talking to whom.'),
  P('What does TCP do when packets get lost?', ['It sends faster to catch up', 'It slows down', 'It gives up'], 1, 'Loss is a sign of a full network. Because everyone backs off, it does not collapse.'),
],
databases: [
  M('Match the promise.', [['Atomic', 'all or nothing'], ['Isolated', 'nobody sees half-finished work'], ['Durable', 'survives a crash']], 'Banks, shops and bookings live from these promises.'),
  P('An index on (city, name). Which search does it NOT help with?', ['city = Brno', 'city = Brno and name = Novak', 'name = Novak'], 2, 'Like a phone book sorted by city: if you only know the name, you must read all of it.'),
  P('The link between two database machines breaks. What can they not have?', ['Correct answers and always an answer', 'Power and storage', 'Two copies'], 0, 'Either they refuse, or they risk something out of date. This is the CAP theorem.'),
  P('How can you find a text that means the same but uses other words?', ['With more keywords', 'By comparing lists of numbers that stand for the meaning', 'It is impossible'], 1, 'Meaning becomes a position. You will see how in the AI track.'),
],
security: [
  M('Which tool for which job?', [['Encryption', 'nobody else can read it'], ['Hash', 'a fingerprint'], ['Signature', 'proves who made it']], 'Three tools, and almost everything is built from them.'),
  P('A fake shop has a padlock in the browser. Is that possible?', ['No, the padlock proves it is honest', 'Yes, it only shows that the connection is private', 'Only with old browsers'], 1, 'You are talking privately, but perhaps to a cheat.'),
  P('A website emails you your old password. What does that tell you?', ['Good service', 'It stores passwords in a dangerous way', 'It uses a hash'], 1, 'From a hash it could not send it back, because a hash only works in one direction.'),
  S('Where does security usually break?', ['Often', 'Almost never'], [['Reused passwords', 0], ['Encryption maths', 1], ['Missing updates', 0], ['A convincing email', 0]], 'Attackers take the open window, not the steel door.'),
],
model: [
  N('Inputs 2 and 3, weights 4 and −1, bias 1. What is the sum?', -10, 20, 6, '', '2 × 4 + 3 × (−1) + 1 = 6. You just did the work of a neuron.'),
  P('Why do AI and graphics chips fit together so well?', ['Both work with pictures', 'A layer is masses of independent multiplications', 'It is a coincidence'], 1, 'Thousands of simple units, thousands of independent steps.'),
  N('8 billion weights at 2 bytes each. How big is the file?', 1, 64, 16, 'GB', '8 × 2 = 16. In the last lesson you will make it much smaller.'),
  S('Training or using?', ['Training', 'Using'], [['Weights change', 0], ['You chat with it', 1], ['Takes weeks in a data centre', 0], ['Weights stay the same', 1]], 'It does not learn from you while you talk. It just receives the whole conversation again.'),
],
learning: [
  P('The slope for a weight is negative. What do you do with the weight?', ['Raise it', 'Lower it', 'Leave it'], 0, 'Negative means that going up lowers the error.'),
  O('One training step.', ['Make a guess', 'Measure the error', 'Work out the slope of every weight', 'Move each weight a little against its slope'], 'Then again, millions of times. This is all there is.'),
  P('Which gets you to the goal sooner?', ['A few perfect steps using all the data', 'Many rough steps using small samples', 'Both the same'], 1, 'A rough direction now beats a perfect one much later.'),
  P('You reward a video app for "minutes watched". What does it learn?', ['To make people happy', 'To keep people watching', 'To show the best videos'], 1, 'You get what you measure, not what you mean.'),
],
'networks-deep': [
  P('What does backpropagation work out?', ['The right answer', 'How much each weight contributed to the error', 'The number of layers'], 1, 'For all the weights, in one trip back.'),
  S('Understood or memorised?', ['Understood', 'Memorised'], [['Good on new examples too', 0], ['Perfect in training, poor in the test', 1], ['Knows the flashcards by heart but fails a new question', 1]], 'This is just as true for you as for a network.'),
  O('What do the layers of an image network find?', ['Edges and colours', 'Corners and textures', 'Eyes and wheels', 'Whole faces and cars'], 'Nobody asked for these steps. They appeared because they help.'),
  P('You give a model ten times more of everything. What happens to the error?', ['It becomes ten times smaller', 'It falls predictably, but less and less', 'Nobody can say'], 1, 'The predictable curve is why companies dare to spend billions.'),
],
embeddings: [
  P('Why does a language model find it hard to count the letters in "strawberry"?', ['It cannot count', 'It sees a few pieces, not letters', 'The word is too rare'], 1, 'It receives token numbers. The letters are hidden inside them.'),
  P('Paris − France + Italy lands near ...', ['Rome', 'Pizza', 'Berlin'], 0, 'The step from a country to its capital is a direction on the map.'),
  M('What does the similarity say?', [['1', 'same direction'], ['0', 'nothing in common'], ['−1', 'opposite']], 'You will write this calculation yourself in a moment.'),
  O('How do you answer questions from your own documents?', ['Turn every paragraph into numbers', 'Turn the question into numbers', 'Find the nearest paragraphs', 'Give them to the model with the question'], 'This is RAG. A small model with the right text can beat a large one without it.'),
],
attention: [
  M('A library. Who is who?', [['Query', 'your question'], ['Key', 'the label on the spine'], ['Value', 'what is written in the book']], 'You compare the question with the labels and take the contents home.'),
  O('The formula, step by step.', ['Compare the query with all keys', 'Divide so the scores do not get too large', 'Turn the scores into shares', 'Mix the values by their share'], 'Four steps. In the build you write each of them yourself.'),
  P('Attention itself ignores the order of the words. Why is that a problem?', ['"Dog bites man" would equal "man bites dog"', 'It becomes slower', 'It is not a problem'], 0, 'So information about the position is added.'),
  P('Why must the model not see the later words during training?', ['To save memory', 'It would simply copy the answer', 'They are not known yet'], 1, 'If you can see the solution, you do not learn to solve.'),
],
generation: [
  N('An answer has 500 tokens. How many times does the text go through the whole model?', 1, 5000, 500, 'times', 'Once for every token. Now you see why speed matters so much.', true),
  S('Low or high temperature?', ['Low', 'High'], [['Writing code', 0], ['Names for a band', 1], ['Reading data from an invoice', 0], ['Unusual ideas', 1]], 'Safe when there is one right answer, daring when you want many.'),
  P('A long conversation no longer fits into the context window. What does the model know about the beginning?', ['Everything', 'Nothing, unless something is passed on', 'Only the important things'], 1, 'What is not in the input does not exist for the model.'),
  S('Can a small model do it well?', ['Often yes', 'Rather not'], [['Summarise a text you give it', 0], ['Rare facts from memory', 1], ['Sort emails', 0], ['Answer from a document in the input', 0]], 'Put the knowledge into the input, not into the weights.'),
],
assistant: [
  O('From text predictor to assistant.', ['Read huge amounts of text', 'Practise with good example answers', 'Learn which answers people prefer'], 'And for tasks that can be checked: try, and strengthen what worked.'),
  O('You want to adapt a model. What do you try first, second and last?', ['Better instructions', 'The right documents', 'Changing the weights'], 'Most people start at the end and could have stopped at the start.'),
  S('Model, or the software around it?', ['Model', 'Software around it'], [['Predicts the next token', 0], ['Stores your preferences', 1], ['Calls a calculator', 1], ['Finds the right document', 1]], 'This outer part is where a small team can really make a difference.'),
  P('How do you find out whether version 2 is better than version 1?', ['Try a few questions and trust your feeling', 'Run both on the same set of real tasks', 'Ask the model'], 1, 'Impressive single answers prove nothing. A good test is worth a lot.'),
],
running: [
  N('8 billion weights at 4 bits. How many GB?', 1, 32, 4, 'GB', '8 × 4 / 8 = 4. Do this one in your head from now on.'),
  S('What is the limit here?', ['Calculating power', 'Memory bandwidth'], [['Reading a long document', 0], ['Writing the answer', 1], ['The start takes long', 0], ['The words come slowly', 1]], 'Two jobs, two limits. Always ask about both numbers.'),
  M('Which trick is it?', [['Mixture of experts', 'reads only some of the parts'], ['Speculative decoding', 'a small model suggests, the big one checks'], ['Batching', 'one load serves many users'], ['Distillation', 'a small model learns from a big one']], 'The cloud has batching on its side. A device for one user has to find other advantages.'),
  P('A device at home is switched on all day and rarely asked. Which number matters most for the electricity bill?', ['Power while working', 'Power while idle', 'Peak speed'], 1, 'It is idle most of the time. That number is rarely advertised.'),
],
};
