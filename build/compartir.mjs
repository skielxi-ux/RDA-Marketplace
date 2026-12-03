// Páginas para compartir autos reales (c/<id>.html): WhatsApp, Facebook y Telegram no ejecutan JavaScript,
// así que leen la foto, el título y el precio de estas páginas fijas. A las personas las mandan al instante a la ficha
// (auto.html?id=…), conservando el código del vendedor independiente (?ref=…).
// Se corre en GitHub Actions cada 15 minutos (.github/workflows/compartir.yml). Necesita sharp.
import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import sharp from 'sharp';
import { SITE } from '../app/src/data/site.js';
import { formatPrice, formatKm } from '../app/src/lib/html.js';
import { renderPlanConcesionario, seoPlanConcesionario } from '../app/src/render/planConcesionario.js';

const DIR = 'c';
const IMG = `${DIR}/img`;
const INDICE = `${DIR}/indice.json`; // id → foto de origen, para no regenerar imágenes que no cambiaron
const VERSION = 2; // subir para regenerar todas las imágenes (cambio de encuadre)
const SEGURA = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|jpg)$/;
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const res = await fetch(`${SITE.supabase.url}/rest/v1/rpc/mkt_autos_publicos`, {
  method: 'POST', headers: { apikey: SITE.supabase.publishableKey, 'Content-Type': 'application/json' }, body: '{}',
});
if (!res.ok) throw new Error(`Supabase respondió ${res.status}`);
const autos = (await res.json()).filter((a) => ID.test(a.id) && SEGURA.test(a.fotos?.[0] ?? ''));

mkdirSync(IMG, { recursive: true });
const indice = existsSync(INDICE) ? JSON.parse(readFileSync(INDICE, 'utf8')) : {};
const nuevo = {};

for (const a of autos) {
  const foto = a.fotos[0];
  const img = `${IMG}/${a.id}.jpg`;
  const clave = `${foto}#${VERSION}`;
  if (indice[a.id] !== clave || !existsSync(img)) {
    const r = await fetch(`${SITE.supabase.url}/storage/v1/object/public/mkt-fotos/${foto}`);
    if (!r.ok) { console.warn('sin foto', a.id); continue; }
    await sharp(Buffer.from(await r.arrayBuffer())).rotate().resize(1200, 630, { fit: 'cover', position: 'centre' })
      .jpeg({ quality: 78, mozjpeg: true }).toFile(img);
  }
  nuevo[a.id] = clave;

  const titulo = `${a.marca} ${a.modelo} ${a.anio} · ${formatPrice(Number(a.precio), a.moneda)}`;
  const antes = a.precio_antes && Number(a.precio_antes) > Number(a.precio) ? ` (antes ${formatPrice(Number(a.precio_antes), a.moneda)})` : '';
  const relampago = a.etiqueta === 'relampago' ? '🔥 Precio relámpago. ' : '';
  const desc = `${relampago}${a.version} · ${a.condicion === '0km' ? '0km' : formatKm(a.km)} · ${a.ciudad}, ${a.provincia}${antes}. Vendido por ${a.vendedor_nombre} en Red de Autos.`;
  const ficha = `${SITE.url}auto.html?id=${a.id}`;
  const url = `${SITE.url}${DIR}/${a.id}.html`;
  writeFileSync(`${DIR}/${a.id}.html`, `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(titulo)} | Red de Autos</title>
<meta name="robots" content="noindex, follow" />
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${esc(ficha)}" />
<meta property="og:type" content="product" />
<meta property="og:site_name" content="Red de Autos" />
<meta property="og:locale" content="es_AR" />
<meta property="og:title" content="${esc(titulo)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${esc(url)}" />
<meta property="og:image" content="${esc(`${SITE.url}${img}`)}" />
<meta property="og:image:type" content="image/jpeg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${esc(`${a.marca} ${a.modelo} ${a.version} ${a.anio}`)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta http-equiv="refresh" content="1;url=${esc(ficha)}" />
<script>var r=(new URLSearchParams(location.search).get('ref')||'').toUpperCase();location.replace(${JSON.stringify(ficha)}+(/^[A-Z2-9]{6}$/.test(r)?'&ref='+r:'&utm_source=link%20compartido'));</script>
</head>
<body style="font-family:system-ui,sans-serif;padding:24px">
<p><a href="${esc(ficha)}">Ver ${esc(titulo)} en Red de Autos</a></p>
</body>
</html>
`);
}

