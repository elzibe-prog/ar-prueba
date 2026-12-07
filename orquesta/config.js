/* ===== ORQUESTA DE CELULARES · configuración ===== */
const ORQ = {
  titulo: 'ORQUESTA DE CELULARES',
  subtitulo: 'Escaneá el QR · cada celu es un instrumento',
  marca: 'FATA STUDIO',          // texto chico de la esquina (poné '' para ocultarlo)
  bpm: 100,                      // tempo de la base
  tonica: 57,                    // nota raíz (MIDI 57 = La). Escala: pentatónica menor, suena bien toque lo que toque
  escala: [0, 3, 5, 7, 10],
  colores: ['#ff4d6d', '#ffd23f', '#3ddc97', '#4cc9f0', '#b388ff', '#ff9f1c', '#f15bb5', '#00f5d4'],
  metaEnergia: 100,              // la barra colectiva llena = DROP
  subeporToque: 0.8,             // cuánto sube la barra cada toque
  bajaPorSeg: 3,                 // cuánto cae sola por segundo
  premio: '¡Lo lograron! Mostrá esta pantalla en el stand para tu premio.',
  whatsapp: ''                   // ej: '5492235123456' (opcional: botón en el celu al hacer DROP)
};
