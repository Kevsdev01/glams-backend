import { api } from '../../core/api.js';
import { el } from '../../core/ui.js';
import { aISO, parsearFechaHora, formatearHora } from '../../core/formato.js';
import { botonAtras } from './comun.js';

export function pintarPasoHorario(zona, { estado, ir }) {
  const mensaje = el('p', { class: 'mensaje', role: 'alert' });
  const horas = el('div', { class: 'horas', 'aria-live': 'polite' });
  let consulta = 0; // descarta respuestas viejas si el usuario cambia de fecha rápido

  const pintarHoras = (lista) => {
    if (lista.length === 0) {
      horas.replaceChildren(el('p', { class: 'vacio' }, 'No hay horas libres ese día. Prueba con otra fecha.'));
      return;
    }

    const botones = lista.map((hora) => ({
      hora,
      boton: el(
        'button',
        {
          class: 'chip',
          type: 'button',
          'aria-pressed': String(hora === estado.hora),
          onclick: () => {
            estado.hora = hora;
            botones.forEach((b) => b.boton.setAttribute('aria-pressed', String(b.hora === hora)));
          },
        },
        formatearHora(parsearFechaHora(`${estado.fecha} ${hora}:00`))
      ),
    }));
    horas.replaceChildren(...botones.map((b) => b.boton));
  };

  const cargarHoras = async () => {
    const miConsulta = ++consulta;
    mensaje.textContent = '';

    if (!estado.fecha) {
      horas.replaceChildren();
      return;
    }
    horas.replaceChildren(el('p', { class: 'cargando' }, 'Buscando horas libres…'));

    try {
      const ids = [...estado.servicios].join(',');
      const { data } = await api(
        `/citas/horas-libres?empleadoId=${estado.empleadoId}&fecha=${estado.fecha}&servicios=${ids}`
      );
      if (miConsulta !== consulta) return;

      if (!data.horas.includes(estado.hora)) estado.hora = '';
      pintarHoras(data.horas);
    } catch (error) {
      if (miConsulta !== consulta) return;
      horas.replaceChildren();
      mensaje.textContent = error.message;
    }
  };

  const entradaFecha = el('input', {
    type: 'date',
    id: 'fecha',
    min: aISO(new Date()),
    value: estado.fecha,
    onchange: (evento) => {
      estado.fecha = evento.target.value;
      estado.hora = '';
      cargarHoras();
    },
  });

  zona.append(
    el('h2', {}, '¿Cuándo te viene bien?'),
    el('div', { class: 'campo campo-fecha' }, el('label', { for: 'fecha' }, 'Fecha'), entradaFecha),
    horas,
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
            if (!estado.fecha || !estado.hora) {
              mensaje.textContent = 'Elige una fecha y una hora.';
              return;
            }
            ir('siguiente');
          },
        },
        'Continuar'
      )
    )
  );

  if (estado.fecha) cargarHoras(); // al volver atrás se recuperan las horas del día elegido
}