// ===== CONFIGURACIÓN DE LA ACTIVACIÓN (editar acá) =====
window.RETO_CONFIG = {
  marca: 'SPORT STORE',          // nombre del comercio / marca
  color: '#c6ff00',              // color principal
  premio: '20% OFF',             // texto del premio
  premioDetalle: 'en tu próxima compra',
  vigenciaHoras: 24,             // vigencia del cupón
  topeDiario: 30,                // cupones por día (por pantalla)
  secret: 'cambiar-esta-clave',  // clave para firmar cupones (cambiala por una propia)
  videos: [],                    // ej: ['videos/spot1.mp4','videos/spot2.mp4'] (si está vacío usa slides generados)
  slides: [                      // textos del loop de atracción cuando no hay videos
    ['SUPERÁ', 'TU MARCA'],
    ['NUEVA', 'COLECCIÓN'],
    ['MOVETE.', 'GANÁ.']
  ],
  desafios: {
    izquierda: {id:'sentadillas', nombre:'SENTADILLAS', meta:12, tiempo:40},
    derecha:   {id:'rodillas',    nombre:'RODILLAS ARRIBA', meta:30, tiempo:20}
  }
};
