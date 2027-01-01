/* Background music, played note by note with Web Audio. There are no sound files: the tunes are made up here. */
const MOODS = {
  lobby: {
    bpm: 104,
    chords: [
      [48, 52, 55, 59],
      [45, 48, 52, 55],
      [50, 53, 57, 60],
      [43, 47, 50, 53],
    ],
    kick: 'x.....x.x.......',
    snare: '....x.......x..x',
    hat: '..x...x...x...x.',
    bass: '0..0..2...0.3.2.',
    lead: ['4.2.1...2...4...', '5...4.2.....1.2.', '2.4.5...4.2.....', '1...2...1.......'],
  },
  race: {
    bpm: 136,
    chords: [
      [45, 48, 52, 57],
      [41, 45, 48, 53],
      [48, 52, 55, 60],
      [43, 47, 50, 55],
    ],
    kick: 'x...x...x...x...',
    snare: '....x.......x...',
    hat: '..x...x...x..xx.',
    bass: '0.0.0.2.0.0.3.2.',
    lead: ['0.1.2.1.3.2.1.2.', '0.1.2.1.3.2.1.2.', '2.1.0.1.2.3.2.1.', '3...2...1...2...'],
  },
  party: {
    bpm: 122,
    chords: [
      [48, 52, 55, 60],
      [41, 45, 48, 53],
      [43, 47, 50, 55],
      [48, 52, 55, 60],
    ],
    kick: 'x...x...x...x...',
    snare: '....x.......x.x.',
    hat: '..x...x...x...x.',
    bass: '0..0..0.2..2..3.',
    lead: ['2.2.3...2.3.4...', '5...4.3.4...3...', '3.3.4...3.2.1...', '2.3.4.5.6.......'],
  },
};
/* The last half minute of a race: the same tune, faster. */
MOODS.rush = { ...MOODS.race, bpm: 164 };

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
/** What sounds on a sixteenth-note step: [instrument, midi note, length in steps]. */
function musicStep(mood, step) {
  const m = MOODS[mood],
    bar = Math.floor(step / 16),
    i = step % 16,
    c = m.chords[bar % 4],
    out = [];
  for (const k of ['kick', 'snare', 'hat']) if (m[k][i] === 'x') out.push([k, 0, 1]);
  if (m.bass[i] !== '.') out.push(['bass', c[+m.bass[i]] - 12, 2]);
  if (i === 4 || i === 12) for (const n of c.slice(1)) out.push(['chord', n + 12, 2]);
  // The melody rests for four bars out of every twelve, so it never wears out its welcome.
  const d = m.lead[bar % 4][i];
  if (Math.floor(bar / 4) % 3 < 2 && d !== '.') out.push(['lead', c[d % 4] + 24 + 12 * Math.floor(d / 4), 2]);
  return out;
}

// biome-ignore lint/correctness/noUnusedVariables: tv.js uses it
const Music = {
  bus: null,
  mood: null,
  step: 0,
  next: 0,
  /** Call often. Plays the mood, or falls silent when it is null. */
  tick(ac, mood) {
    if (!this.bus) {
      this.bus = ac.createGain();
      this.bus.gain.value = 0;
      this.bus.connect(ac.destination);
      this.noise = ac.createBuffer(1, ac.sampleRate / 4, ac.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (mood !== this.mood) {
      if (!mood || !this.mood) this.bus.gain.setTargetAtTime(mood ? 0.55 : 0, ac.currentTime, 0.04);
      // Speeding up carries on with the tune. Any other change starts a new one.
      if (!(mood === 'rush' && this.mood === 'race')) this.step = 0;
      this.mood = mood;
    }
    if (!mood) return;
    if (this.next < ac.currentTime) this.next = ac.currentTime + 0.05;
    const len = 15 / MOODS[mood].bpm;
    for (; this.next < ac.currentTime + 0.3; this.next += len)
      for (const [k, n, l] of musicStep(mood, this.step++)) this.play(ac, k, n, this.next, l * len);
  },
  play(ac, kind, note, at, len) {
    const [type, vol, time] = {
      kick: ['sine', 0.32, 0.16],
      snare: ['highpass', 0.1, 0.12],
      hat: ['highpass', 0.05, 0.04],
      bass: ['triangle', 0.22, len * 1.1],
      chord: ['triangle', 0.045, len * 1.4],
      lead: ['square', 0.032, len * 1.3],
    }[kind];
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0008, at + time);
    g.connect(this.bus);
    let s;
    if (type === 'highpass') {
      const f = ac.createBiquadFilter();
      f.type = type;
      f.frequency.value = kind === 'hat' ? 7000 : 1800;
      s = ac.createBufferSource();
      s.buffer = this.noise;
      s.connect(f).connect(g);
    } else {
      s = ac.createOscillator();
      s.type = type;
      s.frequency.setValueAtTime(kind === 'kick' ? 130 : hz(note), at);
      if (kind === 'kick') s.frequency.exponentialRampToValueAtTime(45, at + 0.12);
      s.connect(g);
    }
    s.start(at);
    s.stop(at + time);
  },
};
if (typeof module !== 'undefined') module.exports = { MOODS, musicStep };
