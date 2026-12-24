"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const dns = require("node:dns").promises;
const { crearFetch } = require("./fixtures");
const { manejar } = require("../lib/servicio");
const { reiniciarMemoria } = require("../lib/almacen");
const { limpiar } = require("../lib/limite");
const red = require("../lib/red");

const registro = [];
globalThis.fetch = crearFetch(registro);
const consultasDns = [];
const dnsOriginal = dns.lookup;
dns.lookup = async (host, opts) => {
  consultasDns.push(host);
  if (host === "localtest.me" || host === "rebind.ejemplo.com") return [{ address: "127.0.0.1", family: 4 }];
  if (host === "metadatos.ejemplo.com") return [{ address: "169.254.169.254", family: 4 }];
  if (host === "doble.ejemplo.com") return [{ address: "93.184.216.34", family: 4 }, { address: "10.0.0.5", family: 4 }];
  throw new Error("ENOTFOUND");
};

const ENV = { IMPORTADOR_ALMACEN: "memoria", ZH_ORIGEN: "https://offlinevideoplayer.vercel.app" };
const ADMIN = { cookie: "zh_session=admin", "x-zh-importador": "1", "content-type": "application/json", origin: "https://offlinevideoplayer.vercel.app" };

async function pedir(metodo, accion, cuerpo, headers, env) {
  const req = { method: metodo, url: "/api/importador?accion=" + accion, headers: Object.assign({ "x-real-ip": "200.1.1.1" }, headers || ADMIN), socket: {} };
  return manejar(req, cuerpo || null, env || ENV);
}

test.beforeEach(() => { reiniciarMemoria(); limpiar(); registro.length = 0; consultasDns.length = 0; });

test("salud y catálogo vacío son públicos", async () => {
  assert.equal((await pedir("GET", "salud", null, {})).status, 200);
  const c = await pedir("GET", "catalogo", null, {});
  assert.equal(c.status, 200);
  assert.deepEqual(c.cuerpo.peliculas, []);
});

test("el panel exige sesión de admin verificada por ZonaHack", async () => {
  assert.equal((await pedir("POST", "analizar", { url: "https://youtu.be/dQw4w9WgXcQ" }, { "x-zh-importador": "1", "content-type": "application/json" })).status, 401);
  assert.equal((await pedir("POST", "analizar", { url: "https://youtu.be/dQw4w9WgXcQ" }, Object.assign({}, ADMIN, { cookie: "zh_session=user" }))).status, 403);
  assert.equal((await pedir("POST", "analizar", { url: "x" }, Object.assign({}, ADMIN, { "x-zh-importador": undefined }))).status, 400);
  assert.equal((await pedir("POST", "analizar", { url: "x" }, Object.assign({}, ADMIN, { origin: "https://malo.com" }))).status, 403);
  assert.equal((await pedir("POST", "analizar", { url: "x" }, Object.assign({}, ADMIN, { "sec-fetch-site": "cross-site" }))).status, 403);
  assert.equal((await pedir("POST", "analizar", { url: "x" }, Object.assign({}, ADMIN, { "content-type": "text/plain" }))).status, 415);
  const s = await pedir("GET", "sesion");
  assert.equal(s.status, 200);
  assert.equal(s.cuerpo.usuario, "gonzadev");
});

test("clave de servicio opcional, solo si es larga y coincide", async () => {
  const env = Object.assign({}, ENV, { IMPORTADOR_ADMIN_KEY: "x".repeat(32) });
  const h = { "x-zh-importador": "1", "x-importador-clave": "x".repeat(32) };
  assert.equal((await pedir("GET", "sesion", null, h, env)).status, 200);
  assert.equal((await pedir("GET", "sesion", null, Object.assign({}, h, { "x-importador-clave": "y".repeat(32) }), env)).status, 403);
  assert.equal((await pedir("GET", "sesion", null, h, Object.assign({}, ENV, { IMPORTADOR_ADMIN_KEY: "corta" }))).status, 401);
});