// Autos que ya no están publicados: se borran su página y su imagen
for (const f of readdirSync(DIR)) {
  const id = f.replace(/\.html$/, '');
  if (f.endsWith('.html') && !nuevo[id]) rmSync(`${DIR}/${f}`);
}
for (const f of readdirSync(IMG)) if (!nuevo[f.replace(/\.jpg$/, '')]) rmSync(`${IMG}/${f}`);
writeFileSync(INDICE, `${JSON.stringify(nuevo, null, 1)}\n`);

// Páginas fijas de cada concesionario de planes de ahorro (plan-<slug>.html), para que Google las encuentre.
// Se arman sobre la plantilla plan-concesionario.html (con encabezado y pie del sitio); en el navegador se refrescan.
const rpc = async (fn, body = {}) => {
  const r = await fetch(`${SITE.supabase.url}/rest/v1/rpc/${fn}`, {
    method: 'POST', headers: { apikey: SITE.supabase.publishableKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`${fn}: Supabase respondió ${r.status}`);
  return r.json();
};
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const plantilla = readFileSync('plan-concesionario.html', 'utf8');
const conPlanes = (await rpc('mkt_planes_publicos')).filter((c) => SLUG.test(c.slug ?? ''));
const paginasPlan = [];
for (const { slug } of conPlanes) {
  const c = await rpc('mkt_plan_concesionario', { p_slug: slug });
  if (!c) continue;
  const { title, description } = seoPlanConcesionario(c);
  const url = `${SITE.url}plan-${slug}.html`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'AutoDealer', name: c.nombre, url, brand: c.marca,
    ...(c.direccion ? { address: { '@type': 'PostalAddress', streetAddress: c.direccion, addressLocality: c.ciudad ?? undefined, addressRegion: 'Tucumán', addressCountry: 'AR' } } : {}),
    ...(c.lat != null ? { geo: { '@type': 'GeoCoordinates', latitude: c.lat, longitude: c.lng } } : {}),
  };
  const meta = (re, valor) => (h) => h.replace(re, (_, a, b) => `${a}${esc(valor)}${b}`);
  let html = [
    meta(/(<title>)[\s\S]*?(<\/title>)/, title),
    meta(/(<meta name="description" content=")[^"]*(")/, description),
    meta(/(<meta property="og:title" content=")[^"]*(")/, title),
    meta(/(<meta property="og:description" content=")[^"]*(")/, description),
    meta(/(<meta name="twitter:title" content=")[^"]*(")/, title),
    meta(/(<meta name="twitter:description" content=")[^"]*(")/, description),
    meta(/(<link rel="canonical" href=")[^"]*(")/, url),
    meta(/(<meta property="og:url" content=")[^"]*(")/, url),
  ].reduce((h, f) => f(h), plantilla);
  const ldJson = JSON.stringify(ld).replace(/</g, '\\u003c');
  html = html.replace(/<main id="contenido" data-pc-main>[\s\S]*?<\/main>/,
    () => `<main id="contenido" data-pc-main data-pc-slug="${slug}">${renderPlanConcesionario(c)}</main>`)
    .replace('</head>', () => `<script type="application/ld+json">${ldJson}</script>\n</head>`);
  const archivo = `plan-${slug}.html`;
  if (!existsSync(archivo) || readFileSync(archivo, 'utf8') !== html) writeFileSync(archivo, html);
  paginasPlan.push(slug);
}
for (const f of readdirSync('.')) {
  const m = /^plan-([a-z0-9-]+)\.html$/.exec(f);
  if (m && m[1] !== 'concesionario' && !paginasPlan.includes(m[1])) rmSync(f);
}

// Mapa del sitio de autos y agencias reales (lo lee Google cuando SITE.indexable está prendido)
const ra = await fetch(`${SITE.supabase.url}/rest/v1/rpc/mkt_agencias_publicas`, {
  method: 'POST', headers: { apikey: SITE.supabase.publishableKey, 'Content-Type': 'application/json' }, body: '{}',
});
const agencias = ra.ok ? (await ra.json()).filter((a) => ID.test(a.id) && a.autos > 0) : [];
const dia = (d) => String(d ?? '').slice(0, 10);
const urls = [
  ...autos.filter((a) => nuevo[a.id]).map((a) => `  <url><loc>${esc(`${SITE.url}auto.html?id=${a.id}`)}</loc><lastmod>${dia(a.publicado_at)}</lastmod></url>`),
  ...agencias.map((a) => `  <url><loc>${esc(`${SITE.url}agencia.html?id=${a.id}`)}</loc></url>`),
  ...paginasPlan.map((s) => `  <url><loc>${esc(`${SITE.url}plan-${s}.html`)}</loc></url>`),
];
writeFileSync('sitemap-autos.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`);
console.log(`Páginas para compartir: ${Object.keys(nuevo).length} · páginas de planes: ${paginasPlan.length}`);
