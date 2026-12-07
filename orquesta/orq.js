/* ===== sonido y reloj compartidos ===== */
const Orq = (() => {
  const INST = [{n:'Bajo', oct:-1}, {n:'Campana', oct:1}, {n:'Pluck', oct:0}, {n:'Arpa', oct:1}, {n:'Sinte', oct:0}];
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  let nb = null;
  function noiseBuf(ac){ if (nb && nb.sampleRate === ac.sampleRate) return nb; nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nb; }
  function impulse(ac){ const n = Math.floor(ac.sampleRate * 1.8), b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++){ const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); } return b; }
  function makeOut(ac){
    const inn = ac.createGain(), lp = ac.createBiquadFilter(), comp = ac.createDynamicsCompressor(), mst = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 18000; mst.gain.value = .9; inn.connect(lp); lp.connect(comp);
    const dl = ac.createDelay(2), fb = ac.createGain(), dw = ac.createGain(); dl.delayTime.value = .45; fb.gain.value = .42; dw.gain.value = 0; lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(dw); dw.connect(comp);
    const cv = ac.createConvolver(), rw = ac.createGain(); cv.buffer = impulse(ac); rw.gain.value = 0; lp.connect(cv); cv.connect(rw); rw.connect(comp);
    comp.connect(mst); mst.connect(ac.destination);
    inn.fx = {delay: v => { dw.gain.value = v * .7; }, rev: v => { rw.gain.value = v * 1.1; }, filter: v => { lp.frequency.value = 250 * Math.pow(2, v * 6.1); }, tempo: sd => { dl.delayTime.value = Math.min(1.9, sd * 3); }};
    return inn;
  }
  function env(ac, g, t, a, peak, d){ g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  function kick(ac, o, t, v = 1){ const os = ac.createOscillator(), g = ac.createGain(); os.frequency.setValueAtTime(150, t); os.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(.9 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); os.connect(g).connect(o); os.start(t); os.stop(t + .4); }
  function noise(ac, o, t, f, type, dur, v, q = 1){ const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf(ac); fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(fl).connect(g).connect(o); s.start(t, Math.random() * .5); s.stop(t + dur + .02); }
  const hat = (ac, o, t, v = .25) => noise(ac, o, t, 7500, 'highpass', .05, v);
  const clap = (ac, o, t) => { noise(ac, o, t, 1600, 'bandpass', .05, .5, 2); noise(ac, o, t + .012, 1600, 'bandpass', .14, .5, 2); };
  function bass(ac, o, t, m, dur){ const os = ac.createOscillator(), fl = ac.createBiquadFilter(), g = ac.createGain(); os.type = 'sawtooth'; os.frequency.value = mtof(m); fl.type = 'lowpass'; fl.frequency.setValueAtTime(900, t); fl.frequency.exponentialRampToValueAtTime(180, t + dur); env(ac, g, t, .005, .45, dur); os.connect(fl).connect(g).connect(o); os.start(t); os.stop(t + dur + .1); }
  function pad(ac, o, t, ms, dur){ const g = ac.createGain(), fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 1100; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.12, t + .35); g.gain.linearRampToValueAtTime(.0001, t + dur); fl.connect(g).connect(o);
    for (const m of ms) for (const d of [-7, 7]){ const os = ac.createOscillator(); os.type = 'sawtooth'; os.frequency.value = mtof(m); os.detune.value = d; os.connect(fl); os.start(t); os.stop(t + dur + .05); } }
  function voice(ac, o, t, inst, m, v = 1){
    const f = mtof(m), g = ac.createGain();
    if (inst === 0){ const os = ac.createOscillator(), fl = ac.createBiquadFilter(); os.type = 'sawtooth'; os.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(1100, t); fl.frequency.exponentialRampToValueAtTime(220, t + .4); env(ac, g, t, .004, .55 * v, .45); os.connect(fl).connect(g).connect(o); os.start(t); os.stop(t + .6); }
    else if (inst === 1){ const c = ac.createOscillator(), mo = ac.createOscillator(), mg = ac.createGain(); c.frequency.value = f; mo.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(1, t + 1); mo.connect(mg).connect(c.frequency); env(ac, g, t, .003, .35 * v, 1.2); c.connect(g).connect(o); c.start(t); mo.start(t); c.stop(t + 1.4); mo.stop(t + 1.4); }
    else if (inst === 2){ const os = ac.createOscillator(), fl = ac.createBiquadFilter(); os.type = 'triangle'; os.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(3200, t); fl.frequency.exponentialRampToValueAtTime(500, t + .3); env(ac, g, t, .003, .5 * v, .35); os.connect(fl).connect(g).connect(o); os.start(t); os.stop(t + .5); }
    else if (inst === 3){ const a = ac.createOscillator(), b = ac.createOscillator(); a.frequency.value = f; b.type = 'triangle'; b.frequency.value = f * 2; const bg = ac.createGain(); bg.gain.value = .25; env(ac, g, t, .005, .4 * v, .75); a.connect(g); b.connect(bg).connect(g); g.connect(o); a.start(t); b.start(t); a.stop(t + .9); b.stop(t + .9); }
    else { const os = ac.createOscillator(), fl = ac.createBiquadFilter(), lf = ac.createOscillator(), lg = ac.createGain(); os.type = 'square'; os.frequency.value = f; lf.frequency.value = 6; lg.gain.value = 6; lf.connect(lg).connect(os.detune); fl.type = 'lowpass'; fl.frequency.value = 1700; env(ac, g, t, .02, .25 * v, .3); os.connect(fl).connect(g).connect(o); os.start(t); lf.start(t); os.stop(t + .45); lf.stop(t + .45); }
  }
  const noteFor = (inst, pad, tonica, escala) => tonica + 12 * INST[inst % INST.length].oct + escala[pad % escala.length] + 12 * Math.floor(pad / escala.length);

  /* ===== pistas del secuenciador ===== */
  const TRACKS = [
    {n:'Bombo', kind:'kick', def:[0,4,8,12]},
    {n:'Hi-hat', kind:'hat', def:[2,6,10,14]},
    {n:'Bajo', kind:'v', inst:0, def:{0:0,3:0,6:2,8:0,11:0,14:3}},
    {n:'Sinte', kind:'v', inst:4, def:{}},
    {n:'Caja', kind:'clap', def:[4,12]},
    {n:'Campana', kind:'v', inst:1, def:{}},
    {n:'Pluck', kind:'v', inst:2, def:{}},
    {n:'Arpa', kind:'v', inst:3, def:{}}
  ];
  function defSteps(i){ const d = TRACKS[i].def, a = new Array(16).fill(-1); if (Array.isArray(d)) d.forEach(x => a[x] = 0); else for (const k in d) a[+k] = d[k]; return a; }
  function strip(ac, o){ const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 12000; g.gain.value = .9; f.connect(g).connect(o); return f; }
  const setBright = (f, v) => { f.frequency.value = 250 * Math.pow(2, v * 5.6); };
  function trig(ac, node, t, ti, v, tonica, escala, shift, trans){
    const T = TRACKS[ti];
    if (T.kind === 'kick') kick(ac, node, t); else if (T.kind === 'hat') hat(ac, node, t, .3); else if (T.kind === 'clap') clap(ac, node, t);
    else voice(ac, node, t, T.inst, noteFor(T.inst, v, tonica, escala) + 12 * (shift || 0) + (trans || 0), 1);
  }
  const peerOpts = () => { const s = new URLSearchParams(location.search).get('srv'); return s ? {host: s.split(':')[0], port: +s.split(':')[1], path: '/', secure: false} : undefined; };
  const isMuted = (V, ti, s) => { const k = TRACKS[ti].kind; if (V.brkUntil > s && s >= V.brkFrom) return true; if (V.mute === 'rhythm') return k === 'v'; if (V.mute === 'melody') return k !== 'v'; if (V.mute === 'nobass') return ti === 2; return false; };
  return {isMuted, TRACKS, defSteps, strip, setBright, trig, INST, mtof, makeOut, kick, hat, clap, bass, pad, voice, noteFor, peerOpts};
})();
