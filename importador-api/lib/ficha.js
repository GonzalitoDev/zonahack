"use strict";
/* Ficha cinematográfica desde fuentes abiertas y autorizadas:
   Wikidata (datos CC0), Wikipedia en español (texto CC BY-SA, se cita) y
   pósteres alojados en Wikimedia Commons (solo archivos con licencia libre). */
const { pedirJSON } = require("./red");

const WD = "https://www.wikidata.org/w/api.php?format=json&origin=*&";
// Película, cortometraje, animada, telefilm, muda, documental, serial, etc.
const TIPOS_PELI = new Set(["Q11424", "Q24862", "Q202866", "Q506240", "Q226730", "Q93204", "Q20667187", "Q24869", "Q17123180", "Q1259759", "Q229390", "Q20650540", "Q130232", "Q1054574", "Q622548", "Q645928", "Q336144", "Q28968511", "Q29168811"]);

function limpiarTitulo(t) {
  let s = String(t || "");
  s = s.replace(/\[[^\]]*\]|\{[^}]*\}/g, " ");
  s = s.replace(/\((?:19|20)\d{2}\)/g, " ");
  s = s.replace(/\b(pel[ií]cula|film|movie)\s+(completa|entera|complete|full)\b/gi, " ");
  s = s.replace(/\b(full\s+movie|ver\s+online|online\s+gratis|gratis|en\s+espa[nñ]ol|espa[nñ]ol\s+latino|latino|castellano|subtitulad[ao]s?|sub\s+espa[nñ]ol|audio\s+latino|doblaje|dublado|hd|1080p|720p|4k|uhd|remastered|restaurad[ao])\b/gi, " ");
  s = s.replace(/\s*[|·•–—-]\s*(cuevana|youtube|vimeo|internet archive|archive\.org).*$/i, " ");
  s = s.replace(/[_]+/g, " ").replace(/\s+[-–—|:]\s*$/g, "").replace(/\s{2,}/g, " ").trim();
  return s.replace(/^[-–—|:,.\s]+|[-–—|:,.\s]+$/g, "");
}
function anioDe(texto) {
  const m = String(texto || "").match(/\b(18[89]\d|19\d\d|20[0-4]\d)\b/);
  return m ? +m[1] : null;
}
/* Cuevana y parecidos: el título solo se adivina del texto del enlace. */
function tituloDesdeSlug(u) {
  const seg = u.pathname.split("/").filter(Boolean);
  const util = seg.filter((s) => !/^(pelicula|peliculas|ver|movie|movies|film|serie|series|watch|online|gratis|es|en|hd|v|e|embed|\d+)$/i.test(s));
  let s = util[util.length - 1] || "";
  try { s = decodeURIComponent(s); } catch (e) { /* queda como está */ }
  s = s.replace(/\.(html?|php|aspx?|mp4|mkv|avi|m3u8|webm)$/i, "").replace(/[-_+]+/g, " ").replace(/\b[a-z0-9]{12,}\b/gi, " ");
  const anio = anioDe(s);
  s = s.replace(/\b(18[89]\d|19\d\d|20[0-4]\d)\b/g, " ");
  return { titulo: limpiarTitulo(s), anio };
}

function valorClaim(ent, prop) {
  const c = ent.claims && ent.claims[prop];
  if (!c || !c.length) return null;
  const pref = c.find((x) => x.rank === "preferred") || c[0];
  const v = pref.mainsnak && pref.mainsnak.datavalue;
  return v ? v.value : null;
}
function valoresClaim(ent, prop) {
  const c = (ent.claims && ent.claims[prop]) || [];
  return c.map((x) => x.mainsnak && x.mainsnak.datavalue && x.mainsnak.datavalue.value).filter(Boolean);
}
function esPelicula(ent) {
  return valoresClaim(ent, "P31").some((v) => v && TIPOS_PELI.has(v.id));
}
function anioClaim(ent) {
  const v = valoresClaim(ent, "P577").map((x) => x && x.time).filter(Boolean).sort()[0];
  const m = v && v.match(/^[+-](\d{4})/);
  return m ? +m[1] : null;
}
function urlCommons(archivo, ancho) {
  return "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(String(archivo).replace(/ /g, "_")) + (ancho ? "?width=" + ancho : "");
}

async function etiquetas(ids) {
  if (!ids.length) return {};
  const r = await pedirJSON(WD + "action=wbgetentities&props=labels&languages=es|en&ids=" + ids.slice(0, 40).join("|"), 7000).catch(() => null);
  const out = {};
  const ents = (r && r.datos && r.datos.entities) || {};
  for (const id of Object.keys(ents)) {
    const l = ents[id].labels || {};
    out[id] = (l.es && l.es.value) || (l.en && l.en.value) || "";
  }
  return out;
}

