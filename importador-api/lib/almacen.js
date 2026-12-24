"use strict";
/* Almacenamiento: Supabase (PostgREST) con la service key del servidor.
   Las tablas tienen RLS sin políticas públicas: solo este servidor las toca.
   Para pruebas locales existe un almacén en memoria (IMPORTADOR_ALMACEN=memoria). */

const T_PELIS = "zh_importador_peliculas";
const T_HIST = "zh_importador_historial";
const T_FUENTES = "zh_importador_fuentes";

function supabase(env, fetchImpl) {
  const f = fetchImpl || fetch;
  const base = String(env.SUPABASE_URL || "https://xfwolaurpeofysnymqle.supabase.co").replace(/\/+$/, "") + "/rest/v1/";
  const key = env.SUPABASE_SERVICE_KEY;
  async function pedir(metodo, ruta, cuerpo, extra) {
    const h = { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Accept: "application/json" };
    if (extra) Object.assign(h, extra);
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 8000);
    let r;
    try { r = await f(base + ruta, { method: metodo, headers: h, body: cuerpo == null ? undefined : JSON.stringify(cuerpo), signal: ctl.signal }); }
    finally { clearTimeout(t); }
    const txt = await r.text();
    let datos = null;
    try { datos = txt ? JSON.parse(txt) : null; } catch (e) { datos = null; }
    if (!r.ok) {
      const err = new Error((datos && (datos.message || datos.hint)) || ("Supabase respondió " + r.status));
      err.status = r.status; err.codigoDb = datos && datos.code;
      throw err;
    }
    return { datos, rango: r.headers.get("content-range") };
  }
  const enc = encodeURIComponent;
  return {
    tipo: "supabase",
    async listar(filtro) {
      let q = T_PELIS + "?select=*&order=actualizado.desc&limit=" + Math.min(+filtro.limite || 200, 500);
      if (filtro.estado) q += "&estado=eq." + enc(filtro.estado);
      if (filtro.publicas) q += "&estado=eq.verificado";
      return (await pedir("GET", q)).datos || [];
    },
    async obtener(id) { const d = (await pedir("GET", T_PELIS + "?select=*&id=eq." + enc(id))).datos; return d && d[0] || null; },
    async porEnlace(enlace) { const d = (await pedir("GET", T_PELIS + "?select=*&enlace_original=eq." + enc(enlace))).datos; return d && d[0] || null; },
    async crear(fila) { const d = (await pedir("POST", T_PELIS, fila, { Prefer: "return=representation" })).datos; return d && d[0]; },
    async actualizar(id, cambios) { const d = (await pedir("PATCH", T_PELIS + "?id=eq." + enc(id), cambios, { Prefer: "return=representation" })).datos; return d && d[0] || null; },
    async borrar(id) { await pedir("DELETE", T_PELIS + "?id=eq." + enc(id)); return true; },
    async registrar(h) { await pedir("POST", T_HIST, h, { Prefer: "return=minimal" }); },
    async historial(limite) { return (await pedir("GET", T_HIST + "?select=id,creado,url,dominio,plataforma,estado,titulo,usuario,error&order=creado.desc&limit=" + Math.min(+limite || 100, 300))).datos || []; },
    async borrarHistorial(id) { await pedir("DELETE", T_HIST + "?id=eq." + enc(id)); return true; },
    async contarRecientes(usuario, segundos) {
      const desde = new Date(Date.now() - segundos * 1000).toISOString();
      const r = await pedir("GET", T_HIST + "?select=id&usuario=eq." + enc(usuario) + "&creado=gte." + enc(desde), null, { Prefer: "count=exact", Range: "0-0" });
      const m = String(r.rango || "").match(/\/(\d+)$/);
      return m ? +m[1] : 0;
    },
    async fuentes() { return (await pedir("GET", T_FUENTES + "?select=*&order=dominio.asc")).datos || []; },
    async guardarFuente(f) { const d = (await pedir("POST", T_FUENTES + "?on_conflict=dominio", f, { Prefer: "resolution=merge-duplicates,return=representation" })).datos; return d && d[0]; },
    async borrarFuente(dominio) { await pedir("DELETE", T_FUENTES + "?dominio=eq." + enc(dominio)); return true; }
  };
}

function memoria() {
  const pelis = [], hist = [], fuentes = new Map();
  let sec = 1, secH = 1;
  const copia = (x) => x && JSON.parse(JSON.stringify(x));
  return {
    tipo: "memoria",
    async listar(f) { return copia(pelis.filter((p) => (!f.estado || p.estado === f.estado) && (!f.publicas || p.estado === "verificado")).sort((a, b) => b.actualizado.localeCompare(a.actualizado)).slice(0, f.limite || 200)); },
    async obtener(id) { return copia(pelis.find((p) => String(p.id) === String(id)) || null); },
    async porEnlace(e) { return copia(pelis.find((p) => p.enlace_original === e) || null); },
    async crear(fila) {
      if (pelis.some((p) => p.enlace_original === fila.enlace_original)) { const e = new Error("duplicado"); e.codigoDb = "23505"; e.status = 409; throw e; }
      const ahora = new Date().toISOString();
      const p = Object.assign({ id: sec++, creado: ahora, actualizado: ahora }, fila);
      pelis.push(p); return copia(p);
    },
    async actualizar(id, c) { const p = pelis.find((x) => String(x.id) === String(id)); if (!p) return null; Object.assign(p, c, { actualizado: new Date(Date.now() + 1).toISOString() }); return copia(p); },
    async borrar(id) { const i = pelis.findIndex((x) => String(x.id) === String(id)); if (i >= 0) pelis.splice(i, 1); return true; },
    async registrar(h) { hist.unshift(Object.assign({ id: secH++, creado: new Date().toISOString() }, h)); },
    async historial(l) { return copia(hist.slice(0, l || 100)).map((h) => { delete h.resultado; delete h.ip_hash; return h; }); },
    async borrarHistorial(id) { const i = hist.findIndex((x) => String(x.id) === String(id)); if (i >= 0) hist.splice(i, 1); return true; },
    async contarRecientes(u, s) { const d = Date.now() - s * 1000; return hist.filter((h) => h.usuario === u && Date.parse(h.creado) >= d).length; },
    async fuentes() { return copia(Array.from(fuentes.values())); },
    async guardarFuente(f) { fuentes.set(f.dominio, Object.assign({}, fuentes.get(f.dominio), f)); return copia(fuentes.get(f.dominio)); },
    async borrarFuente(d) { fuentes.delete(d); return true; }
  };
}

let memoriaUnica = null;
function crearAlmacen(env, fetchImpl) {
  if (env.IMPORTADOR_ALMACEN === "memoria") return memoriaUnica || (memoriaUnica = memoria());
  if (env.SUPABASE_SERVICE_KEY) return supabase(env, fetchImpl);
  return null;
}
function reiniciarMemoria() { memoriaUnica = null; }

module.exports = { crearAlmacen, reiniciarMemoria, T_PELIS, T_HIST, T_FUENTES };
