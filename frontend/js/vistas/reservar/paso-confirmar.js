import { api } from '../../core/api.js';
import { el } from '../../core/ui.js';
import {
  parsearFechaHora,
  capitalizar,
  formatearFecha,
  formatearHora,
  formatearDuracion,
  formatearPrecio,
} from '../../core/formato.js';
import { botonAtras } from './comun.js';

const fila = (titulo, valor) => [el('dt', {}, titulo), el('dd', {}, valor)];

export function pintarPasoConfirmar(zona, { estado, datos, ir }) {
  const elegidos = datos.servicios.filter((s) => estado.servicios.has(s.port_cita_id));
  const profesional = datos.empleados.find((e) => e.user_id === estado.empleadoId);
  const inicio = parsearFechaHora(`${estado.fecha} ${estado.hora}:00`);
  const minutos = elegidos.reduce((suma, s) => suma + s.port_cita_duracion_minutos, 0);
  const total = elegidos.reduce((suma, s) => suma + Number(s.port_cita_precio), 0);

  const mensaje = el('p', { class: 'mensaje', role: 'alert' });

  const confirmar = el(
    'button',
    {
      class: 'btn btn-auto',
      type: 'button',
      onclick: async () => {
        mensaje.textContent = '';
        confirmar.disabled = true;
        try {
          const { data } = await api('/citas', {
            metodo: 'POST',
            cuerpo: {
              empleadoId: estado.empleadoId,
              inicio: `${estado.fecha} ${estado.hora}`,
              servicios: [...estado.servicios],
            },
          });
          ir('exito', data);
        } catch (error) {
          // 409: alguien más tomó la hora mientras tanto
          mensaje.textContent =
            error.estado === 409 ? `${error.message}. Vuelve atrás y elige otra hora.` : error.message;
          confirmar.disabled = false;
        }
      },
    },
    'Confirmar reserva'
  );

  zona.append(
    el('h2', {}, 'Revisa tu reserva'),
    el(
      'dl',
      { class: 'resumen-reserva' },
      fila('Servicios', elegidos.map((s) => s.port_cita_nombre).join(', ')),
      fila('Profesional', `${profesional.user_nombre} ${profesional.user_apellido}`),
      fila('Fecha', capitalizar(formatearFecha(inicio))),
      fila('Hora', formatearHora(inicio)),
      fila('Duración', formatearDuracion(minutos)),
      fila('Total', formatearPrecio(total))
    ),
    el(
      'p',
      { class: 'nota' },
      'Tu cita quedará pendiente de confirmación por el salón. El pago se realiza en el salón al finalizar tu servicio.'
    ),
    mensaje,
    el('div', { class: 'botones-paso' }, botonAtras(ir), confirmar)
  );
}