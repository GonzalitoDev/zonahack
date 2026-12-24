"use strict";
/* Red segura para el importador.
   - validarUrl: solo http/https, sin usuario:clave, sin IP sueltas, sin
     nombres internos, puertos 80/443, largo máximo.
   - esIpPublica: rechaza loopback, privadas, link-local, CGNAT, multicast,
     reservadas y sus equivalentes IPv6 (incluidas las IPv4 mapeadas).
   - traerPagina: resuelve el DNS, comprueba TODAS las IPs, se conecta a la IP
     ya comprobada (evita DNS rebinding), sigue como mucho 3 redirecciones
     revalidando cada salto, corta a los 8 s y a 1,5 MB, y solo acepta HTML. */
const dns = require("node:dns").promises;
const net = require("node:net");
const http = require("node:http");
const https = require("node:https");

const MAX_URL = 2048;
const MAX_BYTES = 1500 * 1024;
const TIMEOUT_MS = 8000;
const MAX_REDIRECCIONES = 3;
const UA = "ZonaHackImporter/1.0 (+https://offlinevideoplayer.vercel.app/cine)";

const NOMBRES_PROHIBIDOS = /(^|\.)(localhost|local|localdomain|internal|intranet|lan|home|corp|arpa|onion|test|invalid|example)$/i;

function ipv4Num(ip) {
  return ip.split(".").reduce((a, b) => (a << 8) + (+b), 0) >>> 0;
}
function enRango4(ip, base, bits) {
  const m = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ipv4Num(ip) & m) === (ipv4Num(base) & m);
}
const PRIVADAS4 = [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24],
  ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
  ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4]
];
function expandir6(ip) {
  let s = ip.toLowerCase().split("%")[0];
  if (s.includes(".")) { // IPv4 al final (::ffff:1.2.3.4)
    const i = s.lastIndexOf(":");
    const v4 = s.slice(i + 1);
    if (!net.isIPv4(v4)) return null;
    const n = ipv4Num(v4);
    s = s.slice(0, i + 1) + ((n >>> 16).toString(16)) + ":" + ((n & 0xffff).toString(16));
  }
  const partes = s.split("::");
  if (partes.length > 2) return null;
  const izq = partes[0] ? partes[0].split(":") : [];
  const der = partes.length === 2 && partes[1] ? partes[1].split(":") : [];
  const faltan = 8 - izq.length - der.length;
  if (faltan < 0 || (partes.length === 1 && faltan !== 0)) return null;
  const todo = izq.concat(Array(partes.length === 2 ? faltan : 0).fill("0"), der);
  return todo.map((h) => parseInt(h || "0", 16));
}
function esIpPublica(ip) {
  if (net.isIPv4(ip)) return !PRIVADAS4.some(([b, n]) => enRango4(ip, b, n));
  if (!net.isIPv6(ip)) return false;
  const g = expandir6(ip);
  if (!g || g.length !== 8) return false;
  const todosCero = g.every((x) => x === 0);
  if (todosCero) return false;                                   // ::
  if (g.slice(0, 7).every((x) => x === 0) && g[7] === 1) return false; // ::1
  // IPv4 mapeada (::ffff:a.b.c.d) o compatible (::a.b.c.d) o NAT64 (64:ff9b::)
  const v4de = (hi, lo) => [hi >> 8, hi & 255, lo >> 8, lo & 255].join(".");
  if (g.slice(0, 5).every((x) => x === 0) && (g[5] === 0xffff || g[5] === 0)) return esIpPublica(v4de(g[6], g[7]));
  if (g[0] === 0x64 && g[1] === 0xff9b) return esIpPublica(v4de(g[6], g[7]));
  if ((g[0] & 0xfe00) === 0xfc00) return false;  // fc00::/7 únicas locales
  if ((g[0] & 0xffc0) === 0xfe80) return false;  // fe80::/10 link-local
  if ((g[0] & 0xffc0) === 0xfec0) return false;  // fec0::/10 site-local
  if ((g[0] & 0xff00) === 0xff00) return false;  // multicast
  if (g[0] === 0x2001 && g[1] === 0x0db8) return false; // documentación
  if (g[0] === 0x2002) return esIpPublica(v4de(g[1], g[2])); // 6to4
  if (g[0] === 0x2001 && g[1] === 0) return false; // Teredo
  if (g[0] === 0x0100 && g[1] === 0 && g[2] === 0 && g[3] === 0) return false; // descarte
  return true;
}

function validarUrl(texto) {
  if (typeof texto !== "string") return { ok: false, error: "Pegá un enlace." };
  const limpio = texto.trim();
  if (!limpio) return { ok: false, error: "Pegá un enlace." };
  if (limpio.length > MAX_URL) return { ok: false, error: "El enlace es demasiado largo." };
  if (/[\u0000-\u001f\u007f\s]/.test(limpio)) return { ok: false, error: "El enlace tiene espacios o caracteres de control." };
  let u;
  try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(limpio) ? limpio : "https://" + limpio); }
  catch (e) { return { ok: false, error: "Eso no parece un enlace válido." }; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return { ok: false, error: "Solo se aceptan enlaces http o https." };
  if (u.username || u.password) return { ok: false, error: "El enlace no puede llevar usuario ni contraseña." };
  const host = u.hostname.toLowerCase().replace(/\.$/, "");
  if (!host || host.length > 253) return { ok: false, error: "El dominio no es válido." };
  if (host.startsWith("[") || net.isIP(host)) return { ok: false, error: "No se aceptan direcciones IP, solo dominios." };
  if (!host.includes(".") || NOMBRES_PROHIBIDOS.test(host)) return { ok: false, error: "Ese dominio no es público." };
  if (!/^[a-z0-9.-]+$/.test(host) || host.split(".").some((p) => !p || p.length > 63 || p.startsWith("-") || p.endsWith("-")))
    return { ok: false, error: "El dominio tiene caracteres no válidos." };
  if (u.port && u.port !== "80" && u.port !== "443") return { ok: false, error: "Solo se aceptan los puertos web normales (80 y 443)." };
  u.hash = "";
  return { ok: true, url: u, host };
}

