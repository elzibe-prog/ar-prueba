(function(root){
  const C = () => root.PENAL_CONFIG || {secret:'x', vigenciaHoras:72};
  const L = {};
  /* geometría del arco en unidades de "ancho de foto" (centro de la foto = 0,0; x derecha, y arriba) */
  L.GOAL = {L:-0.3955, R:0.3585, G:-0.0775, T:0.0992}; L.GOAL.cx = (L.GOAL.L + L.GOAL.R) / 2; L.GOAL.hw = (L.GOAL.R - L.GOAL.L) / 2; L.GOAL.h = L.GOAL.T - L.GOAL.G;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* deslizamiento del dedo -> punto de llegada en el plano del arco + duración del vuelo */
  L.swipeToAim = (dx, dy, dur, sw, sh, rnd = Math.random) => {
    const len = Math.hypot(dx, dy); if (dy > -sh * .05 || len < sh * .09) return null;
    const tan = clamp(dx / -dy, -1.3, 1.3), speed = len / Math.max(30, dur);
    const g = L.GOAL, aimX = g.cx + tan * g.hw * .85 + (rnd() - .5) * .02, aimY = g.G + clamp(len / (sh * .42), .05, 1.35) * g.h * 1.0 + (rnd() - .5) * .012;
    return {aimX, aimY, T:clamp(1.1 - speed * .5, .45, 1)};
  };
  const ZX = [-.26, 0, .26];
  L.keeperPos = zone => ({x:L.GOAL.cx + ZX[zone] * (L.GOAL.hw / .377), y:L.GOAL.G + .075});
  L.pickZone = (rnd = Math.random) => { const r = rnd(); return r < .38 ? 0 : r < .62 ? 1 : 2; };
  L.resolve = (ax, ay, zone) => {
    const g = L.GOAL, m = .012;
    if (ay > g.T + .02 || ax < g.L - .02 || ax > g.R + .02) return 'afuera';
    if (ay > g.T - m || ax < g.L + m || ax > g.R - m) return 'palo';
    const k = L.keeperPos(zone); if (((ax - k.x) / .12) ** 2 + ((ay - k.y) / .105) ** 2 < 1) return 'atajo';
    return 'gol';
  };
  /* cupones firmados: 5 (hora) + 1 (premio) + 2 (azar) + 3 (firma) */
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
  const sig = b => hash(b + C().secret).toString(36).toUpperCase().padStart(3, '0').slice(-3);
  L.makeCode = (tier, now = Date.now()) => { const ts = Math.floor(now / 60000).toString(36).toUpperCase().padStart(5, '0'), rd = Math.random().toString(36).slice(2, 4).toUpperCase().padEnd(2, '0'), body = ts + String(tier) + rd; return body + sig(body); };
  L.fmt = c => c.slice(0, 4) + '-' + c.slice(4, 8) + '-' + c.slice(8);
  L.verify = (raw, now = Date.now()) => {
    const c = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 11) return {ok:false, reason:'formato'};
    if (sig(c.slice(0, 8)) !== c.slice(8)) return {ok:false, reason:'firma'};
    const t = parseInt(c.slice(0, 5), 36) * 60000, vig = (C().vigenciaHoras || 72) * 3600000, tier = +c[5];
    if (t - now > 3600000) return {ok:false, reason:'futuro'}; if (now - t > vig) return {ok:false, reason:'vencido'};
    return {ok:true, code:c, tier, issued:t, expires:t + vig};
  };
  if (typeof module !== 'undefined') module.exports = L; else root.PENAL = L;
})(typeof window !== 'undefined' ? window : globalThis);
