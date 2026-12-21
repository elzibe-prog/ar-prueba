/* ===== GRAFITI CON EL CELU · configuración ===== */
const GRAF = {
  titulo: 'GRAFITI · CON EL CELU',
  maxCelus: 6,
  // paleta de la lata (el celu elige el número). h = tono, s = saturación, l = luminosidad. null = arcoíris
  colores: [
    {n: 'Rojo',     h: 2,   s: 92, l: 55}, {n: 'Naranja', h: 26,  s: 95, l: 55}, {n: 'Amarillo', h: 52,  s: 96, l: 56},
    {n: 'Verde',    h: 128, s: 80, l: 50}, {n: 'Celeste', h: 190, s: 92, l: 54}, {n: 'Azul',     h: 222, s: 88, l: 58},
    {n: 'Violeta',  h: 280, s: 82, l: 60}, {n: 'Rosa',    h: 322, s: 92, l: 62}, {n: 'Blanco',   h: 0,   s: 0,  l: 96},
    {n: 'Negro',    h: 0,   s: 0,  l: 8},  {n: 'Arcoíris', h: null}
  ],
  pintura: {duracionSeg: 55, agitar: 0.3},   // segundos de pintura continua por lata; cuánto recarga cada sacudida (0-1)
  amplitudGrados: 50                         // cuánto hay que girar el celu para recorrer toda la pared (ancho)
};