async function resolverPublica(host) {
  let dirs;
  try { dirs = await dns.lookup(host, { all: true, verbatim: true }); }
  catch (e) { const err = new Error("No se pudo resolver el dominio."); err.codigo = "dns"; throw err; }
  if (!dirs.length) { const err = new Error("El dominio no tiene dirección."); err.codigo = "dns"; throw err; }
  const mala = dirs.find((d) => !esIpPublica(d.address));
  if (mala) { const err = new Error("El dominio apunta a una red privada o reservada."); err.codigo = "ssrf"; throw err; }
  return dirs[0];
}

function pedirUnaVez(u, dir) {
  return new Promise((resolve, reject) => {
    const mod = u.protocol === "https:" ? https : http;
    const req = mod.request({
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port || (u.protocol === "https:" ? 443 : 80),
      path: u.pathname + u.search,
      method: "GET",
      servername: u.hostname,
      headers: {
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1",
        "Accept-Language": "es,en;q=0.7",
        "Accept-Encoding": "identity"
      },
      // Se conecta SIEMPRE a la IP que ya comprobamos.
      lookup: (_h, opts, cb) => {
        if (opts && opts.all) cb(null, [{ address: dir.address, family: dir.family }]);
        else cb(null, dir.address, dir.family);
      },
      timeout: TIMEOUT_MS
    }, (res) => {
      const st = res.statusCode || 0;
      if (st >= 300 && st < 400 && res.headers.location) {
        res.resume();
        return resolve({ redireccion: res.headers.location, status: st });
      }
      const tipo = String(res.headers["content-type"] || "").toLowerCase();
      if (!/text\/html|application\/xhtml/.test(tipo)) {
        res.destroy();
        return resolve({ status: st, tipo, cuerpo: "", noHtml: true });
      }
      let total = 0;
      const trozos = [];
      res.on("data", (c) => {
        total += c.length;
        if (total > MAX_BYTES) { trozos.push(c.subarray(0, c.length - (total - MAX_BYTES))); res.destroy(); return; }
        trozos.push(c);
      });
      res.on("close", () => resolve({ status: st, tipo, cuerpo: Buffer.concat(trozos).toString("utf8"), cortado: total > MAX_BYTES }));
      res.on("error", () => resolve({ status: st, tipo, cuerpo: Buffer.concat(trozos).toString("utf8") }));
    });
    req.on("timeout", () => { req.destroy(new Error("timeout")); });
    req.on("error", (e) => {
      const err = new Error(e.message === "timeout" ? "La página tardó demasiado en responder." : "No se pudo conectar con la página.");
      err.codigo = e.message === "timeout" ? "timeout" : "conexion";
      reject(err);
    });
    req.end();
  });
}

/* esPermitido(host) -> false corta antes de conectarse (por ejemplo, sitios
   no autorizados a los que ni siquiera se les pide la página). */
async function traerPagina(urlInicial, esPermitido) {
  let u = urlInicial;
  const saltos = [];
  for (let i = 0; i <= MAX_REDIRECCIONES; i++) {
    const host = u.hostname.toLowerCase();
    if (esPermitido && !esPermitido(host)) { const err = new Error("La redirección lleva a un sitio que no se consulta."); err.codigo = "bloqueado"; err.host = host; throw err; }
    const dir = await resolverPublica(host);
    const r = await pedirUnaVez(u, dir);
    if (r.redireccion) {
      let sig;
      try { sig = new URL(r.redireccion, u); } catch (e) { const err = new Error("Redirección no válida."); err.codigo = "redireccion"; throw err; }
      const v = validarUrl(sig.href);
      if (!v.ok) { const err = new Error("La página redirige a un destino no permitido: " + v.error); err.codigo = "ssrf"; throw err; }
      saltos.push(v.url.href);
      u = v.url;
      continue;
    }
    return Object.assign(r, { urlFinal: u.href, saltos });
  }
  const err = new Error("Demasiadas redirecciones."); err.codigo = "redireccion"; throw err;
}

/* JSON de APIs fijas y oficiales (las URLs las arma el servidor). */
async function pedirJSON(url, ms) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms || 8000);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { "User-Agent": UA, "Accept": "application/json" }, redirect: "follow" });
    const texto = await r.text();
    let datos = null;
    try { datos = JSON.parse(texto); } catch (e) { /* no es JSON */ }
    return { status: r.status, datos };
  } finally { clearTimeout(t); }
}

module.exports = { validarUrl, esIpPublica, traerPagina, pedirJSON, resolverPublica, UA };
