// Original synthesized instrumental. No recordings or network requests.
(() => {
  let ctx, impulse, piano, guitar;
  let active, enabled = true;
  const button = document.getElementById('sound');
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
    const wave = levels => ctx.createPeriodicWave(new Float32Array(levels.length), new Float32Array(levels));
    guitar = wave([0, 1, .72, .36, .14, -.09, -.19, -.15, -.07, .03, .08, .06, .025]);
    piano = wave([0, 1, .47, .21, .095, .07, .035, .017, .01]);
    ctx.onstatechange = sync;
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

  // 창가에 머문 오후 — a 6/8 fingerstyle verse, refrain and quiet return.
  // Each bar has four guitar strings followed by a six-slot piano line.
  const afternoon = [
    [[50,57,64,66], [0,0,69,74,0,73]],
    [[49,57,64,69], [71,0,69,0,0,0]],
    [[47,54,62,69], [66,0,0,69,71,0]],
    [[42,52,57,61], [69,0,0,0,0,66]],
    [[43,50,59,66], [67,0,69,71,0,74]],
    [[42,50,57,62], [73,0,69,0,0,0]],
    [[40,52,59,62], [64,0,66,67,0,71]],
    [[45,52,59,64], [69,0,0,0,0,73]],

    [[43,50,59,66], [74,0,0,78,0,76]],
    [[45,52,61,64], [76,0,73,0,69,0]],
    [[42,52,57,61], [73,0,74,76,0,78]],
    [[47,54,62,69], [74,0,0,0,71,0]],
    [[43,50,59,66], [71,0,74,81,0,78]],
    [[42,50,57,64], [76,0,74,0,73,0]],
    [[40,52,59,62], [71,0,0,67,69,71]],
    [[45,52,61,64], [69,0,0,0,0,0]],

    [[47,54,62,66], [0,0,69,74,0,73]],
    [[45,52,61,64], [71,0,69,0,0,64]],
    [[43,50,59,66], [66,0,0,67,0,71]],
    [[42,50,57,62], [69,0,0,0,0,0]],
    [[40,52,59,62], [67,0,66,64,0,0]],
    [[45,52,61,64], [0,0,69,73,0,76]],
    [[50,57,64,66], [74,0,0,0,0,0]],
    [[50,57,62,66], [0,0,0,0,0,0]]
  ];

  function folk(out) {
    const room = ctx.createConvolver();
    room.buffer = impulse ||= texture(1.85, 3.4);
    room.connect(gain(out, .29));
    const strings = filter(out, 'peaking', 196, 1.3);
    strings.gain.value = 2;
    const keys = gain(out, 1);
    strings.connect(room);
    keys.connect(room);
    function voice(midi, t, level, length, felt = false) {
      const env = gain(felt ? keys : strings, 0);
      const freq = hz(midi);
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(level, t + (felt ? .013 : .004));
      env.gain.exponentialRampToValueAtTime(level * .42, t + (felt ? .34 : .16));
      env.gain.exponentialRampToValueAtTime(.00001, t + length);
      const tone = filter(env, 'lowpass', felt ? 2350 : 4100);
      tone.frequency.setTargetAtTime(freq * (felt ? 1.6 : 2.5), t + .009, felt ? .18 : .053);
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(felt ? piano : guitar);
      osc.frequency.value = freq;
      osc.detune.setValueAtTime(felt ? 0 : 6, t);
      osc.detune.setTargetAtTime(0, t, .04);
      osc.connect(tone);
      osc.start(t);
      osc.stop(t + length);
      if (felt) {
        const unison = ctx.createOscillator();
        unison.frequency.value = freq * 1.0017;
        unison.connect(gain(env, .23));
        unison.start(t);
        unison.stop(t + length);
      }
    }
    const patterns = [[0,1,3,2,1,2], [0,2,1,3,2,1], [0,1,2,3,1,2]];
    let step = 0, next = ctx.currentTime + .06;
    function schedule() {
      next = Math.max(next, ctx.currentTime + .025);
      while (next < ctx.currentTime + 1.1) {
        const bar = Math.floor(step / 6) % afternoon.length, slot = step % 6;
        const [chord, phrase] = afternoon[bar];
        const refrain = bar >= 8 && bar < 16;
        const pick = patterns[refrain ? 2 : bar % 2][slot];
        const t = next + rand(0, .009);
        if (bar !== 23 || slot < 3) {
          voice(chord[pick], t, (pick ? .083 : .145) * rand(.88, 1.05), pick ? 1.8 : 3.1);
        }
        if (refrain && slot === 3) voice(chord[0], t, .078, 1.65);
        if (phrase[slot]) voice(phrase[slot], t + .023, refrain ? .107 : .091, 3.5, true);
        next += 20 / (refrain ? 69 : 65) * (bar % 8 === 7 && slot > 2 ? 1.08 : 1);
        step++;
      }
    }
    schedule();
    const id = setInterval(schedule, 180);
    return () => clearInterval(id);
  }

  function stop() {
    const { bus, cancel } = active;
    bus.gain.setTargetAtTime(0, ctx.currentTime, .085);
    cancel();
    setTimeout(() => bus.disconnect(), 620);
    active = null;
  }

  function sync() {
    const playing = enabled && ctx?.state === 'running';
    if (playing && !active) {
      const bus = gain(ctx.destination, 0);
      active = { bus, cancel: folk(bus) };
      bus.gain.setTargetAtTime(1, ctx.currentTime, .11);
    } else if (!playing && active) {
      stop();
    }
    button.setAttribute('aria-pressed', String(playing));
    button.lastElementChild.textContent = playing ? 'Music on' : 'Music off';
  }

  function start() {
    try {
      if (!ctx) setup();
      if (ctx.state !== 'running') ctx.resume().catch(sync);
    } catch {
      // Some browsers require a gesture even to create the context.
    }
    sync();
  }

  function toggle() {
    enabled = !active;
    if (enabled) start();
    else sync();
    return !!active;
  }

  // A blocked context stays silent until a gesture. Never override a manual mute.
  function unlock(event) {
    if (enabled && !active && !button.contains(event.target)) start();
  }
  window.studySound = { get playing() { return !!active; }, toggle };
  button.onclick = toggle;
  window.addEventListener('pointerup', unlock);
  window.addEventListener('keydown', unlock);
  start();
})();