test("Cuevana3: NO AUTORIZADO, sin pedirle nada al sitio, ficha desde Wikidata", async () => {
  const r = await pedir("POST", "analizar", { url: "https://cuevana3.io/pelicula/el-padrino-1972" });
  assert.equal(r.status, 200);
  const a = r.cuerpo.analisis;
  assert.equal(a.estado, "no_autorizado");
  assert.equal(a.plataforma, "no_autorizado");
  assert.equal(a.reproductor.disponible, false);
  assert.equal(a.modos.reproduccion, false);
  assert.equal(a.ficha.titulo, "El padrino");
  assert.equal(a.ficha.anio, 1972);
  assert.equal(a.ficha.director, "Francis Ford Coppola");
  assert.ok(!registro.some((u) => /cuevana/i.test(new URL(u).hostname)), "no se consultó cuevana por fetch");
  assert.ok(!consultasDns.some((h) => /cuevana/i.test(h)), "ni siquiera se resolvió su DNS");
  // importar la reproducción está prohibido
  const imp = await pedir("POST", "importar", { url: "https://cuevana3.io/pelicula/el-padrino-1972", modo: "reproduccion" });
  assert.equal(imp.status, 409);
  // la ficha sí se puede guardar, pero queda NO AUTORIZADA y no se publica
  const f = await pedir("POST", "importar", { url: "https://cuevana3.io/pelicula/el-padrino-1972", modo: "ficha" });
  assert.equal(f.status, 201);
  assert.equal(f.cuerpo.pelicula.estado, "no_autorizado");
  assert.equal((await pedir("POST", "verificar", { id: f.cuerpo.pelicula.id, base_tipo: "permiso_escrito", evidencia_url: "https://x.com/p", detalle: "Tengo un mail que dice que sí" })).status, 409);
  assert.equal((await pedir("POST", "pendiente", { id: f.cuerpo.pelicula.id })).status, 409);
  assert.equal((await pedir("GET", "catalogo", null, {})).cuerpo.peliculas.length, 0);
});

test("servidores de video sin licencia tampoco se consultan", async () => {
  const r = await pedir("POST", "analizar", { url: "https://streamtape.com/e/abc123/la-noche-de-los-muertos-vivientes.mp4" });
  assert.equal(r.cuerpo.analisis.estado, "no_autorizado");
  assert.ok(!consultasDns.length);
  // y se sugiere la copia legal
  assert.equal(r.cuerpo.analisis.alternativasLegales[0].url, "https://archive.org/details/night_of_the_living_dead");
});

