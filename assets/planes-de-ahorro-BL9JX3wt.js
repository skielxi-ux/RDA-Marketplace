import{t as e}from"./dom-CrbROQq5.js";import{c as t,n,s as r}from"./auth-IaaMP_Vk.js";import{n as i,t as a}from"./icons-NwLFLFvC.js";import{a as o}from"./fotos-DBMMimCX.js";import{c as s}from"./autosReales-DUGjSm2E.js";import{n as c}from"./home2-CZXKKCo9.js";import{r as l}from"./planConcesionario-DIKxZrgt.js";document.documentElement.classList.add(`js`),t(),r(),n();var u=e=>String(e.marca||``).split(`,`).map(e=>e.trim()).filter(Boolean),d=e=>String(e||``).normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toLowerCase(),f=e=>e.split(/\s+/).slice(0,2).map(e=>e[0]).join(``).toUpperCase();function p(e){let t=o(e.logo),n=e.vendedores?.length??0;return`
  <li>
    <a href="${i(l(e.slug))}" class="group flex h-full w-full flex-col items-center rounded-[20px] border border-line bg-white p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-[0_18px_40px_-18px_rgba(64,95,242,0.45)]" aria-label="Planes de ahorro de ${i(e.nombre)}">
      <span class="grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-xl bg-white p-2">
        ${t?`<img src="${i(t)}" alt="" width="200" height="150" loading="lazy" decoding="async" class="max-h-full max-w-full object-contain" />`:`<span class="grid h-16 w-16 place-items-center rounded-2xl bg-[#EEF1FB] text-[22px] font-bold text-brand">${i(f(e.nombre))}</span>`}
      </span>
      <span class="mt-3 text-[16px] font-bold leading-snug">${i(e.nombre)}</span>
      <span class="mt-0.5 text-[13px] text-ink/60">${i(e.marca)}${e.ciudad?` · ${i(e.ciudad)}`:``}</span>
      ${n?`<span class="mt-2 rounded-full bg-soft px-2.5 py-0.5 text-[12px] font-medium text-ink/70">${n} ${n===1?`vendedor`:`vendedores`}</span>`:`<span class="mt-2 rounded-full bg-[#FFF4D6] px-2.5 py-0.5 text-[12px] font-medium text-[#8A5A00]">Próximamente</span>`}
    </a>
  </li>`}var m=e=>e?`$ ${Math.round(Number(e)).toLocaleString(`es-AR`)}`:``,h=e=>new Date(`${e}T12:00:00`).toLocaleDateString(`es-AR`,{day:`numeric`,month:`long`,year:`numeric`}),g=[[`Tipo de plan`,e=>i(e.tipo)],[`Cantidad de cuotas`,e=>`${i(e.cuotas)} cuotas`],[`Cuota desde`,e=>e.cuota_desde?`<b class="text-[18px]">${i(m(e.cuota_desde))}</b>`:``],[`Cuota pura`,e=>i(m(e.cuota_pura))],[`Valor del auto`,e=>i(m(e.valor_movil))],[`Derecho de suscripción`,e=>i(e.suscripcion??``)],[`Carga administrativa y gastos`,e=>i(e.gastos??``)],[`Adjudicación`,e=>i(e.adjudicacion??``)],[`Datos al`,e=>i(h(e.datos_al))]];async function _(t){let n=[];try{n=await s(`mkt_planes_comparador`)}catch{n=[]}if(!Array.isArray(n)||!n.length)return;let r=e(`[data-pc-box]`);r.hidden=!1;let o=[...new Set(n.map(e=>e.marca))].sort((e,t)=>e.localeCompare(t,`es`)),c=[null,null,null],d=e=>`${e.modelo}${e.version?` ${e.version}`:``} · ${e.tipo} · ${e.cuotas} cuotas`;e(`[data-pc-selects]`).innerHTML=[0,1,2].map(e=>`
    <fieldset class="rounded-[20px] border border-line bg-white p-4">
      <legend class="px-1 text-[15px] font-bold">Auto ${e+1}</legend>
      <label class="block"><span class="sr-only">Marca del auto ${e+1}</span>
        <select class="filter-input" data-pc-marca="${e}"><option value="">Elegí la marca</option>${o.map(e=>`<option>${i(e)}</option>`).join(``)}</select>
      </label>
      <label class="mt-2 block"><span class="sr-only">Plan del auto ${e+1}</span>
        <select class="filter-input" data-pc-plan="${e}" disabled><option value="">Elegí el plan</option></select>
      </label>
    </fieldset>`).join(``);let f=e=>t.find(t=>u(t).includes(e)&&t.vendedores?.length),p=()=>{let t=c.map(e=>n.find(t=>t.id===e)).filter(Boolean),r=e(`[data-pc-tabla]`);if(r.hidden=!t.length,e(`[data-pc-nota]`).textContent=`Datos de referencia tomados de las listas oficiales de cada marca. Las cuotas cambian todos los meses: confirmalas con el vendedor antes de suscribirte.`,!t.length)return;let o=Math.min(...t.map(e=>Number(e.cuota_desde)||1/0)),s=e=>e||`<span class="text-ink/40" title="La marca no publica este dato">—</span>`;r.innerHTML=`
      <table class="w-full min-w-[560px] border-collapse text-left text-[14px]">
        <thead>
          <tr class="bg-soft">
            <th scope="col" class="sticky left-0 z-[1] w-[118px] bg-soft p-3 sm:w-[170px] sm:p-4 text-[13px] font-medium text-ink/60">Plan</th>
            ${t.map(e=>`<th scope="col" class="p-4 align-top"><span class="block text-[13px] font-medium text-ink/60">${i(e.marca)}</span><span class="block text-[17px] font-bold leading-snug">${i(e.modelo)}${e.version?` <span class="font-medium text-ink/70">${i(e.version)}</span>`:``}</span>
              ${t.length>1&&Number(e.cuota_desde)===o?`<span class="mt-1 inline-block rounded-full bg-[#E8F5E9] px-2 py-0.5 text-[12px] font-bold text-[#1E6B34]">Cuota más baja</span>`:``}</th>`).join(``)}
          </tr>
        </thead>
        <tbody>
          ${g.map(([e,n])=>`
          <tr class="border-t border-line">
            <th scope="row" class="sticky left-0 z-[1] bg-white p-3 align-top sm:p-4 text-[13px] font-medium text-ink/60">${e}</th>
            ${t.map(e=>`<td class="p-4 align-top">${s(n(e))}</td>`).join(``)}
          </tr>`).join(``)}
          <tr class="border-t border-line">
            <th scope="row" class="sticky left-0 z-[1] bg-white p-3 align-top sm:p-4 text-[13px] font-medium text-ink/60">Consultá</th>
            ${t.map(e=>{let t=f(e.marca);return`<td class="p-4 align-top">${t?`<a href="${i(l(t.slug))}" class="btn-primary btn-wa h-[42px] !px-4 text-[14px]">${a(`whatsapp`,`h-4 w-4`)} Vendedores ${i(t.nombre)}</a>`:e.fuente?`<a href="${i(e.fuente)}" target="_blank" rel="noopener noreferrer" class="text-[14px] font-medium text-brand underline">Ver en el sitio oficial</a>`:`<span class="text-ink/40">—</span>`}</td>`}).join(``)}
          </tr>
        </tbody>
      </table>`};e(`[data-pc-selects]`).addEventListener(`change`,t=>{let r=t.target.closest(`[data-pc-marca]`);if(r){let t=Number(r.dataset.pcMarca),a=e(`[data-pc-plan="${t}"]`),o=n.filter(e=>e.marca===r.value);a.innerHTML=`<option value="">${r.value?`Elegí el plan`:`Elegí primero la marca`}</option>${o.map(e=>`<option value="${i(e.id)}">${i(d(e))}</option>`).join(``)}`,a.disabled=!r.value,c[t]=o.length===1?o[0].id:null,c[t]&&(a.value=c[t]),p();return}let a=t.target.closest(`[data-pc-plan]`);a&&(c[Number(a.dataset.pcPlan)]=a.value||null,p())}),p()}(async()=>{let t=e(`[data-pl-concesionarios]`);e(`[data-pl-sumate]`).href=c(`¡Hola! Vendo planes de ahorro en un concesionario y quiero aparecer en la página de Planes de ahorro de Red de Autos.`);let n=[];try{n=await s(`mkt_planes_publicos`)}catch{n=[]}Array.isArray(n)||(n=[]);let r=n.find(e=>e.id===new URLSearchParams(location.search).get(`c`));if(r){location.replace(l(r.slug));return}if(_(n),!n.length){t.innerHTML=`
      <li class="col-span-full rounded-[24px] border border-dashed border-line p-8 text-center sm:p-12">
        <span class="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-soft text-brand">${a(`handshake`,`h-6 w-6`)}</span>
        <p class="mt-4 text-[20px] font-bold">Pronto vas a encontrar acá a los vendedores de planes de ahorro</p>
        <p class="mx-auto mt-2 max-w-[520px] text-[15px] text-ink/70">De los concesionarios de Tucumán, con contacto directo por WhatsApp o teléfono.</p>
      </li>`;return}let o=[...new Set(n.flatMap(u))].sort((e,t)=>e.localeCompare(t,`es`));o.length>1&&(e(`[data-pl-marcas]`).innerHTML=[``,...o].map((e,t)=>`<label class="filter-pill"><input type="radio" name="pl-marca" value="${i(e)}" class="sr-only" ${t?``:`checked`} /><span>${i(e||`Todas`)}</span></label>`).join(``)),e(`[data-pl-filtros]`).hidden=!1,e(`[data-pl-paso1]`).hidden=!1;let f=()=>{let r=d(e(`[data-pl-q]`).value.trim()),i=e(`[name="pl-marca"]:checked`)?.value??``,a=n.filter(e=>(!i||u(e).includes(i))&&(!r||d(`${e.nombre} ${e.marca} ${e.ciudad??``} ${(e.vendedores??[]).map(e=>`${e.nombre} ${e.planes??``}`).join(` `)}`).includes(r)));t.innerHTML=a.length?a.map(p).join(``):`<li class="col-span-full py-10 text-center text-ink/60">No encontramos concesionarios con esa búsqueda.</li>`};f(),e(`[data-pl-filtros]`).addEventListener(`input`,f),e(`[data-pl-filtros]`).addEventListener(`submit`,e=>e.preventDefault())})();