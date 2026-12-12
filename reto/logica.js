(function(root){
  const C = () => root.RETO_CONFIG || {secret:'x', vigenciaHoras:24};
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
  const sig = b => hash(b + C().secret).toString(36).toUpperCase().padStart(3, '0').slice(-3);
  const L = {};
  /* ---- cupones firmados (se validan sin servidor) ---- */
  L.makeCode = (now = Date.now()) => {
    const ts = Math.floor(now / 60000).toString(36).toUpperCase().padStart(5, '0');
    const rd = Math.random().toString(36).slice(2, 5).toUpperCase().padEnd(3, '0');
    const body = ts + rd; return body + sig(body);
  };
  L.fmt = c => c.slice(0, 4) + '-' + c.slice(4, 8) + '-' + c.slice(8);
  L.verify = (raw, now = Date.now()) => {
    const c = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== 11) return {ok:false, reason:'formato'};
    if (sig(c.slice(0, 8)) !== c.slice(8)) return {ok:false, reason:'firma'};
    const t = parseInt(c.slice(0, 5), 36) * 60000, vig = (C().vigenciaHoras || 24) * 3600000;
    if (t - now > 3600000) return {ok:false, reason:'futuro'};
    if (now - t > vig) return {ok:false, reason:'vencido', issued:t, expires:t + vig};
    return {ok:true, code:c, issued:t, expires:t + vig};
  };
  /* ---- pose ---- */
  const vis = (p, m = .4) => p && (p.visibility === undefined || p.visibility > m);
  L.torso = lm => { const a = lm[11], b = lm[12], c = lm[23], d = lm[24]; if (!vis(a, .5) || !vis(b, .5)) return 0;
    const sy = (a.y + b.y) / 2; if (vis(c) && vis(d)) return Math.abs((c.y + d.y) / 2 - sy); return Math.abs(a.x - b.x) * 1.4; };
  L.pickPose = poses => { let best = null, bt = 0; for (const p of poses || []){ const t = L.torso(p); if (t > bt){ bt = t; best = p; } } return bt > .1 ? best : null; };
  L.handsUp = lm => { const n = lm[0]; return {left:vis(lm[15], .5) && lm[15].y < n.y - .03, right:vis(lm[16], .5) && lm[16].y < n.y - .03}; };
  const ang = (a, b, c, asp) => { const v1x = (a.x - b.x) * asp, v1y = a.y - b.y, v2x = (c.x - b.x) * asp, v2y = c.y - b.y;
    const d = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y); if (!d) return 180; return Math.acos(Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / d))) * 180 / Math.PI; };
  L.makeSquat = () => { let down = false, count = 0;
    return {get count(){ return count; }, reset(){ down = false; count = 0; },
      update(lm, asp = 1.333){ const as = []; for (const [h, k, a] of [[23, 25, 27], [24, 26, 28]]) if (vis(lm[h]) && vis(lm[k]) && vis(lm[a])) as.push(ang(lm[h], lm[k], lm[a], asp));
        if (!as.length) return {ok:false, count}; const A = as.reduce((s, v) => s + v, 0) / as.length;
        let rep = false; if (A < 105) down = true; else if (A > 155 && down){ down = false; count++; rep = true; }
        return {ok:true, angle:A, count, rep}; }}; };
  L.makeKnees = () => { const up = [false, false]; let count = 0;
    return {get count(){ return count; }, reset(){ up[0] = up[1] = false; count = 0; },
      update(lm){ const T = Math.max(.08, L.torso(lm)); let rep = false, seen = 0;
        for (let i = 0; i < 2; i++){ const h = lm[23 + i], k = lm[25 + i]; if (!vis(h) || !vis(k)) continue; seen++;
          if (!up[i] && k.y < h.y + .3 * T){ up[i] = true; count++; rep = true; } else if (up[i] && k.y > h.y + .65 * T) up[i] = false; }
        return {ok:seen > 0, count, rep}; }}; };
  L.makeJacks = () => { let open = false, count = 0;
    return {get count(){ return count; }, reset(){ open = false; count = 0; },
      update(lm){ const need = [11, 12, 15, 16, 27, 28]; if (!need.every(i => vis(lm[i], .4))) return {ok:false, count};
        const sw = Math.max(.05, Math.abs(lm[11].x - lm[12].x)), span = Math.abs(lm[27].x - lm[28].x) / sw, sy = (lm[11].y + lm[12].y) / 2;
        const armsUp = lm[15].y < sy && lm[16].y < sy, armsDown = lm[15].y > sy && lm[16].y > sy;
        let rep = false;
        if (!open && armsUp && span > 1.5){ open = true; count++; rep = true; }
        else if (open && armsDown && span < 1.1) open = false;
        return {ok:true, count, rep, span}; }}; };
  if (typeof module !== 'undefined') module.exports = L; else root.RETO = L;
})(typeof window !== 'undefined' ? window : globalThis);
