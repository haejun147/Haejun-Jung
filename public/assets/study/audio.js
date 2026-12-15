// Original synthesized scores. No recordings or network requests.
(() => {
  let ctx, noise, impulse, piano, bass, guitar;
  let active, track = 'folk';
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
    noise ||= texture(1);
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

  function play(choice = track) {
    if (choice !== 'folk' && choice !== 'jazz') return false;
    if (!ctx) setup();
    if (ctx.state !== 'running') ctx.resume();
    if (active && choice === track) return true;
    if (active) stop();
    track = choice;
    const bus = gain(ctx.destination, 0);
    const cancel = track === 'folk' ? folk(bus) : jazz(bus);
    bus.gain.setTargetAtTime(1, ctx.currentTime, .11);
    active = { bus, cancel };
    return true;
  }

  window.studySound = {
    get track() { return track; },
    get playing() { return !!active; },
    play,
    toggle() {
      if (!active) return play();
      stop();
      return false;
    }
  };
})();
