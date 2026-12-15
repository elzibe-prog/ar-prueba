/* motor del punching: detector de golpes (pose) + física de la bolsa + puntaje. Sin DOM, se puede probar en node. */
(function (root) {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DIF = {
    facil: {n: 'Fácil', rad: 1.4, win: 0.0},
    real:  {n: 'Real',  rad: 1.0, win: 0.25},
    pro:   {n: 'Pro',   rad: 0.72, win: 0.5}
  };

  /* ---------- detector de golpes con landmarks de MediaPipe Pose ---------- */
  function makeDetector(o = {}) {
    const P = Object.assign({vThr: 2.6, spThr: 3.0, minExt: .5, cool: .2, rearm: .74}, o);   // velocidades en "largos de brazo" por segundo
    const H = [{n: 'L', s: 11, e: 13, w: 15, i: 19}, {n: 'R', s: 12, e: 14, w: 16, i: 20}];
    const st = H.map(() => ({ext: null, pos: null, t: 0, armed: true, last: -9, peak: 0}));
    const vis = (p, m = .4) => p && (p.visibility === undefined || p.visibility > m);
    const d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
    /* lw: landmarks 3D (idealmente worldLandmarks, en metros) · l2: landmarks de imagen (para posición en pantalla) */
    function update(t, lw, l2) {
      const ev = [], hands = [];
      H.forEach((h, k) => {
        const S = st[k], s = lw[h.s], e = lw[h.e], w = lw[h.w];
        if (!vis(s) || !vis(e) || !vis(w)) { S.ext = null; S.pos = null; hands.push(null); return; }
        const arm = d3(s, e) + d3(e, w); if (arm < .05) { hands.push(null); return; }
        const ext = d3(s, w) / arm, wp = {x: w.x, y: w.y, z: w.z || 0};
        const w2 = l2[h.w], i2 = l2[h.i]; let fx = w2.x, fy = w2.y; if (vis(i2, .3)) { fx = w2.x + (i2.x - w2.x) * .45; fy = w2.y + (i2.y - w2.y) * .45; }
        hands.push({n: h.n, x: fx, y: fy, ext});
        if (S.ext !== null && t > S.t) {
          const dt = t - S.t, ve = (ext - S.ext) / dt, sp = Math.hypot(wp.x - S.pos.x, wp.y - S.pos.y, wp.z - S.pos.z) / dt / arm;
          if (ext < P.rearm || ve < -1) S.armed = true;
          if (S.armed && ve > P.vThr && sp > P.spThr && ext > P.minExt && t - S.last > P.cool) {
            S.armed = false; S.last = t; ev.push({hand: h.n, strength: clamp(Math.max(ve, sp * .8) / 7, .15, 1), x: fx, y: fy, ext, t});
          } else if (S.armed && sp > P.spThr * 1.9 && ext > .65 && t - S.last > P.cool * 1.6) {   // gancho / swing lateral rápido
            S.armed = false; S.last = t; ev.push({hand: h.n, strength: clamp(sp / 9, .15, 1), x: fx, y: fy, ext, t, swing: true});
          }
        }
        S.ext = ext; S.pos = wp; S.t = t;
      });
      return {events: ev, hands};
    }
    return {update, reset() { st.forEach(s => { s.ext = null; s.pos = null; s.armed = true; }); }, P};
  }

  /* ---------- bolsa (pera loca virtual) ---------- */
  function makeBag(o = {}) {
    const zp = .55, k = 3.2, c = .4, e = .82, kx = 16, cx = 1.5;
    const B = {z: 0, vz: 0, sx: 0, vsx: 0, level: 'real'};
    B.setLevel = l => { B.level = DIF[l] ? l : 'real'; };
    B.update = dt => {
      const ev = []; const n = 4, h = dt / n;
      for (let i = 0; i < n; i++) {
        B.vz += (-k * B.z - c * B.vz) * h; B.z += B.vz * h;
        if (B.z > zp) { B.z = zp; if (B.vz > 0) { ev.push({type: 'rap', side: 'back', v: B.vz}); B.vz = -B.vz * e; } }
        else if (B.z < -zp) { B.z = -zp; if (B.vz < 0) { ev.push({type: 'rap', side: 'front', v: -B.vz}); B.vz = -B.vz * e; } }
        B.vsx += (-kx * B.sx - cx * B.vsx) * h; B.sx += B.vsx * h;
      }
      return ev;
    };
    /* ox, oy: distancia del puño al centro de la bolsa en radios (1 = borde) */
    B.tryHit = (strength, ox, oy) => {
      const D = DIF[B.level], d = Math.hypot(ox, oy), resting = Math.abs(B.vz) < .5 && Math.abs(B.z) < .25, f = resting ? 1 : -B.z / zp, timing = clamp((f - D.win) / (1 - D.win || 1), 0, 1);
      if (d > D.rad) return {hit: false, why: 'aire', d, f};
      if (f < D.win) return {hit: false, why: 'temprano', d, f};
      const pos = clamp(1 - d / D.rad, 0, 1), q = clamp(.6 * pos + .4 * timing, 0, 1);
      B.vz = Math.max(B.vz, 0) * .3 + 2.6 + 3.4 * strength; B.vsx += -ox * 2.2 * strength;
      return {hit: true, q, pos, timing, d, f, label: q >= .75 ? 'PERFECTO' : q >= .45 ? 'BIEN' : 'RASPÓN'};
    };
    B.zp = zp; B.reset = () => { B.z = B.vz = B.sx = B.vsx = 0; };
    return B;
  }

  /* ---------- puntaje de una partida ---------- */
  function makeScore() {
    const S = {thrown: 0, hits: 0, combo: 0, best: 0, qsum: 0, perfect: 0};
    S.punch = r => { S.thrown++; if (r.hit) { S.hits++; S.combo++; S.best = Math.max(S.best, S.combo); S.qsum += r.q; if (r.label === 'PERFECTO') S.perfect++; } else S.combo = 0; };
    Object.defineProperty(S, 'prec', {get() { return S.thrown ? Math.round(S.hits / S.thrown * 100) : 0; }});
    Object.defineProperty(S, 'qual', {get() { return S.hits ? Math.round(S.qsum / S.hits * 100) : 0; }});
    S.reset = () => { S.thrown = S.hits = S.combo = S.best = S.qsum = S.perfect = 0; };
    return S;
  }
  const api = {makeDetector, makeBag, makeScore, DIF};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PUNCH = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
