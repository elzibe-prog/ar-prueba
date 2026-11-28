// ===== CONFIGURACIÓN (editar acá) =====
window.PENAL_CONFIG = {
  marca: 'TU MARCA PINTURAS',          // nombre de la marca
  color: '#c6ff00',                    // color principal
  tiros: 3,                            // penales por sesión
  vigenciaHoras: 72,                   // vigencia del cupón
  secret: 'cambiar-esta-clave',        // clave para firmar cupones
  premios: ['5% OFF', '10% OFF', '15% OFF', '20% OFF'],   // según goles: 0, 1, 2, 3
  premioDetalle: 'en pinturas y accesorios',
  endpoint: '',                        // URL de una planilla/servidor que reciba los registros (vacío = solo se guardan en el celular)
  distanciaPenal: 0.5                  // distancia del punto penal al arco (en "anchos de foto"; ajustar con medidas reales)
};
