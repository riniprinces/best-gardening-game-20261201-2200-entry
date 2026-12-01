// Audio: tiny synthesised sounds, WebAudio only — no audio files, no network.
// A soft pluck for planting, a splash for watering, a chime for harvest,
// and a gentle two-note daybreak. M toggles mute.
let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensure() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  plant() { tone(420, 0.12, 'triangle', 0.18, 0, 300); },
  water() { tone(900, 0.18, 'sine', 0.12, 0, 500); tone(1200, 0.14, 'sine', 0.07, 0.06, 700); },
  harvest() { tone(660, 0.1, 'triangle', 0.2); tone(880, 0.16, 'triangle', 0.2, 0.07); },
  coin() { tone(990, 0.09, 'square', 0.08); tone(1320, 0.14, 'square', 0.08, 0.06); },
  weed() { tone(220, 0.1, 'sawtooth', 0.1, 0, 140); },
  error() { tone(180, 0.14, 'square', 0.1, 0, 120); },
  daybreak() { tone(523, 0.16, 'sine', 0.12); tone(784, 0.22, 'sine', 0.12, 0.12); },
  click() { tone(700, 0.05, 'triangle', 0.1); },
};
