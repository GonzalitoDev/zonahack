"use strict";
/* Lógica del servicio (independiente de Vercel para poder probarla). */
const crypto = require("node:crypto");
const { analizar } = require("./analizar");
const { verificarAdmin } = require("./auth");
const { permitir } = require("./limite");
const { crearAlmacen } = require("./almacen");
const { validarUrl } = require("./red");
const { dominioRegistrable, NO_AUTORIZADOS, SERVIDORES_SIN_LICENCIA } = require("./plataformas");

const VERSION = "1.0.0";
const PLATAFORMAS_EMBED = new Set(["youtube", "vimeo", "dailymotion", "internet_archive", "wikimedia_commons"]);
const BASES_MANUALES = {
  canal_oficial: "Lo publica el canal o la cuenta oficial del titular de los derechos",
  permiso_escrito: "Permiso escrito del titular de los derechos",
  creative_commons: "Licencia Creative Commons comprobada",
  dominio_publico: "Obra en dominio público comprobada",
  contenido_propio: "Contenido propio de ZonaHack"
};
const HOSTS_POSTER = /^(commons\.wikimedia\.org|upload\.wikimedia\.org|archive\.org|[a-z0-9-]+\.archive\.org|i\.ytimg\.com|i\.vimeocdn\.com|[a-z0-9-]+\.dmcdn\.net)$/;

function err(status, mensaje, extra) { return Object.assign({ status, cuerpo: Object.assign({ ok: false, error: mensaje }, extra || {}) }); }
function ok(cuerpo, status) { return { status: status || 200, cuerpo: Object.assign({ ok: true }, cuerpo) }; }

function txt(v, max) {
  if (v == null) return null;
  const s = String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();
  return s ? s.slice(0, max) : null;
}
function entero(v, min, max) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}
function lista(v, maxItems, maxLargo) {
  if (!Array.isArray(v)) v = typeof v === "string" ? v.split(",") : [];
  return v.map((x) => txt(x, maxLargo)).filter(Boolean).slice(0, maxItems);
}
function urlHttps(v) {
  const s = txt(v, 1000);
  if (!s) return null;
  try { const u = new URL(s); return u.protocol === "https:" && !u.username && !u.password ? u.href : null; } catch (e) { return null; }
}
function posterSeguro(v) {
  const u = urlHttps(v);
  if (!u) return null;
  return HOSTS_POSTER.test(new URL(u).hostname) ? u : null;
}

/* El reproductor se arma SIEMPRE en el servidor a partir de IDs validados. */
function reproductorSeguro(r) {
  if (!r || !r.disponible) return null;
  if (r.tipo === "youtube" && /^[A-Za-z0-9_-]{11}$/.test(r.id)) return { tipo: "youtube", id: r.id };
  if (r.tipo === "vimeo" && /^\d{5,12}$/.test(r.id)) return { tipo: "vimeo", id: r.id, h: /^[a-f0-9]{6,20}$/i.test(r.h || "") ? r.h : null };
  if (r.tipo === "dailymotion" && /^[a-zA-Z0-9]{5,12}$/.test(r.id)) return { tipo: "dailymotion", id: r.id };
  if (r.tipo === "archive" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(r.id) && r.archivo && !/[\\]|\.\./.test(r.archivo)) return { tipo: "archive", id: r.id, archivo: String(r.archivo).slice(0, 300) };
  if (r.tipo === "commons" && r.url) {
    try { const u = new URL(r.url); if (u.protocol === "https:" && u.hostname === "upload.wikimedia.org") return { tipo: "commons", url: u.href, archivo: String(r.archivo || "").slice(0, 300) }; } catch (e) { /* no */ }
  }
  return null;
}
function embedDe(rep) {
  if (!rep) return null;
  if (rep.tipo === "youtube") return { tipo: "iframe", src: "https://www.youtube-nocookie.com/embed/" + rep.id + "?rel=0" };
  if (rep.tipo === "vimeo") return { tipo: "iframe", src: "https://player.vimeo.com/video/" + rep.id + (rep.h ? "?h=" + rep.h : "") };
  if (rep.tipo === "dailymotion") return { tipo: "iframe", src: "https://www.dailymotion.com/embed/video/" + rep.id };
  if (rep.tipo === "archive") return { tipo: "archive", id: rep.id, archivo: rep.archivo, src: "https://archive.org/download/" + encodeURIComponent(rep.id) + "/" + rep.archivo.split("/").map(encodeURIComponent).join("/") };
  if (rep.tipo === "commons") return { tipo: "video", src: rep.url };
  return null;
}

