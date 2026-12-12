// Original score and synthesized ambience. No recordings or network requests.
(() => {
  let ctx, noise, impulse, piano, bass;
  let active;
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  const hz = note => 440 * 2 ** ((note - 69) / 12);

  function texture(seconds, decay = 0) {
    const buffer = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const samples = buffer.getChannelData(channel);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = rand(-1, 1) * (decay ? (1 - i / samples.length) ** decay : 1);
      }
    }
    return buffer;
  }

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    noise = texture(5.7);
    const wave = levels => ctx.createPeriodicWave(new Float32Array(levels.length), new Float32Array(levels));
    piano = wave([0, 1, .47, .21, .095, .07, .035, .017, .01]);
    bass = wave([0, .92, .85, .47, .25, .16, .09, .045]);
  }

  function gain(out, amount) {
    const node = ctx.createGain();
    node.gain.value = amount;
    node.connect(out);
    return node;
  }

  function filter(out, type, frequency, q = .7) {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    node.connect(out);
    return node;
  }

  function burst(out, time, peak, attack, length) {
    const env = gain(out, 0);
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(peak, time + attack);
    env.gain.exponentialRampToValueAtTime(.00001, time + length);
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.connect(env);
    source.start(time, rand(0, noise.duration - length), length);
  }

  function rain(out) {
    const layers = [];
    // A distant wash under a closer, gently shifting patter against glass.
    for (const [cutoff, volume, rate] of [[920, .11, .88], [4200, .034, 1.13]]) {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      source.playbackRate.value = rate;
      source.connect(filter(filter(gain(out, volume), 'highpass', 155), 'lowpass', cutoff));
      source.start();
      layers.push(source);
    }
    const glass = [850, 1250, 1960, 3100, 5100].map(f => filter(out, 'bandpass', f, 2.8));
    let next = ctx.currentTime;
    function drops() {
      next = Math.max(ctx.currentTime, next);
      while (next < ctx.currentTime + 1.2) {
        burst(glass[Math.floor(rand(0, glass.length))], next, .014 + Math.random() ** 4 * .15,
          .003, rand(.05, .23));
        next += rand(.01, .088);
      }
    }
    drops();
    const id = setInterval(drops, 250);
    return end => {
      clearInterval(id);
      for (const source of layers) source.stop(end);
    };
  }

  // Walking bass line, close voicing, and two alternating phrases.
  // Each phrase contains swung eighths, with zero marking a rest.
  const score = [
    [[29,33,36,29],[52,57,62,67],[0,0,0,69,72,0,76,0],[81,0,79,76,0,72,69,0]],
    [[28,32,35,34],[50,55,59,63],[74,0,0,0,71,0,67,0],[67,0,71,74,0,0,0,0]],
    [[33,36,40,39],[55,60,64,71],[0,0,69,71,72,0,0,76],[0,76,79,0,83,81,79,76]],
    [[38,36,33,32],[54,60,63,69],[75,0,72,0,0,0,0,0],[75,0,0,0,0,72,69,66]],
    [[31,34,38,37],[53,58,62,69],[0,65,69,70,74,0,0,0],[67,0,0,0,70,72,74,77]],
    [[36,34,31,30],[52,58,62,69],[0,0,0,72,69,0,67,0],[76,0,0,74,0,72,70,0]],
    [[29,33,36,35],[52,57,60,67],[64,0,0,0,0,0,0,0],[69,0,72,76,79,0,0,0]],
    [[36,40,39,37],[52,58,63,69],[0,0,0,0,0,64,67,70],[0,0,0,0,75,76,0,0]],
    [[38,41,40,37],[53,60,64,69],[69,0,0,72,76,0,77,0],[77,0,0,0,0,81,79,77]],
    [[36,40,36,35],[52,55,60,64],[0,76,0,72,0,0,0,0],[76,0,72,0,67,0,0,0]],
    [[34,38,36,34],[53,57,62,65],[0,0,65,69,72,0,74,0],[0,69,72,74,77,0,81,0]],
    [[33,37,33,32],[55,61,64,70],[73,0,0,0,70,0,67,0],[0,79,76,73,70,0,0,0]],
    [[31,34,38,37],[53,58,62,69],[65,0,0,0,0,67,69,70],[69,0,67,0,0,0,0,74]],
    [[36,34,31,30],[52,58,62,67],[0,74,0,0,72,0,70,0],[0,72,70,67,64,0,0,0]],
    [[29,33,36,35],[52,57,62,67],[69,0,0,0,0,0,0,0],[65,0,69,72,76,0,0,0]],
    [[33,36,32,30],[54,60,64,69],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0]]
  ];

  function jazz(out) {
    const room = ctx.createConvolver();
    room.buffer = impulse || (impulse = texture(1.85, 3.4));
    room.connect(gain(out, .23));
    const keys = gain(out, .88);
    keys.connect(room);
    const brushes = filter(out, 'highpass', 3600);
    const snare = filter(out, 'bandpass', 1850, .8);
    const kick = filter(out, 'lowpass', 110);
    function note(midi, time, volume, length, low = false) {
      const env = gain(low ? out : keys, 0);
      env.gain.setValueAtTime(0, time);
      env.gain.linearRampToValueAtTime(volume, time + .009);
      env.gain.exponentialRampToValueAtTime(volume * .46, time + .19);
      env.gain.exponentialRampToValueAtTime(.00002, time + length);
      const freq = hz(midi);
      const felt = filter(env, 'lowpass', low ? 720 : 3100);
      felt.frequency.setTargetAtTime(low ? 190 : freq * 1.5, time + .012, low ? .066 : .135);
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(low ? bass : piano);
      osc.frequency.value = freq;
      if (low) {
        osc.detune.setValueAtTime(26, time);
        osc.detune.setTargetAtTime(0, time, .035);
      } else {
        const string = ctx.createOscillator();
        string.frequency.value = freq * 2.004;
        string.connect(gain(env, .11));
        string.start(time);
        string.stop(time + length);
      }
      osc.connect(felt);
      osc.start(time);
      osc.stop(time + length);
    }
    const beat = 60 / 112;
    const comp = [[0,3,6], [1,4], [0,5], [2,5,7], [0,3], [1,4,7], [0,5], [2,6]];
    let step = 0, next = ctx.currentTime + .06;
    function schedule() {
      next = Math.max(next, ctx.currentTime + .025);
      while (next < ctx.currentTime + 1.1) {
        const bar = Math.floor(step / 8), slot = step % 8;
        const [walk, chord, phraseA, phraseB] = score[bar % score.length];
        const melody = (Math.floor(bar / score.length) % 2 ? phraseB : phraseA)[slot];
        const t = next + rand(0, .009);
        if (slot % 2 === 0) {
          note(walk[slot / 2], t, slot % 4 ? .095 : .112, .87, true);
          burst(kick, t, slot % 4 ? .16 : .32, .007, .26);
          burst(brushes, t, slot % 4 ? .038 : .022, .045, .62);
          if (slot % 4) burst(snare, t + .012, rand(.047, .067), .006, .28);
        }
        if (comp[bar % comp.length].includes(slot)) {
          chord.forEach((n, i) => note(n, t + .007 * i, rand(.026, .04), slot % 2 ? .62 : 1.55));
        }
        if (melody) note(melody, t + .019, rand(.068, .09), slot % 2 ? .96 : 1.72);
        if (slot % 4 === 3) burst(brushes, t, rand(.017, .026), .004, .22);
        if (bar % 4 === 3 && slot === 5) burst(snare, t, .028, .009, .18);
        next += beat * (slot % 2 ? .36 : .64);
        step++;
      }
    }
    schedule();
    const id = setInterval(schedule, 180);
    return () => clearInterval(id);
  }

  window.studySound = {
    toggle() {
      if (!ctx) setup();
      if (ctx.state !== 'running') ctx.resume();
      if (active) {
        const { bus, stopJazz, stopRain } = active;
        const now = ctx.currentTime;
        bus.gain.setTargetAtTime(0, now, .085);
        stopJazz();
        stopRain(now + .58);
        setTimeout(() => bus.disconnect(), 620);
        active = null;
        return false;
      }
      const bus = gain(ctx.destination, 0);
      const stopJazz = jazz(bus);
      const stopRain = rain(gain(bus, .18));
      bus.gain.setTargetAtTime(1, ctx.currentTime, .19);
      active = { bus, stopJazz, stopRain };
      return true;
    }
  };
})();
