import { report } from './errors.ts';

let ac: AudioContext | undefined, master: GainNode | undefined, muted = false;

export const isMuted = () => muted;
export function setMuted(m: boolean) { muted = m; if (master) master.gain.value = m ? 0 : 1; }

// browsers only allow audio after a gesture, so this runs from the first touch
export function unlockAudio() {
  if (ac) { ac.resume().catch(report); return; }
  ac = new AudioContext();
  master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination);
  // surf: looped noise through a lowpass, volume swelling slowly
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
  const lfo = ac.createOscillator(), lfoGain = ac.createGain();
  src.buffer = buf; src.loop = true;
  lp.type = 'lowpass'; lp.frequency.value = 500;
  g.gain.value = 0.05; lfo.frequency.value = 0.15; lfoGain.gain.value = 0.04;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(lp).connect(g).connect(master);
  src.start(); lfo.start();
}

export function suspendAudio(hidden: boolean) {
  if (!ac) return;
  (hidden ? ac.suspend() : ac.resume()).catch(report);
}

function beep(freq: number, dur: number, type: OscillatorType = 'sine', delay = 0) {
  if (!ac || !master) return;
  const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + delay;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.15, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur);
}

export const sfx = {
  // pitch climbs a semitone per shell so a streak is audible
  shell: (streak: number) => beep(880 * 2 ** (Math.min(streak, 12) / 12), 0.12),
  near: () => beep(1320, 0.06, 'triangle'),
  hatch: () => [660, 990].forEach((f, i) => beep(f, 0.12, 'sine', i * 0.08)),
  lost: () => beep(200, 0.25, 'square'),
  tuck: () => beep(300, 0.1, 'triangle'),
  block: () => beep(600, 0.08, 'square'),
  hit: () => beep(110, 0.3, 'sawtooth'),
  death: () => [220, 165, 110].forEach((f, i) => beep(f, 0.3, 'sawtooth', i * 0.15)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.25, 'sine', i * 0.12)),
  pick: () => [784, 1047].forEach((f, i) => beep(f, 0.15, 'triangle', i * 0.08)),
};
