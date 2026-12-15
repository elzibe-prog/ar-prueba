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
    /* Pera loca como péndulo 2D sobre rótula (swivel): z = adelante/atrás, x = lateral.
       - gravedad no lineal (sin) + amortiguación por aire + fricción de rótula
       - el tope (tabla) es una elipse: al tocarla rebota con restitución e (los "raps")
       - acoplamiento giroscópico: un golpe algo desviado hace orbitar la bolsa (elipse/círculo como las reales)
       - el aire frena más lo rápido (arrastre cuadrático); la vuelta al reposo es pendular, no lineal */
    const zp = .3, xp = .4, g = 3.5, cl = .15, cq = .03, e = .55, gyro = .9;
    const B = {z: 0, vz: 0, sx: 0, vsx: 0, spin: 0, vspin: 0, squash: 0, level: 'real', zp, xp};
    B.setLevel = l => { B.level = DIF[l] ? l : 'real'; };
    B.update = dt => {
      const ev = [], n = 6, h = dt / n;
      for (let i = 0; i < n; i++) {
        const sp = Math.hypot(B.vz, B.vsx);
        // gravedad pendular (sin) + arrastre lineal y cuadrático
        const az = -g * Math.sin(B.z * 2.2) / 2.2 - (cl + cq * sp) * B.vz - gyro * B.vsx * .35;
        const ax = -g * 1.1 * Math.sin(B.sx * 2.2) / 2.2 - (cl + cq * sp) * B.vsx + gyro * B.vz * .35;
        B.vz += az * h; B.vsx += ax * h; B.z += B.vz * h; B.sx += B.vsx * h;
        // tope elíptico (tabla)
        const q = (B.z / zp) ** 2 + (B.sx / xp) ** 2;
        if (q > 1) {
          const r = 1 / Math.sqrt(q); B.z *= r; B.sx *= r;
          let nz = B.z / (zp * zp), nx = B.sx / (xp * xp); const nl = Math.hypot(nz, nx) || 1; nz /= nl; nx /= nl;
          const vn = B.vz * nz + B.vsx * nx;
          if (vn > 0 && vn < 1.0) { B.vz -= vn * nz; B.vsx -= vn * nx; }   // contacto blando: ya no rebota (como la real tras el 3er golpe)
          else if (vn > 0) {
            B.vz -= (1 + e) * vn * nz; B.vsx -= (1 + e) * vn * nx; B.squash = Math.min(1, B.squash + vn * .3);
            B.vspin += (Math.random() - .5) * vn * 2;            // el rebote le da un poco de giro
            ev.push({type: 'rap', side: nz > 0 ? 'back' : 'front', v: vn, nz, nx});
          }
        }
        // giro propio de la bolsa (se frena por fricción)
        B.spin += B.vspin * h; B.vspin -= B.vspin * 1.2 * h;
        B.squash = Math.max(0, B.squash - h * 9);
      }
      return ev;
    };
    /* ox, oy: distancia del puño al centro de la bolsa en radios (1 = borde) */
    B.tryHit = (strength, ox, oy) => {
      const D = DIF[B.level], d = Math.hypot(ox, oy), resting = Math.hypot(B.vz, B.vsx) < .5 && Math.hypot(B.z, B.sx) < .25, f = resting ? 1 : clamp(-B.z / zp + .45, 0, 1), timing = clamp((f - D.win) / (1 - D.win || 1), 0, 1);
      if (d > D.rad) return {hit: false, why: 'aire', d, f};
      if (f < D.win || (!resting && B.vz > .3)) return {hit: false, why: 'temprano', d, f};
      const pos = clamp(1 - d / D.rad, 0, 1), q = clamp(.6 * pos + .4 * timing, 0, 1);
      // colisión: el golpe empuja al fondo; si la bolsa venía hacia el puño pierde parte de su velocidad (inelástico)
      const lev = clamp(.75 + .25 * (oy + 1), .6, 1.15);               // pegar más abajo da más palanca
      const J = (2.6 + 3.4 * strength) * lev;
      B.vz = Math.max(B.vz, 0) * .25 + J;
      B.vsx += -ox * 2.4 * strength + B.vsx * -.3;
      B.vspin += -ox * 5 * strength; B.squash = Math.min(1, .5 + strength * .5);
      return {hit: true, q, pos, timing, d, f, label: q >= .75 ? 'PERFECTO' : q >= .45 ? 'BIEN' : 'RASPÓN'};
    };
    B.reset = () => { B.z = B.vz = B.sx = B.vsx = B.spin = B.vspin = B.squash = 0; };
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
