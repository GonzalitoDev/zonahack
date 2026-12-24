"use strict";
/* ZonaHack Movies Importer: punto de entrada en Vercel (Node, sin dependencias). */
const { manejar } = require("../lib/servicio");

const MAX_CUERPO = 64 * 1024;

function leerCuerpo(req) {
  if (req.method !== "POST") return Promise.resolve(null);
  let ya;
  try { ya = req.body; } catch (e) { return Promise.resolve({ __invalido: true }); }
  if (ya !== undefined && ya !== null && typeof ya === "object" && !Buffer.isBuffer(ya)) return Promise.resolve(ya);
  if (typeof ya === "string" || Buffer.isBuffer(ya)) {
    if (ya.length > MAX_CUERPO) return Promise.resolve({ __demasiado: true });
    try { return Promise.resolve(JSON.parse(String(ya) || "{}")); } catch (e) { return Promise.resolve({ __invalido: true }); }
  }
  return new Promise((resolve) => {
    let total = 0; const trozos = [];
    req.on("data", (c) => { total += c.length; if (total <= MAX_CUERPO) trozos.push(c); });
    req.on("end", () => {
      if (total > MAX_CUERPO) return resolve({ __demasiado: true });
      try { resolve(JSON.parse(Buffer.concat(trozos).toString("utf8") || "{}")); } catch (e) { resolve({ __invalido: true }); }
    });
    req.on("error", () => resolve({ __invalido: true }));
  });
}

module.exports = async function (req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  let r;
  try {
    const cuerpo = await leerCuerpo(req);
    if (cuerpo && cuerpo.__demasiado) r = { status: 413, cuerpo: { ok: false, error: "Pedido demasiado grande." } };
    else if (cuerpo && cuerpo.__invalido) r = { status: 400, cuerpo: { ok: false, error: "JSON no válido." } };
    else r = await manejar(req, cuerpo, process.env);
  } catch (e) {
    console.error("importador:", e && e.stack || e);
    r = { status: 500, cuerpo: { ok: false, error: "Error interno del importador." } };
  }
  if (r.status === 200 && /accion=catalogo/.test(req.url || "")) res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
  if (r.cuerpo && r.cuerpo.reintentarEn) res.setHeader("Retry-After", String(r.cuerpo.reintentarEn));
  res.statusCode = r.status;
  res.end(JSON.stringify(r.cuerpo));
};