test("Internet Archive en dominio público: VERIFICADO automático con prueba", async () => {
  const r = await pedir("POST", "analizar", { url: "https://archive.org/details/Nosferatu_1922" });
  const a = r.cuerpo.analisis;
  assert.equal(a.estado, "verificado");
  assert.match(a.base.evidencia, /publicdomain\/mark/);
  assert.equal(a.reproductor.tipo, "archive");
  assert.equal(a.reproductor.archivo, "Nosferatu_1922.mp4");
  assert.equal(a.ficha.titulo, "Nosferatu");
  assert.deepEqual(a.ficha.generos, ["terror"]);
  assert.equal(a.ficha.director, "F. W. Murnau");
  assert.equal(a.ficha.duracionMin, 94);
  assert.deepEqual(a.ficha.subtitulos, ["Nosferatu.en.srt"]);
  assert.match(a.ficha.poster.url, /^https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\//);
  assert.match(a.ficha.sinopsis.texto, /Murnau/);
  const imp = await pedir("POST", "importar", { url: "https://archive.org/details/Nosferatu_1922", modo: "reproduccion" });
  assert.equal(imp.status, 201);
  assert.equal(imp.cuerpo.pelicula.modo, "reproduccion");
  assert.equal(imp.cuerpo.pelicula.verificacion, "automatica");
  const cat = (await pedir("GET", "catalogo", null, {})).cuerpo.peliculas;
  assert.equal(cat.length, 1);
  assert.equal(cat[0].reproductor.tipo, "archive");
  assert.equal(cat[0].reproductor.src, "https://archive.org/download/Nosferatu_1922/Nosferatu_1922.mp4");
  assert.equal((await pedir("POST", "importar", { url: "archive.org/details/Nosferatu_1922", modo: "ficha" })).status, 409, "no duplica");
});

test("Internet Archive con préstamo, sin licencia o CC no comercial", async () => {
  assert.equal((await pedir("POST", "analizar", { url: "https://archive.org/details/prestamo_1999" })).cuerpo.analisis.estado, "no_autorizado");
  const s = (await pedir("POST", "analizar", { url: "https://archive.org/details/sin_licencia" })).cuerpo.analisis;
  assert.equal(s.estado, "pendiente");
  assert.equal(s.modos.reproduccion, false);
  assert.equal((await pedir("POST", "analizar", { url: "https://archive.org/details/cc_nc" })).cuerpo.analisis.estado, "pendiente");
});

test("YouTube sin clave: PENDIENTE; verificación manual exige base, prueba y detalle", async () => {
  const url = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
  const a = (await pedir("POST", "analizar", { url })).cuerpo.analisis;
  assert.equal(a.estado, "pendiente");
  assert.equal(a.ficha.titulo, "La noche de los muertos vivientes");
  assert.equal(a.ficha.poster.url, "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
  assert.equal(a.modos.reproduccion, false);
  assert.equal((await pedir("POST", "importar", { url, modo: "reproduccion" })).status, 409);
  const f = await pedir("POST", "importar", { url, modo: "ficha", ficha: { sinopsis: "Escrita a mano", generos: ["terror", "clásico"] } });
  assert.equal(f.status, 201);
  const id = f.cuerpo.pelicula.id;
  assert.equal(f.cuerpo.pelicula.sinopsis, "Escrita a mano");
  assert.equal((await pedir("POST", "modo", { id, modo: "reproduccion" })).status, 409);
  assert.equal((await pedir("POST", "verificar", { id, base_tipo: "canal_oficial" })).status, 422);
  assert.equal((await pedir("POST", "verificar", { id, base_tipo: "canal_oficial", evidencia_url: "http://inseguro.com", detalle: "Es el canal del estudio." })).status, 422);
  assert.equal((await pedir("POST", "verificar", { id, base_tipo: "inventada", evidencia_url: "https://ok.com", detalle: "Es el canal del estudio." })).status, 422);
  const v = await pedir("POST", "verificar", { id, base_tipo: "dominio_publico", evidencia_url: "https://es.wikipedia.org/wiki/La_noche_de_los_muertos_vivientes", detalle: "La película perdió el copyright en 1968 por no llevar aviso.", modo: "reproduccion" });
  assert.equal(v.status, 200);
  assert.equal(v.cuerpo.pelicula.estado, "verificado");
  assert.equal(v.cuerpo.pelicula.verificacion, "manual");
  assert.equal(v.cuerpo.pelicula.verificado_por, "gonzadev");
  const cat = (await pedir("GET", "catalogo", null, {})).cuerpo.peliculas;
  assert.equal(cat.length, 1);
  assert.equal(cat[0].reproductor.src, "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0");
  // rechazar la saca del catálogo
  assert.equal((await pedir("POST", "rechazar", { id, motivo: "El canal no era el oficial" })).status, 200);
  assert.equal((await pedir("GET", "catalogo", null, {})).cuerpo.peliculas.length, 0);
});

test("YouTube con clave y licencia CC: VERIFICADO automático", async () => {
  const a = (await pedir("POST", "analizar", { url: "https://youtu.be/dQw4w9WgXcQ" }, ADMIN, Object.assign({}, ENV, { YOUTUBE_API_KEY: "k" }))).cuerpo.analisis;
  assert.equal(a.estado, "verificado");
  assert.equal(a.base.tipo, "creative_commons");
  assert.equal(a.ficha.duracionMin, 96);
});

test("YouTube con inserción desactivada: NO AUTORIZADO", async () => {
  const a = (await pedir("POST", "analizar", { url: "https://www.youtube.com/watch?v=BLOQUEADO12" })).cuerpo.analisis;
  assert.equal(a.estado, "no_autorizado");
  const e = await pedir("POST", "analizar", { url: "https://www.youtube.com/watch?v=NOEXISTE_99" });
  assert.equal(e.status, 422);
});

test("Vimeo: PENDIENTE con reproductor oficial; inserción restringida: NO AUTORIZADO", async () => {
  const a = (await pedir("POST", "analizar", { url: "https://vimeo.com/76979871" })).cuerpo.analisis;
  assert.equal(a.estado, "pendiente");
  assert.equal(a.reproductor.tipo, "vimeo");
  assert.equal(a.ficha.duracionMin, 10);
  assert.equal(a.ficha.anio, 2008);
  assert.equal((await pedir("POST", "analizar", { url: "https://vimeo.com/1111111" })).cuerpo.analisis.estado, "no_autorizado");
});

test("SSRF: dominios que apuntan a redes privadas se rechazan antes de conectar", async () => {
  for (const url of ["https://localtest.me/peli", "https://metadatos.ejemplo.com/latest/meta-data", "https://doble.ejemplo.com/x"]) {
    const r = await pedir("POST", "analizar", { url });
    assert.equal(r.status, 422, url);
    assert.match(r.cuerpo.error, /red privada|reservada/);
  }
  for (const url of ["http://127.0.0.1/", "http://[::1]/", "http://localhost:3000/", "file:///etc/passwd", "https://user:pw@sitio.com/", "https://sitio.com:8443/", "gopher://x.com/"]) {
    const r = await pedir("POST", "analizar", { url });
    assert.equal(r.status, 422, url);
  }
});

test("fuentes: bloquear un dominio y Cuevana nunca autorizada", async () => {
  assert.equal((await pedir("POST", "guardar_fuente", { dominio: "pelis-raras.com", estado: "bloqueada", notas: "copias" })).status, 200);
  const a = (await pedir("POST", "analizar", { url: "https://www.pelis-raras.com/ver/nosferatu" })).cuerpo.analisis;
  assert.equal(a.estado, "no_autorizado");
  assert.equal(a.plataforma, "bloqueada_admin");
  assert.ok(!consultasDns.includes("www.pelis-raras.com"));
  assert.equal((await pedir("POST", "guardar_fuente", { dominio: "cuevana3.io", estado: "autorizada" })).status, 409);
  assert.equal((await pedir("GET", "fuentes")).cuerpo.fuentes.length, 1);
});

test("historial, actualización de metadatos, póster solo de fuentes autorizadas y licencia vencida", async () => {
  const imp = await pedir("POST", "importar", { url: "https://archive.org/details/Nosferatu_1922", modo: "reproduccion" });
  const id = imp.cuerpo.pelicula.id;
  assert.equal((await pedir("POST", "actualizar", { id, cambios: { poster_url: "https://cuevana3.io/poster.jpg" } })).status, 422);
  const u = await pedir("POST", "actualizar", { id, cambios: { titulo: "Nosferatu, una sinfonía del horror", poster_url: "https://upload.wikimedia.org/x.jpg" } });
  assert.equal(u.cuerpo.pelicula.titulo, "Nosferatu, una sinfonía del horror");
  assert.equal((await pedir("POST", "actualizar", { id, cambios: { licencia_vence: "2000-01-01" } })).status, 200);
  assert.equal((await pedir("GET", "catalogo", null, {})).cuerpo.peliculas.length, 0, "licencia vencida no se muestra");
  await pedir("POST", "analizar", { url: "https://vimeo.com/76979871" });
  const h = (await pedir("GET", "historial")).cuerpo.historial;
  assert.ok(h.length >= 1);
  assert.equal(h[0].usuario, "gonzadev");
  assert.equal(h[0].ip_hash, undefined, "no expone la huella de IP");
  assert.equal((await pedir("POST", "eliminar", { id })).status, 200);
  assert.equal((await pedir("GET", "lista")).cuerpo.peliculas.length, 0);
});

test("límite: 12 análisis por minuto por usuario", async () => {
  for (let i = 0; i < 12; i++) assert.equal((await pedir("POST", "analizar", { url: "https://vimeo.com/76979871" })).status, 200);
  const r = await pedir("POST", "analizar", { url: "https://vimeo.com/76979871" });
  assert.equal(r.status, 429);
  assert.ok(r.cuerpo.reintentarEn > 0);
});

test("sin base de datos: el análisis anda y las escrituras avisan qué falta", async () => {
  const env = { ZH_ORIGEN: ENV.ZH_ORIGEN };
  assert.equal((await pedir("POST", "analizar", { url: "https://vimeo.com/76979871" }, ADMIN, env)).status, 200);
  const r = await pedir("POST", "importar", { url: "https://vimeo.com/76979871", modo: "ficha" }, ADMIN, env);
  assert.equal(r.status, 503);
  assert.match(r.cuerpo.error, /SUPABASE_SERVICE_KEY/);
  assert.equal((await pedir("GET", "catalogo", null, {}, env)).status, 200);
});

test("red: IPs privadas en IPv4 e IPv6 y redirecciones a destinos no permitidos", async () => {
  assert.equal(red.esIpPublica("::ffff:10.0.0.1"), false);
  assert.equal(red.esIpPublica("fd12::1"), false);
  assert.equal(red.esIpPublica("1.1.1.1"), true);
  assert.equal(red.validarUrl("http://0x7f000001/").ok, false);
  assert.equal(red.validarUrl("http://2130706433/").ok, false);
});

test.after(() => { dns.lookup = dnsOriginal; });

test("sitio genérico: lee metadatos y detecta reproductores sin devolver sus enlaces", () => {
  const { metas, jsonLd, hostsDeReproductores, oficialesEnPagina, isoADuracionMin } = require("../lib/analizar");
  const html = `<html lang="es"><head><title>Ver Nosferatu online</title>
    <meta property="og:title" content="Nosferatu (1922)"><meta name="description" content="Clásico del cine mudo &amp; expresionista.">
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"Movie","name":"Nosferatu","datePublished":"1922","genre":["Terror"],"duration":"PT1H34M","license":"https://creativecommons.org/publicdomain/mark/1.0/"}</script>
    </head><body><iframe src="https://streamtape.com/e/secreto123"></iframe><iframe data-src="//www.youtube.com/embed/dQw4w9WgXcQ"></iframe></body></html>`;
  const m = metas(html);
  assert.equal(m["og:title"], "Nosferatu (1922)");
  assert.equal(m.description, "Clásico del cine mudo & expresionista.");
  const ld = jsonLd(html);
  assert.equal(ld[0].name, "Nosferatu");
  assert.equal(isoADuracionMin(ld[0].duration), 94);
  assert.deepEqual(hostsDeReproductores(html, "https://sitio.com/x"), ["streamtape.com", "youtube.com"]);
  assert.deepEqual(oficialesEnPagina(html, "https://sitio.com/x"), [{ plataforma: "YouTube", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }]);
});

test("IA sin licencia declarada: el reproductor queda como candidato y se habilita al verificar a mano", async () => {
  const f = await pedir("POST", "importar", { url: "https://archive.org/details/sin_licencia", modo: "ficha" });
  assert.equal(f.status, 201);
  assert.equal(f.cuerpo.pelicula.estado, "pendiente");
  assert.equal(f.cuerpo.pelicula.reproductor.tipo, "archive");
  assert.equal((await pedir("GET", "catalogo", null, {})).cuerpo.peliculas.length, 0, "pendiente no se publica");
  const v = await pedir("POST", "verificar", { id: f.cuerpo.pelicula.id, base_tipo: "dominio_publico", evidencia_url: "https://www.copyright.gov/registro", detalle: "No se renovó el registro del copyright en 1978.", modo: "reproduccion" });
  assert.equal(v.status, 200);
  const cat = (await pedir("GET", "catalogo", null, {})).cuerpo.peliculas;
  assert.equal(cat[0].reproductor.src, "https://archive.org/download/sin_licencia/a.mp4");
  assert.equal(cat[0].licencia.verificacion, "manual");
  // el préstamo controlado no deja candidato
  const pr = await pedir("POST", "importar", { url: "https://archive.org/details/prestamo_1999", modo: "ficha" });
  assert.equal(pr.cuerpo.pelicula.reproductor, null);
});
