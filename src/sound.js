// Every sound is made in code, so there are no audio files to load.
let audio;
let muted = false;

export const setMuted = value => { muted = value; };

// Browsers only allow sound after a click or tap, so take-off calls this.
export function wake() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audio ??= new Audio();
  audio.resume();
}

function tone(from, to, length, { type = 'triangle', volume = .12, delay = 0 } = {}) {
  const at = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(.001, at + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length);
}

const SOUNDS = {
  letter: () => { tone(660, 680, .09); tone(990, 1010, .16, { delay: .07 }); },
  hit: () => { tone(170, 45, .45, { type: 'sawtooth', volume: .16 }); tone(900, 120, .12, { type: 'square', volume: .05 }); },
  over: () => tone(420, 110, .8, { volume: .14, delay: .1 }),
};

export function play(name) {
  if (audio && !muted) SOUNDS[name]?.();
}
