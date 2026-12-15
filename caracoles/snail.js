/* caracol de tierra dibujado a mano (canvas 2D), mira a la derecha. Lo usan la pantalla y los celulares */
const SNL = (() => {
  const TAU = Math.PI * 2;
  /* c ctx · (x,y) punto de apoyo (centro de la suela) · S tamaño (largo del cuerpo ≈ 2.3 S) · o: {hue, t, spd 0..1, ph, wob 0..1} */
  function draw(c, x, y, S, o){
    const t = o.t || 0, spd = o.spd || 0, ph = o.ph || 0, hue = o.hue == null ? 28 : o.hue;
    c.save(); c.translate(x, y);
    // sombra
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(-.05 * S, .02 * S, 1.15 * S, .13 * S, 0, 0, TAU); c.fill();
    // el cuerpo se estira y encoge al avanzar (onda del pie)
    const w = Math.sin(t * (5 + spd * 9) + ph) * spd, sx = 1 + .07 * w, sy = 1 - .06 * w;
    c.scale(sx, sy);
    // cuerpo
    const bg = c.createLinearGradient(0, -.6 * S, 0, 0); bg.addColorStop(0, '#d8c79c'); bg.addColorStop(.55, '#b9a278'); bg.addColorStop(1, '#8c7752');
    c.fillStyle = bg; c.strokeStyle = 'rgba(60,45,20,.55)'; c.lineWidth = Math.max(1, S * .03); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-1.2 * S, 0);
    c.bezierCurveTo(-.8 * S, -.3 * S, -.25 * S, -.32 * S, .35 * S, -.33 * S);
    c.bezierCurveTo(.7 * S, -.35 * S, .92 * S, -.5 * S, 1.02 * S, -.66 * S);
    c.bezierCurveTo(1.16 * S, -.6 * S, 1.24 * S, -.32 * S, 1.12 * S, -.12 * S);
    c.bezierCurveTo(1.07 * S, -.02 * S, .92 * S, 0, .7 * S, 0);
    c.closePath(); c.fill(); c.stroke();
    // textura (rayitas de la piel)
    c.strokeStyle = 'rgba(70,52,25,.35)'; c.lineWidth = Math.max(1, S * .018);
    for (let i = 0; i < 9; i++){ const u = -1 + i * .2; c.beginPath(); c.moveTo(u * S, -.04 * S); c.quadraticCurveTo((u + .06) * S, -.14 * S, (u + .02) * S, -.22 * S - Math.sin(i * 2.1) * .03 * S); c.stroke(); }
    // brillo húmedo
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = S * .05; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.6 * S, -.2 * S); c.quadraticCurveTo(0, -.3 * S, .6 * S, -.28 * S); c.stroke();
    // tentáculos (los de arriba, largos con ojos) — se mueven más cuando avanza
    const wag = Math.sin(t * 3 + ph) * .1 + Math.sin(t * 9 + ph * 2) * .05 * spd;
    c.strokeStyle = '#9d8860'; c.lineWidth = S * .06; c.lineCap = 'round';
    for (let k = 0; k < 2; k++){
      const bx = .97 * S - k * .16 * S, by = -.62 * S + k * .03 * S, ex = bx + (.2 + wag * (1 + k * .3)) * S + k * -.02 * S, ey = by - (.5 - k * .08) * S;
      c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + .02 * S, (by + ey) / 2, ex, ey); c.stroke();
      c.fillStyle = '#2a2116'; c.beginPath(); c.arc(ex, ey, S * .065, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + S * .02, ey - S * .02, S * .022, 0, TAU); c.fill();
    }
    // tentáculos cortos
    c.strokeStyle = '#a89468'; c.lineWidth = S * .045; c.beginPath(); c.moveTo(1.12 * S, -.3 * S); c.quadraticCurveTo(1.25 * S, -.3 * S, (1.3 + wag * .6) * S, -.24 * S); c.stroke();
    // boquita y mejilla
    c.strokeStyle = 'rgba(60,40,20,.7)'; c.lineWidth = S * .025; c.beginPath(); c.moveTo(1.1 * S, -.2 * S); c.quadraticCurveTo(1.04 * S, -.17 * S, 1.0 * S, -.2 * S); c.stroke();
    c.fillStyle = 'rgba(230,140,120,.35)'; c.beginPath(); c.arc(.94 * S, -.26 * S, S * .06, 0, TAU); c.fill();
    // caparazón: espiral
    const R = .66 * S, cx = -.22 * S, cy = -.66 * S + Math.sin(t * 6 + ph) * .012 * S * spd;
    c.save(); c.translate(cx, cy);
    const sg = c.createRadialGradient(-R * .35, -R * .4, R * .1, 0, 0, R * 1.1);
    sg.addColorStop(0, `hsl(${hue},62%,68%)`); sg.addColorStop(.55, `hsl(${hue},55%,42%)`); sg.addColorStop(1, `hsl(${hue},50%,22%)`);
    c.fillStyle = sg; c.strokeStyle = `hsl(${hue},45%,16%)`; c.lineWidth = Math.max(1.2, S * .035);
    c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.stroke();
    // espiral (arquimediana) más oscura y una clara al lado
    c.lineCap = 'round';
    c.strokeStyle = `hsla(${hue},45%,15%,.8)`; c.lineWidth = Math.max(1, S * .045);
    c.beginPath(); for (let a = 0; a <= TAU * 3.1; a += .14){ const r = R * .96 * (1 - a / (TAU * 3.25)) , px = Math.cos(a + .6) * r, py = Math.sin(a + .6) * r; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    c.strokeStyle = `hsla(${hue},70%,80%,.45)`; c.lineWidth = Math.max(1, S * .02);
    c.beginPath(); for (let a = 0; a <= TAU * 3.1; a += .14){ const r = R * .96 * (1 - a / (TAU * 3.25)) - R * .06, px = Math.cos(a + .6) * r, py = Math.sin(a + .6) * r; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    // brillo
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-R * .38, -R * .45, R * .2, R * .1, -.7, 0, TAU); c.fill();
    c.restore();
    c.restore();
  }
  return {draw};
})();
