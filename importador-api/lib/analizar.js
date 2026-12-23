"use strict";
const { validarUrl, traerPagina, pedirJSON } = require("./red");
const { detectar, sePuedeConsultar } = require("./plataformas");
const { fichaWikidata, limpiarTitulo, tituloDesdeSlug, anioDe } = require("./ficha");

const ESTADOS = { V: "verificado", P: "pendiente", N: "no_autorizado" };

function textoPlano(html, max) {
  let s = String(html || "").replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ");
  s = decodificar(s).replace(/[ \t\r\f\v]+/g, " ").replace(/\n\s*/g, "\n").trim();
  if (max && s.length > max) s = s.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
  return s;
}
function decodificar(s) {
  return String(s || "").replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|#39);/gi, (m, c) => {
    c = c.toLowerCase();
    if (c[0] === "#") { const n = c[1] === "x" ? parseInt(c.slice(2), 16) : parseInt(c.slice(1), 10); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ""; }
    return { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " ", "#39": "'" }[c] || m;
  });
}
function isoADuracionMin(iso) {
  const m = String(iso || "").match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/i);
  if (!m) return null;
  const min = (+(m[1] || 0)) * 1440 + (+(m[2] || 0)) * 60 + (+(m[3] || 0)) + (+(m[4] || 0)) / 60;
  return min ? Math.round(min) : null;
}
function segundosDe(v) {
  if (v == null) return null;
  const s = String(v).trim();
  if (/^\d+(\.\d+)?$/.test(s)) return +s;
  const p = s.split(":").map(Number);
  if (p.some(isNaN)) return null;
  return p.reduce((a, b) => a * 60 + b, 0);
}

