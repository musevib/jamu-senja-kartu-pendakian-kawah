// Tiny WebAudio bleeps, no files: a soft pluck for playing a card, a low
// thud for damage, a warm arpeggio for winning. Created lazily on the
// first user gesture so the browser never blocks it.

let ctx = null;

function ensure() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export const sfx = {
  play() { tone(520, 0.12, 'triangle', 0.07); tone(780, 0.1, 'sine', 0.04, 0.03); },
  hit() { tone(140, 0.16, 'square', 0.05); },
  block() { tone(300, 0.12, 'triangle', 0.06); },
  hurt() { tone(110, 0.2, 'sawtooth', 0.05); },
  coin() { tone(990, 0.08, 'sine', 0.06); tone(1320, 0.12, 'sine', 0.05, 0.06); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, i * 0.09)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.06, i * 0.14)); },
  turn() { tone(440, 0.08, 'sine', 0.04); },
};
