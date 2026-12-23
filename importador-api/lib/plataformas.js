"use strict";
/* Detección de plataforma a partir del enlace. Solo mira la URL: no pide nada. */

// Sitios que difunden películas sin permiso de los titulares. Nunca se les
// pide la página ni se extrae nada: se identifica el dominio y listo.
const NO_AUTORIZADOS = [
  "cuevana", "pelisplus", "repelis", "gnula", "pelispedia", "pelisflix", "cinecalidad",
  "seriesflix", "pelismart", "pelis24", "pelisplushd", "cuevana3", "cuevana2", "repelishd",
  "allcalidad", "pelix", "playdede", "verpelis", "zonaleros", "megadede", "dixmax",
  "hdfull", "tioplus", "series24", "estrenosgo", "mejortorrent", "divxtotal", "dontorrent",
  "pelistorrent", "1337x", "thepiratebay", "yts", "fmovies", "123movies", "putlocker",
  "soap2day", "gomovies", "lookmovie", "solarmovie", "primewire", "animeflv", "jkanime"
];
// Servidores de video que suelen alojar copias de terceros. Tampoco se consultan.
const SERVIDORES_SIN_LICENCIA = [
  "streamtape", "doodstream", "dood", "filemoon", "voe", "mixdrop", "upstream", "uqload",
  "fembed", "streamwish", "streamlare", "streamsb", "sbembed", "vidoza", "netu", "hqq",
  "waaw", "mp4upload", "vidmoly", "okstream", "supervideo", "powvideo", "gamovideo",
  "evoload", "embedsito", "plusvip", "vidguard", "lulustream", "turbovid", "streamhub"
];
// Plataformas oficiales con catálogo propio pero sin reproductor que se pueda
// insertar: se puede guardar la ficha y el enlace oficial, nunca reproducir.
const OFICIALES_SIN_EMBED = {
  "netflix.com": "Netflix", "primevideo.com": "Prime Video", "disneyplus.com": "Disney+",
  "max.com": "Max", "hbomax.com": "Max", "paramountplus.com": "Paramount+", "mubi.com": "MUBI",
  "tv.apple.com": "Apple TV", "crunchyroll.com": "Crunchyroll", "starplus.com": "Star+",
  "cine.ar": "Cine.ar", "cont.ar": "Cont.ar", "pluto.tv": "Pluto TV", "tubitv.com": "Tubi",
  "plex.tv": "Plex", "flixole.com": "Flixolé", "filmin.es": "Filmin", "rtve.es": "RTVE Play",
  "imdb.com": "IMDb", "themoviedb.org": "TMDB", "filmaffinity.com": "FilmAffinity",
  "letterboxd.com": "Letterboxd", "wikipedia.org": "Wikipedia"
};

function etiquetas(host) {
  return host.toLowerCase().split(".");
}
function coincideLista(host, lista) {
  const partes = etiquetas(host);
  // compara cada etiqueta del dominio (sin el TLD) y también "cuevana3" dentro de "cuevana3hd"
  return lista.some((n) => partes.slice(0, -1).some((p) => p === n || (n.length >= 6 && p.includes(n))));
}
function terminaEn(host, dom) {
  host = host.toLowerCase();
  return host === dom || host.endsWith("." + dom);
}

const RE_YT_ID = /^[A-Za-z0-9_-]{11}$/;
const RE_IA_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;

