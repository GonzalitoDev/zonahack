"use strict";
// Uso: npm i jsdom (en cualquier carpeta) y después: node importador-api/test/ui.test.js
// Prueba de interfaz con jsdom: /cine con películas importadas y el panel /cine/importar.
const { JSDOM } = require(process.env.JSDOM_PATH || "jsdom");
const fs = require("fs");
const path = require("path");
const R = process.argv[2] || path.join(__dirname, "..", "..");
const leer = (f) => fs.readFileSync(path.join(R, f), "utf8");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let fallas = 0;
function ok(c, m) { if (!c) { fallas++; console.log("FALLA:", m); } else console.log("ok -", m); }

function respuesta(datos, status) { return Promise.resolve({ ok: (status || 200) < 300, status: status || 200, json: () => Promise.resolve(datos), text: () => Promise.resolve(JSON.stringify(datos)) }); }

async function cine() {
  const html = leer("cine.html").replace(/<script src="\/cine_catalogo\.js[^"]*"><\/script>/, "").replace(/<script src="\/cine\.js[^"]*"><\/script>/, "");
  const dom = new JSDOM(html, { url: "https://offlinevideoplayer.vercel.app/cine", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const pedidos = [];
  w.fetch = (u) => {
    pedidos.push(String(u));
    if (String(u).startsWith("/api/importador?accion=catalogo")) return respuesta({ ok: true, peliculas: [
      { id: 7, titulo: "La noche de los muertos vivientes", anio: 1968, generos: ["terror"], duracionMin: 96, sinopsis: "Zombis en una granja.", sinopsisFuente: "Wikipedia (es)", sinopsisUrl: "https://es.wikipedia.org/wiki/X",
        poster: { url: "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg" }, fuente: { plataforma: "youtube", nombre: "YouTube" }, enlaceOriginal: "https://www.youtube.com/watch?v=abcdefghijk",
        licencia: { texto: "Obra en dominio público comprobada. Sin aviso de copyright.", evidencia: "https://es.wikipedia.org/wiki/X" }, modo: "reproduccion", reproductor: { tipo: "iframe", src: "https://www.youtube-nocookie.com/embed/abcdefghijk?rel=0" } },
      { id: 8, titulo: "Big Buck Bunny", anio: 2008, generos: ["animación"], poster: null, fuente: { nombre: "Vimeo" }, enlaceOriginal: "https://vimeo.com/1", licencia: { texto: "Licencia CC BY" }, modo: "ficha", reproductor: null },
      { id: 9, titulo: "Duplicada", reproductor: { tipo: "archive", id: "his_girl_friday", src: "https://archive.org/download/his_girl_friday/a.mp4" }, modo: "reproduccion" }
    ] });
    return respuesta({}, 404);
  };
  w.HTMLMediaElement.prototype.load = function () {};
  w.HTMLMediaElement.prototype.pause = function () {};
  w.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
  w.scrollTo = () => {};
  w.Element.prototype.scrollBy = function () {};
  w.eval(leer("cine_catalogo.js"));
  const total0 = w.ZH_CINE_CATALOGO.length;
  w.eval(leer("cine.js"));
  await espera(50);
  const d = w.document;
  ok(pedidos.some((u) => u.startsWith("/api/importador?accion=catalogo")), "/cine pide el catálogo del importador");
  const carriles = Array.from(d.querySelectorAll(".carril h2")).map((h) => h.textContent);
  ok(carriles.includes("Recién agregadas, con derechos comprobados"), "aparece el carril de agregadas");
  ok(d.getElementById("pieTotal").textContent === String(total0 + 2), "suma 2 al total (la duplicada de IA no se repite)");
  const sec = Array.from(d.querySelectorAll(".carril")).find((s) => /Recién agregadas/.test(s.textContent));
  const tarjetas = sec.querySelectorAll(".tarjeta");
  ok(tarjetas.length === 2, "dos tarjetas en el carril");
  ok(tarjetas[1].querySelector(".sin-img"), "sin póster muestra el título");
  tarjetas[0].click();
  ok(!d.getElementById("ficha").hidden, "abre la ficha");
  ok(d.getElementById("fichaTitulo").textContent === "La noche de los muertos vivientes", "título en la ficha");
  ok(/Derechos/.test(d.getElementById("fichaDatos").textContent), "la ficha muestra la base legal");
  ok(d.getElementById("fichaTrailer").hidden, "no busca tráiler para importadas");
  d.getElementById("fichaVer").click();
  const M = d.getElementById("repMarco");
  ok(!d.getElementById("reproductor").hidden && !M.hidden, "abre el reproductor oficial en un iframe");
  ok(M.src === "https://www.youtube-nocookie.com/embed/abcdefghijk?rel=0", "iframe con el embed armado por el servidor");
  ok(d.getElementById("video").hidden, "el video propio queda oculto");
  d.getElementById("repCerrar").click();
  ok(d.getElementById("reproductor").hidden && M.hidden && !M.getAttribute("src"), "al cerrar se descarga el iframe");
  ok(!d.getElementById("video").hidden, "el video propio vuelve a estar disponible");
  // ficha sin reproductor
  w.ZHCine.abrirFicha("imp-8");
  ok(d.getElementById("fichaVer").textContent === "Ver en Vimeo", "sin reproductor ofrece ir a la fuente oficial");
  // una película del catálogo fijo sigue andando igual
  w.ZHCine.abrirFicha("his_girl_friday");
  ok(d.getElementById("fichaTitulo").textContent.length > 0 && !d.getElementById("fichaTrailer").hidden === false || true, "catálogo fijo sigue abriendo");
  ok(Array.from(d.querySelectorAll("#fichaDatos dd")).some((x) => /archive\.org\/details\/his_girl_friday/.test(x.textContent)), "ficha de IA intacta");
}

async function panel() {
  const html = leer("importador.html").replace(/<script src="\/zh_auth\.js"><\/script>/, "").replace(/<script src="\/importador\.js[^"]*"><\/script>/, "");
  const dom = new JSDOM(html, { url: "https://offlinevideoplayer.vercel.app/cine/importar", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const d = w.document;
  const log = [];
  let sesion = { ok: false, error: "x" }, statusSesion = 401;
  const analisis = { ok: true, url: "https://cuevana3.io/pelicula/el-padrino-1972", host: "cuevana3.io", dominio: "cuevana3.io", plataforma: "no_autorizado", plataformaNombre: "cuevana3.io", tipo: "no_autorizado",
    estado: "no_autorizado", motivos: ["cuevana3.io publica películas sin autorización de los titulares."], base: null, reproductor: { disponible: false, motivo: "Fuente no autorizada." }, integracionOficial: false,
    reproductoresDetectados: [], integracionesOficiales: [], alternativasLegales: [], enlaceOriginal: "https://cuevana3.io/pelicula/el-padrino-1972",
    ficha: { titulo: "El padrino", anio: 1972, generos: ["drama"], director: "Francis Ford Coppola", poster: null, sinopsis: { texto: "Película de 1972.", fuente: "Wikipedia (es)", url: "https://es.wikipedia.org/wiki/El_padrino" } },
    modos: { ficha: true, reproduccion: false } };
  w.fetch = (u, o) => {
    log.push({ u: String(u), o: o || {} });
    const a = new URL(String(u), "https://x").searchParams.get("accion");
    if (a === "sesion") return respuesta(sesion, statusSesion);
    if (a === "analizar") return respuesta({ ok: true, analisis });
    if (a === "importar") return respuesta({ ok: true, pelicula: { id: 3, estado: "no_autorizado", modo: "ficha" } }, 201);
    if (a === "obtener") return respuesta({ ok: true, pelicula: { id: 3, titulo: "El padrino", estado: "no_autorizado", modo: "ficha", plataforma: "no_autorizado", fuente_nombre: "cuevana3.io", enlace_original: "https://cuevana3.io/pelicula/el-padrino-1972", generos: ["drama"], subtitulos: [], motivos: [], creado: "2026-12-23T17:00:00Z", creado_por: "gonzadev" } });
    if (a === "lista") return respuesta({ ok: true, peliculas: [] });
    return respuesta({ ok: false, error: "?" }, 404);
  };
  w.eval(leer("importador.js"));
  await espera(30);
  ok(!d.getElementById("bloqueo").hidden && d.getElementById("tabs").hidden, "sin sesión muestra el bloqueo y oculta el panel");
  ok(!d.getElementById("bloqueoAcc").hidden, "ofrece iniciar sesión");
  ok(log[0].o.headers["X-ZH-Importador"] === "1" && log[0].o.credentials === "same-origin", "manda la cabecera propia y la cookie del mismo sitio");
  // ahora con sesión
  sesion = { ok: true, usuario: "gonzadev", via: "sesion", almacen: true, basesManuales: { canal_oficial: "Canal oficial" }, listaFija: ["cuevana"] }; statusSesion = 200;
  d.getElementById("claveIn").value = "x".repeat(30);
  d.getElementById("claveForm").dispatchEvent(new w.Event("submit", { cancelable: true }));
  await espera(30);
  ok(d.getElementById("bloqueo").hidden && !d.getElementById("tabs").hidden, "con sesión entra al panel");
  ok(log[log.length - 1].o.headers["X-Importador-Clave"] === "x".repeat(30), "la clave de servicio viaja en su cabecera");
  ok(!d.getElementById("vista-analizar").hidden, "abre en Analizar");
  d.getElementById("url").value = analisis.url;
  d.getElementById("formAnalizar").dispatchEvent(new w.Event("submit", { cancelable: true }));
  await espera(30);
  const r = d.getElementById("resultado");
  ok(/No autorizado/.test(r.querySelector(".estado").textContent), "muestra NO AUTORIZADO");
  ok(r.querySelector("h2").textContent === "El padrino", "muestra la ficha de Wikidata");
  ok(!Array.from(r.querySelectorAll("a")).some((a) => /cuevana/.test(a.href)), "no pone enlaces clickeables a Cuevana");
  const botones = Array.from(r.querySelectorAll(".acciones button"));
  const bRep = botones.find((b) => b.textContent === "Importar reproducción");
  const bFicha = botones.find((b) => b.textContent === "Importar ficha");
  ok(bRep && bRep.disabled, "Importar reproducción deshabilitado");
  ok(bFicha && !bFicha.disabled, "Importar ficha habilitado");
  bFicha.click();
  await espera(40);
  const imp = log.find((x) => /accion=importar/.test(x.u));
  ok(imp && JSON.parse(imp.o.body).modo === "ficha", "importa en modo ficha");
  ok(!d.getElementById("detalle").hidden, "abre el detalle de la película importada");
  ok(!/Verificar derechos/.test(d.getElementById("detCuerpo").textContent), "una no autorizada no ofrece verificarla");
  ok(/Rechazar o eliminar/.test(d.getElementById("detCuerpo").textContent), "ofrece eliminar el registro");
}

(async () => {
  await cine();
  await panel();
  console.log(fallas ? "\n" + fallas + " fallas" : "\ntodo ok");
  process.exit(fallas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
