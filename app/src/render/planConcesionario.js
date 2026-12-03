// Página de un concesionario de planes de ahorro (plan-<slug>.html).
// Se usa en el navegador y en build/compartir.mjs, que genera una página fija por concesionario para Google.
import { esc } from '../lib/html.js';
import { icon } from '../lib/icons.js';
import { planImgUrl } from '../lib/fotos.js';
import { SITE } from '../data/site.js';

const iniciales = (n) => String(n).split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const fmtTel = (t) => String(t).replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2-$3');
const pesos = (n) => `$ ${Math.round(Number(n)).toLocaleString('es-AR')}`;
export const urlPlanConcesionario = (slug) => `./plan-${slug}.html`;
const waVendedor = (v, c) => `https://wa.me/${v.whatsapp}?text=${encodeURIComponent(`¡Hola ${v.nombre.split(' ')[0]}! Te contacto desde Red de Autos por un plan de ahorro ${c.marca} en ${c.nombre}.`)}`;
const waSumate = (c) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`¡Hola! Vendo planes de ahorro en ${c.nombre} y quiero aparecer en Red de Autos.`)}`;

export function tarjetaVendedor(v, c) {
  const foto = planImgUrl(v.foto);
  return `
  <li class="flex flex-col rounded-[20px] border border-line bg-white p-5">
    <div class="flex items-center gap-4">
      ${foto ? `<img src="${esc(foto)}" alt="" width="72" height="72" loading="lazy" decoding="async" class="h-[72px] w-[72px] shrink-0 rounded-full object-cover" />`
             : `<span class="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-full bg-[#EEF1FB] text-[22px] font-bold text-brand">${esc(iniciales(v.nombre))}</span>`}
      <div class="min-w-0">
        <p class="text-[18px] font-bold leading-snug">${esc(v.nombre)}</p>
        <p class="text-[14px] text-ink/60">Vendedor de planes · ${esc(c.nombre)}</p>
      </div>
    </div>
    ${v.planes ? `<p class="mt-4 text-[14px]"><span class="font-bold">Planes:</span> ${esc(v.planes)}</p>` : ''}
    ${v.horario ? `<p class="mt-2 flex items-center gap-1.5 text-[14px] text-ink/70">${icon('clock', 'h-4 w-4 shrink-0')} ${esc(v.horario)}</p>` : ''}
    <div class="mt-auto grid grid-cols-2 gap-2 pt-5">
      <a href="${esc(waVendedor(v, c))}" target="_blank" rel="noopener noreferrer" class="btn-primary btn-wa h-[48px] justify-center !px-3" data-pl-clic="whatsapp" data-id="${esc(v.id)}">${icon('whatsapp', 'h-4 w-4')} WhatsApp</a>
      <a href="tel:+54${esc(v.telefono)}" class="btn-outline h-[48px] justify-center !px-3" data-pl-clic="llamada" data-id="${esc(v.id)}" aria-label="Llamar a ${esc(v.nombre)} al ${esc(fmtTel(v.telefono))}">${icon('phone', 'h-4 w-4')} Llamar</a>
    </div>
  </li>`;
}

/** Card de un auto con plan: cuota de adhesión, valor móvil, cuotas por tramo y detalle (como la ficha oficial). */
const tarjetaAuto = (a) => {
  const tramos = Array.isArray(a.tramos) ? a.tramos.filter((t) => t && t.tramo && Number(t.monto) > 0) : [];
  const adhesion = tramos.length ? tramos[0].monto : null;
  return `
  <li class="flex flex-col overflow-hidden rounded-[20px] border border-line bg-white">
    <div class="border-b border-line bg-soft p-5">
      <p class="text-[13px] font-bold uppercase tracking-[0.06em] text-ink/50">Plan de ahorro${a.tipo ? ` ${esc(a.tipo)}` : ''}</p>
      <p class="mt-1 text-[22px] font-bold leading-snug">${esc(a.modelo)}${a.version ? ` <span class="font-medium text-ink/70">${esc(a.version)}</span>` : ''}</p>
      ${a.tipo || a.cuotas ? `<p class="mt-2 flex flex-wrap gap-2 text-[13px]">${a.tipo ? `<span class="rounded-full bg-white px-2.5 py-0.5 font-medium">Plan ${esc(a.tipo)}</span>` : ''}${a.cuotas ? `<span class="rounded-full bg-white px-2.5 py-0.5 font-medium">${esc(a.cuotas)} cuotas</span>` : ''}</p>` : ''}
    </div>
    <div class="flex flex-1 flex-col p-5">
      ${adhesion ? `<p class="text-[14px] text-ink/60">Cuota de adhesión <b class="block text-[28px] leading-tight text-ink">${esc(pesos(adhesion))}</b></p>`
        : a.cuota_desde ? `<p class="text-[14px] text-ink/60">Cuota desde <b class="block text-[28px] leading-tight text-ink">${esc(pesos(a.cuota_desde))}</b></p>` : ''}
      ${a.valor_movil ? `<p class="mt-3 text-[14px]">Valor móvil: <b>${esc(pesos(a.valor_movil))}</b>${a.valor_sin_imp ? `<span class="block text-[13px] text-ink/60">Valor sin impuestos nacionales ${esc(pesos(a.valor_sin_imp))}</span>` : ''}</p>` : ''}
      ${tramos.length ? `
      <table class="mt-4 w-full text-[14px]">
        <caption class="mb-1 text-left text-[13px] font-bold uppercase tracking-[0.06em] text-ink/50">Valor de cuotas</caption>
        <tbody>${tramos.map((t) => `<tr class="border-t border-line"><th scope="row" class="py-2 text-left font-normal text-ink/70">${/^\d+$/.test(String(t.tramo)) ? 'Cuota' : 'Cuotas'} ${esc(t.tramo)}</th><td class="py-2 text-right font-bold">${esc(pesos(t.monto))}</td></tr>`).join('')}</tbody>
      </table>` : ''}
      ${a.detalle ? `<p class="mt-4 text-[14px] text-ink/70">${esc(a.detalle)}</p>` : ''}
    </div>
  </li>`;
};

function ubicacion(c) {
  if (!c.direccion) return '';
  const destino = c.lat != null ? `${c.lat},${c.lng}` : `${c.direccion}, ${c.ciudad ?? ''}, Tucumán`;
  const llegar = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}`;
  const mapa = c.lat != null
    ? `<iframe title="Mapa de ${esc(c.nombre)}" src="https://www.openstreetmap.org/export/embed.html?bbox=${(c.lng - 0.008).toFixed(4)},${(c.lat - 0.005).toFixed(4)},${(c.lng + 0.008).toFixed(4)},${(c.lat + 0.005).toFixed(4)}&amp;layer=mapnik&amp;marker=${c.lat},${c.lng}" loading="lazy" class="h-[300px] w-full rounded-[20px] border border-line md:h-[360px]"></iframe>`
    : '';
  return `
  <section class="mt-14" aria-labelledby="pc-ubic">
    <div class="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 id="pc-ubic" class="text-[24px] font-bold">Ubicación</h2>
        <p class="mt-1 text-[15px] text-ink/70">${esc(c.direccion)}${c.ciudad ? `, ${esc(c.ciudad)}` : ''}</p>
      </div>
      <a href="${esc(llegar)}" target="_blank" rel="noopener noreferrer" class="btn-outline h-[48px] !px-5">${icon('map-pin', 'h-4 w-4')} Cómo llegar</a>
    </div>
    ${mapa}
  </section>`;
}

