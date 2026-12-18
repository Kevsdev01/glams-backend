// "2026-12-07 09:00:00" -> Date (hora local del salón)
export const parsearFechaHora = (texto) => {
  const [fecha, hora = '00:00:00'] = texto.split(' ');
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const [horas, minutos] = hora.split(':').map(Number);
  return new Date(anio, mes - 1, dia, horas, minutos);
};

export const capitalizar = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

export const formatearFecha = (fecha) =>
  new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(fecha);

export const formatearHora = (fecha) =>
  new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' }).format(fecha);

// La API devuelve los precios como texto ("45000.00")
export const formatearPrecio = (valor) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(valor));

export const ETIQUETAS_ESTADO = {
  PENDIENTE: 'Pendiente de confirmación',
  CONFIRMADA: 'Confirmada',
  COMPLETADA: 'Completada',
  CANCELADA: 'Cancelada',
  NO_ASISTIO: 'No asistió',
};

export const ETIQUETAS_ROL = {
  CLIENTE: 'Cliente',
  EMPLEADO: 'Equipo',
  ADMIN: 'Administración',
};

// 30 -> "30 min", 60 -> "1 h", 75 -> "1 h 15 min"
export const formatearDuracion = (minutos) => {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas === 0) return `${resto} min`;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
};

// Para buscar sin importar mayúsculas ni tildes: "Uñas" coincide con "unas"
export const normalizar = (texto) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

// Date -> "AAAA-MM-DD" en hora local (el formato que usan la API y los campos de fecha)
export const aISO = (fecha) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;