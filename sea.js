// Tide · synthesized locally. No AudioContext exists until the first gesture.
(() => {
  'use strict';
  let ctx, master, sleepTimer, version = 0;
  let enabled = false, away = false;

  function compose(c) {
    function gain(value, target) {
      const g = c.createGain();
      g.gain.value = value;
      g.connect(target);
      return g;
    }
    function sine(hz, amplitude, target) {
      const osc = c.createOscillator();
      osc.frequency.value = hz;
      osc.connect(gain(amplitude, target));
      osc.start();
    }
    const out = gain(0, c.destination);

    // Two independent noise channels, with a slowly opening underwater filter.
    const water = c.createBufferSource();
    water.buffer = c.createBuffer(2, 24000 * 11, 24000);
    for (let ear = 0; ear < 2; ear++) {
      const channel = water.buffer.getChannelData(ear);
      for (let i = 0; i < channel.length; i++) channel[i] = 2 * Math.random() - 1;
    }
    const low = c.createBiquadFilter(), high = c.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 94;
    low.frequency.value = 495;
    low.Q.value = -4;
    sine(0.063, 170, low.frequency);
    sine(0.112, 80, low.frequency);
    water.connect(high);
    high.connect(low);
    low.connect(gain(0.085, out));
    water.loop = true;
    water.start();

    // Open fifths. Every voice emerges and recedes on its own tide.
    for (const [hz, level, period] of [
      [146.83, .014, 28], [220, .011, 19], [329.63, .007, 37], [493.88, .003, 45]
    ]) {
      const swell = gain(level, out);
      sine(1 / period, level * 0.91, swell.gain);
      sine(hz, 1, swell);
    }

    // A soft D4 strike. The upper partials decay before the paired strings.
    const key = c.createBuffer(2, 24000 * 6, 24000);
    for (let ear = 0; ear < 2; ear++) {
      const channel = key.getChannelData(ear);
      for (let i = 0; i < channel.length; i++) {
        const t = i / 24000, p = 2 * Math.PI * 293.665 * t;
        const body = .58 * Math.sin(p) + .42 * Math.sin(p * (ear ? 1.0013 : .9991));
        const attack = .18 * Math.sin(2.003 * p) + .06 * Math.sin(3.008 * p);
        channel[i] = .023 * (1 - Math.exp(-18 * t)) * Math.min(1, 6 - t)
          * (body * Math.exp(-.94 * t) + attack * Math.exp(-3 * t));
      }
    }
    const echo = c.createDelay(2);
    echo.delayTime.value = 1.27;
    echo.connect(gain(.25, out));
    echo.connect(gain(.31, echo));

    // Semitones above D4, then silence before each entrance, in seconds.
    const phrase = [
      [9, 1.2], [4, .15], [2, 2.8], [11, 4], [14, .25], [9, .3],
      [4, 2.3], [0, 4.7], [2, .2], [9, 3.2], [4, .1], [-3, 2.4]
    ];
    function play(index) {
      const [pitch, rest] = phrase[index];
      const note = c.createBufferSource();
      note.buffer = key;
      note.playbackRate.value = 2 ** (pitch / 12);
      note.connect(out);
      note.connect(echo);
      note.onended = () => play((index + 1) % phrase.length);
      note.start(c.currentTime + rest);
    }
    play(0);
    return out;
  }

  async function sync() {
    const id = ++version;
    clearTimeout(sleepTimer);
    const hidden = away || document.hidden;
    const audible = enabled && !hidden;
    if (!ctx && !audible) return;
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error('Web Audio unavailable');
      const next = new Audio();
      try { master = compose(next); }
      catch (error) {
        next.close().catch(() => {});
        throw error;
      }
      ctx = next;
    }
    if (audible) {
      await ctx.resume();
      if (id !== version) return;
    }
    const g = master.gain, t = ctx.currentTime, value = g.value;
    g.cancelScheduledValues(t);
    g.setValueAtTime(hidden ? 0 : value, t);
    if (hidden) return ctx.suspend();
    g.linearRampToValueAtTime(audible ? 1 : 0, t + (audible ? 1.6 : .42));
    if (!audible) sleepTimer = setTimeout(() => {
      if (id === version) ctx.suspend().catch(() => {});
    }, 500);
  }

  const refresh = () => { if (ctx) sync().catch(() => {}); };
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('pagehide', () => { away = true; refresh(); });
  window.addEventListener('pageshow', () => { away = false; refresh(); });
  window.seaSound = {
    get on() { return enabled; },
    async set(on) {
      enabled = !!on;
      const request = sync(), id = version;
      try { await request; }
      catch (error) {
        if (id === version) enabled = false;
        throw error;
      }
    }
  };
})();