/** Contenido de <main> de la página del concesionario. */
export function renderPlanConcesionario(c) {
  const logo = planImgUrl(c.logo);
  const vend = c.vendedores ?? [];
  const autos = c.autos ?? [];
  const otros = c.otros ?? [];
  return `
    <section class="border-b border-line bg-soft">
      <div class="container-x py-8 md:py-12">
        <nav aria-label="Migas de pan" class="text-[14px] text-ink/60">
          <ol class="flex flex-wrap items-center gap-2"><li><a href="./" class="transition-colors hover:text-brand">Inicio</a></li><li aria-hidden="true">/</li><li><a href="./planes-de-ahorro.html" class="transition-colors hover:text-brand">Planes de ahorro</a></li><li aria-hidden="true">/</li><li aria-current="page" class="text-ink">${esc(c.nombre)}</li></ol>
        </nav>
        <div class="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
          <span class="grid h-[110px] w-[150px] shrink-0 place-items-center overflow-hidden rounded-[20px] border border-line bg-white p-3">
            ${logo ? `<img src="${esc(logo)}" alt="Logo de ${esc(c.nombre)}" width="240" height="180" class="max-h-full max-w-full object-contain" />` : `<span class="text-[28px] font-bold text-brand">${esc(iniciales(c.nombre))}</span>`}
          </span>
          <div>
            <h1 class="text-[30px] font-bold leading-[1.1] sm:text-[38px]">Planes de ahorro ${esc(c.nombre)}</h1>
            <p class="mt-2 text-[16px] text-ink/70">${esc(c.marca)}${c.ciudad ? ` · ${esc(c.ciudad)}` : ''}${c.direccion ? ` · ${esc(c.direccion)}` : ''}</p>
          </div>
        </div>
      </div>
    </section>
    <div class="container-x py-10 md:py-14">
      <section aria-labelledby="pc-vend">
        <h2 id="pc-vend" class="text-[24px] font-bold">Hablá con un vendedor</h2>
        <p class="mt-1 text-[15px] text-ink/70">Escribile por WhatsApp o llamalo directo para consultar cuotas, adjudicación y requisitos.</p>
        <ul class="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          ${vend.length ? vend.map((v) => tarjetaVendedor(v, c)).join('') : `
          <li class="col-span-full rounded-[20px] border border-dashed border-line p-6 text-center sm:p-8">
            <p class="text-[18px] font-bold">Próximamente vas a poder hablar con los vendedores de ${esc(c.nombre)}</p>
            <a href="${esc(waSumate(c))}" target="_blank" rel="noopener noreferrer" class="btn-outline mt-5 h-[46px] !px-5 text-[14px]">${icon('whatsapp', 'h-4 w-4')} ¿Vendés planes en ${esc(c.nombre)}? Sumate</a>
          </li>`}
        </ul>
      </section>

      <section class="mt-14" aria-labelledby="pc-autos">
        <h2 id="pc-autos" class="text-[24px] font-bold">Autos con plan de ahorro</h2>
        <p class="mt-1 text-[15px] text-ink/70">Modelos que ofrece ${esc(c.nombre)} por plan de ahorro.</p>
        <ul class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          ${autos.length ? autos.map(tarjetaAuto).join('') : `<li class="col-span-full rounded-[20px] bg-soft px-6 py-8 text-center text-[15px] text-ink/70">Pronto vas a ver acá los autos con plan. Mientras tanto, consultá con un vendedor.</li>`}
        </ul>
        ${autos.some((a) => a.cuota_desde || a.tramos?.length) ? '<p class="mt-3 text-[13px] text-ink/60">Las cuotas son de referencia y cambian todos los meses: confirmalas con el vendedor.</p>' : ''}
      </section>

      ${ubicacion(c)}

      ${otros.length ? `
      <section class="mt-14" aria-labelledby="pc-otros">
        <div class="mb-6 flex items-end justify-between gap-4">
          <h2 id="pc-otros" class="text-[24px] font-bold">Otros concesionarios</h2>
          <a href="./planes-de-ahorro.html" class="link-view shrink-0">Ver todos ${icon('arrow-up-right', 'h-4 w-4')}</a>
        </div>
        <ul class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          ${otros.map((o) => `
          <li>
            <a href="${esc(urlPlanConcesionario(o.slug))}" class="group flex h-full flex-col items-center rounded-[20px] border border-line bg-white p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand">
              <span class="grid aspect-[4/3] w-full place-items-center">${planImgUrl(o.logo) ? `<img src="${esc(planImgUrl(o.logo))}" alt="" width="160" height="120" loading="lazy" decoding="async" class="max-h-full max-w-full object-contain" />` : `<span class="text-[20px] font-bold text-brand">${esc(iniciales(o.nombre))}</span>`}</span>
              <span class="mt-2 text-[14px] font-bold">${esc(o.nombre)}</span>
              <span class="text-[12px] text-ink/60">${esc(o.marca)}</span>
            </a>
          </li>`).join('')}
        </ul>
      </section>` : ''}

      <p class="mt-12 max-w-[760px] text-[13px] text-ink/60">Red de Autos solo muestra los vendedores para que los contactes. No participa de la venta de planes ni cobra comisiones: las condiciones, cuotas y adjudicaciones las informa cada concesionario.</p>
    </div>`;
}

/** Título y descripción para Google y WhatsApp. */
export const seoPlanConcesionario = (c) => ({
  title: `Planes de ahorro ${c.nombre} · ${c.marca.split(',')[0]} en Tucumán | Red de Autos`,
  description: `Vendedores de planes de ahorro de ${c.nombre} (${c.marca})${c.ciudad ? ` en ${c.ciudad}` : ''}. Autos con plan, contacto directo por WhatsApp o teléfono${c.direccion ? ` y ubicación: ${c.direccion}` : ''}.`.slice(0, 300),
});