async function buscarEntidad(titulo, anio) {
  if (!titulo || titulo.length < 2) return null;
  const ids = new Set();
  for (const lang of ["es", "en"]) {
    const r = await pedirJSON(WD + "action=wbsearchentities&type=item&limit=8&language=" + lang + "&uselang=" + lang + "&search=" + encodeURIComponent(titulo.slice(0, 120)), 7000).catch(() => null);
    ((r && r.datos && r.datos.search) || []).forEach((s) => ids.add(s.id));
    if (ids.size >= 8) break;
  }
  if (!ids.size) return null;
  const r = await pedirJSON(WD + "action=wbgetentities&props=claims|labels|descriptions|sitelinks&languages=es|en&sitefilter=eswiki|enwiki&ids=" + Array.from(ids).slice(0, 12).join("|"), 9000).catch(() => null);
  const ents = Object.values((r && r.datos && r.datos.entities) || {}).filter(esPelicula);
  if (!ents.length) return null;
  const orden = Array.from(ids);
  ents.sort((a, b) => {
    const da = anio && anioClaim(a) ? Math.abs(anioClaim(a) - anio) : 50;
    const db = anio && anioClaim(b) ? Math.abs(anioClaim(b) - anio) : 50;
    return da - db || orden.indexOf(a.id) - orden.indexOf(b.id);
  });
  const mejor = ents[0];
  if (anio && anioClaim(mejor) && Math.abs(anioClaim(mejor) - anio) > 2) return null; // no confundir remakes
  return mejor;
}

async function resumenWikipedia(ent) {
  const sl = ent.sitelinks || {};
  for (const [wiki, lang] of [["eswiki", "es"], ["enwiki", "en"]]) {
    if (!sl[wiki]) continue;
    const titulo = sl[wiki].title;
    const r = await pedirJSON("https://" + lang + ".wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(titulo.replace(/ /g, "_")), 7000).catch(() => null);
    const d = r && r.datos;
    if (d && d.extract) {
      return {
        texto: d.extract.length > 900 ? d.extract.slice(0, 897).replace(/\s+\S*$/, "") + "…" : d.extract,
        idioma: lang,
        fuente: "Wikipedia (" + lang + ")",
        url: (d.content_urls && d.content_urls.desktop && d.content_urls.desktop.page) || ("https://" + lang + ".wikipedia.org/wiki/" + encodeURIComponent(titulo.replace(/ /g, "_"))),
        licencia: "CC BY-SA 4.0"
      };
    }
  }
  return null;
}

async function fichaWikidata(titulo, anio) {
  const ent = await buscarEntidad(titulo, anio);
  if (!ent) return null;
  const generos = valoresClaim(ent, "P136").map((v) => v.id);
  const directores = valoresClaim(ent, "P57").map((v) => v.id);
  const idiomas = valoresClaim(ent, "P364").map((v) => v.id);
  const nombres = await etiquetas(generos.slice(0, 6).concat(directores.slice(0, 3), idiomas.slice(0, 3)));
  const dur = valorClaim(ent, "P2047");
  let duracionMin = null;
  if (dur && dur.amount) {
    const n = Math.abs(parseFloat(dur.amount));
    duracionMin = /Q11574$/.test(dur.unit || "") ? Math.round(n / 60) : /Q25235$/.test(dur.unit || "") ? Math.round(n * 60) : Math.round(n);
  }
  const posterArchivo = valorClaim(ent, "P3383") || valorClaim(ent, "P18");
  const lab = ent.labels || {};
  const wiki = await resumenWikipedia(ent);
  return {
    wikidata: ent.id,
    wikidataUrl: "https://www.wikidata.org/wiki/" + ent.id,
    titulo: (lab.es && lab.es.value) || (lab.en && lab.en.value) || titulo,
    tituloOriginal: lab.en && lab.es && lab.en.value !== lab.es.value ? lab.en.value : null,
    anio: anioClaim(ent),
    generos: generos.map((g) => nombres[g]).filter(Boolean),
    director: directores.map((d) => nombres[d]).filter(Boolean).join(", ") || null,
    idioma: idiomas.map((i) => nombres[i]).filter(Boolean).join(", ") || null,
    duracionMin,
    poster: posterArchivo ? { url: urlCommons(posterArchivo, 500), fuente: "Wikimedia Commons", pagina: "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(String(posterArchivo).replace(/ /g, "_")), nota: "Archivo de Commons: revisá su licencia en la página del archivo." } : null,
    sinopsis: wiki
  };
}

module.exports = { fichaWikidata, limpiarTitulo, tituloDesdeSlug, anioDe, urlCommons };
