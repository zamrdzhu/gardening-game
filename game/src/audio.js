// Sunnybrook Garden — tiny synthesised sounds.
// One clear job: every sound the game makes, built with the Web Audio API
// so the game needs no audio files and no network.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function blip(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  const ac = ctx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playSound(name, muted) {
  if (muted) return;
  if (name === 'plant') { blip(320, 0.12, 'triangle'); blip(420, 0.1, 'triangle', 0.06, 0.07); }
  else if (name === 'water') { blip(900, 0.08, 'sine', 0.05); blip(700, 0.08, 'sine', 0.05, 0.09); blip(520, 0.1, 'sine', 0.05, 0.18); }
  else if (name === 'harvest') { blip(523, 0.1, 'triangle'); blip(659, 0.1, 'triangle', 0.08, 0.08); blip(784, 0.16, 'triangle', 0.08, 0.16); }
  else if (name === 'coin') { blip(1046, 0.09, 'sine', 0.07); blip(1318, 0.14, 'sine', 0.07, 0.07); }
  else if (name === 'error') { blip(160, 0.18, 'square', 0.05); }
  else if (name === 'day') { blip(392, 0.14, 'sine', 0.06); blip(523, 0.14, 'sine', 0.06, 0.12); blip(659, 0.2, 'sine', 0.06, 0.24); }
  else if (name === 'weed') { blip(220, 0.08, 'triangle', 0.06); }
}

export function unlockAudio() { ctx(); }