function filaDesdeAnalisis(a, edic, modo, usuario) {
  const f = a.ficha || {};
  const e = edic || {};
  // El reproductor se guarda como candidato si la plataforma lo ofrece; el
  // catálogo público solo lo usa con estado VERIFICADO y modo reproducción.
  const rep = a.reproductor && a.reproductor.tipo ? reproductorSeguro(Object.assign({}, a.reproductor, { disponible: true })) : null;
  const repListo = a.estado === "verificado" && a.reproductor && a.reproductor.disponible && rep;
  const auto = a.estado === "verificado" && a.base;
  return {
    titulo: txt(e.titulo, 200) || txt(f.titulo, 200) || "Sin título",
    titulo_original: txt(e.titulo_original, 200) || txt(f.tituloOriginal, 200),
    sinopsis: txt(e.sinopsis, 2000) || txt(f.sinopsis && f.sinopsis.texto, 2000),
    sinopsis_fuente: e.sinopsis ? "Escrita en el panel" : txt(f.sinopsis && f.sinopsis.fuente, 120),
    sinopsis_url: e.sinopsis ? null : urlHttps(f.sinopsis && f.sinopsis.url),
    anio: entero(e.anio, 1880, 2100) || entero(f.anio, 1880, 2100),
    generos: e.generos ? lista(e.generos, 8, 40) : lista(f.generos, 8, 40),
    director: txt(e.director, 200) || txt(f.director, 200),
    duracion_min: entero(e.duracion_min, 1, 1200) || entero(f.duracionMin, 1, 1200),
    idioma: txt(e.idioma, 80) || txt(f.idioma, 80),
    subtitulos: e.subtitulos ? lista(e.subtitulos, 12, 80) : lista(f.subtitulos, 12, 80),
    poster_url: posterSeguro(e.poster_url) || posterSeguro(f.poster && f.poster.url),
    poster_fuente: posterSeguro(e.poster_url) ? "Elegido en el panel" : txt(f.poster && f.poster.fuente, 120),
    poster_pagina: urlHttps(f.poster && f.poster.pagina),
    autor: txt(f.autor, 200),
    wikidata: urlHttps(f.wikidata),
    plataforma: a.plataforma,
    fuente_nombre: txt(a.plataformaNombre, 80),
    dominio: txt(a.dominio, 120),
    enlace_original: txt(a.enlaceOriginal || a.url, 2000),
    estado: a.estado,
    modo: modo === "reproduccion" && repListo ? "reproduccion" : "ficha",
    reproductor: rep,
    base_legal_tipo: auto ? txt(a.base.tipo, 40) : null,
    base_legal_texto: auto ? txt(a.base.texto, 500) : null,
    evidencia_url: auto ? urlHttps(a.base.evidencia) || urlHttps(a.base.fuente) : null,
    verificacion: auto ? "automatica" : null,
    verificado_por: auto ? "sistema (" + a.plataformaNombre + ")" : null,
    verificado_en: auto ? new Date().toISOString() : null,
    motivos: (a.motivos || []).slice(0, 8).map((m) => txt(m, 400)).filter(Boolean),
    creado_por: usuario
  };
}

