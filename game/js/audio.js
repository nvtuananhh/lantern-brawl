// audio.js — tiny WebAudio bleeps, no external files.
// Every sound is synthesised at run time: a short oscillator blip, a noise
// burst for whooshes, and a low gong for the KO. Nothing is fetched.

const AudioFX = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch (e) {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    jab() { tone(220, 0.07, 'square', 0.10, 140); },
    heavy() { tone(140, 0.14, 'sawtooth', 0.14, 70); noise(0.08, 0.10, 900); },
    block() { tone(520, 0.05, 'triangle', 0.10, 420); },
    jump() { noise(0.12, 0.07, 2400); },
    special() { tone(660, 0.25, 'sine', 0.12, 180); noise(0.2, 0.08, 1800); },
    hit() { tone(180, 0.09, 'square', 0.16, 90); noise(0.06, 0.12, 700); },
    ko() { tone(98, 0.9, 'sine', 0.22, 49); tone(147, 0.7, 'triangle', 0.12, 73); },
    bell() { tone(880, 0.5, 'sine', 0.16, 880); tone(1320, 0.4, 'sine', 0.08, 1320); },
    roundWin() { tone(523, 0.12, 'triangle', 0.12); setTimeout(() => tone(659, 0.12, 'triangle', 0.12), 110); setTimeout(() => tone(784, 0.25, 'triangle', 0.14), 220); },
  };
})();
