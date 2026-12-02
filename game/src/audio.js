// All sound is synthesized with WebAudio: no audio files, no network.
// A soft charcoal sizzle runs under play; short blips mark serves, tips,
// mistakes and wave clears. M toggles mute.
export function createAudio() {
  let ctx = null;
  let sizzle = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // Sizzle: looped filtered noise, quiet, like charcoal.
      const len = ctx.sampleRate;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 5200;
      filter.Q.value = 0.6;
      const gain = ctx.createGain();
      gain.gain.value = 0.0;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      sizzle = { gain };
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    try {
      if (ac.state === 'suspended') void ac.resume();
      const t0 = ac.currentTime + when;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Audio is decoration; a failure must never break the game.
    }
  }

  return {
    unlock() {
      ensure();
    },
    setSizzle(on) {
      const ac = ensure();
      if (!ac || !sizzle) return;
      try {
        sizzle.gain.gain.linearRampToValueAtTime(
          on && !muted ? 0.035 : 0.0,
          ac.currentTime + 0.4,
        );
      } catch {
        // Ignore.
      }
    },
    toggleMute() {
      muted = !muted;
      this.setSizzle(!muted);
      return muted;
    },
    get muted() {
      return muted;
    },
    serve(combo) {
      // Rising ding: pitch climbs with the combo.
      const base = 620 + Math.min(combo, 8) * 45;
      tone(base, 0.14, 'sine', 0.16);
      tone(base * 1.5, 0.2, 'sine', 0.12, 0.05);
    },
    tip() {
      tone(880, 0.1, 'triangle', 0.14);
      tone(1174, 0.16, 'triangle', 0.14, 0.08);
    },
    bad() {
      tone(160, 0.25, 'sawtooth', 0.12);
      tone(110, 0.3, 'sawtooth', 0.1, 0.08);
    },
    leave() {
      tone(330, 0.18, 'triangle', 0.1);
      tone(247, 0.24, 'triangle', 0.1, 0.1);
    },
    wave() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, i * 0.09));
    },
    over() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.14));
    },
  };
}
