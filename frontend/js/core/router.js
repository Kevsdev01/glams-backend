import { el } from './ui.js';

const vistaNoEncontrada = (porDefecto) =>
  el(
    'div',
    { class: 'vista' },
    el('h1', { class: 'titulo-pagina' }, 'No encontramos esta página'),
    el('p', {}, el('a', { href: `#${porDefecto}` }, 'Volver al inicio'))
  );

// rutas: { '/inicio': () => import('../vistas/inicio.js'), ... }
// Cada vista exporta una función render(contenedor, contexto)
export function iniciarRouter({ rutas, contenedor, contexto, porDefecto = '/inicio', alCambiar }) {
  let version = 0;

  const navegar = async () => {
    // "#/reservar?servicio=3" -> ruta "/reservar" y parámetros servicio=3
    const hash = window.location.hash.slice(1);
    const indice = hash.indexOf('?');
    const ruta = (indice === -1 ? hash : hash.slice(0, indice)) || porDefecto;
    const params = new URLSearchParams(indice === -1 ? '' : hash.slice(indice + 1));
    const miVersion = ++version;

    alCambiar?.(ruta);
    contenedor.setAttribute('aria-busy', 'true');
    contenedor.replaceChildren(el('p', { class: 'cargando' }, 'Cargando…'));

    let vista;
    try {
      const cargador = Object.hasOwn(rutas, ruta) ? rutas[ruta] : null;
      if (!cargador) {
        vista = vistaNoEncontrada(porDefecto);
      } else {
        const modulo = await cargador();
        vista = el('div', { class: 'vista' });
        await modulo.render(vista, { ...contexto, params });
      }
    } catch (error) {
      vista = el('p', { class: 'mensaje', role: 'alert' }, error.message || 'No se pudo cargar esta sección');
    }

    // Si mientras tanto el usuario fue a otra vista, esta respuesta ya no sirve
    if (miVersion !== version) return;

    contenedor.replaceChildren(vista);
    contenedor.removeAttribute('aria-busy');
    contenedor.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };

  window.addEventListener('hashchange', navegar);
  navegar();
}