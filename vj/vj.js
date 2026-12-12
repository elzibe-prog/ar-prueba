/* formas compartidas por la pantalla y los celulares */
const VJL = (() => {
  const TAU = Math.PI * 2;
  const SHAPES = [{n: 'Líquido', g: '●'}, {n: 'Polígono', g: '⬡'}, {n: 'Onda', g: '〰'}, {n: 'Mandala', g: '✺'}, {n: 'Anillos', g: '◎'}, {n: 'Espiral', g: '➰'}];
  const col = (h, a, l = 62) => `hsla(${((h % 360) + 360) % 360},95%,${l}%,${a})`;
  const peerOpts = () => { const s = new URLSearchParams(location.search).get('srv'); return s ? {host: s.split(':')[0], port: +s.split(':')[1], path: '/', secure: false} : undefined; };
  function glow(c, h, w, a){ c.lineWidth = w * 3.4; c.strokeStyle = col(h, a * .13); c.stroke(); c.lineWidth = w; c.strokeStyle = col(h, Math.min(1, a)); c.stroke(); }
  function poly(c, r, n){ c.beginPath(); for (let i = 0; i <= n; i++){ const a = i / n * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } }
  /* c: contexto 2D · (x,y) centro · s tamaño · n lados/pétalos · h tono · t tiempo (s) · pul 0..1 (pulso) · bp fase del latido 0..1 · ph fase propia */
  function drawShape(c, shape, x, y, s, n, h, t, pul, bp, ph, preview){
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; const w = 1.5 + pul * 2.6; n = Math.max(3, Math.round(n));
    if (shape === 0){
      if (preview){ const gr = c.createRadialGradient(0, 0, 0, 0, 0, s); gr.addColorStop(0, col(h, .95)); gr.addColorStop(1, col(h, 0)); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, s * (.75 + .25 * pul), 0, TAU); c.fill(); }
    } else if (shape === 1){
      const r = s * (.7 + .3 * pul); c.rotate(t * .35 + ph); poly(c, r, n); glow(c, h, w, .9);
      c.rotate(Math.PI / n); poly(c, r * .55, n); glow(c, h + 35, w * .7, .7);
      if (n >= 5){ const k = Math.max(2, Math.floor((n - 1) / 2)); c.beginPath(); for (let i = 0; i < n; i++){ const a = i / n * TAU, b = ((i + k) % n) / n * TAU; c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(b) * r, Math.sin(b) * r); } glow(c, h + 70, w * .5, .45); }
    } else if (shape === 2){
      c.rotate(ph + t * .15); const L = s * 1.7, A = s * .38 * (.35 + pul);
      for (let q = 0; q < 2; q++){ c.beginPath(); for (let i = 0; i <= 48; i++){ const u = i / 48 * 2 - 1, yy = Math.sin(u * Math.PI * (n / 2) + t * 3 + ph + q * 1.6) * A * (1 - u * u * .35) * (q ? .7 : 1); i ? c.lineTo(u * L, yy) : c.moveTo(u * L, yy); } glow(c, h + q * 40, w * (q ? .6 : 1), q ? .6 : .9); }
    } else if (shape === 3){
      const R = s * .5 * (.85 + .15 * pul); c.rotate(t * .2 + ph); c.beginPath(); c.moveTo(R, 0); c.arc(0, 0, R, 0, TAU);
      for (let i = 0; i < n; i++){ const a = i / n * TAU, px = Math.cos(a) * R, py = Math.sin(a) * R; c.moveTo(px + R, py); c.arc(px, py, R, 0, TAU); } glow(c, h, w * .8, .85);
    } else if (shape === 4){
      for (let j = 0; j < 4; j++){ const p = (bp + j / 4) % 1, r = p * s * 1.5; c.beginPath(); c.arc(0, 0, r, 0, TAU); glow(c, h + j * 12, w * .8, (1 - p) * .9); }
      c.fillStyle = col(h, .9); c.beginPath(); c.arc(0, 0, 3 + pul * 5, 0, TAU); c.fill();
    } else if (shape === 5){
      const arms = Math.max(1, Math.round(n / 3));
      for (let a = 0; a < arms; a++){ c.beginPath(); for (let th = 0; th <= TAU * 2; th += .16){ const r = th / (TAU * 2) * s * 1.3 * (.75 + .25 * pul), ang = th + a * TAU / arms + t * .7; const px = Math.cos(ang) * r, py = Math.sin(ang) * r; th ? c.lineTo(px, py) : c.moveTo(px, py); } glow(c, h + a * 25, w, .85); }
    }
    c.restore();
  }
  return {SHAPES, TAU, col, peerOpts, drawShape, glow, poly};
})();
