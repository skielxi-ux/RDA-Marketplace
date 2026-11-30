// Fotos de autos cargados por las agencias (Supabase Storage, bucket público mkt-fotos).
// Si SITE.fotosCdn está cargado, se piden a Cloudflare, que las guarda en caché y casi no gasta transferencia de Supabase.
import { SITE } from '../data/site.js';

const SEGURA = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|jpg)$/;
/** URL pública de una foto. Solo acepta rutas con el formato que genera el servidor. */
const BASE = SITE.fotosCdn ? SITE.fotosCdn.replace(/\/$/, '') : `${SITE.supabase.url}/storage/v1/object/public/mkt-fotos`;
export const fotoUrl = (path) => (SEGURA.test(String(path)) ? `${BASE}/${path}` : '');
/** Logo o foto de Planes de ahorro (carpeta planes/ del mismo bucket). */
export const planImgUrl = (path) => {
  const p = String(path ?? '');
  if (/^img\/planes\/[a-z0-9-]{2,40}\.webp$/.test(p)) return `./${p}`; // logo guardado en el propio sitio
  return /^planes\/[0-9a-f-]{36}\.(webp|jpg)$/.test(p) ? `${BASE}/${p}` : '';
};
/** Logo de un partner (carpeta partners/ del mismo bucket). */
export const logoPartnerUrl = (path) => (/^partners\/[0-9a-f-]{36}\.(webp|jpg)$/.test(String(path)) ? `${BASE}/${path}` : '');

/** Achica la foto en el navegador (lado mayor 1600 px) y la pasa a WebP (o JPEG si el navegador no sabe WebP). */
export async function comprimir(file, formato) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const escala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * escala), h = Math.round(bmp.height * escala);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  const tipo = formato === 'jpg' ? 'image/jpeg' : 'image/webp';
  const blob = await new Promise((r) => canvas.toBlob(r, tipo, 0.82));
  if (!blob) throw new Error('No pudimos procesar una foto.');
  return blob;
}

/** ¿El navegador sabe generar WebP? (Safari viejo devuelve PNG). */
export async function formatoFotos() {
  const c = document.createElement('canvas');
  c.width = c.height = 2;
  const b = await new Promise((r) => c.toBlob(r, 'image/webp', 0.8));
  return b?.type === 'image/webp' ? 'webp' : 'jpg';
}
