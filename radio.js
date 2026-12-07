// Vida Rápida — radio del auto: música que el juego compone en el momento (nunca suena igual)
(function () {
  const R = window.RADIO = { st: 0, vol: 0 };
  const ST = [null,
    { n: 'Cumbia Turbo 98.3', bpm: 98, kind: 'cumbia', root: 50, scale: [0, 2, 4, 5, 7, 9, 11] },
    { n: 'Trap Nocturno 104.5', bpm: 140, kind: 'trap', root: 41, scale: [0, 2, 3, 5, 7, 8, 10] },
    { n: 'Lo-fi del Río 89.1', bpm: 78, kind: 'lofi', root: 48, scale: [0, 2, 3, 5, 7, 9, 10] },
    { n: 'Rock Ruta 101.7', bpm: 128, kind: 'rock', root: 40, scale: [0, 3, 5, 7, 10] }];
  R.stations = ST;
  let AC = null, out = null, noise = null, next = 0, step = 0, song = null, iv = null;
  const N = m => 440 * Math.pow(2, (m - 69) / 12);
  function env(t, a, d, v) { const g = AC.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + a + d); g.connect(out); return g }
  function osc(type, f, t, d, v, a = .005, slide) { const o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d * .8); o.connect(env(t, a, d, v)); o.start(t); o.stop(t + a + d + .05) }
  function hit(t, f, d, v, type = 'highpass') { const s = AC.createBufferSource(); s.buffer = noise; const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; s.connect(fl); fl.connect(env(t, .002, d, v)); s.start(t, Math.random()); s.stop(t + d + .05) }
  const kick = (t, v = .5) => osc('sine', 150, t, .25, v, .002, 45), snare = (t, v = .2) => { hit(t, 1500, .16, v); osc('triangle', 190, t, .08, v * .5) }, hat = (t, v = .06, d = .04) => hit(t, 7000, d, v);
  // una "canción": acordes y motivo que se repiten (así suena a tema, no a ruido)
  function newSong(s) { const r = () => Math.floor(Math.random() * s.scale.length); const prog = s.kind === 'lofi' ? [0, 5, 3, 4] : s.kind === 'trap' ? [0, 5, 3, 6] : s.kind === 'rock' ? [0, 3, 4, 0] : [0, 3, 4, 3];
    const motif = Array.from({ length: 16 }, (_, i) => (i % 2 && Math.random() < .5) ? -1 : r()), motif2 = motif.map(m => m < 0 ? -1 : (m + (Math.random() < .3 ? 2 : 0)) % s.scale.length); return { prog, motif, motif2, bars: 0, len: 32 + Math.floor(Math.random() * 16) } }
  const deg = (s, d, oct = 0) => s.root + s.scale[((d % s.scale.length) + s.scale.length) % s.scale.length] + 12 * (oct + Math.floor(d / s.scale.length));
  function schedule() { const s = ST[R.st]; if (!s || !AC) return; const spb = 60 / s.bpm / 4; // semicorcheas
    while (next < AC.currentTime + .25) { const t = next, i = step % 16, bar = Math.floor(step / 16), ch = song.prog[bar % 4], mo = (bar % 8 < 4 ? song.motif : song.motif2)[i];
      if (s.kind === 'cumbia') { if (i % 4 === 0) kick(t, .35); hat(t, i % 2 ? .05 : .08, .05); if (i % 4 === 2) hit(t, 3000, .09, .09, 'bandpass'); if (i === 4 || i === 12) snare(t, .12);
        if ([0, 3, 6, 8, 11, 14].includes(i)) osc('triangle', N(deg(s, ch + (i > 7 ? 4 : 0), -1)), t, .18, .22); if (i % 4 === 2) [0, 2, 4].forEach(k => osc('square', N(deg(s, ch + k, 1)), t, .07, .025)); if (mo >= 0 && i % 2 === 0) osc('square', N(deg(s, mo + ch, 1)), t, .14, .045) }
      else if (s.kind === 'trap') { if (i === 0 || i === 10) { kick(t, .55); osc('sine', N(deg(s, ch, -1)), t, .9, .35, .005, N(deg(s, ch, -1)) * .9) } if (i === 8) snare(t, .25); hat(t, .05, .03); if (bar % 2 && i > 12) hat(t + spb / 2, .04, .02);
        if (mo >= 0 && i % 4 === 0) osc('sine', N(deg(s, mo, 2)), t, .5, .05) }
      else if (s.kind === 'lofi') { if (i === 0 || i === 7) kick(t, .3); if (i === 8) { snare(t, .08); hit(t, 900, .2, .04, 'lowpass') } if (i % 2 === 0) hat(t, .025, .05); if (i === 0) [0, 2, 4, 6].forEach(k => osc('triangle', N(deg(s, ch + k)), t, spb * 14, .03, .05));
        if (mo >= 0 && i % 4 === 2) osc('sine', N(deg(s, mo, 1)), t, .45, .05, .02); if (i % 8 === 0) hit(t, 4000, .3, .006) }
      else if (s.kind === 'rock') { if (i % 8 === 0 || i === 6) kick(t, .45); if (i === 4 || i === 12) snare(t, .22); if (i % 2 === 0) hat(t, .06, .05); osc('sawtooth', N(deg(s, ch, -1)), t, spb * .9, .06); if (i % 2 === 0) osc('sawtooth', N(deg(s, ch, -1) + 7), t, spb * .9, .035); if (mo >= 0 && i % 4 === 0) osc('square', N(deg(s, mo, 1)), t, .2, .04) }
      next += spb; step++; if (step % 16 === 0) { song.bars++; if (song.bars >= song.len) { song = newSong(s); step = 0; jingle(next) } } } }
  function jingle(t) { const s = ST[R.st]; [0, 4, 7, 12].forEach((k, i) => osc('triangle', N(s.root + 24 + k), t + i * .1, .2, .05)); R.onSong && R.onSong(s) }
  R.init = ac => { if (AC || !ac) return; AC = ac; out = AC.createGain(); out.gain.value = 0; const comp = AC.createDynamicsCompressor(); out.connect(comp); comp.connect(AC.destination);
    const len = AC.sampleRate; noise = AC.createBuffer(1, len, AC.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    iv = setInterval(schedule, 90) };
  R.set = i => { R.st = i; if (!AC) return; if (ST[i]) { next = AC.currentTime + .1; step = 0; song = newSong(ST[i]) } };
  R.next = () => { R.set((R.st + 1) % ST.length); return ST[R.st] };
  R.volume = v => { if (!out) return; out.gain.setTargetAtTime(v, AC.currentTime, .25) };
})();