function publica(p) {
  const rep = p.modo === "reproduccion" ? reproductorSeguro(Object.assign({ disponible: true }, p.reproductor || {})) : null;
  return {
    id: p.id, titulo: p.titulo, tituloOriginal: p.titulo_original, sinopsis: p.sinopsis,
    sinopsisFuente: p.sinopsis_fuente, sinopsisUrl: p.sinopsis_url, anio: p.anio, generos: p.generos || [],
    director: p.director, duracionMin: p.duracion_min, idioma: p.idioma, subtitulos: p.subtitulos || [],
    poster: p.poster_url ? { url: p.poster_url, fuente: p.poster_fuente, pagina: p.poster_pagina } : null,
    fuente: { plataforma: p.plataforma, nombre: p.fuente_nombre, autor: p.autor },
    enlaceOriginal: p.enlace_original, estado: p.estado,
    licencia: { tipo: p.base_legal_tipo, texto: p.base_legal_texto, evidencia: p.evidencia_url, verificacion: p.verificacion, vence: p.licencia_vence || null },
    modo: rep ? "reproduccion" : "ficha",
    reproductor: rep ? embedDe(rep) : null
  };
}
function vigente(p) {
  return p.estado === "verificado" && (!p.licencia_vence || p.licencia_vence >= new Date().toISOString().slice(0, 10));
}

function ipDe(req) {
  const h = req.headers;
  return String(h["x-real-ip"] || h["x-vercel-forwarded-for"] || h["x-forwarded-for"] || (req.socket && req.socket.remoteAddress) || "?").split(",")[0].trim();
}
function origenPermitido(origen, env) {
  if (!origen) return true;
  const extra = String(env.IMPORTADOR_ORIGENES || "").split(",").map((s) => s.trim()).filter(Boolean);
  const principal = (env.ZH_ORIGEN || "https://offlinevideoplayer.vercel.app").replace(/\/+$/, "");
  return origen === principal || extra.includes(origen) || /^https:\/\/offlinevideoplayer(-[a-z0-9-]+)?\.vercel\.app$/.test(origen);
}

function resumenParaHistorial(a) {
  return {
    plataforma: a.plataforma, estado: a.estado, titulo: a.ficha && a.ficha.titulo,
    motivos: (a.motivos || []).slice(0, 5), reproductor: a.reproductor && a.reproductor.disponible ? a.reproductor.tipo : null
  };
}

