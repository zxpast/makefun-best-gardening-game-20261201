// Tiny WebAudio blips: every meaningful action answers with sound.
export function makeGardenAudio() {
  let context = null;
  let muted = false;
  function ensure() {
    if (context) return context;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      context = new AC();
    } catch {
      context = null;
    }
    return context;
  }
  function blip(freq, seconds, type, gain) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  }
  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    plant() { blip(330, 0.12, 'triangle', 0.07); },
    water() { blip(520, 0.18, 'sine', 0.06); setTimeout(() => blip(390, 0.15, 'sine', 0.05), 70); },
    harvest() { blip(660, 0.1, 'triangle', 0.09); setTimeout(() => blip(880, 0.14, 'triangle', 0.09), 80); },
    coin() { blip(990, 0.12, 'square', 0.04); },
    error() { blip(160, 0.15, 'sawtooth', 0.05); },
    newDay() { blip(440, 0.12, 'sine', 0.06); setTimeout(() => blip(554, 0.16, 'sine', 0.06), 110); },
    click() { blip(700, 0.05, 'sine', 0.04); },
  };
}
