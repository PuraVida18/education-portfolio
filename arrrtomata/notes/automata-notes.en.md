<!--
  Editing notes (not shown to readers)
  - Each section is marked by an anchor line like <a id="dfa"></a>. The game links to these ids,
    so keep them when you rename a heading. Add new ones freely.
  - Most sections use the same parts, in this order: Idea, Definition, Notation, Example,
    Why it works, What it's used for, In the game, Check yourself.
  - Answers sit inside <details> blocks so readers can try first.
  - Math is plain Unicode (Σ δ ε ∈ ∉ ⊆ ∪ ∩ ∅ ℘ q₀ ≡). No LaTeX is needed.
  - A section may use only what earlier sections have defined. When a later idea is mentioned,
    say "(section N)" and don't rely on it yet.
-->

# Automata Theory: Class Notes

*Notes for the student starting from scratch. They work on their own; the Arrrtomata game is a place to practice them.*

## Contents

1. [Why automata?](#why)
2. [Words and languages](#words)
3. [Deterministic finite automata (DFAs)](#dfa)
4. [Designing a DFA: a state represents a fact](#design)
5. [Testing automata: distinguishing words](#testing)
6. [Closure I: complement, intersection and union](#closure1)
7. [Nondeterminism (NFAs)](#nfa)
8. [NFA = DFA: the subset construction](#subset)
9. [Closure II: concatenation and star](#closure2)
10. [Regular expressions](#regex)
11. [Minimization and the Myhill–Nerode theorem](#minimize)
12. [Limits: languages no automaton recognizes](#limits)
13. [What comes next](#next)

Reference: [Notation at a glance](#notation) · [Glossary](#glossary) · [Pirate ↔ CS dictionary](#pirate)

---

<a id="why"></a>
## 1. Why automata?

**Idea.** Many useful machines and programs work with only a small, fixed amount of memory. Automata theory studies exactly these machines: what they can do, how to build them, and what they can never do.

### Machines with a little memory

A subway turnstile does not remember who walked through yesterday, or how many coins it has seen. It only needs to know one thing: *is it locked or unlocked right now?*

```automaton
start Locked
at Unlocked 1.4 0
Locked -coin-> Unlocked   Locked -push-> Locked
Unlocked -push-> Locked   Unlocked -coin-> Unlocked
caption: The turnstile: two states, and one arrow for each event in each state.
```

| Now | Event | Next |
|---|---|---|
| Locked | coin | Unlocked |
| Locked | push | Locked (the arm doesn't turn) |
| Unlocked | push | Locked (you walk through) |
| Unlocked | coin | Unlocked (the coin is wasted) |

The turnstile has two **states** (Locked, Unlocked). It reads a sequence of **events** (coin, push, push, coin, …) one at a time, and each event moves it to a state decided only by the current state and the event. That is the whole machine. Everything in these notes grows from this picture.

The same kind of machine is everywhere:

- **Everyday devices**: traffic lights, elevator doors, washing machines, vending machines (the state is the money inserted so far, up to the price).
- **Checking input**: "does this password contain a digit?", "is this a valid date like 2026-12-07?" A program reads the characters one by one and only needs to remember a little.
- **Searching text**: finding the word `treasure` in a long book. You only need to remember how much of `treasure` you have just matched.
- **Compilers**: the first step of every compiler splits program text into words (numbers, names, keywords, symbols). It is built from automata.
- **Networks and protocols**: a network connection is "closed", "waiting", "open", "closing", and messages move it between these states.
- **Hardware**: every digital circuit with memory (a counter, a controller in a chip) is a finite state machine.
- **Biology and data**: searching DNA for patterns, validating file formats.

### The big question

All these machines have **finite memory**: a fixed number of states, decided when the machine is built, no matter how long the input is. So the question of this course is:

> **What can a machine with finite memory recognize, and what can't it?**

For example, a machine with finite memory *can* check that a word ends with the letter `r`. It *cannot* check that a word has as many `r`'s as `b`'s: for that you need to count without limit. By section 12 you will be able to prove both.

### Road map

| Part | Sections | The question |
|---|---|---|
| The model | 2–4 | What exactly is "a machine that recognizes words", and how do I build one? |
| Working with machines | 5–6 | How do I check a machine, and combine machines? |
| Guessing | 7–9 | Does it help if the machine may guess? (No, but it makes machines much smaller and easier to build.) |
| Describing patterns | 10 | Is there a short way to *write* what a machine recognizes? (Yes: regular expressions.) |
| Best and impossible | 11–12 | What is the smallest machine for a job? Which jobs are impossible? |

**In the game.** A treasure map is such a machine. Islands are its states, and each parrot squawk is one event. Watching the ship move is watching the machine compute.

**Check yourself**

1. In the turnstile, start Locked and read: coin, coin, push, push. Where does it end?
2. A vending machine sells a drink for 3 coins and accepts one coin at a time. How many states does it need, if it only has to know when to give a drink?

<details><summary>Answers</summary>

1. Locked → (coin) Unlocked → (coin) Unlocked → (push) Locked → (push) Locked. It ends **Locked**.
2. Four: "0 coins", "1 coin", "2 coins", "3 coins (give the drink)". After giving the drink it goes back to "0 coins". It never needs to remember more than that, no matter how many people use it.
</details>

---

<a id="words"></a>
## 2. Words and languages

**Idea.** We describe the input of a machine as a *word* (a finite sequence of symbols), and the job of the machine as a *language*: the set of words it should say "yes" to.

### Definitions

- An **alphabet** is a finite, non-empty set of symbols. It is written **Σ** (sigma).
  Examples: Σ = {r, b}; Σ = {0, 1}; Σ = {coin, push}.
  In these notes, examples use the symbols **r, b, g** (red, blue, green), the parrot colors of the Arrrtomata game, usually Σ = {r, b}. The letter **σ** stands for any one symbol, and **u, v, w, x, y, z** stand for words.
- A **word** (or *string*) over Σ is a finite sequence of symbols from Σ, written without commas: `rbbr`, `0110`.
- The **empty word** has no symbols at all. It is written **ε** (epsilon). It is a real word, just a short one.
- The **length** of a word w, written **|w|**, is its number of symbols: |rbbr| = 4, |ε| = 0.
  We write **#r(w)** for the number of r's in w: #r(rbbr) = 2.
- The **concatenation** of words u and v, written **uv**, is u followed by v: if u = rb and v = br then uv = rbbr. For every word w, **εw = wε = w**.
- **Powers**: wⁿ is w written n times; w⁰ = ε. So (rb)³ = rbrbrb and r³ = rrr.
- **Σ\*** is the set of *all* words over Σ, including ε. **Σⁿ** is the set of words of length exactly n.
- A **language** over Σ is any set of words over Σ, that is, any subset L ⊆ Σ\*.

Examples of languages over Σ = {r, b}:

- L₁ = {w : w ends with r} = {r, rr, br, rrr, rbr, …}
- L₂ = {w : #r(w) is even} = {ε, b, rr, bb, rrb, rbr, brr, …}
- L₃ = {rⁿbⁿ : n ≥ 0} = {ε, rb, rrbb, rrrbbb, …}
- ∅, the empty language, with no words at all.
- {ε}, the language with exactly one word, the empty word. **{ε} is not ∅.**

### Every yes/no question is a language

A machine that answers yes or no about its input *decides a language*: the set of inputs it says yes to.

- "Is this binary number even?" is the language {w ∈ {0,1}\* : w ends with 0}.
- "Is this a valid password?" is the language of all valid passwords.

So instead of "machines that solve problems" we can study "machines that recognize languages". This is the language of the whole course.

### Operations on languages

Languages are sets, so we can combine them like sets. We also have two operations that come from words. Let L and K be languages over Σ.

| Operation | Written | Meaning |
|---|---|---|
| Union | L ∪ K | words in L **or** in K (or both) |
| Intersection | L ∩ K | words in L **and** in K |
| Complement | Lᶜ | words of Σ\* **not** in L (so Lᶜ = Σ\* − L) |
| Concatenation | LK | words uv with u ∈ L and v ∈ K |
| Star | L\* | words made by concatenating **zero or more** words of L |

Example: L = {r, rb}, K = {b}.
LK = {rb, rbb}. L\* = {ε, r, rb, rr, rrb, rbr, rbrb, …}.
Note that **ε ∈ L\* always**, even when L = ∅: ∅\* = {ε}.

### Why it works

The definitions are deliberately simple. A word is finite, so a machine can read it to the end. A language can be infinite (Σ\* itself is infinite), which is why we need *machines* or *formulas* to describe it: we cannot list it.

**In the game.** The parrots' colors are the symbols, so the alphabet is a set of colors such as {r, b} (red, blue). A voyage is a word, and the empty voyage (no parrots at all) is ε. The set of voyages that win is a language.

**Check yourself**

1. List all words in {r, b}² (all words of length 2).
2. Is ε in L₂ = {w : #r(w) is even}?
3. What is {r, b}{r, b}? And what is {ε}L for any language L?

<details><summary>Answers</summary>

1. rr, rb, br, bb.
2. Yes: #r(ε) = 0, and 0 is even.
3. {r, b}{r, b} = {rr, rb, br, bb} = {r, b}². And {ε}L = L, because εw = w.
</details>

---

<a id="dfa"></a>
## 3. Deterministic finite automata (DFAs)

**Idea.** A DFA reads a word one symbol at a time. It is always in exactly one of finitely many states, and each symbol moves it to exactly one next state. When the word ends, it says *yes* if it is in an accepting state.

### The picture first

Here is a DFA over Σ = {r, b} that says yes exactly to the words that **end with r**:

```automaton
start q₀
accept q₁
q₀ -r-> q₁   q₀ -b-> q₀
q₁ -r-> q₁   q₁ -b-> q₀
check: (r∪b)*r
```

- The arrow from nowhere marks the **start state** q₀.
- The double circle marks an **accepting state** q₁.
- Each arrow is labelled with a symbol: from q₀, reading `r` goes to q₁ and reading `b` stays in q₀.

To **run** it on the word `bbr`: start in q₀, read b → q₀, read b → q₀, read r → q₁. The word is over and we are in an accepting state, so `bbr` is **accepted**. On `rb`: q₀ → q₁ → q₀, which is not accepting, so `rb` is **rejected**.

Only the state at the **end** matters. Passing through an accepting state on the way does not count.

### Definition

A **deterministic finite automaton** (DFA) is a 5-tuple **M = (Q, Σ, δ, q₀, F)** where

- **Q** is a finite set of **states**;
- **Σ** is the alphabet;
- **δ : Q × Σ → Q** is the **transition function**: δ(q, σ) is the state reached from q by reading the symbol σ;
- **q₀ ∈ Q** is the **start state**;
- **F ⊆ Q** is the set of **accepting states** (also called *final* states).

The DFA above is ({q₀, q₁}, {r, b}, δ, q₀, {q₁}) with this **transition table**:

| δ | r | b |
|---|---|---|
| → q₀ | q₁ | q₀ |
| \* q₁ | q₁ | q₀ |

(→ marks the start state, \* marks accepting states.)

**Running on a whole word.** The **extended transition function δ\*: Q × Σ\* → Q** follows a whole word:

- δ\*(q, ε) = q (reading nothing leaves you where you are);
- δ\*(q, wσ) = δ(δ\*(q, w), σ) (to read wσ, read w, then take one step on σ).

M **accepts** w if δ\*(q₀, w) ∈ F, and **rejects** it otherwise.

The **language of M** is **L(M) = {w ∈ Σ\* : M accepts w}**. We say M **recognizes** L(M).

**Definition.** A language is **regular** if some DFA recognizes it.

### Complete and partial DFAs

The definition says δ is defined for *every* state and *every* symbol: the DFA is **complete**. In drawings it is common to leave arrows out. A DFA with missing arrows is **partial**, and the rule is: **if there is no arrow for the next symbol, the word is rejected** (the run "falls off").

Every partial DFA can be made complete without changing its language: add one new non-accepting state d, the **sink** (or *dead state*), send every missing arrow to d, and let d loop to itself on every symbol. Once in d, the run can never reach an accepting state, exactly like falling off.

```automaton
title: Partial
start q₀
accept q₁
q₀ -r-> q₁   q₁ -r,b-> q₁
check: r(r∪b)*
---
title: Complete, with a sink d
start q₀
accept q₁
at d 0 1.3
loop d below
q₀ -r-> q₁   q₁ -r,b-> q₁
q₀ -b-> d   d -r,b-> d
check: r(r∪b)*
caption: Two DFAs for the words that start with r. In the partial one, `b` from q₀ has no arrow: the run falls off. In the complete one it goes to the sink d instead. Both accept the same words.
```

### Why it works

- **Determinism**: from each state there is exactly one arrow per symbol, so each word has exactly one run, and the answer is never ambiguous.
- **Finite memory**: the only thing the DFA "knows" about the part of the word it has read is which state it is in. With |Q| states it can tell apart at most |Q| different situations. This is both its strength (it is tiny and fast: one step per symbol) and its limit (section 12).

### What it's used for

A DFA is the fastest possible way to check a pattern: one table lookup per input symbol, and no memory beyond the current state. Text search tools, input validators and the tokenizers of compilers turn patterns into DFAs and then run them like this.

**In the game.** A treasure map is a DFA. Islands are states, the starting island is the start state, and treasure islands are the accepting states. A route of a color is an arrow δ(q, σ). A ship that ends its voyage on treasure has accepted the word. A parrot whose color has no route from the ship's island leaves the ship **lost at sea**: the partial DFA rejects.

**Check yourself**

1. In the "ends with r" DFA, compute δ\*(q₀, rbrb) step by step. Is rbrb accepted?
2. Is ε accepted by that DFA? What is the rule for ε in general?
3. Write the transition table of the turnstile (section 1) as a DFA. What would a sensible F be?

<details><summary>Answers</summary>

1. q₀ →r q₁ →b q₀ →r q₁ →b q₀. δ\*(q₀, rbrb) = q₀ ∉ F, so it is rejected. (Correct: rbrb ends with b.)
2. δ\*(q₀, ε) = q₀, and q₀ ∉ F, so ε is rejected. In general **ε ∈ L(M) exactly when the start state is accepting.**
3. Q = {Locked, Unlocked}, Σ = {coin, push}, start Locked. δ(Locked, coin) = Unlocked, δ(Locked, push) = Locked, δ(Unlocked, coin) = Unlocked, δ(Unlocked, push) = Locked. With F = {Unlocked}, it accepts the event sequences after which the gate is open.
</details>

---

<a id="design"></a>
## 4. Designing a DFA: a state represents a fact

**Idea.** To build a DFA for a language, decide **what each state must represent** about the part of the word read so far. Each different fact worth keeping becomes a state.

### The method

1. **Ask:** while reading a word from left to right, what do I need to know about the prefix read so far to decide at the end, and to keep deciding as more symbols arrive?
2. **Make one state per possible answer**, and give each state a sentence: "q means: …".
3. **Arrows:** for each state and symbol, ask "if this was true and I read this symbol, what is true now?"
4. **Start state:** what is true of the empty prefix ε?
5. **Accepting states:** the states whose sentence means "the word so far is in L".

### Patterns worth knowing

**The last symbol.** L = {w : w ends with r}: the states represent "the last symbol was r" (or not). Two states. (Section 3.)

**Parity (counting mod 2).** L = {w : #r(w) is even}: the states represent "even so far" and "odd so far". Reading `r` flips, reading `b` keeps.

| δ | r | b |
|---|---|---|
| → \* even | odd | even |
| odd | even | odd |

```automaton
start even
accept even
even -r-> odd   odd -r-> even
even -b-> even   odd -b-> odd
check: (b*rb*r)*b*
```

**Counting mod k.** The states represent the count mod k: k states, arranged in a cycle. For example, "the length is a multiple of 3" uses states 0, 1, 2 and every symbol moves i → (i + 1) mod 3.

```automaton
start 0
accept 0
at 0 0 0.5
at 1 1.2 0
at 2 1.2 1.2
0 -r,b-> 1   1 -r,b-> 2   2 -r,b-> 0
check: ((r∪b)(r∪b)(r∪b))*
caption: The length mod 3: the states form a cycle.
```

**Remainders of numbers.** Read a binary number from left to right; is it divisible by 3? The states represent the remainder r ∈ {0, 1, 2} of the number read so far. Reading a bit c turns the number n into 2n + c, so the remainder becomes **(2r + c) mod 3**. Start in 0, accept in 0. Three states check numbers of any length.

```automaton
start 0
accept 0
at 1 1 0
at 2 2 0
0 -0-> 0   0 -1-> 1   1 -1-> 0
1 -0-> 2   2 -0-> 1   2 -1-> 2
check: (0∪1(01*0)*1)*
caption: Binary numbers divisible by 3. The states are remainders, the symbols are bits: from remainder 1, reading 0 gives 2·1 + 0 = 2.
```

**Contains a pattern.** L = {w : w contains rr}: the states represent how much of `rr` you have just seen.

- q₀: "no rr yet, and the last symbol was not r (or nothing read)";
- q₁: "no rr yet, and the last symbol was r";
- q₂: "rr has appeared" (accepting; every symbol stays here, a *trap* state).

δ(q₀, r) = q₁, δ(q₀, b) = q₀, δ(q₁, r) = q₂, δ(q₁, b) = q₀, δ(q₂, ·) = q₂.

```automaton
start q₀
accept q₂
q₀ -r-> q₁   q₀ -b-> q₀
q₁ -r-> q₂   q₁ -b-> q₀
q₂ -r,b-> q₂
check: (r∪b)*rr(r∪b)*
```

**Ends with a pattern.** L = {w : w ends with rb}: the states represent the longest end of the prefix that is a beginning of `rb`: nothing, `r`, or `rb`.

| δ | r | b |
|---|---|---|
| → ε | r | ε |
| r | r | rb |
| \* rb | r | ε |

Careful: from `rb`, reading `r` goes to `r`, not to ε. The new `r` may start a new `rb`.

```automaton
start ε
accept rb
ε -r-> r   ε -b-> ε
r -r-> r   r -b-> rb
rb -r-> r   rb -b-> ε
at r 1.3 0
at rb 0.65 1.2
check: (r∪b)*rb
```

### Why it works: proving a DFA correct

Give every state q a statement P(q) about the prefix read so far ("the number of r's is even"). Then check two things:

1. **Start:** P(q₀) is true of ε.
2. **Each step:** for every arrow δ(q, σ) = p, if P(q) is true of a prefix u, then P(p) is true of uσ.

By induction on the length of the word, after reading any w the DFA is in a state whose statement is true of w. If the accepting states are exactly those whose statement says "w ∈ L", the DFA recognizes L. This is called an **invariant** proof, and it is how you know a design is right rather than just hoping.

### Few states

Fewer states means a smaller, faster, easier-to-check machine. A useful test: **two states that represent "the same thing" can be merged.** Section 11 makes this precise and shows that every regular language has one smallest DFA.

### What it's used for

The divisible-by-3 machine is the idea behind checksum and validation circuits. "Contains a pattern" machines are how text search works. Designing states as memories is also how programmers design user interfaces and protocols ("logged out", "logging in", "logged in").

**In the game.** When you draw a treasure map, each island should represent one fact about the voyage so far. Naming the island by what it represents ("odd reds", "last was red") is exactly the sentence P(q) above.

**Check yourself**

1. Design a DFA over {r, b} for "the number of r's is divisible by 3". How many states?
2. Design a DFA over {r, b} for "every r is immediately followed by b". (Hint: what is fatal?)
3. In the "ends with rb" DFA, why does δ(rb, b) go to ε?

<details><summary>Answers</summary>

1. Three states 0, 1, 2 (the number of r's mod 3). `r` moves i → (i + 1) mod 3, `b` stays. Start and accept in 0.
2. States: "ok" (start, accepting), "owe a b" (just read an r), and a sink. ok →r owe, ok →b ok, owe →b ok, owe →r sink. Accepting: only "ok" (a word ending in r still owes a b).
3. After …rbb, the last symbol b is not the start of `rb`, so nothing of the pattern is in progress.
</details>

---

<a id="testing"></a>
## 5. Testing automata: distinguishing words

**Idea.** To show two automata do *different* jobs, one word is enough: a word that one accepts and the other rejects. To show they do the *same* job, you need an argument about all words.

### Definitions

- Two automata M₁ and M₂ are **equivalent** if L(M₁) = L(M₂): they accept exactly the same words. They may look completely different and still be equivalent.
- A **distinguishing word** (or *counterexample*) for M₁ and M₂ is a word w accepted by one of them and rejected by the other.

M₁ and M₂ are equivalent **exactly when no distinguishing word exists**.

### Example

Over {r, b}: M₁ accepts "ends with r", M₂ accepts "contains an r". They agree on r, br, b, ε, … but the word **rb** is accepted by M₂ (it contains an r) and rejected by M₁ (it ends with b). So they are not equivalent, and `rb` proves it.

```automaton
title: M₁: ends with r
start q₀
accept q₁
q₀ -r-> q₁   q₀ -b-> q₀
q₁ -r-> q₁   q₁ -b-> q₀
check: (r∪b)*r
---
title: M₂: contains an r
start p₀
accept p₁
p₀ -r-> p₁   p₀ -b-> p₀
p₁ -r,b-> p₁
check: (r∪b)*r(r∪b)*
caption: On `rb`, M₁ ends in q₀ and rejects; M₂ ends in p₁ and accepts.
```

### How to look for one

Try words in **shortlex order**: by length, and within one length in a fixed order of the symbols (here r before b): ε, r, b, rr, rb, br, bb, rrr, … The first word on which the two automata disagree is a *shortest* distinguishing word. For two DFAs with n₁ and n₂ states, if they differ at all then they differ on some word shorter than n₁·n₂ (section 6 shows why), so this search always ends.

### Why it works

A claim of the form "for every word" (equivalence) is disproved by a single example. This asymmetry is central in all of mathematics and in software testing: a test can show a bug exists, never that none exist. Section 6 turns "no distinguishing word exists" into something a computer can check completely.

### What it's used for

This is how automata are tested and debugged: compare the machine you built with the specification on chosen words. Tools that check whether a hardware design or a protocol matches its specification search for exactly such counterexamples.

**In the game.** Finding a voyage on which two maps disagree (one finds treasure, the other doesn't) is finding a distinguishing word. When you check your own map, a failing check shows you one.

**Check yourself**

1. Give a distinguishing word for "#r(w) is even" and "|w| is even" over {r, b}.
2. Two DFAs accept the same words of length at most 3. Are they equivalent?

<details><summary>Answers</summary>

1. `b`: it has zero r's (even), but length 1 (odd). (Also `rb`, `br`, …)
2. Not necessarily. "|w| ≤ 3" and "|w| ≤ 4" agree on every word of length at most 3 but differ on `rrrr`. (If both DFAs are small enough, section 6's bound n₁·n₂ would settle it.)
</details>

---

<a id="closure1"></a>
## 6. Closure I: complement, intersection and union

**Idea.** If you can build machines for L and K, you can build machines for "not L", "L and K" and "L or K". The trick for the last two is to **run both machines at the same time**.

### Complement

Let M = (Q, Σ, δ, q₀, F) be a **complete** DFA. Swap accepting and non-accepting states:

M′ = (Q, Σ, δ, q₀, Q − F).

Each word has exactly one run, and it ends in the same state in M and M′. That state is accepting in exactly one of them. So **L(M′) = L(M)ᶜ**, the complement.

**Why "complete" matters.** Take the partial DFA with one arrow q₀ →r q₁ and F = {q₁}. It accepts only `r`. Swapping gives F = {q₀}, which accepts ε but still rejects `b` and `rb`: their runs fall off, and falling off rejects in both machines. First add the sink (section 3), *then* swap. Now the sink becomes accepting, and every word that used to fall off is accepted.

```automaton
title: M: only r
start q₀
accept q₁
q₀ -r-> q₁
check: r
---
title: Swapped: only ε (wrong)
start q₀
accept q₀
q₀ -r-> q₁
check: ε
---
title: Sink first, then swapped
start q₀
accept q₀ d
at d 0.5 1.2
loop d below
q₀ -r-> q₁   q₀ -b-> d
q₁ -r,b-> d   d -r,b-> d
check: ε∪b(r∪b)*∪r(r∪b)(r∪b)*
caption: Complementing "only r". Swapping the partial DFA gives only ε. With the sink d added first, the swap accepts every word except `r`.
```

### The product construction

Let M₁ = (Q₁, Σ, δ₁, s₁, F₁) and M₂ = (Q₂, Σ, δ₂, s₂, F₂) be complete DFAs over the same alphabet. Their **product** runs both at once. A state of the product is a **pair** (p, q): "M₁ is in p and M₂ is in q".

- States: Q₁ × Q₂ = {(p, q) : p ∈ Q₁, q ∈ Q₂}
- Start: (s₁, s₂)
- Transitions: δ((p, q), σ) = (δ₁(p, σ), δ₂(q, σ)): each symbol moves both halves, each in its own machine.
- Accepting states, depending on what you want:
  - **intersection** L(M₁) ∩ L(M₂): F = F₁ × F₂ (both accept);
  - **union** L(M₁) ∪ L(M₂): F = (F₁ × Q₂) ∪ (Q₁ × F₂) (at least one accepts);
  - **difference** L(M₁) − L(M₂): F = F₁ × (Q₂ − F₂).

**Example.** "#r(w) is even" (states E, O) and "ends with r" (states x, y; y means "last was r"). The product has 4 states: (E,x), (E,y), (O,x), (O,y). For the intersection, "an even number of r's **and** ends with r", only (E, y) accepts. For the union, every pair with E or with y accepts: (E,x), (E,y), (O,y).

```automaton
title: M₁: #r even
start E
accept E
at O 0 1.2
E -r-> O   O -r-> E
E -b-> E   O -b-> O
loop O below
check: (b*rb*r)*b*
---
title: M₂: ends with r
start x
accept y
at y 0 1.2
x -r-> y   y -b-> x
x -b-> x   y -r-> y
loop y below
check: (r∪b)*r
---
title: The product, for the intersection
start (E,x)
accept (E,y)
at (O,y) 1.6 0
at (E,y) 0 1.3
at (O,x) 1.6 1.3
(E,x) -r-> (O,y)   (E,x) -b-> (E,x)
(E,y) -r-> (O,y)   (E,y) -b-> (E,x)
(O,x) -r-> (E,y)   (O,x) -b-> (O,x)
(O,y) -r-> (E,y)   (O,y) -b-> (O,x)
loop (O,x) below
check: b*rb*r(b*rb*r)*
caption: Each symbol moves both halves of the pair. For the intersection only (E,y) accepts: an even number of r's, and the last symbol was r.
```

### Why it works

By induction on the length of w:
**δ\*((s₁, s₂), w) = (δ₁\*(s₁, w), δ₂\*(s₂, w)).**
For w = ε both sides are (s₁, s₂). If it holds for w, one more symbol σ moves each half by its own δᵢ, so it holds for wσ. Therefore the product ends in a pair whose two halves are exactly where M₁ and M₂ end. The choice of F then decides "both", "either" or "first but not second".

**Size.** The product has |Q₁| · |Q₂| states. Many of them may be unreachable from the start pair; only reachable pairs need to be built.

**Theorem.** The regular languages are **closed** under complement, intersection, union and difference: applying these operations to regular languages always gives a regular language.

### Checking equivalence completely

Section 5 asked how to be sure two DFAs are equivalent. Build the product for the **symmetric difference** (accept the pairs where exactly one half accepts). M₁ and M₂ are equivalent exactly when **no accepting pair is reachable** from the start pair, which a computer checks by following arrows (a graph search). If some accepting pair is reachable, a shortest path to it spells a shortest distinguishing word. It visits each pair at most once, so its length is less than |Q₁| · |Q₂|.

### What it's used for

Combining requirements: a password checker for "at least 8 characters **and** contains a digit **and** not the word *password*" is a product of three small machines and one complement. Equivalence checking is used to verify that an optimized circuit or a refactored state machine still behaves exactly like the original.

**In the game.** Sailing two maps at once is the product: one island of each map, a pair at every moment. The treasure decides whether both captains must agree (intersection) or either one is enough (union). Turning a map "upside down" to get every voyage it doesn't reward is the complement, and it works only once every route exists.

**Check yourself**

1. How many states does the product of a 3-state DFA and a 4-state DFA have?
2. Using only complement and intersection, write L ∪ K.
3. The product construction assumes complete DFAs. What would go wrong for the union if M₁ fell off on a word that M₂ accepts?

<details><summary>Answers</summary>

1. 3 · 4 = 12 (some may be unreachable).
2. L ∪ K = (Lᶜ ∩ Kᶜ)ᶜ (De Morgan's law).
3. When M₁ falls off, the pair has no next state, so the product falls off and rejects, even though M₂ accepts the word and the union should accept it. Completing both machines first gives every pair a next state.
</details>

---

<a id="nfa"></a>
## 7. Nondeterminism (NFAs)

**Idea.** Allow the machine to have *several* arrows with the same symbol from one state, or none, or arrows with no symbol at all. It accepts if **some** way of following the arrows ends in an accepting state. You can think of it as a machine that guesses well, or as a machine that tries all choices at once.

### Why guessing helps

Take L = {w ∈ {r, b}\* : the **third symbol from the end** is r}. A DFA reading left to right doesn't know where "the end" is, so it must remember the last three symbols: 2³ = 8 states.

A machine allowed to guess needs only 4: wait in q₀; when it reads an `r` that it guesses is third from the end, jump to q₁; then exactly two more symbols must follow.

```automaton
start q₀
accept q₃
q₀ -r,b-> q₀   q₀ -r-> q₁
q₁ -r,b-> q₂   q₂ -r,b-> q₃
check: (r∪b)*r(r∪b)(r∪b)
```

From q₀, reading `r` has **two** arrows: stay in q₀, or go to q₁. From q₃ there are no arrows at all.

### Definition

Write **Σ_ε = Σ ∪ {ε}**, and **℘(Q)** for the set of all subsets of Q (the *power set*).

A **nondeterministic finite automaton** (NFA) is a 5-tuple **N = (Q, Σ, δ, q₀, F)** where Q, Σ, q₀, F are as for a DFA, and

**δ : Q × Σ_ε → ℘(Q).**

δ(q, σ) is the **set** of states you may move to from q on σ (possibly empty), and δ(q, ε) is the set of states you may move to **without reading anything**. Arrows labelled ε are **ε-transitions**.

N **accepts** w if there is **some** way to read all of w, following one allowed arrow at a time and any ε-arrows in between, that ends in an accepting state. L(N) is the set of words N accepts.

A path that has no arrow for the next symbol simply **dies**; other paths may continue. N rejects w only if **every** path dies or ends in a non-accepting state.

### Running an NFA: follow all paths at once

Instead of guessing, track the **set of all states the NFA could be in**.

- The **ε-closure** E(S) of a set of states S is S together with every state reachable from S by following ε-arrows only (any number of them).
- Start with S₀ = E({q₀}).
- Reading symbol σ: S′ = E( ⋃_{q ∈ S} δ(q, σ) ): every state moves along every σ-arrow, then follow the ε-arrows.
- At the end, **accept if the set contains an accepting state**. If the set becomes ∅, every path has died.

Example, the "third from the end" NFA on `rbb`:
{q₀} →r {q₀, q₁} →b {q₀, q₂} →b {q₀, q₃}. It contains q₃, so `rbb` is accepted (its third symbol from the end is r). On `rbrb`:
{q₀} →r {q₀, q₁} →b {q₀, q₂} →r {q₀, q₁, q₃} →b {q₀, q₂}. Rejected.

### ε-transitions

ε-arrows let you combine machines without changing what they read. For example, to accept L(M₁) ∪ L(M₂), add a new start state with ε-arrows to the start states of M₁ and M₂: the NFA "chooses" which machine to run. Section 9 uses this idea to build machines for concatenation and star.

```automaton
start s
accept p t
at s 0 0.6
at p 1.2 0
at t 1.2 1.2
s -ε-> p   s -ε-> t
p -r-> p   t -b-> t
loop t below
check: r*∪b*
caption: The words made of r's only or of b's only. Without reading anything, the new start s moves to p (only r's) or to t (only b's).
```

### Why it works

The set-of-states run never guesses: after reading a prefix u, the set is exactly the set of states that some path on u can reach. This is proved by induction on |u|, just like δ\* for DFAs. "Some path ends in F" is then the same as "the final set meets F". Notice: the set-of-states run is itself a deterministic process with finitely many possible sets. Section 8 turns this observation into a theorem.

Every DFA is also an NFA (each δ(q, σ) is a single-element set, and there are no ε-arrows), so NFAs recognize at least the regular languages.

### What it's used for

NFAs are the natural target when translating patterns into machines: regular expression engines first build an NFA (section 10). They are also used to model systems whose behavior is not fully determined, like a network that may or may not lose a message.

**In the game.** A map with a cloning machine is an NFA: when an island has several routes of the parrot's color, the ship splits into clones, one per route. The fleet of clones is the set of states. Clones on the same island merge, because a set has no duplicates. A sea current is an ε-transition. The voyage wins if any clone ends on treasure.

**Check yourself**

1. In the "third from the end" NFA, which set of states do you reach after reading `rrr`? Is it accepted?
2. Draw an NFA with 3 states for "contains rr".
3. Why is ∅ a possible set during a run, and what does it mean?

<details><summary>Answers</summary>

1. {q₀} → {q₀, q₁} → {q₀, q₁, q₂} → {q₀, q₁, q₂, q₃}. It contains q₃: accepted.
2. q₀ loops on r, b; q₀ →r q₁; q₁ →r q₂; q₂ loops on r, b; F = {q₂}. It guesses where the rr starts.

   ```automaton
   start q₀
   accept q₂
   q₀ -r,b-> q₀   q₀ -r-> q₁
   q₁ -r-> q₂   q₂ -r,b-> q₂
   check: (r∪b)*rr(r∪b)*
   ```
3. When every path has died (no state in the set has an arrow for the symbol). From ∅ you can never reach an accepting state again, so the word is rejected: ∅ plays the role of the sink.
</details>

---

<a id="subset"></a>
## 8. NFA = DFA: the subset construction

**Idea.** An NFA can be simulated by a DFA whose states are **sets** of NFA states. So guessing gives no extra power, only smaller machines.

### The construction

Given an NFA N = (Q, Σ, δ, q₀, F), build the DFA D = (Q_D, Σ, δ_D, S₀, F_D):

- **States:** sets of states of N, Q_D ⊆ ℘(Q).
- **Start:** S₀ = E({q₀}).
- **Transitions:** δ_D(S, σ) = E( ⋃_{q ∈ S} δ(q, σ) ).
- **Accepting:** F_D = {S : S contains at least one state of F}.

In practice, build only the **reachable** sets: start from S₀, compute δ_D for each symbol, add any new set you meet, and repeat until no new sets appear. The empty set ∅, if it appears, is a sink.

**Example**: the "third from the end is r" NFA of section 7. Its reachable sets are exactly the sets {q₀} ∪ X, where X records which of the last three symbols were r. There are 2³ = 8 of them, which gives the 8-state DFA.

### Why it works

By induction on |w|: δ_D\*(S₀, w) is exactly the set of states N can be in after reading w (section 7). D accepts w ⇔ that set contains an accepting state ⇔ some path of N on w ends in F ⇔ N accepts w. So **L(D) = L(N)**.

**Theorem.** A language is recognized by some NFA **if and only if** it is recognized by some DFA. So NFAs recognize exactly the regular languages.

### The price: size

An NFA with n states has 2ⁿ subsets, so D may need up to 2ⁿ states. Sometimes it really does: "the n-th symbol from the end is r" has an NFA with n + 1 states, but **every** DFA for it has at least 2ⁿ states (section 11 proves this). So nondeterminism doesn't change *what* can be recognized, but it can make machines **exponentially smaller**.

### What it's used for

Regular expression engines turn a pattern into an NFA and then either run the set-of-states simulation directly or build the DFA (often lazily, one set at a time, only as the input needs it). Tools like `grep` and the lexer generators used to build compilers do exactly this.

**In the game.** Replacing a cloning machine with one ship: each island of the new map stands for a set of islands where the clones could be, and it is named by that set, like {A, B}. A set has treasure if any of its islands does.

**Check yourself**

1. Apply the subset construction to the 3-state NFA for "contains rr" (section 7, question 2). How many reachable sets are there?
2. Why must δ_D take the ε-closure after moving?

<details><summary>Answers</summary>

1. {q₀} →r {q₀, q₁}, {q₀} →b {q₀}; {q₀, q₁} →r {q₀, q₁, q₂}, →b {q₀}; {q₀, q₁, q₂} →r {q₀, q₁, q₂}, →b {q₀, q₂}; {q₀, q₂} →r {q₀, q₁, q₂}, →b {q₀, q₂}. Four reachable sets; the two containing q₂ accept. (Merging the two accepting ones gives the 3-state DFA of section 4: see section 11.)

   ```automaton
   start A
   accept C D
   at D 2 1.2
   A -r-> B   A -b-> A
   B -r-> C   B -b-> A
   C -r-> C   C -b-> D
   D -r-> C   D -b-> D
   loop D below
   check: (r∪b)*rr(r∪b)*
   caption: The subset DFA, with A = {q₀}, B = {q₀, q₁}, C = {q₀, q₁, q₂}, D = {q₀, q₂}.
   ```
2. Because the NFA may follow ε-arrows for free at any time. If the set left them out, it would miss states the NFA can be in, and might wrongly reject.
</details>

---

<a id="closure2"></a>
## 9. Closure II: concatenation and star

**Idea.** With NFAs it is easy to build machines for LK ("a word of L, then a word of K") and L\* ("several words of L in a row"): ε-arrows let the machine guess where one word ends and the next begins.

### Union (again, the NFA way)

Given NFAs N₁ and N₂ (with disjoint sets of states), add a new start state s with ε-arrows to both old start states. Accepting states: F₁ ∪ F₂. This uses |Q₁| + |Q₂| + 1 states instead of the product's |Q₁| · |Q₂|.

### Concatenation

To recognize L(N₁)L(N₂): start in N₁'s start state, add an **ε-arrow from every accepting state of N₁ to the start state of N₂**, and make only N₂'s accepting states accepting.

A path through the new machine reads some word u inside N₁ that ends in an accepting state of N₁, jumps for free into N₂, and reads v inside N₂, ending in an accepting state of N₂. So it accepts exactly the words uv with u ∈ L(N₁) and v ∈ L(N₂). The NFA "guesses" where u ends.

```automaton
start q₀
accept p₁
q₀ -r-> q₀   q₀ -b-> q₁
q₁ -ε-> p₀   p₀ -r-> p₁
group q₀ q₁
group p₀ p₁
check: r*br
caption: N₁ (r's, then one b) followed by N₂ (a single r). The ε-arrow leaves N₁'s accepting state q₁, which is no longer accepting, for N₂'s start p₀.
```

### Star

To recognize L(N)\*:

1. add a **new start state s that is accepting** (so ε is accepted), with an ε-arrow to N's old start state;
2. add an **ε-arrow from every accepting state of N back to N's old start state** (to begin the next word).

**A common mistake:** making N's *old* start state accepting instead of adding a new one. If arrows lead back into the old start state, this can accept words that are not in L\*. Example: N accepts L = r\*b (r's then one b) with states q₀ (start, loops on r) →b q₁ (accepting). Making q₀ accepting would accept `r`, but `r` ∉ L\* (every non-empty word of L\* ends with b).

```automaton
title: Right: a new accepting start s
start s
accept s q₁
s -ε-> q₀
q₀ -r-> q₀   q₀ -b-> q₁
q₁ -ε-> q₀
check: (r*b)*
---
title: The mistake: q₀ made accepting
start q₀
accept q₀ q₁
q₀ -r-> q₀   q₀ -b-> q₁
q₁ -ε-> q₀
check: (r∪b)*
caption: Two attempts at L\* for L = r\*b. With a new start s, the machine accepts ε and the words that end with b. With q₀ made accepting it accepts `r`, and in fact every word.
```

### Why it works

Each construction is checked by following a path through the new machine and cutting it at its ε-arrows: the pieces are runs of the old machines, and they spell words of the right languages. Conversely, any way of writing a word as such pieces gives a path.

**Theorem.** The regular languages are closed under **union, intersection, complement, concatenation and star**: all the operations of section 2.

### What it's used for

These constructions are exactly how a regular expression becomes an NFA (section 10): each operator in the pattern becomes one of these small constructions.

**In the game.** Gluing maps together with sea currents: a current from each treasure island of the first map to the starting island of the second.

**Check yourself**

1. Build an NFA for {r}{b}\* (an r followed by any number of b's) using the constructions above, starting from a 2-state machine for {r} and a 2-state machine for {b}.
2. Why does the star construction need ε to be accepted even when ε ∉ L?

<details><summary>Answers</summary>

1. For {b}\*: new accepting start t with ε → p₀, p₀ →b p₁, p₁ accepting, p₁ →ε p₀. For {r}{b}\*: q₀ →r q₁, q₁ (no longer accepting) →ε t. Accepting states: t and p₁. (Simplified, this is just q₀ →r q₁ with q₁ accepting and a b-loop on q₁.)
2. By definition L\* includes the concatenation of zero words of L, which is ε.
</details>

---

<a id="regex"></a>
## 10. Regular expressions

**Idea.** A regular expression is a short formula that describes a language, built from single symbols with three operations: **or**, **then**, and **repeat**. Every regular expression describes a regular language, and every regular language has a regular expression.

### Definition

The **regular expressions** over Σ, and the language **L(R)** each one describes, are defined step by step:

- **∅** is a regular expression; L(∅) = ∅.
- **ε** is a regular expression; L(ε) = {ε}.
- Each symbol **σ ∈ Σ** is a regular expression; L(σ) = {σ}.
- If R and S are regular expressions, then so are:
  - **R∪S** (union): L(R∪S) = L(R) ∪ L(S);
  - **RS** (concatenation): L(RS) = L(R)L(S);
  - **R\*** (star): L(R\*) = L(R)\*;
  - **(R)**: brackets, for grouping; L((R)) = L(R).

Nothing else is a regular expression.

### Notation

- **Precedence**: star binds tightest, then concatenation, then union. So `rb*∪g` means `(r(b*))∪g`.
- **Shorthands**: `R+` means `RR*` (one or more), `R?` means `R∪ε` (zero or one). These add convenience, not power.
- Union is written `R∪S`, as for sets. Many programming tools write `R|S` instead, and some textbooks `R+S` (the game accepts `|` when you type).
- Two regular expressions are **equivalent** if they describe the same language: `(r∪b)*` and `(r*b*)*` are equivalent.

### Examples over {r, b}

- `(r∪b)*` : all words, Σ\*.
- `(r∪b)*r` : words that end with r.
- `(r∪b)*rr(r∪b)*` : words that contain rr.
- `b*(rb*rb*)*` : words with an even number of r's.
- `(r∪b)*r(r∪b)(r∪b)` : words whose third symbol from the end is r.
- `r*b*` : some r's, then some b's (including ε).

### Kleene's theorem

**Theorem (Kleene).** A language is regular **if and only if** some regular expression describes it.

**Regular expression → NFA.** By induction on the expression, exactly following its definition:

- ∅: one state, no accepting state. ε: one accepting start state. σ: q₀ →σ q₁, with q₁ accepting.
- R∪S, RS, R\*: the union, concatenation and star constructions of section 9.

This is called **Thompson's construction**. The NFA has at most about twice as many states as the expression has symbols and operators.

**Automaton → regular expression.** This direction uses automata whose arrows carry whole expressions.

**Definition (code map).** A *generalized NFA* (in the game, a **code map**) is like an NFA, but each arrow is labelled by a regular expression. It accepts w if there is a path q₀ →R₁ q₁ →R₂ ⋯ →R_k q_k with q_k accepting, and w can be cut as w = w₁w₂⋯w_k with each wᵢ ∈ L(Rᵢ). An arrow labelled by a single symbol is an ordinary transition.

**Definition (replacing a state).** Let q be a state that is neither the start nor accepting, with loop label R₂ (if q has no loop, read R₂\* as ε). **Replacing q** means: for every state p with an arrow p →R₁ q and every state s with an arrow q →R₃ s (p = s is allowed), put the arrow p →R₁R₂\*R₃ ∪ R₄ s, where R₄ is the label of the arrow already from p to s (leave out ∪ R₄ if there is none); then delete q and every arrow into or out of it.

**Lemma.** Replacing a state keeps the language. *Proof.* Take an accepting path for w. Each time it enters q, it arrives from some p by R₁, loops at q by R₂ some number of times, and leaves to some s by R₃; that stretch of w is in L(R₁R₂\*R₃), so the new arrow p → s covers it, and the rest of the path is unchanged. Conversely, a piece of w read on a new arrow p → s is either read by the old arrow R₄ or splits into pieces for p → q, the loops at q, and q → s, which form a path of the old automaton. ∎

**Theorem (automaton → expression).** Every DFA M has a regular expression for L(M). *Proof.* View M as a code map. Add a new start state with an ε-arrow to the old start, and a new accepting state with ε-arrows from the old accepting states, which stop accepting; the language is unchanged. Replace the old states one at a time: by the lemma the language never changes. In the end only the new start and the new accepting state are left; no arrow enters the start and none leaves the accepting state, so there is at most one arrow between them, and its label (∅ if there is none) is an expression for L(M). ∎ Replacing the states in another order gives an expression that looks different but describes the same language. In the literature this method is called **state elimination**.

```automaton
title: Before: replace q
start p
accept s
at q 1 0
at s 2 0.9
at p 0 0.9
p -r-> q   q -b-> q   q -r-> s
p -b-> s
check: rb*r∪b
---
title: After
start p
accept s
at s 1.7 0
p -rb*r∪b-> s
caption: Replacing q. The path p →r q, the loop b at q and q →r s become one arrow `rb*r`, joined by ∪ with the arrow b that already went from p to s.
```

### Extensions: intersection and complement

Classic regular expressions have only ∪, concatenation and star. It is also useful to allow **R∩S** (words matching both) and **Rᶜ** (words *not* matching R, the complement within Σ\*). Like the star, ᶜ is written after what it applies to and binds just as tightly: `rbᶜ` means r(bᶜ), while `(rb)ᶜ` is every word except rb. These add **no power**: by section 6 the regular languages are closed under intersection and complement, so (by induction on the expression) every expression with ∩ and ᶜ describes a regular language, and by Kleene's theorem that language also has an expression without ∩ and ᶜ. They can make expressions much shorter. For example, "no two r's in a row" is `((r∪b)*rr(r∪b)*)ᶜ`.

### Why it works

The three operations of regular expressions are exactly the operations under which section 9 showed regular languages are closed, and the base cases are tiny automata. Conversely, replacing a state keeps the language the same at every step (the lemma above), because the new arrows describe exactly the stretches of paths that went through it.

### What it's used for

Regular expressions are everywhere in practice: searching with `grep` and in every text editor, validating input (emails, dates, phone numbers), search-and-replace, the tokenizers of compilers (each kind of token is a regular expression), and filtering logs. A caution: many programming-language "regex" engines add features like *backreferences* (`(r*)b\1`, "the same text again") that go **beyond** regular languages, and they can be much slower.

**In the game.** Parrot code is regular expressions: `rb` is a red parrot then a blue one, `r∪b` is red or blue, and `r*` is any number of reds, including none. Matching code to a map is Kleene's theorem in action.

**Check yourself**

1. Describe L(`r(r∪b)*b`) in words.
2. Write a regular expression for "the number of b's is a multiple of 3" over {r, b}.
3. Is `(r*b*)*` equivalent to `(r∪b)*`? Why?

<details><summary>Answers</summary>

1. Words that start with r and end with b.
2. `r*(br*br*br*)*`.
3. Yes. Every word is a concatenation of single symbols, and each single symbol is a word of r\*b\*, so every word is in (r\*b\*)\*. And every word of (r\*b\*)\* is in (r∪b)\*.
</details>

---

<a id="minimize"></a>
## 11. Minimization and the Myhill–Nerode theorem

**Idea.** Two states are **the same** if, from both of them, every possible rest of the word gets the same answer. Merging such states gives the smallest DFA, and that smallest DFA is unique.

### Equivalent states

Let M = (Q, Σ, δ, q₀, F) be a complete DFA in which every state is reachable from q₀.

- A word z **distinguishes** states p and q if exactly one of δ\*(p, z) and δ\*(q, z) is accepting.
- p and q are **equivalent**, written **p ≡ q**, if no word distinguishes them: for every z, δ\*(p, z) ∈ F ⇔ δ\*(q, z) ∈ F.

Equivalent states "represent the same thing" as far as the language is concerned, so one of them is enough.

### Finding them: partition refinement

1. Start with two groups: the accepting states F and the rest Q − F. (The empty word ε distinguishes any accepting state from any non-accepting one.)
2. Repeat: if two states in the same group go, on some symbol σ, to states in **different** groups, split them apart. (If σ followed by z distinguishes their successors, then σz distinguishes them.)
3. When no group splits any more, the groups are exactly the classes of ≡.

The **minimal DFA** has one state per group. A group's arrow on σ goes to the group of any of its members' σ-successors (they all agree, because the groups no longer split). The start state is the group of q₀, and the accepting states are the groups inside F.

**Example.** Section 8 built a 4-state DFA for "contains rr": A = {q₀}, B = {q₀, q₁}, C = {q₀, q₁, q₂}, D = {q₀, q₂}, with C and D accepting.
Groups: {C, D} and {A, B}. On r: A → B and B → C go to different groups, so A and B split. C and D: on r both go to C, on b both go to D. They stay together. Result: {A}, {B}, {C, D}. **Three states**, as in section 4.

```automaton
title: The groups
start A
accept C D
at D 2 1.2
A -r-> B   A -b-> A
B -r-> C   B -b-> A
C -r-> C   C -b-> D
D -r-> C   D -b-> D
loop D below
group A
group B
group C D
check: (r∪b)*rr(r∪b)*
---
title: The minimal DFA
start A
accept CD
at CD 2 0
A -r-> B   A -b-> A
B -r-> CD   B -b-> A
CD -r,b-> CD
check: (r∪b)*rr(r∪b)*
caption: No group splits any more, so each group becomes one state: C and D merge into CD.
```

### The Myhill–Nerode theorem

The same idea works on **words** instead of states, without any machine at all. Let L ⊆ Σ\*.

- A word z **distinguishes** the words x and y (with respect to L) if exactly one of xz and yz is in L.
- x and y are **L-equivalent**, written **x ≡_L y**, if no word distinguishes them.

**Theorem (Myhill–Nerode).**

1. L is regular **if and only if** ≡_L has finitely many classes.
2. If it does, the number of classes is the number of states of the **minimal DFA** for L, and the minimal DFA is **unique** up to renaming its states.

**The lower bound you will use most.** If x₁, …, x_k are words such that every two of them are distinguished by some word, then **every DFA for L has at least k states**.
*Proof:* if a DFA had fewer states, two of the words, say xᵢ and xⱼ, would lead to the same state (pigeonhole). From that state, every continuation z gets the same answer, so xᵢz ∈ L ⇔ xⱼz ∈ L for all z, which contradicts their being distinguished.

**Example (the 2ⁿ of section 8).** L = "the n-th symbol from the end is r". Take any two different words x ≠ y of length n, differing at position i, with xᵢ = r and yᵢ = b. Append any z of length i − 1: now that position is n-th from the end, so xz ∈ L and yz ∉ L. All 2ⁿ words of length n are pairwise distinguished, so every DFA for L has at least 2ⁿ states.

### Why it works

A DFA's state after reading x is all it knows about x. If two words must be treated differently in the future, the DFA must be in different states after them. Conversely, the classes of ≡_L are exactly the different "facts worth keeping", so a DFA with one state per class always exists when there are finitely many. This is the precise form of section 4's slogan, **a state represents a fact**.

### What it's used for

Minimizing reduces the size of circuits and of the tables inside regex engines and compilers. Because the minimal DFA is unique, minimizing two DFAs and comparing the results is another way to check equivalence. The lower bound proves that a machine **cannot** be smaller, which is the first step toward the impossibility results of section 12.

**In the game.** Merging islands that behave the same, and showing two islands are different with one voyage from each, is partition refinement done by hand.

**Check yourself**

1. In the "ends with rb" DFA of section 4, are any two states equivalent?
2. Show that every DFA for "ends with rb" needs 3 states, using three pairwise distinguished words.

<details><summary>Answers</summary>

1. No. `rb` is the only accepting state. ε and r are distinguished by `b` (ε·b = b ∉ L, r·b = rb ∈ L).
2. Take ε, r, rb. ε vs rb: z = ε (rb ∈ L, ε ∉ L). r vs rb: z = ε. ε vs r: z = b. So at least 3 states.
</details>

---

<a id="limits"></a>
## 12. Limits: languages no automaton recognizes

**Idea.** A finite automaton has finite memory. Any language that requires remembering an unbounded amount, like an exact count, is not regular.

### Same state, same future

Once a DFA is in a state q, its answer for the rest of the input depends only on q and on what is still to be read, not on how it got to q. So if two words u and v end in the same state, then for **every** suffix z, uz and vz are both accepted or both rejected: u and v are **not distinguishable**.

*Example.* In the 3-state DFA for "ends with rb", the words rb and brrb both end in the accepting state, and every suffix sends them along the same path.

*In general.* A DFA with n states sorts all words into at most n classes, one for each reachable state. Words that are pairwise distinguishable must reach pairwise different states (this is the lower bound of §11).

### Finite languages are regular

If L is finite, write it as w₁∪w₂∪…∪w_k, a regular expression (or ∅ if L is empty). So every **finite** language is regular. Non-regularity is only possible for infinite languages.

### The first non-regular language

**Theorem.** L = {rⁿbⁿ : n ≥ 0} is not regular.

*First with numbers.* The words r and rr are distinguished by z = b (rb ∈ L, rrb ∉ L); rr and rrrr by z = bb; rrr and rrrrr by z = bbb.

*With variables.* For any i ≠ j, the suffix z = bⁱ distinguishes rⁱ from rʲ: rⁱbⁱ ∈ L but rʲbⁱ ∉ L. So r⁰, r¹, r², … are infinitely many pairwise distinguishable words.

*The pigeonhole proof, first with 3 states.* Suppose a DFA with 3 states recognizes L. The 4 words r⁰, r¹, r², r³ end in only 3 states, so two of them share a state, say r¹ and r³. Then rb and rrrb get the same answer, but rb ∈ L and rrrb ∉ L.

*With n states.* Suppose a DFA with n states recognizes L. The n + 1 words r⁰, r¹, …, rⁿ end in only n states, so two of them, rⁱ and rʲ with i < j, end in the same state (**pigeonhole**). Then rⁱbⁱ and rʲbⁱ get the same answer, but only the first is in L. This holds for every n, so no DFA recognizes L.

The same argument shows that {w : #r(w) = #b(w)} (as many r's as b's) is not regular: rⁱbⁱ is in it and rʲbⁱ is not.

### The pumping lemma

*First an example.* In a DFA with 4 states for r(br)\*bb, the accepted word rbrbb visits the states A, B, C, B, C, D: B repeats, and the part between its two visits, y = br, is a loop. With x = r and z = bb, the words xz = rbb, xyz = rbrbb and xyyz = rbrbrbb are all accepted.

```automaton
start A
accept D
A -r-> B   B -b-> C   C -r-> B   C -b-> D
highlight B C
highlight C B
check: r(br)*bb
caption: The loop y = br (in bold) leaves B and comes back to it. The run can go around it any number of times, or skip it: x = r, then y as often as you like, then z = bb.
```

**Pumping lemma.** If L is regular, there is a number p ≥ 1 (the **pumping length**) such that every word w ∈ L with |w| ≥ p can be written as **w = xyz** with

1. |xy| ≤ p,
2. |y| ≥ 1, and
3. **xyⁱz ∈ L for every i ≥ 0** (y can be repeated any number of times, or removed).

*Why:* take a DFA for L with p states. Reading the first p symbols of w visits p + 1 states, counting the start, so some state repeats (pigeonhole). The part read between the two visits is a loop, y, and a loop can be taken any number of times.

**The proof recipe** for showing that L is **not** regular:

1. Suppose a DFA with p states recognizes L.
2. Choose a word w ∈ L with |w| ≥ p.
3. Take **any** split w = xyz with |xy| ≤ p and |y| ≥ 1 (you don't choose it).
4. Find an i with xyⁱz ∉ L. Then the DFA is wrong about xyⁱz, so no DFA recognizes L.

**Classic exercises.**

- **{rⁿbⁿ}.** First with p = 3 and w = rrrbbb: the allowed splits have y inside rrr, and r | rr | bbb pumped twice gives rrrrrbbb ∉ L. For any p, choose w = rᵖbᵖ. Since |xy| ≤ p, y = rᵐ with 1 ≤ m ≤ p, and xy²z = rᵖ⁺ᵐbᵖ ∉ L.
- **{rⁱbʲ : i > j}.** Choose w = rᵖ⁺¹bᵖ. Pumping up only adds r's, so **pump down**: xz = rᵖ⁺¹⁻ᵐbᵖ, and p + 1 − m ≤ p, so it is not in L. (With w = r²ᵖbᵖ some split survives every i: the choice of w matters.)
- **{r^(n²)}.** Choose w = r^(p²). Then xy²z has p² + m symbols with 1 ≤ m ≤ p, and p² < p² + m < p² + 2p + 1 = (p+1)², so the length is not a square.
- **{ww : w ∈ {r, b}\*}.** Choose w = rᵖbrᵖb. Then y = rᵐ lies in the first block, and xy²z = rᵖ⁺ᵐbrᵖb: if it were uu, each half would contain one b, at its end, so the halves would be rᵖ⁺ᵐb and rᵖb, which differ.

**Its limit.** The pumping lemma only says what regular languages must satisfy. Some non-regular languages satisfy it too, so failing to find a w and an i proves nothing. Myhill–Nerode is a complete test: L is regular exactly when it has finitely many classes.

### What it's used for

Knowing what is impossible saves effort. Matching brackets (`((()))`), checking that every opening HTML tag is closed, and counting tasks cannot be done by any regular expression, so programs use stronger tools (stacks, parsers) for them. This is also why "parse HTML with a regex" is a famous mistake.

**In the game.** A treasure that appears only when there are as many reds as blues can never be drawn on a map: whatever map you try, two different numbers of reds end on the same island.

**Check yourself**

1. Is {rⁿbⁿ : n ≤ 1000} regular?
2. Show that {ww : w ∈ {r, b}\*} is not regular. (Hint: the words rⁿb.)
3. A classmate "proves" (r∪b)\* is not regular with the pumping lemma, choosing w = rᵖ and y = r. What went wrong?

<details><summary>Answers</summary>

1. Yes: it is finite (1001 words).
2. For i ≠ j, the word z = rⁱb distinguishes rⁱb and rʲb: rⁱbrⁱb ∈ L, but rʲbrⁱb ∉ L. Infinitely many pairwise distinguished words, so it is not regular.
3. They chose the split themselves. The opponent chooses the split, and anyway every xyⁱz is in (r∪b)\*, so there is no contradiction: (r∪b)\* is regular.
</details>

---

<a id="next"></a>
## 13. What comes next

### Questions automata can answer

For DFAs (and so for NFAs and regular expressions, after converting), a computer can answer all of these:

| Question | How |
|---|---|
| Is w ∈ L(M)? (*membership*) | Run M on w: |w| steps. |
| Is L(M) = ∅? (*emptiness*) | Is any accepting state reachable from the start? (graph search) |
| Is L(M) infinite? | Is there a loop on some path from the start to an accepting state? |
| Is L(M₁) = L(M₂)? (*equivalence*) | Product for the symmetric difference, then emptiness (section 6), or minimize both and compare (section 11). |

For stronger machines, some of these questions become impossible to answer, so this is a special strength of finite automata.

### Beyond finite memory

- **Pushdown automata and context-free grammars.** Add a stack (unbounded memory, but only its top is visible). Now {rⁿbⁿ} and matching brackets become possible. Every programming language's syntax is described this way, and parsers are built from it.
- **Turing machines.** Add an unbounded tape that can be read and written anywhere. This is a model of every computer program. Even it has limits: some questions, like "does this program ever stop?", no program can answer (the halting problem).

The question of section 1, *what can a machine with this much memory compute?*, is the question of all of theoretical computer science. Finite automata are its first and clearest answer.

### Back to the start

Every example of section 1 is now something you can build and reason about: turnstiles and protocols are DFAs (sections 3–4); combined checks are products (section 6); search patterns are regular expressions, turned into NFAs and DFAs (sections 7–10) and minimized (section 11); and counting, brackets and nesting are beyond finite memory (section 12).

**In the game.** "Is There Any Treasure?" asks the emptiness question on a big map: follow routes from the starting island, and see whether a treasure island can be reached.

**Check yourself**

1. A DFA has 10 states, and its only accepting state can't be reached from the start. What is L(M)?
2. How can emptiness be used to check whether two DFAs accept the same language?
3. Can a DFA with n states accept some word without accepting a word of length less than n?

<details><summary>Answers</summary>

1. L(M) = ∅: no word ends in an accepting state.
2. Build the product DFA for the symmetric difference (accept when exactly one of the two accepts), then check that its language is empty.
3. No. If some accepting state is reachable, a shortest path to it visits each state at most once, so it has fewer than n steps.
</details>

---

<a id="notation"></a>
## Notation at a glance

| Symbol | Meaning | Section |
|---|---|---|
| Σ | alphabet (finite set of symbols) | 2 |
| r, b, g | example symbols (parrot colors) | 2 |
| σ | any symbol of Σ | 2 |
| u, v, w, x, y, z | words | 2 |
| ε | the empty word | 2 |
| \|w\|, #r(w) | length of w; number of r's in w | 2 |
| uv, wⁿ | concatenation; w repeated n times | 2 |
| Σ\*, Σⁿ | all words; words of length n | 2 |
| L, K | languages (sets of words) | 2 |
| Lᶜ | complement Σ\* − L | 2 |
| LK, L\* | concatenation; star | 2 |
| M = (Q, Σ, δ, q₀, F) | a DFA | 3 |
| Q, q, p, s | states | 3 |
| δ(q, σ) | next state | 3 |
| δ\*(q, w) | state after reading w | 3 |
| q₀ | start state | 3 |
| F | accepting states | 3 |
| L(M) | the language of M | 3 |
| (p, q) | a state of a product automaton | 6 |
| N, δ : Q × Σ_ε → ℘(Q) | an NFA | 7 |
| ℘(Q) | the set of all subsets of Q | 7 |
| Σ_ε | Σ ∪ {ε} | 7 |
| E(S) | ε-closure of a set of states | 7 |
| R, S | regular expressions | 10 |
| R∪S, RS, R\* | union, concatenation, star | 10 |
| R∩S, Rᶜ | intersection, complement (extensions) | 10 |
| p ≡ q | equivalent states | 11 |
| x ≡_L y | L-equivalent words (Myhill–Nerode) | 11 |
| p | pumping length | 12 |

<a id="glossary"></a>
## Glossary

- **Accept / reject**: what an automaton answers about a word. See [3](#dfa), [7](#nfa).
- **Accepting state** (final state): a state where ending the run means *accept*. [3](#dfa)
- **Alphabet** Σ: a finite non-empty set of symbols. [2](#words)
- **Closure (of a class of languages)**: applying an operation to languages of the class always gives a language of the class. [6](#closure1), [9](#closure2)
- **Complete DFA**: a DFA with an arrow for every state and symbol. [3](#dfa)
- **Complement**: all words not in L. [2](#words), [6](#closure1)
- **Concatenation**: one word followed by another; LK for languages. [2](#words), [9](#closure2)
- **DFA**: deterministic finite automaton. [3](#dfa)
- **Distinguishing word**: a word that gets different answers. For two automata: [5](#testing). For two states or two words: [11](#minimize)
- **ε (epsilon)**: the empty word. [2](#words)
- **ε-closure**: the states reachable by ε-arrows alone. [7](#nfa)
- **ε-transition**: an NFA arrow taken without reading a symbol. [7](#nfa)
- **Equivalent automata**: automata with the same language. [5](#testing)
- **Equivalent states**: states no word distinguishes. [11](#minimize)
- **Kleene's theorem**: regular expressions and finite automata describe the same languages. [10](#regex)
- **Language**: a set of words. [2](#words)
- **Minimal DFA**: the DFA with the fewest states for a language; it is unique. [11](#minimize)
- **Myhill–Nerode theorem**: L is regular iff ≡_L has finitely many classes. [11](#minimize)
- **NFA**: nondeterministic finite automaton. [7](#nfa)
- **Partial DFA**: a DFA with some arrows missing; a missing arrow rejects. [3](#dfa)
- **Product construction**: running two DFAs at once on pairs of states. [6](#closure1)
- **Pumping lemma**: a property every regular language has; used to prove non-regularity. [12](#limits)
- **Regular expression**: a formula built from symbols with ∪, concatenation and \*. [10](#regex)
- **Regular language**: a language recognized by some DFA. [3](#dfa)
- **Run**: the sequence of states an automaton goes through while reading a word. [3](#dfa)
- **Sink (dead state)**: a non-accepting state that loops to itself on every symbol. [3](#dfa)
- **Star**: zero or more repetitions; L\*. [2](#words), [9](#closure2)
- **Start state** q₀: where every run begins. [3](#dfa)
- **State**: one of the finitely many situations an automaton can be in. [3](#dfa)
- **Subset construction**: turning an NFA into a DFA whose states are sets. [8](#subset)
- **Transition function** δ: the rule for the next state. [3](#dfa), [7](#nfa)
- **Word**: a finite sequence of symbols. [2](#words)

<a id="pirate"></a>
## Pirate ↔ CS dictionary (for the Arrrtomata game)

| In the game | In these notes |
|---|---|
| treasure map | finite automaton |
| island | state |
| the starting island (where every voyage starts) | start state q₀ |
| treasure island (red X) | accepting state |
| parrot color (r, b, g, …) | symbol σ ∈ Σ |
| voyage (the parrots in order) | word w |
| the empty voyage (no parrots) | ε |
| route of a color | transition δ(q, σ) |
| a voyage ends on treasure | the automaton accepts w |
| the voyages that win | the language L(M) |
| lost at sea (no route of that color) | missing transition: the word is rejected |
| cloning machine, clones | nondeterminism (NFA) |
| the fleet of clones | the set of current states |
| sea current (grey route) | ε-transition |
| a voyage on which two maps disagree | distinguishing word |
| sailing two maps at once (Two Captains) | product construction |
| one ship instead of clones | subset construction |
| merging islands that behave the same | minimization |
| parrot code | regular expression |
| a treasure no map can lead to | a non-regular language |
