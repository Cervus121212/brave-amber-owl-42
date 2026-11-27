// Procedural WebAudio sounds — no audio files, no network.
// Every effect is a short oscillator/noise envelope built on first user gesture.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freqA, freqB, dur, type, vol, when = 0) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqB), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const g = c.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(280, 620, 0.16, 'sine', 0.5);
    },
    dash() {
      noise(0.22, 0.4, 1800);
      tone(500, 900, 0.18, 'sawtooth', 0.18);
    },
    corn() {
      tone(880, 880, 0.07, 'sine', 0.4);
      tone(1318, 1318, 0.1, 'sine', 0.4, 0.07);
    },
    feather() {
      tone(660, 660, 0.09, 'triangle', 0.4);
      tone(990, 990, 0.09, 'triangle', 0.4, 0.09);
      tone(1320, 1320, 0.14, 'triangle', 0.4, 0.18);
    },
    thud() {
      tone(140, 50, 0.25, 'sine', 0.7);
      noise(0.15, 0.5, 500);
    },
    knifeWhistle() {
      tone(1800, 900, 0.3, 'sine', 0.16);
    },
    gobble() {
      // Three quick low "gob-gob-gob" blips, the turkey's war cry.
      for (let i = 0; i < 3; i += 1) tone(220 - i * 20, 130, 0.09, 'square', 0.22, i * 0.11);
    },
    hide() {
      tone(400, 200, 0.3, 'triangle', 0.3);
    },
    stageClear() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.35, i * 0.1));
    },
    fanfare() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.4, i * 0.12));
    },
    caught() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.9, 0.25, 'sawtooth', 0.3, i * 0.16));
    },
  };
}
