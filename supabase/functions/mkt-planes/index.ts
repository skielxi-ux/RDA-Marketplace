// RDA Marketplace · Edge Function: mkt-planes (admin de Planes de ahorro: concesionarios y sus vendedores)
// Solo la sesión del administrador. Acciones: listar (con clics a WhatsApp y llamadas) · url_imagen (logo o foto)
// guardar_concesionario · borrar_concesionario · guardar_vendedor · borrar_vendedor
// Comparador: guardar_plan · borrar_plan (planes por marca, cargados desde las listas oficiales)
// Página de cada concesionario: guardar_auto · borrar_auto (autos con plan); slug y ubicación se arman solos al guardar
import { createClient } from "npm:@supabase/supabase-js@2";

const env = (k: string, d = "") => Deno.env.get(k) ?? d;
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
const ORIGENES = new Set(["https://skielxi-ux.github.io", "http://localhost:5173", "http://localhost:4173"]);
const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && ORIGENES.has(origin) ? origin : "https://skielxi-ux.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
type A = Record<string, any>;
const BUCKET = "mkt-fotos";
const IMG = /^planes\/[0-9a-f-]{36}\.(webp|jpg)$/;
const txt = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);

async function adminEmail() {
  const { data } = await db.rpc("config_privada", { p_clave: "admin_whatsapp" });
  const tel = env("ADMIN_WHATSAPP") || (data as string) || "";
  return tel ? `admin-${tel}@admin.reddeautos.app` : "";
}

/** Número argentino a 10 dígitos (código de área + número), sin 0, sin 15 y sin 54/549. "" si no es válido. */
function diezDigitos(v: unknown) {
  let d = String(v ?? "").replace(/\D/g, "");
  if (d.startsWith("549")) d = d.slice(3);
  else if (d.startsWith("54")) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  if (d.length === 12) d = d.replace(/^(\d{2,4})15(\d{6,8})$/, "$1$2");
  return d.length === 10 ? d : "";
}

/** Dirección web del concesionario (plan-<slug>.html): minúsculas, sin acentos, con guiones. */
const slugDe = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 36) || "concesionario";