function detectar(u, fuentesExtra) {
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  const seg = u.pathname.split("/").filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch (e) { return s; } });
  const base = { host, dominio: dominioRegistrable(host) };

  // Fuentes que el admin marcó a mano en el panel (tienen prioridad).
  const extra = (fuentesExtra || []).find((f) => f && f.dominio && terminaEn(host, f.dominio));
  if (extra && extra.estado === "bloqueada")
    return Object.assign(base, { plataforma: "bloqueada_admin", nombre: extra.nombre || host, tipo: "no_autorizado", nota: extra.notas || "" });

  if (coincideLista(host, NO_AUTORIZADOS))
    return Object.assign(base, { plataforma: "no_autorizado", nombre: nombreBonito(host), tipo: "no_autorizado" });
  if (coincideLista(host, SERVIDORES_SIN_LICENCIA))
    return Object.assign(base, { plataforma: "servidor_sin_licencia", nombre: nombreBonito(host), tipo: "no_autorizado" });

  if (terminaEn(host, "youtube.com") || terminaEn(host, "youtube-nocookie.com") || host === "youtu.be") {
    let id = null;
    if (host === "youtu.be") id = seg[0];
    else if (seg[0] === "watch") id = u.searchParams.get("v");
    else if (["embed", "shorts", "live", "v", "e"].includes(seg[0])) id = seg[1];
    if (id && RE_YT_ID.test(id)) return Object.assign(base, { plataforma: "youtube", nombre: "YouTube", tipo: "oficial_embed", id });
    return Object.assign(base, { plataforma: "youtube", nombre: "YouTube", tipo: "oficial_embed", id: null, error: "No encontré el ID del video en el enlace de YouTube." });
  }
  if (terminaEn(host, "vimeo.com")) {
    let id = null;
    if (host === "player.vimeo.com" && seg[0] === "video") id = seg[1];
    else id = seg.find((s) => /^\d{5,12}$/.test(s));
    const hashPriv = host !== "player.vimeo.com" && id ? seg[seg.indexOf(id) + 1] : (u.searchParams.get("h") || null);
    if (id && /^\d{5,12}$/.test(id)) return Object.assign(base, { plataforma: "vimeo", nombre: "Vimeo", tipo: "oficial_embed", id, h: hashPriv && /^[a-f0-9]{6,20}$/i.test(hashPriv) ? hashPriv : null });
    return Object.assign(base, { plataforma: "vimeo", nombre: "Vimeo", tipo: "oficial_embed", id: null, error: "No encontré el número del video de Vimeo." });
  }
  if (terminaEn(host, "dailymotion.com") || host === "dai.ly") {
    let id = host === "dai.ly" ? seg[0] : (seg[0] === "video" ? seg[1] : (seg[0] === "embed" && seg[1] === "video" ? seg[2] : null));
    if (id) id = id.split("_")[0];
    if (id && /^[a-zA-Z0-9]{5,12}$/.test(id)) return Object.assign(base, { plataforma: "dailymotion", nombre: "Dailymotion", tipo: "oficial_embed", id });
    return Object.assign(base, { plataforma: "dailymotion", nombre: "Dailymotion", tipo: "oficial_embed", id: null, error: "No encontré el ID del video de Dailymotion." });
  }
  if (terminaEn(host, "archive.org")) {
    let id = null;
    if (["details", "embed", "download", "stream"].includes(seg[0])) id = seg[1];
    if (id && RE_IA_ID.test(id)) return Object.assign(base, { plataforma: "internet_archive", nombre: "Internet Archive", tipo: "oficial_embed", id });
    return Object.assign(base, { plataforma: "internet_archive", nombre: "Internet Archive", tipo: "oficial_embed", id: null, error: "No encontré el identificador del ítem de Internet Archive (archive.org/details/…)." });
  }
  if (host === "commons.wikimedia.org" || host === "commons.m.wikimedia.org" || host === "upload.wikimedia.org") {
    let archivo = null;
    if (host === "upload.wikimedia.org") archivo = seg[seg.length - 1];
    else if (seg[0] === "wiki" && /^(File|Archivo):/i.test(seg[1] || "")) archivo = seg[1].replace(/^(File|Archivo):/i, "");
    if (archivo && /\.(webm|ogv|ogg|mp4|mpg|mpeg)$/i.test(archivo)) return Object.assign(base, { plataforma: "wikimedia_commons", nombre: "Wikimedia Commons", tipo: "oficial_embed", archivo: archivo.replace(/_/g, " ") });
    return Object.assign(base, { plataforma: "wikimedia_commons", nombre: "Wikimedia Commons", tipo: "oficial_embed", archivo: null, error: "El enlace de Commons tiene que ser un archivo de video (File:….webm, .ogv o .mp4)." });
  }
  const oficial = Object.keys(OFICIALES_SIN_EMBED).find((d) => terminaEn(host, d));
  if (oficial) return Object.assign(base, { plataforma: "oficial_sin_embed", nombre: OFICIALES_SIN_EMBED[oficial], tipo: "oficial_sin_embed" });
  if (extra && extra.estado === "autorizada")
    return Object.assign(base, { plataforma: "fuente_admin", nombre: extra.nombre || host, tipo: "generica", nota: extra.notas || "" });
  return Object.assign(base, { plataforma: "generica", nombre: host, tipo: "generica" });
}

function nombreBonito(host) {
  const d = dominioRegistrable(host);
  return d;
}
function dominioRegistrable(host) {
  const p = host.toLowerCase().split(".");
  const dobles = ["com.ar", "com.mx", "com.br", "co.uk", "com.co", "com.es", "gob.ar", "org.ar", "net.ar", "com.pe", "com.uy", "com.ve", "co.jp"];
  const ult2 = p.slice(-2).join(".");
  if (p.length >= 3 && dobles.includes(ult2)) return p.slice(-3).join(".");
  return p.slice(-2).join(".");
}

/* ¿Se le puede pedir la página a este host? Solo a sitios genéricos o
   plataformas oficiales sin embed. A los no autorizados, nunca. */
function sePuedeConsultar(host, fuentesExtra) {
  const det = detectar(new URL("https://" + host + "/"), fuentesExtra);
  return det.tipo === "generica" || det.tipo === "oficial_sin_embed";
}

module.exports = { detectar, sePuedeConsultar, dominioRegistrable, terminaEn, NO_AUTORIZADOS, SERVIDORES_SIN_LICENCIA, OFICIALES_SIN_EMBED };
