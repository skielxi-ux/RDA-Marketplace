import 'swiper/css';
import 'swiper/css/effect-fade';
import './styles/main.css';

import { initHeader } from './ui/header.js';
import { initDrawer } from './ui/drawer.js';
import { initAuth } from './ui/auth.js';
import { initSelects } from './ui/selectPro.js';
import { initHero } from './ui/hero.js';
import { initSearch } from './ui/search.js';
import { initBodyTypes, initFeatured } from './ui/sliders.js';
import { initReveal } from './ui/reveal.js';
import { initCounters } from './ui/counters.js';
import { initFeria } from './ui/feria.js';

document.documentElement.classList.add('js');

initHeader();
initDrawer();
initHero();
initSearch();
initBodyTypes();
initFeatured();
initReveal();
initCounters();
initAuth();
initSelects();
initFeria();

// Explorá por Agencia: las que todavía no tienen cuenta muestran "Próximamente" al tocarlas
document.querySelectorAll('[data-ag-prox]').forEach((b) => b.addEventListener('click', () => {
  const abierto = b.getAttribute('aria-expanded') === 'true';
  b.setAttribute('aria-expanded', String(!abierto));
  b.querySelector('[data-ag-prox-txt]').classList.toggle('hidden', abierto);
  b.querySelector('[data-ag-prox-txt]').classList.toggle('flex', !abierto);
}));
