import { el } from '../../core/ui.js';
import { botonAtras } from './comun.js';

const iniciales = (empleado) => `${empleado.user_nombre[0]}${empleado.user_apellido[0]}`.toUpperCase();

export function pintarPasoProfesional(zona, { estado, datos, ir }) {
  zona.append(el('h2', {}, '¿Con quién quieres tu cita?'));

  if (datos.empleados.length === 0) {
    zona.append(
      el('p', { class: 'vacio' }, 'Por ahora no hay profesionales disponibles para reservar.'),
      el('div', { class: 'botones-paso' }, botonAtras(ir))
    );
    return;
  }

  const mensaje = el('p', { class: 'mensaje', role: 'alert' });

  const opciones = datos.empleados.map((empleado) =>
    el(
      'label',
      { class: 'opcion' },
      el('input', {
        type: 'radio',
        name: 'profesional',
        value: empleado.user_id,
        checked: estado.empleadoId === empleado.user_id,
        onchange: () => {
          estado.empleadoId = empleado.user_id;
          estado.hora = ''; // las horas libres dependen del profesional
          mensaje.textContent = '';
        },
      }),
      el('span', { class: 'avatar', 'aria-hidden': 'true' }, iniciales(empleado)),
      el('span', { class: 'opcion-texto' }, el('strong', {}, `${empleado.user_nombre} ${empleado.user_apellido}`))
    )
  );

  zona.append(
    el('div', { class: 'opciones' }, opciones),
    mensaje,
    el(
      'div',
      { class: 'botones-paso' },
      botonAtras(ir),
      el(
        'button',
        {
          class: 'btn btn-auto',
          type: 'button',
          onclick: () => {
            if (estado.empleadoId === null) {
              mensaje.textContent = 'Elige a un profesional.';
              return;
            }
            ir('siguiente');
          },
        },
        'Continuar'
      )
    )
  );
}