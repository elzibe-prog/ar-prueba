/* ===== CARRERA DE CARACOLES · configuración ===== */
const CAR = {
  titulo: 'CARRERA DE CARACOLES',
  marca: 'FATA',
  taps: 90,          // apretadas necesarias para llegar a la meta (más = carrera más larga)
  maxTapsSeg: 14,    // tope de apretadas por segundo que se cuentan (evita trampas con autoclick)
  maxCaracoles: 8,   // hasta 8 pistas
  timeoutSeg: 40,    // si ya llegó alguien y otros no, se cierra la carrera tras estos segundos
  nombres: ['Turbo','Mate','Chispita','Rayo','Cachito','Fernet','Lenteja','Pancho','Tano','Facu','Churrasco','Dulce de Leche','Bondi','Sopapa','Chimichurri','Chamamé','Don Caracol','Milanesa','Pochoclo','Yerba']
};
