import { api } from '../core/api.js';
import { el } from '../core/ui.js';
import { formatearPrecio, formatearDuracion, normalizar } from '../core/formato.js';

const tarjetaServicio = (servicio, puedeReservar) =>
  el(
    'article',
    { class: 'servicio' },
    el('p', { class: 'servicio-categoria' }, servicio.cate_nombre),
    el('h2', {}, servicio.port_cita_nombre),
    el(
      'p',
      { class: 'servicio-datos' },
      `${formatearDuracion(servicio.port_cita_duracion_minutos)} · `,
      el('strong', {}, formatearPrecio(servicio.port_cita_precio))
    ),
    puedeReservar
      ? el('a', { class: 'btn btn-auto', href: `#/reservar?servicio=${servicio.port_cita_id}` }, 'Reservar')
      : null
  );

export async function render(contenedor, { usuario }) {
  const puedeReservar = usuario.rol === 'CLIENTE';
  const [{ data: servicios }, { data: categorias }] = await Promise.all([
    api('/servicios?estado=ACTIVO'),
    api('/categorias'),
  ]);

  contenedor.append(
    el('p', { class: 'eyebrow' }, 'Nuestro catálogo'),
    el('h1', { class: 'titulo-pagina' }, 'Servicios'),
    el('p', { class: 'subtitulo' }, 'Elige el ritual que más se acomode a ti.')
  );

  if (servicios.length === 0) {
    contenedor.append(el('p', { class: 'vacio' }, 'Pronto publicaremos nuestros servicios.'));
    return;
  }

  // Estado de los filtros: se cambia aquí y la lista se vuelve a pintar
  const estado = { texto: '', categoriaId: null };

  const filtrar = () => {
    const texto = normalizar(estado.texto.trim());
    return servicios.filter(
      (s) =>
        (estado.categoriaId === null || s.cate_id === estado.categoriaId) &&
        (texto === '' || normalizar(`${s.port_cita_nombre} ${s.cate_nombre}`).includes(texto))
    );
  };

  const lista = el('div', { class: 'rejilla-servicios' });
  const resumen = el('p', { class: 'resumen', 'aria-live': 'polite' });

  // Solo se ofrecen las categorías que tienen al menos un servicio activo
  const categoriasConServicios = categorias.filter((c) => servicios.some((s) => s.cate_id === c.cate_id));
  const opciones = [
    { etiqueta: 'Todos', id: null },
    ...categoriasConServicios.map((c) => ({ etiqueta: c.cate_nombre, id: c.cate_id })),
  ];

  const botones = opciones.map(({ etiqueta, id }) => ({
    id,
    boton: el(
      'button',
      {
        class: 'chip',
        type: 'button',
        onclick: () => {
          estado.categoriaId = id;
          pintar();
        },
      },
      etiqueta
    ),
  }));

  const pintar = () => {
    const resultado = filtrar();
        lista.replaceChildren(...resultado.map((s) => tarjetaServicio(s, puedeReservar)));
    resumen.textContent =
      resultado.length === 0
        ? 'No encontramos servicios con esos criterios.'
        : `${resultado.length} ${resultado.length === 1 ? 'servicio' : 'servicios'}`;
    botones.forEach(({ id, boton }) => boton.setAttribute('aria-pressed', String(id === estado.categoriaId)));
  };

  const buscador = el('input', {
    type: 'search',
    id: 'buscar',
    placeholder: 'Buscar un servicio…',
    autocomplete: 'off',
    oninput: (evento) => {
      estado.texto = evento.target.value;
      pintar();
    },
  });

  contenedor.append(
    el(
      'div',
      { class: 'herramientas' },
      el(
        'div',
        { class: 'campo campo-buscar' },
        el('label', { for: 'buscar', class: 'solo-lector' }, 'Buscar servicios'),
        buscador
      ),
      el('div', { class: 'chips', role: 'group', 'aria-label': 'Filtrar por categoría' }, botones.map((b) => b.boton))
    ),
    resumen,
    lista
  );

  pintar();
}