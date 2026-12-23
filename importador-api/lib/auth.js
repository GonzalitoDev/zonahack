"use strict";
/* Control de acceso del panel.
   1) Sesión de ZonaHack: reenvía la cookie (y el Authorization, si viene) a
      /api/auth?accion=me del sitio principal y exige admin = true. Así se usa
      exactamente la misma cuenta y los mismos rangos que el resto del sitio.
   2) Clave de servicio opcional (IMPORTADOR_ADMIN_KEY) en la cabecera
      X-Importador-Clave, comparada en tiempo constante. Sirve para scripts o
      pruebas; si la variable no existe, esta vía no funciona. */
const crypto = require("node:crypto");

const cache = new Map();
const CACHE_MS = 60 * 1000;

function igualSeguro(a, b) {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}
function huella(s) { return crypto.createHash("sha256").update(String(s)).digest("hex").slice(0, 32); }

async function verificarAdmin(req, env, fetchImpl) {
  const f = fetchImpl || fetch;
  const clave = req.headers["x-importador-clave"];
  if (clave && env.IMPORTADOR_ADMIN_KEY && env.IMPORTADOR_ADMIN_KEY.length >= 24) {
    if (igualSeguro(clave, env.IMPORTADOR_ADMIN_KEY)) return { ok: true, usuario: "clave-de-servicio", via: "clave" };
    return { ok: false, status: 403, error: "Clave incorrecta." };
  }
  const cookie = String(req.headers.cookie || "");
  const authz = String(req.headers.authorization || "");
  if (!cookie && !authz) return { ok: false, status: 401, error: "Necesitás iniciar sesión en ZonaHack con una cuenta de administrador." };
  const k = huella(cookie + "|" + authz);
  const c = cache.get(k);
  if (c && Date.now() - c.t < CACHE_MS) return c.r;
  const origen = (env.ZH_ORIGEN || "https://offlinevideoplayer.vercel.app").replace(/\/+$/, "");
  let r;
  try {
    const h = { "Accept": "application/json" };
    if (cookie) h.Cookie = cookie.slice(0, 8000);
    if (authz) h.Authorization = authz.slice(0, 4000);
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 6000);
    const res = await f(origen + "/api/auth?accion=me", { headers: h, signal: ctl.signal, redirect: "manual" });
    clearTimeout(t);
    if (res.status === 401 || res.status === 403) r = { ok: false, status: 401, error: "Tu sesión no es válida o venció. Volvé a iniciar sesión." };
    else if (!res.ok) r = { ok: false, status: 503, error: "No pude comprobar tu sesión con ZonaHack (respondió " + res.status + ")." };
    else {
      const d = await res.json().catch(() => ({}));
      if (d && d.admin === true && d.usuario) r = { ok: true, usuario: String(d.usuario).toLowerCase().slice(0, 60), rango: String(d.rango || ""), via: "sesion" };
      else r = { ok: false, status: 403, error: "Tu cuenta no tiene permisos de administrador." };
    }
  } catch (e) {
    return { ok: false, status: 503, error: "No pude comprobar tu sesión con ZonaHack." };
  }
  if (r.ok || r.status === 401 || r.status === 403) cache.set(k, { t: Date.now(), r });
  if (cache.size > 500) cache.clear();
  return r;
}

module.exports = { verificarAdmin, igualSeguro, huella };
