// Página de un concesionario de planes de ahorro. Las páginas fijas plan-<slug>.html (para Google) ya traen el contenido
// y data-pc-slug en <main>; acá se refresca con los datos al día. La plantilla plan-concesionario.html?c=<slug> lo carga todo.
import './styles/main.css';

import { initHeader } from './ui/header.js';
import { initDrawer } from './ui/drawer.js';
import { initAuth } from './ui/auth.js';
import { $ } from './ui/dom.js';
import { esc } from './lib/html.js';
import { rpc } from './data/autosReales.js';
import { renderPlanConcesionario, seoPlanConcesionario } from './render/planConcesionario.js';

document.documentElement.classList.add('js');
initHeader();
initDrawer();
initAuth();

const main = $('[data-pc-main]');
const slug = main.dataset.pcSlug || new URLSearchParams(location.search).get('c') || '';

(async () => {
  let c = null;
  if (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    try { c = await rpc('mkt_plan_concesionario', { p_slug: slug }); } catch { c = null; }
  }
  if (!c) {
    if (main.dataset.pcSlug) return; // la página fija ya tiene contenido: si falla la red, se queda como está
    main.innerHTML = `<div class="container-x py-16 text-center"><p class="text-[22px] font-bold">No encontramos ese concesionario</p>
      <a href="./planes-de-ahorro.html" class="btn-primary mt-6 h-[48px] !px-6">Ver todos los planes de ahorro</a></div>`;
    return;
  }
  main.innerHTML = renderPlanConcesionario(c);
  if (!main.dataset.pcSlug) document.title = seoPlanConcesionario(c).title;
})();

// Clic a WhatsApp o Llamar: se cuenta (anónimo) sin frenar la acción
main.addEventListener('click', (e) => {
  const a = e.target.closest('[data-pl-clic]');
  if (a) rpc('mkt_registrar_clic_plan', { p_id: a.dataset.id, p_tipo: a.dataset.plClic }).catch(() => {});
});