/** Busca la dirección en OpenStreetMap; solo acepta resultados con número de calle. */
async function ubicar(direccion: string, ciudad: string): Promise<[number, number] | null> {
  if (!/\d/.test(direccion)) return null;
  try {
    const q = new URLSearchParams({ q: `${direccion.replace(/\(.*?\)/g, "")}, ${ciudad || "San Miguel de Tucumán"}, Tucumán`, format: "jsonv2", limit: "1", countrycodes: "ar" });
    const r = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, {
      headers: { "User-Agent": "RedDeAutos-Marketplace/1.0 (https://skielxi-ux.github.io/RDA-Marketplace/)", "Accept-Language": "es" },
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) return null;
    const [x] = await r.json();
    const lat = Number(x?.lat), lng = Number(x?.lon);
    return x && Number(x.place_rank) >= 28 && lat > -56 && lat < -21 && lng > -74 && lng < -53 ? [lat, lng] : null;
  } catch (e) { console.error("ubicar", e); return null; }
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const H = cors(origin);
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...H, "Content-Type": "application/json" } });
  const err = (m: string, s = 400) => json({ error: m }, s);
  if (req.method === "OPTIONS") return new Response("ok", { headers: H });
  if (req.method !== "POST") return err("Método no permitido", 405);
  if (origin && !ORIGENES.has(origin)) return err("Origen no permitido", 403);

  let b: A;
  try { b = await req.json(); } catch { return err("Datos inválidos"); }

  try {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    const email = await adminEmail();
    const { data: u } = token ? await db.auth.getUser(token) : { data: null };
    if (!email || !u?.user || u.user.email !== email) return err("Sesión vencida. Volvé a ingresar.", 401);

    if (b.accion === "listar") {
      const [{ data: cs, error: e1 }, { data: vs, error: e2 }, { data: clics }, { data: planes }, { data: autos }] = await Promise.all([
        db.from("mkt_plan_concesionarios").select("*").order("marca").order("nombre"),
        db.from("mkt_plan_vendedores").select("*").order("nombre"),
        db.from("mkt_plan_clics").select("vendedor_id, tipo, dia"),
        db.from("mkt_plan_planes").select("*").order("marca").order("modelo").order("cuotas"),
        db.from("mkt_plan_autos").select("*").order("orden").order("modelo"),
      ]);
      if (e1 || e2) throw e1 || e2;
      const desde = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
      const c = new Map<string, A>();
      for (const k of clics ?? []) {
        const x = c.get(k.vendedor_id) ?? { whatsapp: 0, llamada: 0, total: 0 };
        x.total++; if (k.dia >= desde) x[k.tipo]++;
        c.set(k.vendedor_id, x);
      }
      return json({
        planes: planes ?? [],
        concesionarios: (cs ?? []).map((x: A) => ({
          ...x, autos: (autos ?? []).filter((a: A) => a.concesionario_id === x.id), vendedores: (vs ?? []).filter((v: A) => v.concesionario_id === x.id).map((v: A) => ({ ...v, clics: c.get(v.id) ?? { whatsapp: 0, llamada: 0, total: 0 } })),
        })),
      });
    }

    if (b.accion === "url_imagen") {
      const ext = b.formato === "jpg" ? "jpg" : "webp";
      const path = `planes/${crypto.randomUUID()}.${ext}`;
      const { data, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
      if (error) throw error;
      return json({ path, token: data.token });
    }

    if (b.accion === "guardar_concesionario") {
      const p = (b.concesionario ?? {}) as A;
      const fila: A = {
        nombre: txt(p.nombre, 80), marca: txt(p.marca, 40), ciudad: txt(p.ciudad, 60) || null,
        direccion: txt(p.direccion, 120) || null, activo: p.activo !== false, updated_at: new Date().toISOString(),
      };
      if (fila.nombre.length < 2) return err("Escribí el nombre del concesionario.");
      if (fila.marca.length < 2) return err("Elegí la marca.");
      const id = typeof p.id === "string" && p.id ? p.id : null;
      const { data: prev } = id ? await db.from("mkt_plan_concesionarios").select("direccion, ciudad, lat").eq("id", id).maybeSingle() : { data: null };
      if (!id) { // dirección web nueva y única
        const base = slugDe(fila.nombre);
        const { data: usados } = await db.from("mkt_plan_concesionarios").select("slug").like("slug", `${base}%`);
        const set = new Set((usados ?? []).map((u: A) => u.slug));
        let slug = base, n = 2;
        while (set.has(slug)) slug = `${base}-${n++}`;
        fila.slug = slug;
      }
      // Ubicación en el mapa: se busca si cambió la dirección o la ciudad (o si todavía no estaba)
      if (!fila.direccion) { fila.lat = null; fila.lng = null; }
      else if (!prev || prev.direccion !== fila.direccion || prev.ciudad !== fila.ciudad || prev.lat == null) {
        const punto = await ubicar(String(fila.direccion), String(fila.ciudad ?? ""));
        fila.lat = punto?.[0] ?? null; fila.lng = punto?.[1] ?? null;
      }
      return json(await guardar("mkt_plan_concesionarios", "logo", p, fila));
    }

    if (b.accion === "guardar_vendedor") {
      const p = (b.vendedor ?? {}) as A;
      const wa = diezDigitos(p.whatsapp);
      if (!wa) return err("Revisá el WhatsApp: código de área y número, por ejemplo 381 555-1234.");
      const tel = String(p.telefono ?? "").trim() ? diezDigitos(p.telefono) : "";
      if (String(p.telefono ?? "").trim() && !tel) return err("Revisá el teléfono para llamar (código de área y número).");
      const fila: A = {
        nombre: txt(p.nombre, 80), whatsapp: `549${wa}`, telefono: tel || null,
        planes: txt(p.planes, 200) || null, horario: txt(p.horario, 80) || null,
        activo: p.activo !== false, updated_at: new Date().toISOString(),
      };
      if (fila.nombre.length < 2) return err("Escribí el nombre del vendedor.");
      if (!p.id) {
        const { data: con } = await db.from("mkt_plan_concesionarios").select("id").eq("id", String(p.concesionario_id ?? "")).maybeSingle();
        if (!con) return err("Elegí el concesionario.");
        fila.concesionario_id = con.id;
      }
      return json(await guardar("mkt_plan_vendedores", "foto", p, fila));
    }

    if (b.accion === "guardar_plan") {
      const p = (b.plan ?? {}) as A;
      const num = (v: unknown) => { const n = Number(String(v ?? "").replace(/[^\d,.]/g, "").replace(/\./g, "").replace(",", ".")); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null; };
      const fila: A = {
        marca: txt(p.marca, 40), modelo: txt(p.modelo, 60), version: txt(p.version, 80) || null, tipo: txt(p.tipo, 20),
        cuotas: Number(p.cuotas), cuota_desde: num(p.cuota_desde), cuota_pura: num(p.cuota_pura), valor_movil: num(p.valor_movil),
        suscripcion: txt(p.suscripcion, 160) || null, gastos: txt(p.gastos, 160) || null, adjudicacion: txt(p.adjudicacion, 200) || null,
        fuente: /^https:\/\/\S+$/.test(String(p.fuente ?? "").trim()) ? String(p.fuente).trim().slice(0, 300) : null,
        datos_al: /^\d{4}-\d{2}-\d{2}$/.test(String(p.datos_al ?? "")) ? p.datos_al : new Date().toISOString().slice(0, 10),
        activo: p.activo !== false, updated_at: new Date().toISOString(),
      };
      if (fila.marca.length < 2) return err("Escribí la marca.");
      if (fila.modelo.length < 1) return err("Escribí el modelo.");
      if (fila.tipo.length < 2) return err("Escribí el tipo de plan (por ejemplo 100% o 70/30).");
      if (!Number.isInteger(fila.cuotas) || fila.cuotas < 6 || fila.cuotas > 180) return err("Revisá la cantidad de cuotas.");
      if (!fila.cuota_desde && !fila.cuota_pura) return err("Cargá al menos la cuota (desde o pura).");
      const id = typeof p.id === "string" && p.id ? p.id : null;
      const { data, error } = id
        ? await db.from("mkt_plan_planes").update(fila).eq("id", id).select("id").maybeSingle()
        : await db.from("mkt_plan_planes").insert(fila).select("id").single();
      if (error) throw error;
      if (!data) return err("No encontré ese plan.", 404);
      return json({ ok: true, id: data.id });
    }

    if (b.accion === "guardar_auto") {
      const p = (b.auto ?? {}) as A;
      const n = Number(String(p.cuota_desde ?? "").replace(/[^\d]/g, ""));
      const fila: A = {
        modelo: txt(p.modelo, 60), version: txt(p.version, 80) || null, tipo: txt(p.tipo, 20) || null,
        cuotas: p.cuotas ? Number(p.cuotas) : null, cuota_desde: n > 0 ? n : null, detalle: txt(p.detalle, 200) || null,
        orden: Number.isInteger(Number(p.orden)) ? Number(p.orden) : 0, activo: p.activo !== false, updated_at: new Date().toISOString(),
      };
      const pesos = (v: unknown) => { const x = Number(String(v ?? "").replace(/[^\d]/g, "")); return x > 0 ? x : null; };
      fila.valor_movil = pesos(p.valor_movil);
      fila.valor_sin_imp = pesos(p.valor_sin_imp);
      // Cuotas por tramo: una por línea, "1 = 582729" o "2 a 5 = 601983"
      const tramos = String(p.tramos ?? "").split(/\n/).map((l) => /^\s*([\d][\d\s]*(?:a\s*\d+)?)\s*[=:]\s*\$?\s*([\d.,]+)\s*$/i.exec(l))
        .filter(Boolean).slice(0, 12).map((m) => ({ tramo: m![1].replace(/\s+/g, " ").trim(), monto: pesos(m![2]) })).filter((t) => t.monto);
      if (String(p.tramos ?? "").trim() && !tramos.length) return err("Revisá las cuotas por tramo: una por línea, por ejemplo 2 a 5 = 601983.");
      fila.tramos = tramos.length ? tramos : null;
      if (!fila.modelo) return err("Escribí el modelo.");
      if (fila.cuotas !== null && (!Number.isInteger(fila.cuotas) || fila.cuotas < 6 || fila.cuotas > 180)) return err("Revisá la cantidad de cuotas.");
      const id = typeof p.id === "string" && p.id ? p.id : null;
      if (!id) {
        const { data: con } = await db.from("mkt_plan_concesionarios").select("id").eq("id", String(p.concesionario_id ?? "")).maybeSingle();
        if (!con) return err("Elegí el concesionario.");
        fila.concesionario_id = con.id;
      }
      const { data, error } = id
        ? await db.from("mkt_plan_autos").update(fila).eq("id", id).select("id").maybeSingle()
        : await db.from("mkt_plan_autos").insert(fila).select("id").single();
      if (error) throw error;
      if (!data) return err("No encontré ese auto.", 404);
      return json({ ok: true, id: data.id });
    }

    if (b.accion === "borrar_auto") {
      const { error, count } = await db.from("mkt_plan_autos").delete({ count: "exact" }).eq("id", String(b.id ?? ""));
      if (error) throw error;
      if (!count) return err("No encontré ese auto.", 404);
      return json({ ok: true });
    }

    if (b.accion === "borrar_plan") {
      const { error, count } = await db.from("mkt_plan_planes").delete({ count: "exact" }).eq("id", String(b.id ?? ""));
      if (error) throw error;
      if (!count) return err("No encontré ese plan.", 404);
      return json({ ok: true });
    }

    if (b.accion === "borrar_concesionario" || b.accion === "borrar_vendedor") {
      const conc = b.accion === "borrar_concesionario";
      const tabla = conc ? "mkt_plan_concesionarios" : "mkt_plan_vendedores";
      const { data: prev } = await db.from(tabla).select(conc ? "id, logo" : "id, foto").eq("id", String(b.id ?? "")).maybeSingle();
      if (!prev) return err("No lo encontré.", 404);
      const imgs = [conc ? prev.logo : prev.foto];
      if (conc) {
        const { data: vs } = await db.from("mkt_plan_vendedores").select("foto").eq("concesionario_id", prev.id);
        imgs.push(...(vs ?? []).map((v: A) => v.foto));
      }
      const { error } = await db.from(tabla).delete().eq("id", prev.id);
      if (error) throw error;
      const borrar = imgs.filter(Boolean) as string[];
      if (borrar.length) await db.storage.from(BUCKET).remove(borrar);
      return json({ ok: true });
    }

    return err("Acción desconocida");
  } catch (e) {
    console.error("mkt-planes", b?.accion, e);
    return err("Algo salió mal. Probá de nuevo en un rato.", 500);
  }
});

/** Crea o actualiza una fila con imagen opcional (logo o foto); si la imagen cambia, borra la anterior. */
async function guardar(tabla: string, campoImg: string, p: A, fila: A) {
  if (p[campoImg] !== undefined) {
    if (p[campoImg] && !IMG.test(String(p[campoImg]))) throw new Error("Imagen inválida");
    fila[campoImg] = p[campoImg] || null;
  }
  let id = typeof p.id === "string" && p.id ? p.id : null;
  let vieja: string | null = null;
  if (id) {
    const { data: prev } = await db.from(tabla).select(campoImg).eq("id", id).maybeSingle();
    if (!prev) throw new Error("No lo encontré.");
    if (p[campoImg] !== undefined && prev[campoImg] && prev[campoImg] !== fila[campoImg]) vieja = prev[campoImg];
    const { error } = await db.from(tabla).update(fila).eq("id", id);
    if (error) throw error;
  } else {
    const { data, error } = await db.from(tabla).insert(fila).select("id").single();
    if (error) throw error;
    id = data.id;
  }
  if (vieja) await db.storage.from(BUCKET).remove([vieja]);
  return { ok: true, id };
}
