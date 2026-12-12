// ===== CONFIGURACIÓN DE LA ACTIVACIÓN (editar acá) =====
window.RETO_CONFIG = {
  marca: 'RUN & BIKE CHALLENGE', // nombre de la experiencia
  auspiciante: 'OPEN SPORT',
  color: '#fbbf07',              // color principal (amarillo)
  rojo: '#ee1a26',               // rojo de marca
  rojoOscuro: '#6d0a12',
  textoInvitacion: 'Superá el desafío y desbloqueá tu recompensa digital',
  premio: 'RECOMPENSA DIGITAL',  // ej: '20% OFF' cuando se defina el beneficio
  premioDetalle: 'Beneficio de ejemplo · a definir junto a Open Sport',
  vigenciaHoras: 24,             // vigencia del cupón
  topeDiario: 30,                // cupones por día (por pantalla)
  segundosPremio: 15,            // cuánto tiempo queda el QR en pantalla
  secret: 'cambiar-esta-clave',  // clave para firmar cupones (cambiala por una propia)
  videos: [],                    // ej: ['videos/spot1.mp4'] (si está vacío usa las pantallas generadas)
  slides: [                      // textos del modo exhibición cuando no hay videos
    ['RUN & BIKE', 'CHALLENGE'],
    ['10 K', '10 DÍAS'],
    ['¿TE ANIMÁS', 'A SUPERARTE?']
  ],
  desafios: {
    izquierda: {id:'rodillas', nombre:'HIGH KNEES',     meta:30, tiempo:20, instruccion:'Elevá las rodillas hasta la cadera, alternando'},
    derecha:   {id:'jacks',    nombre:'JUMPING JACKS',  meta:30, tiempo:30, instruccion:'Abrí y cerrá brazos y piernas'}
  }
};
