// Plantillas HTML puras de las secciones de la home.
// Se usan en el build (HTML ya armado para Google y carga rápida) y en el navegador
// (por ejemplo, al cambiar de pestaña). Todo dato pasa por esc().
import { esc } from '../lib/html.js';
import { icon } from '../lib/icons.js';
import { heroSlides, HERO_WIDTHS, heroSrc, bodyTypes, reasons } from '../data/catalog.js';
import { SEARCH_MAKES, searchBrands } from '../data/modelos.js';

/** Texto de la primera foto del hero. En celular va abajo (sobre un degradé); desde tablet, a la izquierda. */
const renderHeroIntro = () => `
      <div class="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/45 to-transparent sm:bg-gradient-to-r sm:from-ink/80 sm:via-ink/40" aria-hidden="true"></div>
      <div class="container-x relative flex h-full items-end pb-[120px] sm:items-center sm:pb-[70px] sm:pl-20 lg:pl-[110px]">
        <div class="max-w-[560px] text-white">
          <h1 id="hero-title" class="text-[32px] font-bold leading-[1.08] sm:text-[44px] lg:text-[56px]">El mundo automotor nos necesitaba.</h1>
          <p class="mt-3 text-[17px] text-white/90 sm:mt-4 sm:text-[20px]">Comprá y vendé tu auto de forma segura.</p>
          <ul class="mt-5 flex flex-wrap gap-2" aria-label="Para quién es Red de Autos">
            <li><a href="./vende-con-nosotros.html#vender" class="hero-chip">Particulares</a></li>
            <li><a href="./vende-con-nosotros.html#agencias" class="hero-chip">Agencias</a></li>
            <li><a href="./autos.html?vendedor=oficial" class="hero-chip">Concesionarios oficiales</a></li>
          </ul>
        </div>
      </div>`;

/** Texto de la segunda foto: oscuro, directo sobre el cielo (arriba a la izquierda). */
const renderHeroRecuerdos = () => `
      <div class="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/55 to-transparent" aria-hidden="true"></div>
      <div class="container-x relative pt-6 sm:pt-12 sm:pl-20 lg:pt-14 lg:pl-[110px]">
        <div class="max-w-[620px] text-ink">
          <p class="text-[27px] font-bold leading-[1.1] sm:text-[40px] lg:text-[50px]">Los mejores recuerdos empiezan con una buena decisión.</p>
          <p class="mt-2 text-[16px] text-ink/80 sm:mt-3 sm:text-[20px]">Encontrá tu próximo auto en Red de Autos.</p>
          <a href="./autos.html" class="btn-primary mt-5 hidden h-[48px] !px-6 sm:inline-flex">Ver autos <i data-icon="arrow-right" class="h-4 w-4"></i></a>
        </div>
      </div>`;

/** Texto de la tercera foto: claro sobre un oscurecido (izquierda en tablet/computadora, abajo en celular). */
const renderHeroLlaves = () => `
      <div class="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/40 to-transparent sm:bg-gradient-to-r sm:from-ink/80 sm:via-ink/35" aria-hidden="true"></div>
      <div class="container-x relative flex h-full items-end pb-[120px] sm:items-center sm:pb-[70px] sm:pl-20 lg:pl-[110px]">
        <div class="max-w-[540px] text-white">
          <p class="text-[32px] font-bold leading-[1.08] sm:text-[44px] lg:text-[52px]">Del “me encanta”<br /> al “es mío”.</p>
          <p class="mt-3 text-[17px] text-white/90 sm:mt-4 sm:text-[20px]">Hablá directo con la agencia por WhatsApp, sin vueltas.</p>
        </div>
      </div>`;

export const renderHeroSlides = () =>
  heroSlides
    .map((s, i) => `
    <div class="swiper-slide hero-slide relative overflow-hidden" role="group" aria-roledescription="diapositiva" aria-label="${i + 1} de ${heroSlides.length}"${s.intro ? ' data-swiper-autoplay="9000"' : ''}>
      <img class="hero-bg absolute inset-0 h-full w-full object-cover" data-pos="${esc(s.pos)}"
        src="${esc(heroSrc(s.file, 1600))}"
        srcset="${esc(HERO_WIDTHS.map((w) => `${heroSrc(s.file, w)} ${w}w`).join(', '))}"
        sizes="100vw" width="1600" height="900" alt="${esc(s.alt)}"
        ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />
      ${s.intro ? renderHeroIntro() : s.recuerdos ? renderHeroRecuerdos() : s.llaves ? renderHeroLlaves() : '<div class="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/35 to-transparent" aria-hidden="true"></div>'}
    </div>`)
    .join('');

export const renderMakeOptions = (selected = '') =>
  searchBrands.map((m) => `<option value="${esc(m)}"${m === selected ? ' selected' : ''}>${esc(m)}</option>`).join('');

export const renderModelOptions = (make, selected = '') =>
  '<option value="">Todos los modelos</option>' +
  (Object.hasOwn(SEARCH_MAKES, make ?? '') ? SEARCH_MAKES[make] : []).map((m) => `<option value="${esc(m)}"${m === selected ? ' selected' : ''}>${esc(m)}</option>`).join('');

export const renderBodyTypes = () =>
  bodyTypes
    .map((t) => `
    <div class="swiper-slide">
      <a href="./autos.html?carroceria=${esc(t.slug)}" class="type-card group relative block h-[260px] overflow-hidden rounded-2xl sm:h-[290px]">
        <img class="absolute inset-0 h-full w-full object-cover"
          src="./img/carrocerias/${esc(t.slug)}-600.webp"
          srcset="${[300, 450, 600].map((w) => `./img/carrocerias/${esc(t.slug)}-${w}.webp ${w}w`).join(', ')}"
          sizes="(min-width:1200px) 20vw, (min-width:640px) 40vw, 75vw"
          width="600" height="700" alt="${esc(t.alt ?? '')}" loading="lazy" decoding="async" />
        <div class="absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/10 to-transparent"></div>
        <div class="relative p-[30px] text-white">
          <p class="text-[15px]" data-conteo-tipo="${esc(t.slug)}">Ver autos</p>
          <h3 class="mt-1 text-[18px] font-medium">${esc(t.name)}</h3>
        </div>
      </a>
    </div>`)
    .join('');

export const renderReasons = () =>
  reasons
    .map((r) => `
    <article class="reveal rounded-2xl bg-white p-8 shadow-[0_10px_40px_rgba(5,11,32,0.05)] transition-transform duration-300 hover:-translate-y-1.5 md:p-10">
      <span class="relative inline-block text-brand">
        ${icon(r.icon, 'h-[42px] w-[42px]')}
        ${icon('sparkle', 'absolute -right-2 -top-1 h-3.5 w-3.5 text-[#E959D9]')}
      </span>
      <h3 class="mt-6 text-[20px] font-medium leading-tight">${esc(r.title)}</h3>
      <p class="mt-4 text-[15px] leading-[1.75]">${esc(r.text)}</p>
    </article>`)
    .join('');
