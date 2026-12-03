/*
 * Arrrtomata — one voyage on one map (pure, no DOM).
 *
 * Two ways to play, same rules:
 *   - one parrot at a time:  addParrot(c) moves the fleet right away; undo() takes it back;
 *                            anchor() ends the voyage where the fleet is.
 *   - whole word first:      commit(word) loads every parrot before sailing; next() sails one
 *                            parrot per call (so a UI can animate), finish() sails to the end.
 *
 * The voyage keeps the trace of step records produced by Automaton.start / Automaton.step,
 * so a UI only has to draw them. `status` is the outcome if the voyage ended now.
 */
const Voyage = (() => {
  const A = typeof Automaton !== 'undefined' ? Automaton : require('./automaton.js');

  class Voyage {
    /** level: { map, ... } (or a bare map). options.wholeWord selects the mode. */
    constructor(level, { wholeWord = false } = {}) {
      this.map = level.map || level;
      this.wholeWord = wholeWord;
      this.reset();
    }

    reset() {
      this.trace = [A.start(this.map)];
      this.word = '';       // parrots already used
      this.plan = null;     // whole-word mode: the committed word
      this.anchored = false;
    }

    get fleet() { return this.trace[this.trace.length - 1].set; }
    get lastStep() { return this.trace[this.trace.length - 1]; }
    get status() { return A.outcomeOf(this.map, this.fleet); }
    get remaining() { return this.plan === null ? '' : this.plan.slice(this.word.length); }

    /** The voyage is over: anchored, every ship lost, or every committed parrot used. */
    get isOver() {
      if (this.anchored || !this.fleet.length) return true;
      return this.plan !== null && this.word.length === this.plan.length;
    }

    /** Final outcome, or null while the voyage is still going. */
    get outcome() { return this.isOver ? this.status : null; }

    checkColor(c) {
      if (!this.map.alphabet.includes(c)) throw new Error(`No parrot of color "${c}" on this map.`);
    }

    sail(c) {
      const rec = A.step(this.map, this.fleet, c);
      this.trace.push(rec);
      this.word += c;
      return rec;
    }

    // -- one parrot at a time

    addParrot(c) {
      if (this.wholeWord) throw new Error('This voyage takes the whole word first: use commit().');
      if (this.isOver) throw new Error('The voyage is over.');
      this.checkColor(c);
      return this.sail(c);
    }

    undo() {
      if (this.wholeWord || this.trace.length === 1) return false;
      this.trace.pop();
      this.word = this.word.slice(0, -1);
      this.anchored = false;
      return true;
    }

    anchor() {
      this.anchored = true;
      return this.status;
    }

    // -- whole word first

    commit(word) {
      if (!this.wholeWord) throw new Error('This voyage takes one parrot at a time: use addParrot().');
      if (this.plan !== null) throw new Error('The parrots are already on deck.');
      for (const c of word) this.checkColor(c);
      this.plan = word;
    }

    next() {
      if (this.plan === null) throw new Error('Load the parrots with commit() first.');
      if (this.isOver) return null;
      return this.sail(this.plan[this.word.length]);
    }

    finish() {
      while (!this.isOver) this.next();
      return this.outcome;
    }
  }

  return Voyage;
})();

if (typeof module !== 'undefined') module.exports = Voyage;
