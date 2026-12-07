/* ===== SECUENCIADOR COLECTIVO · configuración ===== */
const ORQ = {
  titulo: 'ORQUESTA DE CELULARES',
  subtitulo: 'Escaneá el QR · armá tu parte de la base',
  marca: 'FATA STUDIO',          // texto chico de la esquina ('' para ocultarlo)
  bpm: 100,                      // tempo de la base (todos tocan a este tiempo)
  tonica: 57,                    // nota raíz (MIDI 57 = La). Escala pentatónica menor
  escala: [0, 3, 5, 7, 10],
  maxCelus: 8,
  inactivoSeg: 120,              // si un celu no toca nada en este tiempo, libera su lugar (avisa 20 s antes)                   // límite de celulares conectados (máx. 8)
  colores: ['#ff4d6d', '#ffd23f', '#3ddc97', '#4cc9f0', '#b388ff', '#ff9f1c', '#f15bb5', '#00f5d4'],
  whatsapp: ''
};
