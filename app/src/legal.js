// Términos y Privacidad: todo prerenderizado.
import './styles/main.css';

import { initHeader } from './ui/header.js';
import { initDrawer } from './ui/drawer.js';
import { initAuth } from './ui/auth.js';

document.documentElement.classList.add('js');

// Página de un concesionario de planes que todavía no se generó (tarda hasta 15 minutos): se abre la versión que carga sola
const plan = /\/plan-([a-z0-9]+(?:-[a-z0-9]+)*)\.html$/.exec(location.pathname);
if (plan && plan[1] !== 'concesionario' && document.querySelector('main[data-404]')) location.replace(`./plan-concesionario.html?c=${plan[1]}`);

initHeader();
initDrawer();
initAuth();