/* ---------- Internet Archive ---------- */
function licenciaIA(url) {
  const u = String(url || "").toLowerCase();
  if (!u) return { estado: ESTADOS.P, texto: "El ítem no declara ninguna licencia.", tipo: null };
  if (/publicdomain\/(mark|zero)|\/publicdomain\b/.test(u)) return { estado: ESTADOS.V, tipo: "dominio_publico", texto: "Internet Archive declara el ítem en dominio público." };
  const cc = u.match(/creativecommons\.org\/licenses\/([a-z-]+)\//);
  if (cc) {
    const t = cc[1];
    if (/nc|nd/.test(t)) return { estado: ESTADOS.P, tipo: "cc_restrictiva", texto: "Licencia Creative Commons " + t.toUpperCase() + ": tiene restricciones (no comercial o sin obras derivadas) que tenés que revisar antes de publicar." };
    return { estado: ESTADOS.V, tipo: "creative_commons", texto: "Licencia Creative Commons " + t.toUpperCase() + " declarada en el ítem (hay que citar al autor)." };
  }
  return { estado: ESTADOS.P, tipo: "otra", texto: "El ítem declara una licencia que no reconozco: revisala a mano." };
}
async function analizarIA(det) {
  const r = await pedirJSON("https://archive.org/metadata/" + encodeURIComponent(det.id), 10000);
  const d = r.datos || {};
  if (r.status !== 200 || !d.metadata) return { error: "Internet Archive no tiene un ítem con ese identificador (o no respondió)." };
  const m = d.metadata;
  const uno = (x) => Array.isArray(x) ? x[0] : x;
  const varios = (x) => (Array.isArray(x) ? x : x ? [x] : []).map(String);
  const coleccion = varios(m.collection);
  const motivos = [];
  let lic = licenciaIA(uno(m.licenseurl));
  motivos.push(lic.texto);
  const restringido = d.is_dark || String(uno(m["access-restricted-item"])).toLowerCase() === "true" || coleccion.some((c) => /^(inlibrary|lendinglibrary|printdisabled|internetarchivebooks)$/i.test(c));
  if (restringido) { lic = { estado: ESTADOS.N, tipo: "prestamo", texto: "" }; motivos.unshift("El ítem tiene acceso restringido o es de préstamo controlado: no se puede integrar."); }
  if (String(uno(m.mediatype)) !== "movies") motivos.push("El ítem no está catalogado como video (mediatype: " + uno(m.mediatype) + ").");
  const files = Array.isArray(d.files) ? d.files : [];
  const mp4s = files.filter((f) => /\.mp4$/i.test(f.name || ""));
  mp4s.sort((a, b) => (/(h\.264|512kb)/i.test(b.format || "") ? 1 : 0) - (/(h\.264|512kb)/i.test(a.format || "") ? 1 : 0) || (+b.size || 0) - (+a.size || 0));
  const mp4 = mp4s[0] || null;
  const subs = files.filter((f) => /\.(srt|vtt)$/i.test(f.name || "")).map((f) => f.name).slice(0, 10);
  const durSeg = segundosDe(mp4 && mp4.length) || segundosDe(uno(m.runtime));
  const titulo = String(uno(m.title) || det.id);
  const anio = +uno(m.year) || anioDe(uno(m.date)) || null;
  const reproducible = lic.estado === ESTADOS.V && !!mp4 && String(uno(m.mediatype)) === "movies";
  if (!mp4) motivos.push("El ítem no tiene un archivo MP4 para reproducir.");
  return {
    estado: lic.estado,
    motivos,
    base: lic.estado === ESTADOS.V ? { tipo: lic.tipo, texto: lic.texto, evidencia: String(uno(m.licenseurl)), fuente: "https://archive.org/details/" + det.id } : null,
    datos: {
      titulo,
      sinopsis: m.description ? { texto: textoPlano(varios(m.description).join("\n"), 900), fuente: "Internet Archive", idioma: "en", url: "https://archive.org/details/" + det.id } : null,
      anio,
      generos: varios(m.subject).flatMap((s) => s.split(/[;,]/)).map((s) => s.trim()).filter((s) => s && s.length < 30).slice(0, 6),
      duracionMin: durSeg ? Math.round(durSeg / 60) : null,
      idioma: varios(m.language).join(", ") || null,
      subtitulos: subs,
      autor: uno(m.creator) || null,
      poster: { url: "https://archive.org/services/img/" + encodeURIComponent(det.id), fuente: "Internet Archive (miniatura del ítem)", pagina: "https://archive.org/details/" + det.id }
    },
    // Si hay MP4 y no es de préstamo, se guarda el reproductor como candidato:
    // solo se usa cuando la película queda VERIFICADA.
    reproductor: mp4 && !restringido && String(uno(m.mediatype)) === "movies"
      ? { disponible: reproducible, tipo: "archive", id: det.id, archivo: mp4.name, embed: "https://archive.org/embed/" + encodeURIComponent(det.id), motivo: reproducible ? null : "Sin licencia comprobada para reproducir." }
      : { disponible: false, motivo: restringido ? "Ítem de préstamo controlado." : "No hay archivo de video reproducible." },
    integracionOficial: true,
    enlaceOriginal: "https://archive.org/details/" + det.id
  };
}

/* ---------- YouTube ---------- */
async function analizarYouTube(det, env) {
  const watch = "https://www.youtube.com/watch?v=" + det.id;
  const o = await pedirJSON("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(watch), 8000);
  if (o.status === 401 || o.status === 403) {
    return { estado: ESTADOS.N, motivos: ["Quien subió el video desactivó la inserción en otros sitios: YouTube no permite integrarlo."], datos: { titulo: null }, reproductor: { disponible: false, motivo: "Inserción desactivada por el dueño del video." }, integracionOficial: false, enlaceOriginal: watch };
  }
  if (o.status !== 200 || !o.datos) return { error: "YouTube no encontró ese video (puede ser privado, borrado o el enlace está mal)." };
  const motivos = [];
  let estado = ESTADOS.P, base = null, duracionMin = null, sinopsis = null, idioma = null, subt = [], anio = null;
  if (env.YOUTUBE_API_KEY) {
    const a = await pedirJSON("https://www.googleapis.com/youtube/v3/videos?part=status,contentDetails,snippet&id=" + det.id + "&key=" + encodeURIComponent(env.YOUTUBE_API_KEY), 8000).catch(() => null);
    const it = a && a.datos && a.datos.items && a.datos.items[0];
    if (it) {
      duracionMin = isoADuracionMin(it.contentDetails && it.contentDetails.duration);
      if (it.snippet) {
        sinopsis = it.snippet.description ? { texto: textoPlano(it.snippet.description, 900), fuente: "Descripción del video en YouTube", url: watch } : null;
        idioma = it.snippet.defaultAudioLanguage || it.snippet.defaultLanguage || null;
        anio = anioDe(it.snippet.publishedAt);
      }
      if (it.contentDetails && it.contentDetails.caption === "true") subt = ["Subtítulos cargados en YouTube"];
      const st = it.status || {};
      if (st.embeddable === false) { estado = ESTADOS.N; motivos.push("YouTube indica que el video no se puede insertar."); }
      else if (st.privacyStatus && st.privacyStatus !== "public" && st.privacyStatus !== "unlisted") { estado = ESTADOS.N; motivos.push("El video no es público."); }
      else if (st.license === "creativeCommon") {
        estado = ESTADOS.V;
        base = { tipo: "creative_commons", texto: "YouTube declara el video con licencia Creative Commons Atribución (CC BY).", evidencia: watch, fuente: watch };
        motivos.push(base.texto);
      } else motivos.push("Licencia estándar de YouTube: se puede insertar con el reproductor oficial, pero falta comprobar que el canal tiene los derechos de la película.");
      if (it.contentDetails && it.contentDetails.regionRestriction) motivos.push("El video tiene restricciones por país.");
    }
  } else {
    motivos.push("YouTube permite insertar este video con su reproductor oficial. Falta comprobar que el canal es dueño de los derechos (sin clave de YouTube no puedo leer la licencia del video).");
  }
  return {
    estado, motivos, base,
    datos: { titulo: limpiarTitulo(o.datos.title) || o.datos.title, tituloCrudo: o.datos.title, autor: o.datos.author_name, autorUrl: o.datos.author_url, sinopsis, duracionMin, idioma, subtitulos: subt, anio,
      poster: { url: "https://i.ytimg.com/vi/" + det.id + "/hqdefault.jpg", fuente: "Miniatura oficial de YouTube", pagina: watch } },
    reproductor: estado === ESTADOS.N ? { disponible: false, motivo: "YouTube no permite integrarlo." } : { disponible: true, tipo: "youtube", id: det.id, embed: "https://www.youtube-nocookie.com/embed/" + det.id },
    integracionOficial: estado !== ESTADOS.N,
    enlaceOriginal: watch
  };
}

/* ---------- Vimeo ---------- */
async function analizarVimeo(det) {
  const pag = "https://vimeo.com/" + det.id + (det.h ? "/" + det.h : "");
  const o = await pedirJSON("https://vimeo.com/api/oembed.json?url=" + encodeURIComponent(pag), 8000);
  if (o.status === 403) return { estado: ESTADOS.N, motivos: ["El dueño del video restringió dónde se puede insertar: Vimeo no deja integrarlo acá."], datos: { titulo: null }, reproductor: { disponible: false, motivo: "Inserción restringida." }, integracionOficial: false, enlaceOriginal: pag };
  if (o.status !== 200 || !o.datos) return { error: "Vimeo no encontró ese video (puede ser privado o el enlace está mal)." };
  const v = o.datos;
  return {
    estado: ESTADOS.P,
    motivos: ["Vimeo permite insertar este video con su reproductor oficial. Falta comprobar que quien lo subió tiene los derechos."],
    base: null,
    datos: { titulo: limpiarTitulo(v.title) || v.title, tituloCrudo: v.title, autor: v.author_name, autorUrl: v.author_url, sinopsis: v.description ? { texto: textoPlano(v.description, 900), fuente: "Descripción del video en Vimeo", url: pag } : null,
      duracionMin: v.duration ? Math.round(v.duration / 60) : null, anio: anioDe(v.upload_date), subtitulos: [],
      poster: v.thumbnail_url ? { url: String(v.thumbnail_url), fuente: "Miniatura oficial de Vimeo", pagina: pag } : null },
    reproductor: { disponible: true, tipo: "vimeo", id: det.id, h: det.h || null, embed: "https://player.vimeo.com/video/" + det.id + (det.h ? "?h=" + det.h : "") },
    integracionOficial: true,
    enlaceOriginal: pag
  };
}

/* ---------- Dailymotion ---------- */
async function analizarDailymotion(det) {
  const pag = "https://www.dailymotion.com/video/" + det.id;
  const a = await pedirJSON("https://api.dailymotion.com/video/" + det.id + "?fields=title,description,duration,language,allow_embed,thumbnail_720_url,created_time,owner.screenname,private,status", 8000);
  const v = a.datos;
  if (a.status !== 200 || !v || v.error) return { error: "Dailymotion no encontró ese video." };
  const noEmbed = v.allow_embed === false || v.private === true;
  return {
    estado: noEmbed ? ESTADOS.N : ESTADOS.P,
    motivos: [noEmbed ? "El dueño no permite insertar este video." : "Dailymotion permite insertar este video con su reproductor oficial. Falta comprobar que quien lo subió tiene los derechos."],
    base: null,
    datos: { titulo: limpiarTitulo(v.title) || v.title, tituloCrudo: v.title, autor: v["owner.screenname"] || null, sinopsis: v.description ? { texto: textoPlano(v.description, 900), fuente: "Descripción en Dailymotion", url: pag } : null,
      duracionMin: v.duration ? Math.round(v.duration / 60) : null, idioma: v.language || null, anio: v.created_time ? new Date(v.created_time * 1000).getUTCFullYear() : null, subtitulos: [],
      poster: v.thumbnail_720_url ? { url: v.thumbnail_720_url, fuente: "Miniatura oficial de Dailymotion", pagina: pag } : null },
    reproductor: noEmbed ? { disponible: false, motivo: "Inserción desactivada." } : { disponible: true, tipo: "dailymotion", id: det.id, embed: "https://www.dailymotion.com/embed/video/" + det.id },
    integracionOficial: !noEmbed,
    enlaceOriginal: pag
  };
}

/* ---------- Wikimedia Commons ---------- */
async function analizarCommons(det) {
  const t = "File:" + det.archivo;
  const r = await pedirJSON("https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo|videoinfo&iiprop=url|size|mime|mediatype|extmetadata&viprop=derivatives&titles=" + encodeURIComponent(t), 9000);
  const pages = r.datos && r.datos.query && r.datos.query.pages;
  const p = pages && Object.values(pages)[0];
  const ii = p && p.imageinfo && p.imageinfo[0];
  if (!ii) return { error: "Commons no tiene ese archivo." };
  const em = ii.extmetadata || {};
  const val = (k) => em[k] && em[k].value ? textoPlano(em[k].value, 600) : "";
  const lic = val("LicenseShortName");
  const libre = /public domain|dominio p[uú]blico|^pd|cc0|cc[- ]by(-sa)?( |$|-\d)|cc by(-sa)? \d/i.test(lic) && !/nc|nd/i.test(lic);
  const pagina = "https://commons.wikimedia.org/wiki/" + encodeURIComponent(t.replace(/ /g, "_"));
  const esVideo = String(ii.mediatype || "").toUpperCase() === "VIDEO" || /^video\//.test(ii.mime || "");
  const estado = libre && esVideo ? ESTADOS.V : ESTADOS.P;
  const mime = String(ii.mime || "");
  return {
    estado,
    motivos: [lic ? "Licencia en Commons: " + lic + "." : "Commons no muestra la licencia del archivo.", esVideo ? null : "El archivo no es un video."].filter(Boolean),
    base: estado === ESTADOS.V ? { tipo: /public|cc0|^pd/i.test(lic) ? "dominio_publico" : "creative_commons", texto: "Wikimedia Commons publica el archivo con licencia " + lic + ".", evidencia: val("LicenseUrl") || pagina, fuente: pagina } : null,
    datos: { titulo: limpiarTitulo(val("ObjectName") || det.archivo.replace(/\.[a-z0-9]+$/i, "")), sinopsis: val("ImageDescription") ? { texto: val("ImageDescription"), fuente: "Wikimedia Commons", url: pagina } : null,
      anio: anioDe(val("DateTimeOriginal")), autor: val("Artist") || null, duracionMin: ii.duration ? Math.round(ii.duration / 60) : null, subtitulos: [], poster: null },
    reproductor: esVideo ? { disponible: estado === ESTADOS.V, tipo: "commons", archivo: det.archivo, url: ii.url, mime, motivo: estado === ESTADOS.V ? null : "Sin licencia libre comprobada." } : { disponible: false, motivo: "El archivo no es un video." },
    integracionOficial: true,
    enlaceOriginal: pagina
  };
}

/* ---------- Sitio genérico (solo metadatos de la página) ---------- */
function metas(html) {
  const out = {};
  const re = /<meta\s+[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const tag = m[0];
    const k = (tag.match(/(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i) || [])[1];
    const v = (tag.match(/content\s*=\s*["']([^"']*)["']/i) || [])[1];
    if (k && v != null && !(k.toLowerCase() in out)) out[k.toLowerCase()] = decodificar(v).trim();
  }
  return out;
}
function jsonLd(html) {
  const out = [];
  const re = /<script[^>]+type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) && out.length < 20) {
    try {
      const j = JSON.parse(m[1].trim());
      const plano = (x) => Array.isArray(x) ? x.forEach(plano) : x && typeof x === "object" ? (out.push(x), x["@graph"] && plano(x["@graph"])) : null;
      plano(j);
    } catch (e) { /* JSON-LD roto: se ignora */ }
  }
  return out.filter((x) => /^(Movie|VideoObject|TVSeries|CreativeWork)$/i.test(String(x["@type"] || "")));
}
function hostsDeReproductores(html, base) {
  const hosts = new Set();
  const re = /<(iframe|embed|video|source)\b[^>]*\b(?:src|data-src|data-lazy-src)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html)) && hosts.size < 15) {
    try { const u = new URL(decodificar(m[2]), base); if (/^https?:$/.test(u.protocol)) hosts.add(u.hostname.toLowerCase().replace(/^www\./, "")); } catch (e) { /* ignorar */ }
  }
  return Array.from(hosts);
}
function oficialesEnPagina(html, base) {
  const out = [];
  const re = /\b(?:src|data-src|href)\s*=\s*["']([^"']+)["']/gi;
  let m;
  const vistos = new Set();
  while ((m = re.exec(html)) && out.length < 6) {
    let u;
    try { u = new URL(decodificar(m[1]), base); } catch (e) { continue; }
    const d = detectar(u);
    if (d.tipo !== "oficial_embed" || !(d.id || d.archivo)) continue;
    if (!/\/(embed|player|video\/)/.test(u.pathname) && !(u.hostname.includes("player.") )) continue; // solo reproductores insertados
    const canon = d.plataforma === "youtube" ? "https://www.youtube.com/watch?v=" + d.id
      : d.plataforma === "vimeo" ? "https://vimeo.com/" + d.id
      : d.plataforma === "dailymotion" ? "https://www.dailymotion.com/video/" + d.id
      : d.plataforma === "internet_archive" ? "https://archive.org/details/" + d.id : null;
    if (canon && !vistos.has(canon)) { vistos.add(canon); out.push({ plataforma: d.nombre, url: canon }); }
  }
  return out;
}
async function analizarGenerica(det, url, fuentes) {
  const pag = await traerPagina(url, (h) => sePuedeConsultar(h, fuentes));
  if (pag.noHtml) return { error: "El enlace no lleva a una página web (tipo " + (pag.tipo || "desconocido") + "). El importador no descarga archivos de video." };
  if (pag.status >= 400) return { error: "La página respondió con un error " + pag.status + "." };
  const html = pag.cuerpo;
  const mt = metas(html);
  const ld = jsonLd(html)[0] || {};
  const tituloHtml = decodificar(((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "").trim());
  const tituloCrudo = ld.name || mt["og:title"] || mt["twitter:title"] || tituloHtml;
  const desc = ld.description || mt["og:description"] || mt.description || "";
  const gen = Array.isArray(ld.genre) ? ld.genre : ld.genre ? [ld.genre] : [];
  const reproductores = hostsDeReproductores(html, pag.urlFinal);
  const oficiales = oficialesEnPagina(html, pag.urlFinal);
  const motivos = [];
  const esOficial = det.tipo === "oficial_sin_embed";
  if (esOficial) motivos.push(det.nombre + " es una plataforma oficial, pero no ofrece un reproductor que se pueda insertar en otro sitio. Se puede guardar la ficha con el enlace a " + det.nombre + ".");
  else motivos.push("Sitio sin integración oficial conocida: no hay forma de comprobar automáticamente los derechos ni de usar su reproductor.");
  if (ld.license) motivos.push("La página dice que la licencia es: " + String(ld.license).slice(0, 200) + ". Revisala a mano antes de confiar en eso.");
  if (oficiales.length) motivos.push("La página inserta un reproductor oficial (" + oficiales.map((o) => o.plataforma).join(", ") + "). Podés analizar ese enlace por separado.");
  return {
    estado: esOficial ? ESTADOS.N : ESTADOS.P,
    motivos, base: null,
    datos: {
      titulo: limpiarTitulo(tituloCrudo) || null, tituloCrudo: tituloCrudo || null,
      sinopsis: desc ? { texto: textoPlano(desc, 600), fuente: "Descripción de la página", url: pag.urlFinal } : null,
      anio: anioDe(ld.datePublished || ld.dateCreated || ld.uploadDate) || anioDe(tituloCrudo),
      generos: gen.map(String).slice(0, 5),
      duracionMin: isoADuracionMin(ld.duration),
      idioma: ld.inLanguage ? String(ld.inLanguage.name || ld.inLanguage) : (html.match(/<html[^>]+lang\s*=\s*["']([a-z-]+)["']/i) || [])[1] || null,
      subtitulos: [],
      poster: null // nunca se usa la imagen de un sitio sin licencia: el póster sale de Wikidata/Commons
    },
    reproductor: { disponible: false, motivo: esOficial ? "La plataforma no permite insertar su reproductor." : "No hay integración oficial ni derechos comprobados." },
    reproductoresDetectados: reproductores,
    integracionesOficiales: oficiales,
    integracionOficial: false,
    enlaceOriginal: pag.urlFinal,
    redirecciones: pag.saltos
  };
}

/* ---------- Alternativas legales en Internet Archive ---------- */
async function alternativasLegales(titulo, anio) {
  if (!titulo || titulo.length < 3) return [];
  const t = titulo.replace(/["\\:()]/g, " ").trim();
  const q = 'title:("' + t + '") AND mediatype:(movies) AND licenseurl:(*publicdomain*)' + (anio ? " AND year:[" + (anio - 1) + " TO " + (anio + 1) + "]" : "");
  const r = await pedirJSON("https://archive.org/advancedsearch.php?fl[]=identifier&fl[]=title&fl[]=year&sort[]=downloads+desc&rows=5&output=json&q=" + encodeURIComponent(q), 9000).catch(() => null);
  const docs = (r && r.datos && r.datos.response && r.datos.response.docs) || [];
  return docs.map((d) => ({ titulo: String(d.title || d.identifier), anio: +d.year || null, url: "https://archive.org/details/" + d.identifier }));
}

/* ---------- Orquestador ---------- */
async function analizar(texto, opciones) {
  const op = opciones || {};
  const env = op.env || {};
  const v = validarUrl(texto);
  if (!v.ok) return { ok: false, error: v.error };
  const url = v.url;
  const det = detectar(url, op.fuentes);
  const res = {
    ok: true,
    url: url.href,
    dominio: det.dominio,
    host: det.host,
    plataforma: det.plataforma,
    plataformaNombre: det.nombre,
    tipo: det.tipo,
    estado: ESTADOS.P,
    motivos: [],
    base: null,
    ficha: {},
    reproductor: { disponible: false },
    integracionOficial: false,
    reproductoresDetectados: [],
    integracionesOficiales: [],
    alternativasLegales: [],
    enlaceOriginal: url.href,
    analizadoEn: new Date().toISOString()
  };
  if (det.error) return Object.assign(res, { ok: false, error: det.error });

  let r = null;
  let pistaTitulo = null;
  try {
    if (det.tipo === "no_autorizado") {
      const pista = tituloDesdeSlug(url);
      pistaTitulo = pista;
      r = {
        estado: ESTADOS.N,
        motivos: [
          det.plataforma === "servidor_sin_licencia" ? det.nombre + " es un servidor de archivos de video que no demuestra tener licencias: no se consulta ni se integra."
            : det.plataforma === "bloqueada_admin" ? "Marcaste " + det.nombre + " como fuente bloqueada en el panel." + (det.nota ? " Nota: " + det.nota : "")
            : det.nombre + " publica películas sin autorización de los titulares. No es una fuente autorizada y no se le pide nada: ni la página, ni el video, ni sus enlaces.",
          pista.titulo ? "El título se dedujo solo del texto del enlace; la ficha sale de Wikidata y Wikipedia." : "No pude deducir el título del enlace. Escribilo a mano para buscar la ficha."
        ],
        datos: { titulo: pista.titulo || null, anio: pista.anio || null },
        reproductor: { disponible: false, motivo: "Fuente no autorizada." },
        integracionOficial: false,
        enlaceOriginal: url.href
      };
    } else if (det.plataforma === "internet_archive") r = await analizarIA(det);
    else if (det.plataforma === "youtube") r = await analizarYouTube(det, env);
    else if (det.plataforma === "vimeo") r = await analizarVimeo(det);
    else if (det.plataforma === "dailymotion") r = await analizarDailymotion(det);
    else if (det.plataforma === "wikimedia_commons") r = await analizarCommons(det);
    else r = await analizarGenerica(det, url, op.fuentes);
  } catch (e) {
    return Object.assign(res, { ok: false, error: e.message || "No se pudo analizar el enlace.", codigo: e.codigo || null });
  }
  if (r.error) return Object.assign(res, { ok: false, error: r.error });

  Object.assign(res, {
    estado: r.estado, motivos: r.motivos || [], base: r.base || null,
    reproductor: r.reproductor || { disponible: false },
    integracionOficial: !!r.integracionOficial,
    reproductoresDetectados: r.reproductoresDetectados || [],
    integracionesOficiales: r.integracionesOficiales || [],
    enlaceOriginal: r.enlaceOriginal || url.href,
    redirecciones: r.redirecciones || []
  });

  // Ficha: datos propios de la plataforma + Wikidata/Wikipedia.
  const d = r.datos || {};
  const tituloBuscar = op.titulo ? limpiarTitulo(op.titulo) : d.titulo;
  const anioBuscar = op.anio ? +op.anio : d.anio;
  let wd = null;
  if (tituloBuscar) wd = await fichaWikidata(tituloBuscar, anioBuscar && det.plataforma !== "youtube" && det.plataforma !== "vimeo" ? anioBuscar : null).catch(() => null);
  const f = {
    titulo: (wd && wd.titulo) || tituloBuscar || d.titulo || null,
    tituloOriginal: wd ? (wd.tituloOriginal || (d.titulo && wd.titulo !== d.titulo ? d.titulo : null)) : null,
    tituloEnFuente: d.tituloCrudo || d.titulo || null,
    sinopsis: (wd && wd.sinopsis) || d.sinopsis || null,
    anio: (wd && wd.anio) || anioBuscar || null,
    generos: (wd && wd.generos.length ? wd.generos : d.generos) || [],
    director: (wd && wd.director) || null,
    duracionMin: d.duracionMin || (wd && wd.duracionMin) || null,
    idioma: d.idioma || (wd && wd.idioma) || null,
    subtitulos: d.subtitulos || [],
    autor: d.autor || null,
    autorUrl: d.autorUrl || null,
    poster: (wd && wd.poster) || d.poster || null,
    wikidata: wd ? wd.wikidataUrl : null
  };
  if (det.tipo === "no_autorizado" || det.tipo === "generica") f.poster = wd ? wd.poster : null;
  res.ficha = f;
  if (!wd && tituloBuscar) res.motivos.push("No encontré la película en Wikidata con el título \"" + tituloBuscar + "\". Podés corregir el título y volver a buscar la ficha.");
  if (res.estado !== ESTADOS.V && f.titulo) res.alternativasLegales = await alternativasLegales(wd ? (wd.tituloOriginal || wd.titulo) : f.titulo, f.anio).catch(() => []);
  res.modos = {
    ficha: !!f.titulo,
    reproduccion: res.estado === ESTADOS.V && !!(res.reproductor && res.reproductor.disponible)
  };
  if (pistaTitulo && !pistaTitulo.titulo) res.modos.ficha = false;
  return res;
}

module.exports = { analizar, ESTADOS, licenciaIA, metas, jsonLd, hostsDeReproductores, oficialesEnPagina, isoADuracionMin, textoPlano };
