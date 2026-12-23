"use strict";
/* Límite de pedidos por ventana deslizante, en memoria de cada instancia.
   Es la primera barrera; el análisis además se cuenta en la base de datos
   (historial) para que el límite valga entre instancias. */
const cubos = new Map();
function permitir(clave, max, ventanaMs) {
  const ahora = Date.now();
  let arr = cubos.get(clave);
  if (!arr) { arr = []; cubos.set(clave, arr); }
  while (arr.length && ahora - arr[0] > ventanaMs) arr.shift();
  if (arr.length >= max) return { ok: false, reintentarEn: Math.ceil((ventanaMs - (ahora - arr[0])) / 1000) };
  arr.push(ahora);
  if (cubos.size > 5000) { for (const [k, v] of cubos) { if (!v.length || ahora - v[v.length - 1] > ventanaMs) cubos.delete(k); } }
  return { ok: true };
}
function limpiar() { cubos.clear(); }
module.exports = { permitir, limpiar };
