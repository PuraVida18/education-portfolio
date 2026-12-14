<!--
  Editing notes (not shown in the game)
  This file is the CS text the Arrrtomata game shows, level by level. It goes with the class
  notes (automata-notes.en.md), which it links to.

  - "## chapter: <id>" and "## level: <id>" headings: the id must match the game's chapter or
    level id. Don't change them.
  - A level has four fields, each one paragraph (Markdown inline: **bold**, *italic*, `code`):
      **During:**   one or two sentences in Captain Ada's bubble while playing: what the player is
                    doing, in CS words next to the pirate words.
      **After:**    the debrief after a win: what was done, in CS terms, and why it works.
      **Used for:** one sentence: where this idea is used in the real world.
      **See:**      the notes sections to read, as anchors: #dfa #design (the first is linked).
  - A chapter has:
      **Summary:**  the "In computer science" part of the chapter's concept card, and the
                    chapter summary after its last level.
      **Exam:**     the notes sections whose "Check yourself" questions make the chapter's
                    Captain's exam.
  - Use the notation of the notes (Σ, δ, q₀, F, L(M), ε, #r(w), ∪, ∩, ᶜ) and never name an idea
    before the game has introduced it.
-->

# Arrrtomata: the CS of each level

## chapter: harbor-gate
**Summary:** A **finite automaton** is a machine with a fixed, finite number of **states**. It reads events one at a time, and each event moves it to a state that depends only on the current state and the event. The question of the course: what can a machine with finite memory recognize, and what can't it?
**Exam:** #why

## level: welcome
**During:** How the game works, and the idea behind it: a treasure map is a **finite automaton**, a machine with a fixed number of **states** that reads its input one symbol at a time and answers yes or no.
**After:** Each island is a state and each route a transition; a voyage wins when it ends on an accepting state. Every chapter from here on adds one idea to this machine, and asks what it can and can't recognize.
**Used for:** Turnstiles, vending machines, traffic lights and text search are all machines like this.
**See:** #why

<!-- The first chapter's old levels, retired by the intro (theme J). -->
## level: gate
**During:** The gate is a machine with two **states**, Locked and Open. Each parrot is one **event**, and the next state depends only on the current state and the event.
**After:** This is the **turnstile** of the class notes: a coin unlocks it, a push locks it. Two states are all it needs, because the only thing it must know is whether it is locked right now. Paying twice changes nothing: the machine doesn't count.
**Used for:** Subway turnstiles, elevator doors and traffic lights work exactly like this: a few states, and each event moves the machine to the next one.
**See:** #why

## level: predict-gate
**During:** To predict the end, you only need to follow the states one event at a time. The machine's whole memory is its current state.
**After:** Different sequences of events that end in the same state are, for the machine, the same: from there on it behaves the same way. That is what **finite memory** means.
**Used for:** Engineers check a controller (of a lift, a washing machine, a network connection) by following its states event by event, exactly as you did.
**See:** #why

## level: toll-booth
**During:** Each island is one **state**, and its name says what the state represents: how much has been paid. You are giving each state an arrow for each event.
**After:** Four states are enough for an input of **any length**: a very long voyage never needs a fifth island. The number of states is fixed when the machine is built. Machines like this are the subject of the course: what can a machine with **finite memory** recognize, and what can't it?
**Used for:** A vending machine that sells a drink for 3 coins is exactly this machine: it keeps track of the coins inserted so far, up to the price.
**See:** #why

## chapter: parrot-words
**Summary:** An **alphabet** Σ is a finite set of symbols; a **word** is a finite sequence of symbols, and **ε** is the empty word. A **language** is a set of words. Languages combine with **∪**, **∩**, **complement**, **concatenation** and **star**, and every yes/no question about inputs is a language.
**Exam:** #words

## level: words-lesson
**During:** The basic vocabulary of the course: an **alphabet** Σ, **words** over it, the **empty word** ε, **languages** (sets of words) and **powers** wⁿ. In the game a word is a voyage: the parrots' colors in order.
**After:** A machine in this course reads a word and says yes or no, so it decides a language: the set of words it says yes to.
**Used for:** Every input a computer reads is a word over some alphabet (text, files, network messages), and every yes/no check on input is a language.
**See:** #words

## level: words-build
**During:** Words over Σ = {r, b}: the **length** |w|, the **empty word** ε (length 0), **concatenation** uv (u followed by v) and **powers** wⁿ. A word is a voyage: rbb means red, then blue, then blue.
**After:** You used the basic operations on words: length, the empty word, **concatenation** (εw = wε = w) and **powers** (w³ = www, w⁰ = ε). Every input a machine reads in this course is a word like these.
**Used for:** Everything a computer reads is a word over some alphabet: text over the letters, a file over the bytes, a network message over the bits.
**See:** #words

## level: words-sort
**During:** A rule says yes or no to every word, so it picks out a **language** L ⊆ Σ\*: the set of words it says yes to. Deciding the rule for a word w means answering **w ∈ L?**
**After:** "The last parrot is red" and "an even number of reds" are languages. Don't forget ε: #r(ε) = 0 is even, so ε is in the second one.
**Used for:** Every yes/no check on input is a language: "is this a valid email address?" is the set of valid addresses.
**See:** #words

## level: words-all
**During:** The **alphabet** Σ is the set of symbols, here {r, b}. **Σⁿ** is the set of all words of length exactly n, and **Σ\*** the set of all words, including ε.
**After:** **{ε} is not ∅**: {ε} has one word in it (the empty word), while ∅ has none. And since there are words of every length, Σ\* is infinite.
**Used for:** Counting the words of each length tells you how many inputs a test must cover, and why testing every input is impossible.
**See:** #words

## level: words-mix
**During:** Languages are sets, so they combine like sets: the **union** L ∪ K (in either), the **intersection** L ∩ K (in both) and the **complement** Lᶜ = Σ\* − L (every word over Σ that is not in L).
**After:** The complement depends on Σ: Lᶜ contains every word over Σ that is not in L, including ε, so it is infinite even when L is finite.
**Used for:** Combining checks: "valid AND not on the blocklist" is an intersection with a complement.
**See:** #words

## level: words-star
**During:** Two operations made from words: **concatenation** LK, the words uv with u ∈ L and v ∈ K, and **star** L\*, the words made of zero or more words of L, one after another.
**After:** ε ∈ L\* always, even ∅\* = {ε}. Together with ∪, these operations are the building blocks of regular expressions, later in the voyage.
**Used for:** Formats are built this way: a number is a digit followed by digits (a concatenation and a star), and a list is items repeated.
**See:** #words

## level: words-same
**During:** Two expressions are the same language when they contain exactly the same words. One word in exactly one of them proves they differ.
**After:** (LK)\* ≠ L\*K\*, (L ∪ K)\* = (L\*K\*)\*, and (L ∪ K)\* ≠ L\*K\* in general. Showing that two languages are the same needs an argument about every word, not a few examples.
**Used for:** Rewriting an expression into a simpler one that means the same thing is what search tools and compilers do with patterns.
**See:** #words

## chapter: first-voyages
**Summary:** A treasure map is a **finite automaton**: islands are **states**, the parrots spell a **word** over the alphabet Σ = {r, b}, routes are **transitions** δ, the starting island is the **start state** q₀, and treasure islands are **accepting states**. When every island has exactly one route of each color, the map is a **DFA** (deterministic finite automaton). The set of winning voyages is the map's **language** L(M).
**Exam:** #dfa

## level: red-sky
**During:** This map is a tiny machine with two **states** (islands). Each parrot is one **symbol** of the input, and the voyage is the **word** the machine reads, one symbol at a time.
**After:** You ran a **finite automaton** on a word. It accepts exactly when the run *ends* in an accepting state (the treasure island); passing through one on the way doesn't count, as the second task showed.
**Used for:** Turnstiles, traffic lights and vending machines are exactly such machines: a few states, and each event moves to the next one.
**See:** #dfa

## level: voyages-lesson
**During:** What a **DFA** is: **states** Q, a **start state** q₀, **transitions** δ(q, σ), **accepting states** F, and when a word is **accepted**.
**After:** A treasure map is a finite automaton M = (Q, Σ, δ, q₀, F). It accepts a word when the run *ends* in an accepting state, and the words it accepts form its **language** L(M). When every state has exactly one transition for each symbol, every word has exactly one run: the machine is **deterministic**, a DFA. A language accepted by some DFA is **regular**.
**Used for:** Turnstiles, traffic lights and vending machines are exactly such machines: a few states, and each event moves to the next one.
**See:** #dfa

## level: predict-red-sky
**During:** Running a DFA by hand: start in q₀ and apply δ once per symbol. This is the **extended transition function** δ\*(q₀, w).
**After:** You computed δ\* by hand. Each word has exactly one run, so its answer is never in doubt. On this map the run ends where the last symbol sends it, so L(M) = {w : w ends with r}.
**Used for:** Computers run patterns exactly like this, one table lookup per character, which is why text search and input checks are so fast.
**See:** #dfa

## level: empty-voyage
**During:** The **empty word** ε has no symbols, so the run never moves: δ\*(q₀, ε) = q₀.
**After:** δ\*(q₀, ε) = q₀, so **ε ∈ L(M) exactly when q₀ ∈ F**: the empty voyage wins exactly when the starting island has treasure.
**Used for:** Is an empty input valid? An empty password, an empty form field, an empty file: every input check has to answer this, and the start state decides.
**See:** #dfa

## level: twin-lagoons
**During:** Each state **represents** something about the word read so far: all a DFA knows about the input is which state it is in.
**After:** These two states represent whether #r(w) is even or odd. The start state is accepting, so **ε ∈ L** and the shortest accepted word has length 0. Naming each state by what it represents is how DFAs are designed, in the next chapter.
**Used for:** Parity checks, counting mod 2, are how computers detect a flipped bit in memory and in network messages.
**See:** #words

## level: lost-lesson
**During:** **Partial DFAs**: when δ(q, σ) is missing, the run stops and the word is rejected. A word can now be accepted, rejected in a non-accepting state, or rejected because a transition is missing.
**After:** A partial DFA rejects as soon as the run falls off the map. A DFA with a transition for every state and every symbol is **complete**.
**Used for:** Drawings of protocols and input formats usually leave out the "error" arrows: every unexpected input simply fails.
**See:** #dfa

## level: predict-straits
**During:** Running a **partial DFA**: when a transition is missing, the run stops and the word is rejected.
**After:** Two of the three endings are rejections. In a complete DFA, "lost at sea" becomes "stranded in the sink", so a DFA really has only two answers: accept or reject.
**Used for:** Parsers that stop at the first unexpected character work like a partial DFA.
**See:** #dfa

## level: sink
**During:** You are turning a **partial DFA** into a **complete** one: a new **sink** state, not accepting, with a loop for every symbol, catches every missing transition.
**After:** Every partial DFA has a complete DFA with the same language and at most one more state: the sink. A word that fell off before now falls into the sink and stays there, still rejected.
**Used for:** Real programs need an answer for every input. The sink is the "error" state that a parser enters on unexpected input and never leaves.
**See:** #dfa

## level: captains-table
**During:** You are writing the map as a 5-tuple M = (Q, Σ, δ, q₀, F): the states Q, the alphabet Σ, the start q₀, the accepting states F, and δ as a table with one row per state and one column per symbol.
**After:** The table is the whole machine: the drawing and the 5-tuple say exactly the same thing. In a partial DFA some cells of δ are empty (—).
**Used for:** Programs store automata exactly as such tables: running one is a table lookup per character.
**See:** #dfa

## level: table-draw
**During:** The table gives δ(q, σ) for every state q and symbol σ. Each row becomes an island, and each cell becomes a route.
**After:** This machine counts blues mod 3 and accepts when the count is 1: q₀, q₁ and q₂ represent #b(w) mod 3. Reading what a table *does* is easier once it is drawn.
**Used for:** Tools that generate automata (lexers, regex engines) print tables; drawing them is how you debug them.
**See:** #dfa

## level: what-map-wants
**During:** You are finding the **language** of a DFA, L(M) = {w : δ\*(q₀, w) ∈ F}, first word by word, then as a sentence.
**After:** L(M) = {ε} ∪ {w : w ends with r}. A description must match exactly: the empty word is easy to forget, and here it is in the language because q₀ ∈ F.
**Used for:** Reading someone else's automaton or pattern and saying what it really accepts is how bugs in input checks are found.
**See:** #dfa

## level: narrow-straits
**During:** Here some islands miss a route of some color: the map is a **partial DFA**. A missing transition means the word is **rejected** ("lost at sea").
**After:** A partial DFA rejects as soon as the run falls off. Adding a **sink** state (Davy Jones' Locker) that catches every missing route makes it **complete**, with the same language. This map accepts the words (rb)(rb)…, that is rb, rbrb, rbrbrb, …
**Used for:** Drawings of protocols and input formats usually leave out the "error" arrows: every unexpected input simply fails.
**See:** #dfa

## level: two-steps
**During:** Each island represents how much of the ending **rb** the voyage has just seen: nothing, **r**, or **rb**.
**After:** This DFA recognizes "ends with rb". Its states stand for the longest end of the word so far that is a beginning of rb. The next chapter shows how to design such a machine yourself.
**Used for:** Text search finds a word in a book with exactly this kind of machine: its state represents how much of the word it has just matched.
**See:** #dfa

## chapter: drawing-charts
**Summary:** Designing a DFA means deciding **what each state represents** about the input so far. If each state's sentence is true at the start and every transition keeps it true, the DFA is correct (an **invariant** proof). Two states that represent the same thing can be merged; every regular language has one smallest DFA.
**Exam:** #design

## level: design-lesson
**During:** Designing a DFA: each **state represents** one fact about the prefix read so far, its sentence P(q). The design method turns a language into states, transitions, a start state and accepting states.
**After:** A DFA has finitely many states, so it can represent only finitely many facts about the input. Designing one means choosing those facts: just enough to decide membership, and to keep deciding as each new symbol arrives.
**Used for:** Programmers name the states of a protocol or a user interface the same way: "logged out", "logging in", "logged in".
**See:** #design

## level: memory-islands
**During:** Each state stands for one fact about the prefix read so far. You are finding the sentence P(q) of each state q.
**After:** q₀ means "#r(w) is even" and q₁ means "#r(w) is odd". Both sentences are true at the start and stay true after every symbol, so they describe the DFA exactly: it accepts the words with an even number of r's.
**Used for:** Programmers name the states of a protocol or a user interface the same way: "logged out", "logging in", "logged in".
**See:** #design

## level: chart-last-red
**During:** You are designing a DFA for L = {w : w ends with r}. Ask: what must each state represent?
**After:** Two states are enough: "the last parrot was red" (accepting) and "it wasn't" (start). Every route keeps those sentences true, so the map is correct for words of every length.
**Used for:** "Does this line end with a semicolon?" and similar checks are tiny DFAs inside every code editor.
**See:** #design

## level: equiv-lesson
**During:** **Equivalent** automata, L(M₁) = L(M₂), and **distinguishing words**: one disproves equivalence, but no number of agreeing words proves it; only an argument about every word does. Searching in order of length finds a shortest one.
**After:** "For every word" claims are disproved by a single example and never proved by examples alone. That asymmetry is the heart of testing: a test can show a bug exists, never that none exist.
**Used for:** Testing software against its specification is a search for distinguishing inputs.
**See:** #testing

## level: differ-last-red
**During:** Searching for a **distinguishing word**: a word in L(M₁) but not in L(M₂), or the other way round.
**After:** You found a distinguishing word: a word in one language and not the other. One example disproves equivalence; to *prove* equivalence you need an argument about all words.
**Used for:** Testing software against its specification is a search for distinguishing inputs.
**See:** #testing

## level: chart-rr
**During:** "Contains a pattern": each state represents how much of rr you have just seen, or that rr has already appeared.
**After:** Once rr has appeared, the word is in L whatever comes next, so that state is a **trap**: every symbol stays there. Three states recognize "contains rr".
**Used for:** Searching a text for a word works this way: once found, it stays found.
**See:** #design

## level: chart-ends-rb
**During:** "Ends with a pattern": each state represents the longest end of the prefix that is a beginning of rb: nothing, r, or rb.
**After:** From rb, reading r goes to the state "r", not to the start: the new r may begin a new rb. Unlike "contains", "ends with" has no trap: the treasure can be lost again.
**Used for:** Checking a file name's ending (.txt, .jpg) is an "ends with" DFA.
**See:** #design

## level: chart-owe-blue
**During:** A **sink**: a non-accepting state that every symbol keeps you in, for words that can never be accepted again.
**After:** Three states: "ok" (start, accepting), "owe a b", and the sink. A word that ends in r still owes a b, so "owe a b" is not accepting.
**Used for:** Input checks that reject at the first bad character, such as a field that allows only some letter pairs, have such a sink.
**See:** #design

## level: prove-it
**During:** An **invariant proof**: for every arrow δ(q, σ) = p, if P(q) is true of a prefix u, then P(p) must be true of uσ. One arrow here fails that test.
**After:** One broken arrow is enough to make the DFA wrong: rbr is accepted without containing rr. Checking every arrow once proves the DFA right for words of every length, by induction on the length.
**Used for:** Engineers check hardware and protocol designs this way (model checking): state a property and verify that every transition keeps it.
**See:** #design

## level: chart-remainders
**During:** Read the word as a binary number n. Reading a digit c turns n into 2n + c, so the remainder r of n mod 3 becomes (2r + c) mod 3.
**After:** Three states decide divisibility by 3 for numbers of any length, without ever storing the number. The same works for any divisor k, with k states.
**Used for:** Checksums and validation circuits compute remainders this way, one digit at a time.
**See:** #design

## level: chart-captains-log
**During:** The log is a list of words in L and words not in L. Your DFA must agree with every entry.
**After:** You designed a DFA from examples. Many languages agree with a finite log; you chose a simple one, (rb)(rb)…, and the smallest map for it.
**Used for:** Learning a machine from examples is a real research area: it is used to reverse-engineer protocols and hardware.
**See:** #design

## level: differ-lagoons
**During:** **Equivalence** is about languages, not drawings: maps that look alike can differ, and maps that look different can be equivalent.
**After:** The first pair looks alike but differs ("even number of reds" vs "even length", told apart by `b`). The second pair looks different, yet no voyage tells it apart: both accept "ends with r". Trying voyages can never show that; chapter 6 shows how to prove it.
**Used for:** Two programs that pass the same tests can still differ; a distinguishing input is the bug report.
**See:** #testing

## level: chart-three-lagoons
**During:** Counting mod 3: each state represents #r(w) mod 3.
**After:** Three states count reds mod 3 for words of any length. Blue keeps the count, red moves it one step around the cycle.
**Used for:** The same idea checks whether a long binary number is divisible by 3, reading one digit at a time.
**See:** #design

## chapter: cloning-machine
**Summary:** A map with clones is an **NFA** (nondeterministic finite automaton): an island may have several routes of one color, or none. The fleet of clones is the **set of states** the NFA could be in, and the word is accepted if any of them is accepting. Sea currents are **ε-transitions**, taken without reading a symbol.
**Exam:** #nfa

## level: clones-lesson
**During:** An **NFA** (nondeterministic finite automaton): a state may have several transitions on one symbol, or none. A run is a **set of states**, and a word is accepted if **some** state of the final set is accepting.
**After:** Nondeterminism means many runs at once. The NFA accepts when at least one of them ends in an accepting state; the others don't matter.
**Used for:** Regular expression engines build NFAs like this first, because they are small and easy to construct.
**See:** #nfa

## level: cloning-machine
**During:** Running an **NFA**: the fleet follows every path at once, and the word is accepted if some clone ends in an accepting state.
**After:** This NFA accepts exactly the words whose **third symbol from the end is r**: it guesses which red is third from the end, and the fleet tries every guess at once. A one-ship map (a DFA) for the same language needs 8 states, one for each possible last three symbols, while this NFA needs 4 and is much easier to design. That is why NFAs are used; the next chapter shows that every NFA has an equivalent DFA.
**Used for:** Regular expression engines build NFAs like this first, because they are small and easy to construct.
**See:** #nfa

## level: predict-clones
**During:** The fleet is a **set of states**. After each parrot, every clone moves along every route of that color, and clones on the same island merge.
**After:** You computed the set-of-states run of an NFA. It never guesses: after each prefix, the set is exactly the states some path can reach. Accept if the final set contains an accepting state.
**Used for:** Search tools like grep simulate NFAs this way, keeping the set of active states.
**See:** #nfa

## level: clones-sink
**During:** A **partial NFA**: like a partial DFA, some states have no transition on some symbol, and a path with no transition dies. When every path has died, the set of states is **∅**, and an NFA accepts only if some state of the final set is accepting.
**After:** Once the set is ∅ it stays ∅, whatever comes next, and the word is rejected. A partial NFA is equivalent to a complete one: add a sink, a non-accepting state that every symbol keeps you in, and send every missing transition there.
**Used for:** A pattern matcher stops early when no partial match is left alive.
**See:** #nfa

## level: currents-lesson
**During:** An **ε-transition** is taken without reading a symbol, at once, while the run also stays where it was. The **ε-closure** adds every state that ε-transitions reach, chains included, from the very start.
**After:** ε ∈ L(M) exactly when the ε-closure of the start state contains an accepting state: here two ε-transitions in a row reach it.
**Used for:** ε-transitions are how machines are built from smaller machines, as in section 9 of the notes.
**See:** #nfa

## level: sea-currents
**During:** A sea current is an **ε-transition**: the NFA may take it without reading any symbol.
**After:** ε-transitions let a machine choose between parts without reading anything. This map accepts r followed by only b's, or r followed by only g's: rb\* ∪ rg\*.
**Used for:** ε-transitions are how machines are built from smaller machines, as in section 9 of the notes.
**See:** #nfa

## level: predict-currents
**During:** After each move, follow every current from every clone: that is the **ε-closure** E(S) of the set.
**After:** The ε-closure is part of every step of an NFA run: move on the symbol, then close under ε. If the set becomes ∅, every path has died and the word is rejected.
**Used for:** The ε-closure is computed in every regex engine and in every compiler's lexer generator.
**See:** #nfa

## level: chart-cloning
**During:** You may use nondeterminism: let the NFA guess which red is second from the end.
**After:** Three islands with clones, where a DFA needs four. Nondeterminism lets a machine guess, which often makes it much smaller and easier to design.
**Used for:** Describing a pattern "loosely" as an NFA, and letting the computer handle the guessing, is how pattern tools are built.
**See:** #nfa

## level: differ-shortest
**During:** Search in **shortlex order**: ε, then the words of length 1, then length 2, … The first word on which the maps disagree is a *shortest* distinguishing word.
**After:** These maps agree on every word of length at most 3; the first difference is `rbrb`. Testing a few short words would have missed it. For DFAs with n₁ and n₂ states, a difference, if there is one, shows up on a word shorter than n₁·n₂, so the search always ends.
**Used for:** Equivalence checkers report a shortest counterexample, because a short failing input is the easiest bug report to read.
**See:** #testing

## level: fix-map
**During:** Debugging a DFA: first find a word on which the DFA and the specification disagree, then find the transition responsible.
**After:** On `rrb` the broken map left the accepting state after rr had appeared. The fix makes that state a **trap**. The check compares your map with the rule on all words, not just on the ones you tried.
**Used for:** This is the debug cycle of all software: a failing test, then the fix, then the tests again.
**See:** #testing

## level: differ-tests
**During:** A **test suite** is a set of words. A broken DFA is caught when it disagrees with the specification on at least one of them.
**After:** A few well-chosen short words caught all five mistakes. But passing a test suite shows only that these bugs are absent: a test can show a bug exists, never that none exist.
**Used for:** Test suites for parsers and input validators are chosen this way: one test for each likely mistake.
**See:** #testing

## level: differ-clones
**During:** NFAs are tested like DFAs: find a word that one accepts and the other rejects.
**After:** Removing one transition from an NFA can remove many words from its language. The distinguishing word shows one of them.
**Used for:** Model checkers compare a design with its specification by searching for exactly such a word.
**See:** #testing #nfa

## chapter: gluing-maps
**Summary:** With **ε-transitions**, NFAs are easy to combine: a new start state with ε-arrows gives the **union**, ε-arrows from the accepting states of N₁ to the start of N₂ give the **concatenation**, and ε-arrows back to the start (plus a new accepting start) give the **star**. So the regular languages are closed under all the operations on languages.
**Exam:** #closure2

## level: glue-lesson
**During:** Combining NFAs with **ε-transitions**: an ε-arrow from the accepting states of N₁ to the start state of N₂ (which stop being accepting) gives the **concatenation**. The construction uses only start and accepting states, so it works for **any** NFAs.
**After:** L(N) = L(N₁)L(N₂) for any N₁ and N₂: the construction treats each machine as a black box. Such constructions prove **closure**: the regular languages are closed under union, concatenation and star.
**Used for:** Building big patterns from small ones without opening them up: regex engines compile each part of a pattern separately and glue the parts together.
**See:** #closure2

## level: glue-either
**During:** **Union** with ε-transitions: a new start state with ε-arrows to the start states of N₁ and N₂.
**After:** L(N) = L(N₁) ∪ L(N₂): the NFA guesses, before reading anything, which machine the word belongs to. It needs one new state, while the product construction needs |Q₁|·|Q₂| states.
**Used for:** Lexers join one automaton per kind of token this way, then convert the whole NFA to one DFA.
**See:** #closure2

## level: glue-concat
**During:** **Concatenation**: ε-arrows from the accepting states of N₁ to the start of N₂, and N₁'s states stop being accepting.
**After:** L(N) = L(N₁)L(N₂). The NFA guesses where the first word ends and the second begins; a DFA would have to keep every possible split in mind.
**Used for:** Patterns written one after another, like a date followed by a time, are concatenated this way inside regex engines.
**See:** #closure2

## level: glue-star
**During:** **Star**: a new start state that is accepting (for ε), an ε-arrow to N's start, and ε-arrows from N's accepting states back to N's start.
**After:** L(N) = L(N₁)\*. Making the old start accepting instead would be wrong: here it would accept r, which is not in L\*. So the regular languages are closed under concatenation and star.
**Used for:** Every \* and + in a regex is built this way in Thompson's construction.
**See:** #closure2

## level: prove-concat
**During:** Why the **concatenation** construction is right: cut a path of N at its ε-arrow into runs of N₁ and N₂ (⊆), and join two runs with the ε-arrow into a path of N (⊇).
**After:** L(N) = L(N₁)L(N₂), so the regular languages are **closed under concatenation**; the same cutting proves star. With the product of chapter 6, they are closed under all the operations of section 2.
**Used for:** Proving a construction right in both directions is how every compiler step that turns one machine into another is checked.
**See:** #closure2

## level: glue-shipwright
**During:** Copy the NFAs for L, K and M in, then build an NFA for (L ∪ K)\*M from the inside out: union, then star, then concatenation.
**After:** Each operator of the expression became one construction step. Doing this for any expression is **Thompson's construction**, one direction of Kleene's theorem.
**Used for:** grep, lexer generators and many regex libraries compile patterns exactly like this.
**See:** #closure2

## level: mirror-map
**During:** **Reversal**: from an automaton for L, an NFA for Lᴿ = {wᴿ : w ∈ L}: turn every arrow around, make the old start accepting, and add a new start with ε-arrows to the old accepting states.
**After:** A path of the new NFA on wᴿ is a path of the old automaton on w, read backwards. So the regular languages are also **closed under reversal**, a closure property the main track doesn't need.
**Used for:** Searching text backwards, and checking which suffixes a pattern can end with.
**See:** #closure2

## chapter: parrot-code
**Summary:** Parrot code is **regular expressions**: concatenation (rb), union (r∪b) and the star (r\*), plus ε and ∅. **Kleene's theorem**: every finite automaton has a regular expression for its language, and every regular expression has an automaton. ∩ and ᶜ add **no power**: by closure (section 6) a code with them still has an automaton, and by Kleene's theorem that automaton has a code without them.
**Exam:** #regex

## level: code-lesson
**During:** **Regular expressions**: concatenation (rb), union (r∪b) and the **Kleene star** (r\*: zero or more times), with brackets, ε, R⁺ (one or more) and R? (zero or one).
**After:** (r∪b)(r∪b) describes the words of length 2, and (r∪b)\* describes Σ\*, ε included: the star allows zero repetitions.
**Used for:** Search patterns in editors, grep and programming languages are regular expressions with extra shorthands.
**See:** #regex

## level: code-read
**During:** A regular expression R describes a language L(R). Sorting words is checking w ∈ L(R).
**After:** r(r∪b)\* = "starts with r", (r∪b)\*b = "ends with b", b\*rb\* = "exactly one r". Reading an expression means reading its parts left to right.
**Used for:** Reading someone else's regex before trusting it, for example in a validation rule.
**See:** #regex

## level: code-concat
**During:** The three operations of regular expressions: **concatenation** (rb), **union** (R∪S) and the **star** (R\*, zero or more times, so ε ∈ L(R\*)).
**After:** L(rb) = {rb}, L(rb∪g) = {rb, g}, L(b\*r) = {r, br, bbr, …}. Each operation of expressions matches the same operation on languages: L(RS) = L(R)L(S), L(R∪S) = L(R) ∪ L(S), L(R\*) = L(R)\*.
**Used for:** Fixed strings, alternatives like `(jpg|png)` and repeats like `\d*` are the everyday parts of regexes.
**See:** #regex

## level: code-union
**During:** **Union**, R∪S, means a word of R *or* a word of S.
**After:** L(rb∪g) = {rb, g}. Union of expressions is union of languages: L(R∪S) = L(R) ∪ L(S).
**Used for:** Alternatives like `(jpg|png|gif)` in file filters are unions.
**See:** #regex

## level: code-precedence
**During:** **Precedence**: the star binds tightest, then concatenation, then ∪. Brackets override it.
**After:** rb\* = r(b\*), but (rb)\* repeats the pair; r∪bg = r∪(bg), but (r∪b)g = {rg, bg}. The same rule as in arithmetic: powers, then products, then sums.
**Used for:** A missing bracket in a regex is a classic bug: `^a|b$` is not `^(a|b)$`.
**See:** #regex

## level: code-star
**During:** The **star**, R\*, means zero or more words of R, one after another. Zero is allowed, so ε ∈ L(R\*).
**After:** b\*r describes any number of b's, then one r. A loop on a state is a star in the expression.
**Used for:** `\d*` ("any number of digits") in input validation is a star.
**See:** #regex

## level: code-to-chart
**During:** Turning a regular expression into an automaton: one direction of **Kleene's theorem**.
**After:** Every regular expression has an automaton. Here the star became a loop and the union became two routes of different colors from the same island.
**Used for:** Every regex engine turns the pattern you type into an automaton before searching.
**See:** #regex

## level: code-lagoons
**During:** Turning an automaton into a regular expression by state elimination: the other direction of Kleene's theorem.
**After:** A winning voyage is a sequence of trips from the even state back to it: b, or a visit to the odd state, rb\*r. So the expression is (b∪rb\*r)\*: "an even number of reds". The end of the chapter shows a method that works for every automaton.
**Used for:** Converting machines to expressions is how tools explain, in one line, what a state machine accepts.
**See:** #regex

## level: code-no-rr
**During:** Complement in an expression: Rᶜ describes every word not in L(R).
**After:** ((r∪b)\*rr(r∪b)\*)ᶜ: describing the losers and taking the complement is often easier. Without ᶜ, the same language is (b∪rb)\*(ε∪r). Adding ∩ and ᶜ gives expressions no extra power, because regular languages are closed under both.
**Used for:** Rules often say what must not appear, like a password with no repeated symbol. ᶜ writes that directly, and a tool turns it into a map with the complement construction.
**See:** #regex

## level: code-maps
**During:** A **code map** (generalized NFA) has transitions labeled by regular expressions. **Replacing** a state q (not the start, not accepting) gives each pair p, s the transition R₁R₂\*R₃ ∪ R₄: in, loop any number of times, out, joined with the old transition.
**After:** **Lemma:** replacing a state keeps the language, because every visit to q is one stretch in, loops, out, and the new transition describes exactly those stretches.
**Used for:** Tools that explain what a state machine accepts, in one expression, work this way.
**See:** #regex

## level: kleene-lesson
**During:** **Kleene's theorem**, both directions: code → map by induction on the expression (Thompson's construction); map → code by replacing states one at a time; and ∩ and ᶜ add **no power**.
**After:** Finite automata (DFAs and NFAs) and regular expressions describe exactly the same languages: the **regular languages**. ∩ and ᶜ only make expressions shorter.
**Used for:** Every regex engine relies on this: patterns become automata, and automata can be explained as patterns.
**See:** #regex

## level: code-to-clones
**During:** With nondeterminism, a regular expression becomes a small NFA almost symbol by symbol.
**After:** (r∪b)\*rb needs only three islands as an NFA: a loop for (r∪b)\*, then r, then b. This is the idea of **Thompson's construction**: each part of the expression becomes a small piece of NFA.
**Used for:** Thompson's construction is used by grep and many regex libraries.
**See:** #regex

## level: code-current
**During:** A sea current at the starting island is an ε-transition: the NFA chooses between two parts before reading anything.
**After:** r\*∪bg\*: the ε-transition splits the map into two machines, and the union of their languages is the language of the map. ε-transitions are how union is built from NFAs.
**Used for:** Building a big pattern from smaller ones, joined by ε, is how lexers combine one pattern per kind of token.
**See:** #regex

## chapter: merge-islands
**Summary:** Two states are **equivalent** if no word distinguishes them: every continuation gets the same answer from both. Merging equivalent states gives the **minimal DFA**, which is unique for each regular language (the **Myhill–Nerode theorem**). One distinguishing word is enough to prove two states different.
**Exam:** #minimize

## level: merge-lesson
**During:** States p and q are **equivalent** (p ≡ q) if every word z leads both to the same answer. Equivalent states can be merged without changing the language; merging all of them gives the **minimal DFA**. One **distinguishing word** proves two states different.
**After:** B ≡ C: both accept, and every symbol sends them to the same state. A and B are distinguished by ε, because exactly one of them is accepting.
**Used for:** Shrinking state machines, from circuits to regex tables, starts with finding equivalent states.
**See:** #minimize

## level: twins
**During:** States p and q are **equivalent** (p ≡ q) if for every word z, δ\*(p, z) ∈ F exactly when δ\*(q, z) ∈ F.
**After:** ε already distinguishes an accepting state from a non-accepting one. C and D are equivalent, so one of them is not needed.
**Used for:** Finding duplicate states is the first step of shrinking any state machine, from protocol specs to UI flows.
**See:** #minimize

## level: merge-even
**During:** Two states are **equivalent** if every word leads both to the same answer. Equivalent states can be merged.
**After:** Four states counted the length mod 4, but the language only needs it mod 2. Merging equivalent states never changes the language.
**Used for:** Minimizing machines saves space in chips, compilers and regex engines.
**See:** #minimize

## level: merge-last-red
**During:** Equivalent states in the **transition table**: same acceptance, and on each symbol the same next state (or two states that are equivalent too).
**After:** Every island had a twin that represented the same thing, and their rows in the table matched. After merging, you have the minimal DFA for "ends with r": two states.
**Used for:** Because the minimal DFA is unique, minimizing two machines and comparing them checks whether they are equivalent.
**See:** #minimize

## level: merge-six
**During:** Equivalent states in a cycle: counts that agree mod 3 behave the same.
**After:** Six states counting mod 6 become three counting mod 3: the language only cares about #r(w) mod 3. Partition refinement (class notes §11) finds such merges without trying pairs.
**Used for:** Partition refinement is the standard minimization algorithm, used in hardware synthesis and verification tools.
**See:** #minimize

## level: split-groups
**During:** **Partition refinement**: start with {F, Q∖F}, and split a group whenever some symbol sends its states into different groups.
**After:** When no group splits, every group is a class of equivalent states, and the groups are the states of the **minimal DFA**.
**Used for:** Moore's and Hopcroft's algorithms minimize automata this way in compilers, regex libraries and hardware design tools.
**See:** #minimize

## level: witness-lesson
**During:** If δ\*(q₀, x) = δ\*(q₀, y), then for every z, xz ∈ L ⇔ yz ∈ L. So **pairwise distinguishable** words must reach different states, and k of them prove that every DFA for L has at least **k states**.
**After:** ε and r are distinguishable for "ends with r", so every DFA for it has at least 2 states. This is the lower-bound half of the **Myhill–Nerode theorem**.
**Used for:** Lower bounds prove that no smaller machine exists, so nobody wastes time looking for one.
**See:** #minimize

## level: witness-rb
**During:** Words x and y are **distinguishable** for L if some z puts exactly one of xz, yz in L. Distinguishable words must end in different states.
**After:** ε, r and rb are pairwise distinguishable for "ends with rb", so every DFA for it has at least 3 states. The 3-state DFA is minimal.
**Used for:** Lower bounds like this prove that a design can't be made smaller, so no one searches for one.
**See:** #minimize

## level: same-future
**During:** **L-equivalence**: x ≡_L y if no z distinguishes them (xz ∈ L ⇔ yz ∈ L). Its classes, and the DFA built from them: states [x], start [ε], δ([x], σ) = [xσ], accepting the classes of words in L.
**After:** **Myhill–Nerode**: L is regular exactly when ≡_L has finitely many classes, and then the class DFA is the minimal DFA for L, unique up to renaming.
**Used for:** Proving a DFA minimal without trying smaller ones, and proving a language is not regular by finding infinitely many classes.
**See:** #minimize

## level: witness-third
**During:** Find 2³ words, every two distinguishable, for "the third symbol from the end is r".
**After:** All 8 words of length 3 are pairwise distinguishable: if they differ at some position, an ending moves that position to third from the end. So every DFA for this language needs 8 states, and the subset construction's blow-up can't be avoided.
**Used for:** The same argument gives the 2ⁿ lower bound for "n-th symbol from the end".
**See:** #minimize

## chapter: spot-difference
**Summary:** Two automata are **equivalent** when they recognize the same language. A **distinguishing word** (a counterexample) is accepted by one and rejected by the other: one is enough to prove them different, but no number of agreeing words proves them equal.
**Exam:** #testing

## chapter: two-captains
**Summary:** The **product construction** runs two DFAs at once on **pairs** of states. Choosing which pairs accept gives the intersection (both accept) or the union (at least one accepts). Swapping accepting and non-accepting states of a **complete** DFA gives the complement. So regular languages are **closed** under ∩, ∪ and complement.
**Exam:** #closure1

## level: complement-lesson
**During:** The **complement** Lᶜ = Σ\* − L, and **closure**: if L is regular, so is Lᶜ. On a complete DFA, swap F and Q − F.
**After:** A complete DFA has exactly one run for every word, so swapping accepting and non-accepting states flips every answer: the new DFA accepts Lᶜ. Regular languages are **closed** under complement.
**Used for:** "Anything except this pattern" filters are complements.
**See:** #closure1

## level: captains-swap
**During:** The **complement** of a complete DFA: keep Q, δ and q₀, and take Q − F as the new accepting states.
**After:** Every word has exactly one run, and it ends in the same state in both maps, accepting in exactly one of them. So the new map accepts L(M)ᶜ: here, the words that do not end with rb.
**Used for:** "Anything except this pattern" filters are complements.
**See:** #closure1

## level: captains-not
**During:** Swapping F works only on a **complete** DFA. On a partial DFA, the words that fall off are rejected before and after the swap.
**After:** First add the sink, then swap: the sink becomes accepting, and every word that used to fall off is accepted. The complement of a partial DFA needs one more state.
**Used for:** Filters that must accept "anything else" have to handle every input, including the ones the original machine never expected.
**See:** #closure1

## level: product-lesson
**During:** The **product construction**: one state (p, q) for every pair of states of two complete DFAs, start (s₁, s₂), δ((p, q), σ) = (δ₁(p, σ), δ₂(q, σ)), and accepting pairs chosen for ∩ or ∪.
**After:** The product has |Q₁|·|Q₂| states; pairs that are unreachable from (s₁, s₂) can be left out without changing the language. Why it is right for every word is the next proof in the chapter.
**Used for:** Running several checks in one pass over the input, instead of reading it once per check.
**See:** #closure1

## level: pairs-sail
**During:** Running the product by hand: after a word w the pair is (δ₁\*(s₁, w), δ₂\*(s₂, w)), each half moved by its own DFA.
**After:** After any word w the pair is (δ₁\*(s₁, w), δ₂\*(s₂, w)), by induction on the length of w. This is why the product can answer questions about both machines at once.
**Used for:** Running several checks in one pass over the input, instead of reading it once per check.
**See:** #closure1

## level: captains-and
**During:** A state of the product is a **pair** (p, q): where Map 1 is, and where Map 2 is. Each parrot moves both halves.
**After:** The product DFA accepts exactly when both halves accept: L(M₁) ∩ L(M₂). Its states are at most |Q₁|·|Q₂| pairs.
**Used for:** Checking several rules at once, like a password that must satisfy every rule, is an intersection.
**See:** #closure1

## level: captains-or
**During:** The same product of pairs, with a different choice of accepting states: pairs where **at least one** half accepts.
**After:** The product with F = (F₁ × Q₂) ∪ (Q₁ × F₂) accepts L(M₁) ∪ L(M₂). Same pairs, same routes; only the treasure changed.
**Used for:** Combining alternatives, "this format or that format", is a union.
**See:** #closure1

## level: prove-product
**During:** Why the product construction is right for every word: **δ\*((s₁, s₂), w) = (δ₁\*(s₁, w), δ₂\*(s₂, w))**, by induction on the length of w.
**After:** The product ends after w on the pair of states where M₁ and M₂ end, so with F = F₁ × F₂ it accepts exactly L(M₁) ∩ L(M₂). Other choices of F give ∪ and \. Regular languages are **closed** under intersection, union and difference.
**Used for:** Closure lets you build a machine for a combined condition from machines for its parts, and it is a tool for proving that a language is not regular (chapter 12).
**See:** #closure1

## level: pairs-same
**During:** Proving **equivalence** with the product: M₁ and M₂ are equivalent exactly when no **reachable** pair is accepting in one half only, that is, when L(M₁) △ L(M₂) = ∅.
**After:** In the first round, rrrr reached (even reds, 4 or more reds), accepting in one map only: a distinguishing word that no voyage of length 3 or less could give. In the second round every reachable pair agrees, and there are finitely many pairs, so the maps are equivalent. A computer checks equivalence the same way, with a graph search.
**Used for:** Verifying that an optimized circuit or a refactored state machine still does exactly what the original did.
**See:** #closure1

## level: words-count
**During:** Counting the words of each length in a language, and finding the rule that gives the next count from the earlier ones.
**After:** count(n) = count(n − 1) + count(n − 2): 1, 2, 3, 5, 8, 13, … (the Fibonacci numbers). Equivalently, these are the words that start with r and never have bb.
**Used for:** Counting the words of each length is how coding theory measures how much a set of messages can carry.
**See:** #words

## level: long-haul
**During:** Where a DFA's run ends on a very long word. Going once around a cycle of k states brings the run back to the same state.
**After:** r¹⁰⁰ ends on E, (rb)⁵⁰ on A and r⁹⁹b on C. A DFA run on a long word is predictable from its cycles.
**Used for:** Predicting a long run of a machine without simulating every step is how model checkers handle long executions.
**See:** #dfa

## level: rules-voyage
**During:** Finding a word that meets several conditions at once: a length, a pattern it must avoid, and acceptance by a DFA.
**After:** A word with n letters and k b's ends n + k states after the start, counting around the ring of 5. So a word of length 9 is accepted exactly when it has 4 or 9 b's. Without bb, that means exactly 4 b's: 15 words.
**Used for:** Finding an input that meets several conditions at once is what test generators do.
**See:** #dfa

## level: chart-apart
**During:** Choosing what each state represents when the rule is about every point of the word, not only its end.
**After:** Six states: five accepting counter states and one rejecting sink. The language is closed under prefixes: once a word breaks the rule, every longer word breaks it too.
**Used for:** Checking that a buffer never gets too full or too empty is a bounded counter like this one.
**See:** #design

## level: differ-deep
**During:** The shortest distinguishing word must reach the different transition, then lead the two runs to different results.
**After:** bb reaches Q6, b uses the different transition, and rrb brings exactly one run to an accepting state: bbbrrb, 6 letters. No shorter word distinguishes the two DFAs.
**Used for:** A bug deep inside a program shows up only on inputs that reach it, which is why testing by short inputs alone can miss it.
**See:** #testing

## level: differ-twins
**During:** **Equivalence** is about languages, not drawings: different-looking DFAs can be equivalent, and identical-looking ones can differ.
**After:** "Even number of b's" in 2 states or 4, and "contains rr" in 3 states or 4, are equivalent pairs. The two "ends with rb" maps differ on rbb.
**Used for:** Refactoring changes how a program looks while keeping what it does; a test that tells the old and new apart is a bug report.
**See:** #testing

## level: captains-minus
**During:** The product construction with the accepting pairs for the **difference** L₁ \ L₂: the first half accepts and the second doesn't.
**After:** Two pairs, (H, E) and (C, E), behave the same here, so the smallest map has 3 islands: the product is a recipe, and a map built from it can sometimes be made smaller (chapter 11).
**Used for:** "Allowed but not blocked" filters are differences.
**See:** #closure1

## level: captains-xor
**During:** The product construction with the accepting pairs for the **symmetric difference** L₁ △ L₂: exactly one half accepts.
**After:** L(M₁) △ L(M₂) is empty exactly when M₁ and M₂ are equivalent. So a search of the product for a reachable pair with treasure on one half only decides equivalence, and a shortest path to one is a shortest distinguishing word.
**Used for:** Checking that a new version of a state machine accepts exactly what the old one did.
**See:** #closure1

## level: chart-fourth
**During:** An NFA can guess which red is the 4th from the end, then check that exactly 3 more letters follow.
**After:** Five states are enough for the NFA. Any DFA for this language needs 16 states: it must remember the last 4 letters.
**Used for:** Patterns that look back a fixed distance are why search tools keep NFAs instead of building the full DFA.
**See:** #nfa

## level: chart-echo
**During:** An NFA can guess the position i where the echo starts, and remember the letter it read there for 3 more steps.
**After:** Eight states: one waiting state, a path of three states for each letter, and an accepting state. The smallest DFA needs 16, because it must remember the last 3 letters and whether an echo was already seen.
**Used for:** Guessing one position and checking it is the typical use of nondeterminism in pattern matching.
**See:** #nfa

## level: match-pairs
**During:** Equivalent automata: an NFA and a DFA that accept the same language. Reading what language each one accepts is how you pair them up.
**After:** N1 ↔ D3 (ends with rb), N2 ↔ D1 (contains rb), N3 ↔ D4 (starts with r and ends with b), N4 ↔ D2 (second-to-last letter is r). DFAs with the same number of states can still accept different languages.
**Used for:** Checking that an optimized machine still accepts the same inputs as the original is equivalence checking.
**See:** #subset

## level: explode-count
**During:** The number of DFA states the subset construction produces is the number of reachable subsets of NFA states, which can be anywhere from 1 to 2ⁿ.
**After:** 3 for "ends with rb", 5 for two counters of 2, m · k + 1 for counters of m and k, and 2⁴ = 16 for "the 4th letter from the end is r". Some NFAs explode, others don't.
**Used for:** Tools that convert NFAs to DFAs only build the reachable subsets, which is usually far fewer than 2ⁿ.
**See:** #subset

## level: one-ship-big
**During:** The subset construction on an NFA with ε-transitions: each DFA state is a set of NFA states, closed under ε-transitions.
**After:** The construction reaches 6 subsets. A DFA with only 4 states also accepts this language: the subset construction gives a correct DFA, not always the smallest one.
**Used for:** This is how regular expressions with alternatives are compiled into fast one-pass matchers.
**See:** #subset

## level: code-to-chart-2
**During:** Reading a regular expression with nested stars: (rb\*r ∪ bb)\* is any sequence of the pieces rb\*r and bb.
**After:** Three states: the start (accepting), one inside a red pair, and one after a single b. The DFA is partial: a lone b followed by r is rejected.
**Used for:** Reading a pattern correctly before turning it into a matcher is how bugs in search patterns are avoided.
**See:** #regex

## level: code-even-even
**During:** Writing a regular expression without ∩ and ᶜ, for a language that is the intersection of two simple ones, by replacing states.
**After:** (rr ∪ bb ∪ (rb ∪ br)(rr ∪ bb)\*(rb ∪ br))\*. With ∩ it is one line; without it, the expression comes from replacing the odd-odd state and thinking in pairs of letters.
**Used for:** Many regex tools have no intersection or complement, so such expressions must be written by hand.
**See:** #regex

## level: code-tangle
**During:** A DFA can look complicated and still accept a simple language. Finding what each state means gives a short expression.
**After:** The map is the DFA for "ends with rbr": (r∪b)\*rbr. Each state records how much of rbr the last letters match.
**Used for:** Text search tools build exactly this kind of DFA for a fixed pattern.
**See:** #regex

## level: reg-tricky
**During:** Deciding regularity needs care: a limit, a negation or an unusual count can change the answer.
**After:** {rⁿbⁿ : n ≤ 100} is finite, so regular. {rⁿbᵐ : n ≠ m} is not regular: rⁱ and rʲ are told apart by bⁱ. "As many rb as br" is regular: it means the word starts and ends with the same letter.
**Used for:** Knowing which checks a finite-state tool can do, and which need a counter, is a daily question in parsing and validation.
**See:** #limits

## chapter: one-ship
**Summary:** The **subset construction** turns an NFA into a DFA: each DFA state is a **set** of NFA states, and a set is accepting if it contains an accepting state. So NFAs recognize exactly the regular languages, but the DFA can need up to 2ⁿ states for an NFA with n.
**Exam:** #subset

## level: one-ship-lesson
**During:** The **subset construction**: a DFA whose states are **sets** of NFA states, with a transition from each set to the set the NFA's states move to, and a set accepting if it contains an accepting state. Define the construction for **every** NFA (start E({q₀}), routes E(⋃ δ(q, σ))), then prove L(D) = L(N) by **induction** on |w|, building on the chapter 7 proof about the fleet.
**After:** After every word w, the DFA is in exactly the set of states the NFA can be in after w, so the DFA accepts w exactly when the NFA does: L(D) = L(N). Every NFA has an equivalent DFA, so NFAs recognize exactly the regular languages.
**Used for:** Simulating one kind of machine with another is how CS shows that two models have the same power. Section 10 uses the same method to show that regular expressions describe exactly the regular languages.
**See:** #subset

## level: one-ship-bet
**During:** Applying the **subset construction**: start from the start set, follow each symbol from each set, and add only the **reachable** sets.
**After:** The DFA has 4 states: the reachable sets. Sets that no word reaches, like {B}, never affect a run, so they are left out. The DFA accepts the same language as the NFA.
**Used for:** Regex engines and lexer generators convert NFAs to DFAs this way, often one set at a time as needed.
**See:** #subset

## level: one-ship-current
**During:** With ε-transitions, each set must include where the currents lead: its **ε-closure**.
**After:** The start set is E({q₀}), and every step takes the ε-closure. Without it, the DFA would miss states the NFA can be in.
**Used for:** Every NFA built by Thompson's construction has ε-transitions, so this step is always part of the conversion.
**See:** #subset

## level: one-ship-explode
**During:** The NFA for "the third symbol from the end is r" has 4 states. Its subset construction reaches **every** set that contains q₀ and could still matter: 2³ = 8 of them.
**After:** 4 NFA states became 8 DFA states. For "the n-th symbol from the end is r" the NFA has n+1 states and the DFA 2ⁿ: guessing never adds power, but it can save exponentially many states.
**Used for:** This blow-up is why regex engines often build DFA states lazily, only for the sets a real input reaches.
**See:** #subset

## chapter: impossible-treasure
**Summary:** Not every language is regular. A DFA has finitely many states, and two words that reach the same state can't be distinguished. So a language with **infinitely many pairwise distinguishable words** is not regular: {rⁿbⁿ} and "as many r's as b's" are examples (the **pigeonhole principle**). The **pumping lemma** turns the same idea into a general tool, used through classic exercises.
**Exam:** #limits #next

## level: same-island-lesson
**During:** Two words that reach the same state of a DFA get the same answer after every suffix, so a DFA with n states sorts all words into at most n classes.
**After:** For every DFA, wz and w′z are both accepted or both rejected when w and w′ reach the same state. Words that are distinguishable must reach different states.
**Used for:** This is the idea behind every lower bound on the size of an automaton, and behind every proof that a language is not regular.
**See:** #limits

## level: hoard-small
**During:** This language is **finite**: just ε, rb and br.
**After:** Every finite language is regular: list its words with ∪. Non-regular languages must be infinite.
**Used for:** Fixed keyword lists, like the reserved words of a programming language, are finite languages, and lexers recognize them with DFAs.
**See:** #limits

## level: separate-anbn
**During:** For L = {rⁿbⁿ}, find a suffix z that distinguishes rⁱ from rʲ: first with numbers, then for any i ≠ j.
**After:** z = bⁱ works for every i ≠ j, so r⁰, r¹, r², … are **infinitely many pairwise distinguishable words**.
**Used for:** This is the cleanest way to prove that a language is not regular.
**See:** #limits

## level: runs-out
**During:** Prove that {rⁿbⁿ} is not regular: in a DFA with 3 states, then with n states, two of r⁰, …, rⁿ reach the same state (the **pigeonhole principle**).
**After:** Then rⁱbⁱ and rʲbⁱ get the same answer, but only one is in L. No DFA of any size recognizes L, and the same proof works for {w : #r(w) = #b(w)}.
**Used for:** This is why matching brackets and nested tags can't be checked with a regular expression, and why parsers use a stack.
**See:** #limits

## level: pump-lesson
**During:** The **pumping lemma**, stated first: every regular L has a pumping length p, and every w ∈ L with |w| ≥ p splits as w = xyz with |xy| ≤ p, |y| ≥ 1 and xyⁱz ∈ L for every i ≥ 0. Its proof: in a DFA with p states, a long accepted word repeats a state within its first p symbols.
**After:** To prove that L is not regular, choose w ∈ L with |w| ≥ p, and for **every** allowed split find an i with xyⁱz ∉ L. Failing to find one proves nothing.
**Used for:** The pumping lemma is the standard textbook tool for proofs of non-regularity.
**See:** #limits

## level: pump-anbn
**During:** A classic exercise: prove with the pumping lemma that {rⁿbⁿ} is not regular, first with p = 3, then for any p.
**After:** With w = rᵖbᵖ, every allowed y is rᵐ (1 ≤ m ≤ p), and xy²z = rᵖ⁺ᵐbᵖ ∉ L.
**Used for:** It is the model for most pumping proofs: choose w so that y is forced into one block.
**See:** #limits

## level: pump-more-reds
**During:** A classic exercise: {rⁱbʲ : i > j} is not regular. Here pumping up doesn't help: pump down (i = 0).
**After:** With w = rᵖ⁺¹bᵖ, xz = rᵖ⁺¹⁻ᵐbᵖ has at most as many r's as b's.
**Used for:** Choosing w at the edge of the language, so that one step breaks it, is the key skill in pumping proofs.
**See:** #limits

## level: pump-squares
**During:** A classic exercise: {r^(n²) : n ≥ 0} is not regular.
**After:** With w = r^(p²), xy²z has p² + m symbols, strictly between p² and (p+1)², so it is not a square.
**Used for:** A language over one letter is regular exactly when its lengths are eventually periodic; squares grow too fast.
**See:** #limits

## level: pump-ww
**During:** A classic exercise: {ww : w ∈ {r, b}\*} is not regular.
**After:** With w = rᵖbrᵖb, y lies in the first block of r's, and xy²z = rᵖ⁺ᵐbrᵖb is not of the form ww.
**Used for:** Copying (ww) needs unbounded memory: even context-free grammars can't describe it.
**See:** #limits

## level: hoard-endless
**During:** Can any finite automaton accept exactly the words with #r(w) = #b(w)?
**After:** No. With k states, two of r⁰, r¹, …, rᵏ end on the same island (pigeonhole). Then the same blues give the same answer, but one of the two voyages should win and the other should not. The language is **not regular**.
**Used for:** This is why matching brackets and nested tags can't be checked with a regular expression, and why parsers use a stack.
**See:** #limits

## level: duel-anbn
**During:** The **pumping lemma** as a game: the opponent picks p, you pick w ∈ L with |w| ≥ p, the opponent splits w = xyz with |xy| ≤ p and |y| ≥ 1, you pick i. You win if xyⁱz ∉ L.
**After:** For rᵖbᵖ, y is only reds, so xy⁰z or xy²z has the wrong count. A winning strategy for you proves that L is not regular.
**Used for:** The pumping lemma is the standard textbook tool for proofs of non-regularity.
**See:** #limits

## level: duel-sigma
**During:** The same game on Σ\* = (r∪b)\*.
**After:** Every word is in Σ\*, so you can't win, and Σ\* is regular. Losing the duel proves nothing: some non-regular languages also pass the pumping lemma.
**Used for:** Knowing the limits of a proof method keeps you from "proving" false things.
**See:** #limits

## level: map-can-tell
**During:** **Finite languages are regular** (a union of words). In a DFA with n states, a nonempty language has a word shorter than n, and a word of length ≥ n means the language is **infinite** (pumping).
**After:** So "is L(M) empty?" and "is L(M) infinite?" are answered by trying finitely many words: finite automata are machines whose questions can be decided.
**Used for:** Checking that a filter can never match, or can match endlessly many inputs, before running it.
**See:** #limits

## level: closure-trick
**During:** The **closure trick**: if R is regular and L ∩ R is not, then L is not regular, because regular languages are closed under ∩.
**After:** {w : #r = #b} ∩ r\*b\* = rⁿbⁿ, so {w : #r = #b} is not regular, with no new pumping. Complement works the same way.
**Used for:** Reducing a new impossibility to a known one is how most impossibility proofs in CS are written.
**See:** #limits

## level: reg-or-not
**During:** Decide whether each language is regular, then prove it: a regular expression, or infinitely many pairwise distinguishable words, given with variables (rⁱ, rʲ and a suffix).
**After:** #r = #b and palindromes are not regular; "even reds and ends with b" and r\*b\* are. Regular means a fixed, finite memory is enough.
**Used for:** Deciding whether a pattern can be checked with a regex, or needs a parser.
**See:** #limits

## level: any-treasure
**During:** The **emptiness problem**: is L(M) = ∅? It holds exactly when no accepting state is reachable from q₀.
**After:** A graph search from q₀ answers it. Emptiness, and with it equivalence (is L(M₁) △ L(M₂) empty?), are decidable for finite automata.
**Used for:** Model checkers ask "can the bad state ever be reached?": emptiness of an automaton.
**See:** #next