async function manejar(req, cuerpo, env, deps) {
  deps = deps || {};
  const u = new URL(req.url, "http://x");
  const accion = String(u.searchParams.get("accion") || (cuerpo && cuerpo.accion) || "");
  const metodo = req.method;
  const ip = ipDe(req);
  const almacen = deps.almacen !== undefined ? deps.almacen : crearAlmacen(env, deps.fetch);

  // ----- públicas -----
  if (accion === "salud") return ok({ version: VERSION });
  if (accion === "catalogo") {
    if (metodo !== "GET") return err(405, "Usá GET.");
    const l = permitir("cat:" + ip, 120, 60000);
    if (!l.ok) return err(429, "Demasiados pedidos. Probá en un rato.", { reintentarEn: l.reintentarEn });
    if (!almacen) return ok({ peliculas: [], aviso: "almacenamiento sin configurar" });
    const filas = await almacen.listar({ publicas: true, limite: 500 });
    return ok({ peliculas: filas.filter(vigente).map(publica) }, 200);
  }

  // ----- administración -----
  if (!accion) return err(400, "Falta la acción.");
  if (String(req.headers["x-zh-importador"] || "") !== "1") return err(400, "Pedido incompleto.");
  if (!origenPermitido(req.headers.origin, env)) return err(403, "Origen no permitido.");
  if (String(req.headers["sec-fetch-site"] || "") === "cross-site") return err(403, "Pedido de otro sitio rechazado.");
  if (metodo === "POST" && !/application\/json/i.test(String(req.headers["content-type"] || ""))) return err(415, "Mandá JSON.");
  const lIp = permitir("ip:" + ip, 90, 60000);
  if (!lIp.ok) return err(429, "Demasiados pedidos desde tu conexión. Esperá " + lIp.reintentarEn + " s.", { reintentarEn: lIp.reintentarEn });

  const quien = await verificarAdmin(req, env, deps.fetch);
  if (!quien.ok) return err(quien.status || 401, quien.error);
  const usuario = quien.usuario;
  const b = cuerpo || {};
  const POST = (fn) => metodo === "POST" ? fn() : err(405, "Usá POST.");
  const necesitaAlmacen = () => almacen ? null : err(503, "El importador todavía no tiene base de datos: falta cargar SUPABASE_SERVICE_KEY en el servicio y correr supabase.sql. El análisis funciona igual.");
  const fuentesAdmin = async () => almacen ? (await almacen.fuentes().catch(() => [])) : [];

  if (accion === "sesion") return ok({ usuario, via: quien.via, almacen: !!almacen, almacenTipo: almacen ? almacen.tipo : null, youtubeLicencias: !!env.YOUTUBE_API_KEY, version: VERSION, basesManuales: BASES_MANUALES, listaFija: NO_AUTORIZADOS.concat(SERVIDORES_SIN_LICENCIA) });

  if (accion === "analizar") return POST(async () => {
    const l = permitir("an:" + usuario, 12, 60000);
    if (!l.ok) return err(429, "Llegaste al límite de 12 análisis por minuto. Esperá " + l.reintentarEn + " s.", { reintentarEn: l.reintentarEn });
    if (almacen) {
      const n = await almacen.contarRecientes(usuario, 3600).catch(() => 0);
      if (n >= 200) return err(429, "Llegaste al límite de 200 análisis por hora.");
    }
    const a = await analizar(b.url, { env, fuentes: await fuentesAdmin(), titulo: b.titulo, anio: b.anio });
    if (almacen) {
      const v = validarUrl(b.url);
      await almacen.registrar({
        url: txt(v.ok ? v.url.href : b.url, 2000), dominio: v.ok ? dominioRegistrable(v.host) : null,
        plataforma: a.plataforma || null, estado: a.ok ? a.estado : null, titulo: a.ok ? txt(a.ficha && a.ficha.titulo, 200) : null,
        usuario, ip_hash: crypto.createHash("sha256").update(ip + "|" + (env.IMPORTADOR_SAL || "zh")).digest("hex").slice(0, 24),
        resultado: a.ok ? resumenParaHistorial(a) : null, error: a.ok ? null : txt(a.error, 300)
      }).catch(() => null);
    }
    if (!a.ok) return err(422, a.error, { plataforma: a.plataforma || null });
    if (almacen) {
      const ya = await almacen.porEnlace(a.enlaceOriginal).catch(() => null);
      if (ya) a.yaImportada = { id: ya.id, estado: ya.estado, modo: ya.modo };
    }
    return ok({ analisis: a });
  });

  if (accion === "importar") return POST(async () => {
    const falta = necesitaAlmacen(); if (falta) return falta;
    const l = permitir("es:" + usuario, 30, 60000);
    if (!l.ok) return err(429, "Demasiadas escrituras seguidas. Esperá " + l.reintentarEn + " s.");
    const modo = b.modo === "reproduccion" ? "reproduccion" : "ficha";
    // Se vuelve a analizar en el servidor: el panel no puede mandar estado ni reproductor propios.
    const a = await analizar(b.url, { env, fuentes: await fuentesAdmin(), titulo: b.titulo_busqueda || b.titulo, anio: b.anio });
    if (!a.ok) return err(422, a.error);
    if (modo === "reproduccion" && !(a.modos && a.modos.reproduccion)) return err(409, a.estado === "verificado" ? "Esta fuente no tiene un reproductor oficial disponible." : "Solo se puede importar la reproducción de contenido VERIFICADO. Este enlace quedó " + a.estado.replace("_", " ").toUpperCase() + ".");
    if (!a.modos || !a.modos.ficha) return err(409, "No hay datos suficientes para armar la ficha. Escribí el título a mano.");
    const ya = await almacen.porEnlace(a.enlaceOriginal);
    if (ya) return err(409, "Ese enlace ya está importado (#" + ya.id + ").", { id: ya.id });
    const fila = filaDesdeAnalisis(a, b.ficha, modo, usuario);
    try {
      const nueva = await almacen.crear(fila);
      return ok({ pelicula: nueva }, 201);
    } catch (e) {
      if (e.codigoDb === "23505") return err(409, "Ese enlace ya está importado.");
      throw e;
    }
  });

  if (accion === "lista") {
    const falta = necesitaAlmacen(); if (falta) return falta;
    const estado = ["verificado", "pendiente", "no_autorizado"].includes(u.searchParams.get("estado")) ? u.searchParams.get("estado") : null;
    return ok({ peliculas: await almacen.listar({ estado, limite: 500 }) });
  }
  if (accion === "obtener") {
    const falta = necesitaAlmacen(); if (falta) return falta;
    const p = await almacen.obtener(entero(u.searchParams.get("id"), 1, 1e12));
    return p ? ok({ pelicula: p }) : err(404, "No existe.");
  }

  const conPeli = (fn) => POST(async () => {
    const falta = necesitaAlmacen(); if (falta) return falta;
    const l = permitir("es:" + usuario, 30, 60000);
    if (!l.ok) return err(429, "Demasiadas escrituras seguidas. Esperá " + l.reintentarEn + " s.");
    const id = entero(b.id, 1, 1e12);
    const p = id && await almacen.obtener(id);
    if (!p) return err(404, "Esa película no existe.");
    return fn(p);
  });

  if (accion === "actualizar") return conPeli(async (p) => {
    const e = b.cambios || {};
    const c = {};
    if ("titulo" in e) c.titulo = txt(e.titulo, 200) || p.titulo;
    if ("titulo_original" in e) c.titulo_original = txt(e.titulo_original, 200);
    if ("sinopsis" in e) { c.sinopsis = txt(e.sinopsis, 2000); c.sinopsis_fuente = c.sinopsis ? "Escrita en el panel" : null; c.sinopsis_url = null; }
    if ("anio" in e) c.anio = entero(e.anio, 1880, 2100);
    if ("generos" in e) c.generos = lista(e.generos, 8, 40);
    if ("director" in e) c.director = txt(e.director, 200);
    if ("duracion_min" in e) c.duracion_min = entero(e.duracion_min, 1, 1200);
    if ("idioma" in e) c.idioma = txt(e.idioma, 80);
    if ("subtitulos" in e) c.subtitulos = lista(e.subtitulos, 12, 80);
    if ("notas" in e) c.notas = txt(e.notas, 1000);
    if ("poster_url" in e) {
      if (e.poster_url && !posterSeguro(e.poster_url)) return err(422, "El póster tiene que venir de Wikimedia Commons, Internet Archive o la miniatura oficial de YouTube, Vimeo o Dailymotion.");
      c.poster_url = posterSeguro(e.poster_url); c.poster_fuente = c.poster_url ? "Elegido en el panel" : null;
    }
    if ("licencia_vence" in e) c.licencia_vence = /^\d{4}-\d{2}-\d{2}$/.test(String(e.licencia_vence || "")) ? e.licencia_vence : null;
    c.actualizado = new Date().toISOString();
    return ok({ pelicula: await almacen.actualizar(p.id, c) });
  });

  if (accion === "refrescar") return conPeli(async (p) => {
    const a = await analizar(p.enlace_original, { env, fuentes: await fuentesAdmin(), titulo: b.titulo || p.titulo_original || p.titulo, anio: p.anio });
    if (!a.ok) return err(422, "No se pudo volver a analizar: " + a.error);
    const nueva = filaDesdeAnalisis(a, null, p.modo, p.creado_por);
    const c = {
      sinopsis: p.sinopsis_fuente === "Escrita en el panel" ? p.sinopsis : nueva.sinopsis,
      sinopsis_fuente: p.sinopsis_fuente === "Escrita en el panel" ? p.sinopsis_fuente : nueva.sinopsis_fuente,
      sinopsis_url: p.sinopsis_fuente === "Escrita en el panel" ? null : nueva.sinopsis_url,
      anio: nueva.anio || p.anio, generos: nueva.generos.length ? nueva.generos : p.generos, director: nueva.director || p.director,
      duracion_min: nueva.duracion_min || p.duracion_min, idioma: nueva.idioma || p.idioma, subtitulos: nueva.subtitulos.length ? nueva.subtitulos : p.subtitulos,
      poster_url: p.poster_fuente === "Elegido en el panel" ? p.poster_url : (nueva.poster_url || p.poster_url),
      wikidata: nueva.wikidata || p.wikidata, reproductor: nueva.reproductor, motivos: nueva.motivos, actualizado: new Date().toISOString()
    };
    // El estado solo se endurece solo: si la plataforma ya no deja integrar, pasa a NO AUTORIZADO.
    const avisos = [];
    if (a.estado === "no_autorizado" && p.estado !== "no_autorizado") {
      Object.assign(c, { estado: "no_autorizado", modo: "ficha", motivo_rechazo: "Al actualizar: " + (a.motivos[0] || "la fuente dejó de permitir la integración.") });
      avisos.push("La fuente dejó de permitir la integración: la película pasó a NO AUTORIZADO y ya no se muestra.");
    } else if (a.estado === "verificado" && p.estado === "pendiente") {
      Object.assign(c, { estado: "verificado", base_legal_tipo: nueva.base_legal_tipo, base_legal_texto: nueva.base_legal_texto, evidencia_url: nueva.evidencia_url, verificacion: "automatica", verificado_por: nueva.verificado_por, verificado_en: nueva.verificado_en });
      avisos.push("La fuente ahora declara una licencia válida: quedó VERIFICADA automáticamente.");
    } else if (p.estado === "verificado" && p.verificacion === "automatica" && a.estado !== "verificado") {
      Object.assign(c, { estado: "pendiente", modo: "ficha", verificacion: null, verificado_por: null, verificado_en: null, base_legal_tipo: null, base_legal_texto: null, evidencia_url: null });
      avisos.push("La licencia que justificaba la verificación automática ya no aparece: volvió a PENDIENTE.");
    }
    if ((c.modo || p.modo) === "reproduccion" && !c.reproductor) { c.modo = "ficha"; avisos.push("El reproductor oficial ya no está disponible: quedó solo la ficha."); }
    return ok({ pelicula: await almacen.actualizar(p.id, c), avisos });
  });

  if (accion === "verificar") return conPeli(async (p) => {
    if (p.estado === "verificado") return err(409, "Ya está verificada.");
    if (p.estado === "no_autorizado") return err(409, "Una película NO AUTORIZADA no se puede verificar. Si conseguiste una fuente legal, importá ese otro enlace.");
    if (!PLATAFORMAS_EMBED.has(p.plataforma)) return err(409, "Solo se pueden verificar enlaces de plataformas con reproductor oficial (YouTube, Vimeo, Dailymotion, Internet Archive o Wikimedia Commons).");
    const tipo = String(b.base_tipo || "");
    if (!BASES_MANUALES[tipo]) return err(422, "Elegí en qué te basás para verificarla.");
    const evidencia = urlHttps(b.evidencia_url);
    if (!evidencia) return err(422, "Pegá el enlace a la prueba (la licencia, el canal oficial, el permiso, etc.). Tiene que empezar con https://.");
    const detalle = txt(b.detalle, 500);
    if (!detalle || detalle.length < 15) return err(422, "Contá en una o dos frases qué comprobaste (mínimo 15 caracteres).");
    // Se vuelve a consultar la plataforma: si ya no deja integrar, no se verifica.
    const a = await analizar(p.enlace_original, { env, fuentes: await fuentesAdmin(), titulo: p.titulo_original || p.titulo, anio: p.anio });
    if (!a.ok) return err(422, "No pude volver a consultar la fuente: " + a.error);
    if (a.estado === "no_autorizado") return err(409, "La plataforma ya no permite integrar este video: " + (a.motivos[0] || ""));
    const rep = (a.reproductor && a.reproductor.tipo ? reproductorSeguro(Object.assign({}, a.reproductor, { disponible: true })) : null) || p.reproductor;
    const c = {
      estado: "verificado", base_legal_tipo: tipo, base_legal_texto: BASES_MANUALES[tipo] + ". " + detalle, evidencia_url: evidencia,
      verificacion: "manual", verificado_por: usuario, verificado_en: new Date().toISOString(), motivo_rechazo: null,
      licencia_vence: /^\d{4}-\d{2}-\d{2}$/.test(String(b.licencia_vence || "")) ? b.licencia_vence : null,
      reproductor: rep, modo: b.modo === "reproduccion" && rep ? "reproduccion" : (b.modo === "ficha" ? "ficha" : p.modo),
      actualizado: new Date().toISOString()
    };
    return ok({ pelicula: await almacen.actualizar(p.id, c) });
  });

  if (accion === "rechazar") return conPeli(async (p) => {
    const motivo = txt(b.motivo, 500);
    if (!motivo) return err(422, "Escribí por qué la rechazás.");
    return ok({ pelicula: await almacen.actualizar(p.id, { estado: "no_autorizado", modo: "ficha", motivo_rechazo: motivo + " (" + usuario + ")", verificacion: null, verificado_por: null, verificado_en: null, base_legal_tipo: null, base_legal_texto: null, evidencia_url: null, actualizado: new Date().toISOString() }) });
  });
  if (accion === "pendiente") return conPeli(async (p) => {
    if (p.estado === "no_autorizado" && !PLATAFORMAS_EMBED.has(p.plataforma)) return err(409, "Esta fuente no tiene integración oficial: no puede pasar a pendiente.");
    return ok({ pelicula: await almacen.actualizar(p.id, { estado: "pendiente", modo: "ficha", motivo_rechazo: null, verificacion: null, verificado_por: null, verificado_en: null, base_legal_tipo: null, base_legal_texto: null, evidencia_url: null, actualizado: new Date().toISOString() }) });
  });
  if (accion === "modo") return conPeli(async (p) => {
    const modo = b.modo === "reproduccion" ? "reproduccion" : "ficha";
    if (modo === "reproduccion" && (p.estado !== "verificado" || !p.reproductor)) return err(409, "Solo se reproduce contenido VERIFICADO con reproductor oficial.");
    return ok({ pelicula: await almacen.actualizar(p.id, { modo, actualizado: new Date().toISOString() }) });
  });
  if (accion === "eliminar") return conPeli(async (p) => { await almacen.borrar(p.id); return ok({ eliminada: p.id }); });

  if (accion === "historial") {
    const falta = necesitaAlmacen(); if (falta) return falta;
    return ok({ historial: await almacen.historial(entero(u.searchParams.get("limite"), 1, 300) || 150) });
  }
  if (accion === "borrar_historial") return POST(async () => {
    const falta = necesitaAlmacen(); if (falta) return falta;
    const id = entero(b.id, 1, 1e12);
    if (!id) return err(422, "Falta el registro.");
    await almacen.borrarHistorial(id);
    return ok({ eliminado: id });
  });

  if (accion === "fuentes") {
    const falta = necesitaAlmacen(); if (falta) return falta;
    return ok({ fuentes: await almacen.fuentes() });
  }
  if (accion === "guardar_fuente") return POST(async () => {
    const falta = necesitaAlmacen(); if (falta) return falta;
    const v = validarUrl(String(b.dominio || "").replace(/^\*\./, ""));
    if (!v.ok) return err(422, "Dominio no válido: " + v.error);
    const dominio = v.host.replace(/^www\./, "");
    const estado = ["autorizada", "bloqueada", "revisar"].includes(b.estado) ? b.estado : null;
    if (!estado) return err(422, "Elegí si la fuente está autorizada, bloqueada o en revisión.");
    if (estado === "autorizada" && /cuevana/i.test(dominio)) return err(409, "Cuevana nunca se marca como fuente autorizada.");
    const f = await almacen.guardarFuente({ dominio, nombre: txt(b.nombre, 80) || dominio, estado, notas: txt(b.notas, 500), por: usuario, actualizado: new Date().toISOString() });
    return ok({ fuente: f });
  });
  if (accion === "borrar_fuente") return POST(async () => {
    const falta = necesitaAlmacen(); if (falta) return falta;
    const d = txt(b.dominio, 253);
    if (!d) return err(422, "Falta el dominio.");
    await almacen.borrarFuente(d.toLowerCase());
    return ok({ eliminada: d });
  });

  return err(404, "Acción desconocida.");
}

module.exports = { manejar, publica, reproductorSeguro, embedDe, filaDesdeAnalisis, origenPermitido, BASES_MANUALES, VERSION };
