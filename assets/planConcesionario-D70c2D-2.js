import{n as e,t}from"./icons-NwLFLFvC.js";import{a as n}from"./fotos-DjK0ScfY.js";import{a as r}from"./dom-hKZsZebe.js";var i=e=>String(e).split(/\s+/).slice(0,2).map(e=>e[0]).join(``).toUpperCase(),a=e=>String(e).replace(/^(\d{3})(\d{3})(\d{4})$/,`$1 $2-$3`),o=e=>`./plan-${e}.html`,s=(e,t)=>`https://wa.me/${e.whatsapp}?text=${encodeURIComponent(`¡Hola ${e.nombre.split(` `)[0]}! Te contacto desde Red de Autos por un plan de ahorro ${t.marca} en ${t.nombre}.`)}`,c=e=>`https://wa.me/${r.whatsapp}?text=${encodeURIComponent(`¡Hola! Vendo planes de ahorro en ${e.nombre} y quiero aparecer en Red de Autos.`)}`;function l(r,o){let c=n(r.foto);return`
  <li class="flex flex-col rounded-[20px] border border-line bg-white p-5">
    <div class="flex items-center gap-4">
      ${c?`<img src="${e(c)}" alt="" width="72" height="72" loading="lazy" decoding="async" class="h-[72px] w-[72px] shrink-0 rounded-full object-cover" />`:`<span class="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-full bg-[#EEF1FB] text-[22px] font-bold text-brand">${e(i(r.nombre))}</span>`}
      <div class="min-w-0">
        <p class="text-[18px] font-bold leading-snug">${e(r.nombre)}</p>
        <p class="text-[14px] text-ink/60">Vendedor de planes · ${e(o.nombre)}</p>
      </div>
    </div>
    ${r.planes?`<p class="mt-4 text-[14px]"><span class="font-bold">Planes:</span> ${e(r.planes)}</p>`:``}
    ${r.horario?`<p class="mt-2 flex items-center gap-1.5 text-[14px] text-ink/70">${t(`clock`,`h-4 w-4 shrink-0`)} ${e(r.horario)}</p>`:``}
    <div class="mt-auto grid grid-cols-2 gap-2 pt-5">
      <a href="${e(s(r,o))}" target="_blank" rel="noopener noreferrer" class="btn-primary btn-wa h-[48px] justify-center !px-3" data-pl-clic="whatsapp" data-id="${e(r.id)}">${t(`whatsapp`,`h-4 w-4`)} WhatsApp</a>
      <a href="tel:+54${e(r.telefono)}" class="btn-outline h-[48px] justify-center !px-3" data-pl-clic="llamada" data-id="${e(r.id)}" aria-label="Llamar a ${e(r.nombre)} al ${e(a(r.telefono))}">${t(`phone`,`h-4 w-4`)} Llamar</a>
    </div>
  </li>`}var u=r=>{let i=(Array.isArray(r.fotos)?r.fotos:[]).map(n).filter(Boolean),a=`${r.modelo}${r.version?` ${r.version}`:``}`;return`
  <li class="flex flex-col overflow-hidden rounded-[20px] border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-[0_18px_40px_-18px_rgba(64,95,242,0.45)]">${i.length?`
    <div class="relative border-b border-line bg-white" data-pa-galeria>
      <div class="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" data-pa-track>
        ${i.map((t,n)=>`<img src="${e(t)}" alt="${e(a)}${i.length>1?` · foto ${n+1} de ${i.length}`:``}" width="800" height="500" loading="lazy" decoding="async" class="aspect-[16/10] w-full shrink-0 snap-center object-contain" />`).join(``)}
      </div>
      ${i.length>1?`
      <div class="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
        <button type="button" class="round-nav pointer-events-auto bg-white" data-pa-foto="-1" aria-label="Foto anterior">${t(`chevron-left`,`h-4 w-4`)}</button>
        <button type="button" class="round-nav pointer-events-auto bg-white" data-pa-foto="1" aria-label="Foto siguiente">${t(`chevron-right`,`h-4 w-4`)}</button>
      </div>`:``}
    </div>`:``}
    <div class="flex flex-1 flex-col items-start gap-3 p-5">
      <div>
        <p class="text-[12px] font-bold uppercase tracking-[0.06em] text-ink/50">Plan de ahorro</p>
        <p class="mt-1 text-[20px] font-bold leading-snug">${e(a)}</p>
      </div>
      ${r.tipo?`<span class="mt-auto rounded-full bg-brand/10 px-3 py-1 text-[14px] font-bold text-brand">Plan ${e(r.tipo)}</span>`:``}
    </div>
  </li>`};function d(n){if(!n.direccion)return``;let r=n.lat==null?`${n.direccion}, ${n.ciudad??``}, Tucumán`:`${n.lat},${n.lng}`,i=`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(r)}`,a=n.lat==null?``:`<iframe title="Mapa de ${e(n.nombre)}" src="https://www.openstreetmap.org/export/embed.html?bbox=${(n.lng-.008).toFixed(4)},${(n.lat-.005).toFixed(4)},${(n.lng+.008).toFixed(4)},${(n.lat+.005).toFixed(4)}&amp;layer=mapnik&amp;marker=${n.lat},${n.lng}" loading="lazy" class="h-[300px] w-full rounded-[20px] border border-line md:h-[360px]"></iframe>`;return`
  <section class="mt-14" aria-labelledby="pc-ubic">
    <div class="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 id="pc-ubic" class="text-[24px] font-bold">Ubicación</h2>
        <p class="mt-1 text-[15px] text-ink/70">${e(n.direccion)}${n.ciudad?`, ${e(n.ciudad)}`:``}</p>
      </div>
      <a href="${e(i)}" target="_blank" rel="noopener noreferrer" class="btn-outline h-[48px] !px-5">${t(`map-pin`,`h-4 w-4`)} Cómo llegar</a>
    </div>
    ${a}
  </section>`}function f(r){let a=n(r.logo),s=r.vendedores??[],f=r.autos??[],p=r.otros??[];return`
    <section class="border-b border-line bg-soft">
      <div class="container-x py-8 md:py-12">
        <nav aria-label="Migas de pan" class="text-[14px] text-ink/60">
          <ol class="flex flex-wrap items-center gap-2"><li><a href="./" class="transition-colors hover:text-brand">Inicio</a></li><li aria-hidden="true">/</li><li><a href="./planes-de-ahorro.html" class="transition-colors hover:text-brand">Planes de ahorro</a></li><li aria-hidden="true">/</li><li aria-current="page" class="text-ink">${e(r.nombre)}</li></ol>
        </nav>
        <div class="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
          <span class="grid h-[110px] w-[150px] shrink-0 place-items-center overflow-hidden rounded-[20px] border border-line bg-white p-3">
            ${a?`<img src="${e(a)}" alt="Logo de ${e(r.nombre)}" width="240" height="180" class="max-h-full max-w-full object-contain" />`:`<span class="text-[28px] font-bold text-brand">${e(i(r.nombre))}</span>`}
          </span>
          <div>
            <h1 class="text-[30px] font-bold leading-[1.1] sm:text-[38px]">Planes de ahorro ${e(r.nombre)}</h1>
            <p class="mt-2 text-[16px] text-ink/70">${e(r.marca)}${r.ciudad?` · ${e(r.ciudad)}`:``}${r.direccion?` · ${e(r.direccion)}`:``}</p>
          </div>
        </div>
      </div>
    </section>
    <div class="container-x py-10 md:py-14">
      <section aria-labelledby="pc-vend">
        <h2 id="pc-vend" class="scroll-mt-28 text-[24px] font-bold">Hablá con un vendedor</h2>
        <p class="mt-1 text-[15px] text-ink/70">Escribile por WhatsApp o llamalo directo para consultar cuotas, adjudicación y requisitos.</p>
        <ul class="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          ${s.length?s.map(e=>l(e,r)).join(``):`
          <li class="col-span-full rounded-[20px] border border-dashed border-line p-6 text-center sm:p-8">
            <p class="text-[18px] font-bold">Próximamente vas a poder hablar con los vendedores de ${e(r.nombre)}</p>
            <a href="${e(c(r))}" target="_blank" rel="noopener noreferrer" class="btn-outline mt-5 h-[46px] !px-5 text-[14px]">${t(`whatsapp`,`h-4 w-4`)} ¿Vendés planes en ${e(r.nombre)}? Sumate</a>
          </li>`}
        </ul>
      </section>

      <section class="mt-14" aria-labelledby="pc-autos">
        <h2 id="pc-autos" class="text-[24px] font-bold">Autos con plan de ahorro</h2>
        <p class="mt-1 text-[15px] text-ink/70">Si querés saber más acerca de uno de estos planes, comunicate con alguno de los <a href="#pc-vend" class="font-medium text-brand underline underline-offset-2">asesores oficiales</a> de forma directa.</p>
        <ul class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          ${f.length?f.map(u).join(``):`<li class="col-span-full rounded-[20px] bg-soft px-6 py-8 text-center text-[15px] text-ink/70">Pronto vas a ver acá los autos con plan. Mientras tanto, consultá con un vendedor.</li>`}
        </ul>
      </section>

      ${d(r)}

      ${p.length?`
      <section class="mt-14" aria-labelledby="pc-otros">
        <div class="mb-6 flex items-end justify-between gap-4">
          <h2 id="pc-otros" class="text-[24px] font-bold">Otros concesionarios</h2>
          <a href="./planes-de-ahorro.html" class="link-view shrink-0">Ver todos ${t(`arrow-up-right`,`h-4 w-4`)}</a>
        </div>
        <ul class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          ${p.map(t=>`
          <li>
            <a href="${e(o(t.slug))}" class="group flex h-full flex-col items-center rounded-[20px] border border-line bg-white p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand">
              <span class="grid aspect-[4/3] w-full place-items-center">${n(t.logo)?`<img src="${e(n(t.logo))}" alt="" width="160" height="120" loading="lazy" decoding="async" class="max-h-full max-w-full object-contain" />`:`<span class="text-[20px] font-bold text-brand">${e(i(t.nombre))}</span>`}</span>
              <span class="mt-2 text-[14px] font-bold">${e(t.nombre)}</span>
              <span class="text-[12px] text-ink/60">${e(t.marca)}</span>
            </a>
          </li>`).join(``)}
        </ul>
      </section>`:``}

      <p class="mt-12 max-w-[760px] text-[13px] text-ink/60">Red de Autos solo muestra los vendedores para que los contactes. No participa de la venta de planes ni cobra comisiones: las condiciones, cuotas y adjudicaciones las informa cada concesionario.</p>
    </div>`}var p=e=>({title:`Planes de ahorro ${e.nombre} · ${e.marca.split(`,`)[0]} en Tucumán | Red de Autos`,description:`Vendedores de planes de ahorro de ${e.nombre} (${e.marca})${e.ciudad?` en ${e.ciudad}`:``}. Autos con plan, contacto directo por WhatsApp o teléfono${e.direccion?` y ubicación: ${e.direccion}`:``}.`.slice(0,300)});export{p as n,o as r,f as t};