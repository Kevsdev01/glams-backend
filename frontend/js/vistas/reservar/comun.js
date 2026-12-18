import { el } from '../../core/ui.js';

export const botonAtras = (ir) =>
  el('button', { class: 'btn btn-secundario btn-auto', type: 'button', onclick: () => ir('atras') }, 'Atrás');