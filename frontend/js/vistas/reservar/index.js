import { api } from '../../core/api.js';
import { el } from '../../core/ui.js';
import {
  parsearFechaHora,
  formatearFecha,
  formatearHora,
  formatearDuracion,
  formatearPrecio,
} from '../../core/formato.js';
import { pintarPasoServicios } from './paso-servicios.js';
import { pintarPasoProfesional } from './paso-profesional.js';
import { pintarPasoHorario } from './paso-horario.js';
import { pintarPasoConfirmar } from './paso-confirmar.js';

const PASOS = [
  { titulo: 'Servicios', pintar: pintarPasoServicios },
  { titulo: 'Profesional', pintar: pintarPasoProfesional },
  { titulo: 'Fecha y hora', pintar: pintarPasoHorario },
  { titulo: 'Confirmar', pintar: pintarPasoConfirmar },
];

const mostrarExito = (contenedor, resultado) => {
  const inicio = parsearFechaHora(resultado.inicio);
  contenedor.replaceChildren(
    el(
      'div',
      { class: 'exito' },
      el('p', { class: 'eyebrow' }, 'Reserva enviada'),
      el('h1', { class: 'titulo-pagina' }, '¡Solicitud recibida!'),
      el(
        'p',
        { class: 'subtitulo' },
        `Tu cita quedó registrada para el ${formatearFecha(inicio)} a las ${formatearHora(inicio)}. El salón la confirmará pronto.`
      ),
      el('p', {}, `Duración: ${formatearDuracion(resultado.duracion_minutos)} · Total: ${formatearPrecio(resultado.total)}`),
      el(
        'div',
        { class: 'botones-paso' },
        el('a', { class: 'btn btn-auto', href: '#/inicio' }, 'Ir al inicio'),
        el('a', { class: 'btn btn-secundario btn-auto', href: '#/servicios' }, 'Ver más servicios')
      )
    )
  );
  window.scrollTo(0, 0);
};

export async function render(contenedor, { usuario, params }) {
  contenedor.append(
    el('p', { class: 'eyebrow' }, 'Reserva tu cita'),
    el('h1', { class: 'titulo-pagina' }, 'Agendar una cita')
  );

  if (usuario.rol !== 'CLIENTE') {
    contenedor.append(el('p', { class: 'vacio' }, 'Esta sección es para clientes. Las reservas del salón se gestionarán desde el panel de administración.'));
    return;
  }

  const [{ data: servicios }, { data: empleados }] = await Promise.all([
    api('/servicios?estado=ACTIVO'),
    api('/empleados'),
  ]);

  // Estado compartido por todos los pasos
  const estado = { paso: 0, servicios: new Set(), empleadoId: null, fecha: '', hora: '' };

  // Si vienen del catálogo con "#/reservar?servicio=3", ese servicio ya queda elegido
  const preseleccion = Number(params.get('servicio'));
  if (servicios.some((s) => s.port_cita_id === preseleccion)) estado.servicios.add(preseleccion);

  const datos = { servicios, empleados };
  const indicador = el('ol', { class: 'pasos', 'aria-label': 'Progreso de la reserva' });
  const zona = el('div', { class: 'paso-zona', tabindex: '-1' });

  const pintar = () => {
    indicador.replaceChildren(
      ...PASOS.map((paso, i) =>
        el(
          'li',
          {
            class: 'paso-indicador',
            'aria-current': i === estado.paso ? 'step' : false,
            'data-hecho': i < estado.paso ? 'true' : false,
          },
          el('span', { class: 'paso-numero' }, String(i + 1)),
          paso.titulo
        )
      )
    );
    zona.replaceChildren();
    PASOS[estado.paso].pintar(zona, { estado, datos, ir });
  };

  // Los pasos piden moverse con ir('siguiente'), ir('atras') o ir('exito', resultado)
  const ir = (destino, resultado) => {
    if (destino === 'exito') {
      mostrarExito(contenedor, resultado);
      return;
    }
    estado.paso += destino === 'siguiente' ? 1 : -1;
    pintar();
    zona.focus(); // el foco pasa al nuevo paso (útil con teclado y lectores de pantalla)
    window.scrollTo(0, 0);
  };

  contenedor.append(indicador, zona);
  pintar();
}