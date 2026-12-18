import { el } from '../../core/ui.js';
import { formatearDuracion, formatearPrecio } from '../../core/formato.js';

const MAX_SERVICIOS = 5; // el mismo límite que valida la API

export function pintarPasoServicios(zona, { estado, datos, ir }) {
  zona.append(el('h2', {}, '¿Qué te gustaría hacerte?'));

  if (datos.servicios.length === 0) {
    zona.append(el('p', { class: 'vacio' }, 'Aún no hay servicios disponibles para reservar.'));
    return;
  }

  const mensaje = el('p', { class: 'mensaje', role: 'alert' });
  const resumen = el('p', { class: 'resumen', 'aria-live': 'polite' });

  const actualizarResumen = () => {
    const elegidos = datos.servicios.filter((s) => estado.servicios.has(s.port_cita_id));
    const minutos = elegidos.reduce((suma, s) => suma + s.port_cita_duracion_minutos, 0);
    const total = elegidos.reduce((suma, s) => suma + Number(s.port_cita_precio), 0);
    resumen.textContent =
      elegidos.length === 0
        ? 'Aún no has elegido servicios.'
        : `${elegidos.length} elegido${elegidos.length === 1 ? '' : 's'} · ${formatearDuracion(minutos)} · ${formatearPrecio(total)}`;
  };

  const opciones = datos.servicios.map((servicio) => {
    const id = servicio.port_cita_id;
    const casilla = el('input', {
      type: 'checkbox',
      checked: estado.servicios.has(id),
      onchange: (evento) => {
        mensaje.textContent = '';
        if (evento.target.checked) {
          if (estado.servicios.size >= MAX_SERVICIOS) {
            evento.target.checked = false;
            mensaje.textContent = `Puedes elegir hasta ${MAX_SERVICIOS} servicios por cita.`;
            return;
          }
          estado.servicios.add(id);
        } else {
          estado.servicios.delete(id);
        }
        estado.hora = ''; // cambió la duración: hay que volver a elegir la hora
        actualizarResumen();
      },
    });

    return el(
      'label',
      { class: 'opcion' },
      casilla,
      el(
        'span',
        { class: 'opcion-texto' },
        el('strong', {}, servicio.port_cita_nombre),
        el('small', {}, `${servicio.cate_nombre} · ${formatearDuracion(servicio.port_cita_duracion_minutos)}`)
      ),
      el('span', { class: 'opcion-precio' }, formatearPrecio(servicio.port_cita_precio))
    );
  });

  zona.append(
    el('div', { class: 'opciones' }, opciones),
    resumen,
    mensaje,
    el(
      'div',
      { class: 'botones-paso' },
      el(
        'button',
        {
          class: 'btn btn-auto',
          type: 'button',
          onclick: () => {
            if (estado.servicios.size === 0) {
              mensaje.textContent = 'Elige al menos un servicio.';
              return;
            }
            ir('siguiente');
          },
        },
        'Continuar'
      )
    )
  );

  actualizarResumen();
}