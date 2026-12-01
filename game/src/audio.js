// Tiny WebAudio synth for Neon Tide — every sound is generated, no
// audio files ship with the game. Unlocks on the first user gesture.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch (err) {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function blip(freqStart, freqEnd, seconds, type, gainValue) {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), now + seconds);
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  return {
    unlock() { ensureContext(); },
    toggleMute() { muted = !muted; return muted; },
    shoot() { blip(880, 320, 0.09, 'square', 0.05); },
    collect(risky) { blip(risky ? 1320 : 990, risky ? 1980 : 1480, 0.12, 'sine', 0.09); },
    emberPop() { blip(220, 60, 0.22, 'sawtooth', 0.10); },
    hit() { blip(160, 40, 0.4, 'sawtooth', 0.14); },
    waveClear() {
      blip(523, 523, 0.1, 'triangle', 0.08);
      setTimeout(() => blip(659, 659, 0.1, 'triangle', 0.08), 90);
      setTimeout(() => blip(784, 784, 0.18, 'triangle', 0.08), 180);
    },
    gameOver() { blip(392, 98, 0.7, 'triangle', 0.12); },
  };
}
