// Planes de ahorro: vitrina de vendedores de plan de los concesionarios (los carga el admin).
// Paso 1: elegir el concesionario. Paso 2: elegir el vendedor y escribirle por WhatsApp o llamarlo.
// Cada toque en WhatsApp o Llamar suma un clic anónimo para las estadísticas del admin.
import './styles/main.css';

import { initHeader } from './ui/header.js';
import { initDrawer } from './ui/drawer.js';
import { initAuth } from './ui/auth.js';
import { $ } from './ui/dom.js';
import { esc } from './lib/html.js';
import { icon } from './lib/icons.js';
import { planImgUrl } from './lib/fotos.js';
import { rpc } from './data/autosReales.js';
import { waRda } from './render/home2.js';
import { urlPlanConcesionario } from './render/planConcesionario.js';

document.documentElement.classList.add('js');
initHeader();
initDrawer();
initAuth();

/** Marcas de un concesionario (puede tener varias, separadas por coma). */
const marcasDe = (c) => String(c.marca || '').split(',').map((m) => m.trim()).filter(Boolean);
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const iniciales = (n) => n.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

function tarjetaConcesionario(c) {
  const logo = planImgUrl(c.logo);
  const n = c.vendedores?.length ?? 0;
  return `
  <li>
    <a href="${esc(urlPlanConcesionario(c.slug))}" class="group flex h-full w-full flex-col items-center rounded-[20px] border border-line bg-white p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-[0_18px_40px_-18px_rgba(64,95,242,0.45)]" aria-label="Planes de ahorro de ${esc(c.nombre)}">
      <span class="grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-xl bg-white p-2">
        ${logo ? `<img src="${esc(logo)}" alt="" width="200" height="150" loading="lazy" decoding="async" class="max-h-full max-w-full object-contain" />`
               : `<span class="grid h-16 w-16 place-items-center rounded-2xl bg-[#EEF1FB] text-[22px] font-bold text-brand">${esc(iniciales(c.nombre))}</span>`}
      </span>
      <span class="mt-3 text-[16px] font-bold leading-snug">${esc(c.nombre)}</span>
      <span class="mt-0.5 text-[13px] text-ink/60">${esc(c.marca)}${c.ciudad ? ` · ${esc(c.ciudad)}` : ''}</span>
      ${n ? `<span class="mt-2 rounded-full bg-soft px-2.5 py-0.5 text-[12px] font-medium text-ink/70">${n} ${n === 1 ? 'vendedor' : 'vendedores'}</span>`
          : '<span class="mt-2 rounded-full bg-[#FFF4D6] px-2.5 py-0.5 text-[12px] font-medium text-[#8A5A00]">Próximamente</span>'}
    </a>
  </li>`;
}


(async () => {
  const lista = $('[data-pl-concesionarios]');
  $('[data-pl-sumate]').href = waRda('¡Hola! Vendo planes de ahorro en un concesionario y quiero aparecer en la página de Planes de ahorro de Red de Autos.');
  let datos = [];
  try { datos = await rpc('mkt_planes_publicos'); } catch { datos = []; }
  if (!Array.isArray(datos)) datos = [];
  // Links viejos (?c=<id>): llevan a la página del concesionario
  const viejo = datos.find((c) => c.id === new URLSearchParams(location.search).get('c'));
  if (viejo) { location.replace(urlPlanConcesionario(viejo.slug)); return; }

  if (!datos.length) {
    lista.innerHTML = `
      <li class="col-span-full rounded-[24px] border border-dashed border-line p-8 text-center sm:p-12">
        <span class="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-soft text-brand">${icon('handshake', 'h-6 w-6')}</span>
        <p class="mt-4 text-[20px] font-bold">Pronto vas a encontrar acá a los vendedores de planes de ahorro</p>
        <p class="mx-auto mt-2 max-w-[520px] text-[15px] text-ink/70">De los concesionarios de Tucumán, con contacto directo por WhatsApp o teléfono.</p>
      </li>`;
    return;
  }

  const marcas = [...new Set(datos.flatMap(marcasDe))].sort((a, b) => a.localeCompare(b, 'es'));
  if (marcas.length > 1) {
    $('[data-pl-marcas]').innerHTML = ['', ...marcas].map((m, i) => `<label class="filter-pill"><input type="radio" name="pl-marca" value="${esc(m)}" class="sr-only" ${i ? '' : 'checked'} /><span>${esc(m || 'Todas')}</span></label>`).join('');
  }
  $('[data-pl-filtros]').hidden = false;
  $('[data-pl-paso1]').hidden = false;

  const pintar = () => {
    const q = norm($('[data-pl-q]').value.trim());
    const marca = $('[name="pl-marca"]:checked')?.value ?? '';
    const vis = datos.filter((c) => (!marca || marcasDe(c).includes(marca))
      && (!q || norm(`${c.nombre} ${c.marca} ${c.ciudad ?? ''} ${(c.vendedores ?? []).map((v) => `${v.nombre} ${v.planes ?? ''}`).join(' ')}`).includes(q)));
    lista.innerHTML = vis.length ? vis.map(tarjetaConcesionario).join('')
      : '<li class="col-span-full py-10 text-center text-ink/60">No encontramos concesionarios con esa búsqueda.</li>';
  };
  pintar();
  $('[data-pl-filtros]').addEventListener('input', pintar);
  $('[data-pl-filtros]').addEventListener('submit', (e) => e.preventDefault());
})();
