/* ZonaHack Movies · Importador (panel de administración).
   Todo lo que decide qué se puede reproducir lo resuelve el servidor:
   este panel solo muestra y pide. */
(function () {
  "use strict";
  var API = "/api/importador";
  var $ = function (id) { return document.getElementById(id); };
  var S = { sesion: null, pelis: [], filtro: "", ultimo: null };

  function h(tag, attrs, hijos) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") e.className = v;
      else if (k === "texto") e.textContent = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    });
    (hijos || []).forEach(function (c) { if (c == null || c === false) return; e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function vaciar(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
  var toastT = 0;
  function toast(m) { var t = $("toast"); t.textContent = m; t.classList.add("ver"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("ver"); }, 3200); }
  var NOMBRE_ESTADO = { verificado: "Verificado", pendiente: "Pendiente", no_autorizado: "No autorizado" };
  function chipEstado(e) { return h("span", { "class": "estado e-" + e, texto: NOMBRE_ESTADO[e] || e }); }
  function fecha(iso) { try { return new Date(iso).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" }); } catch (e) { return iso; } }
  function esUrlSegura(u) { return /^https:\/\//i.test(String(u || "")); }
  function enlace(href, texto) { return esUrlSegura(href) ? h("a", { href: href, target: "_blank", rel: "noopener noreferrer", texto: texto || href }) : h("span", { texto: texto || href || "" }); }

  function clave() { try { return sessionStorage.getItem("zh_imp_clave") || ""; } catch (e) { return ""; } }
  function pedir(accion, metodo, cuerpo, params) {
    var q = "?accion=" + encodeURIComponent(accion);
    if (params) Object.keys(params).forEach(function (k) { if (params[k] != null && params[k] !== "") q += "&" + k + "=" + encodeURIComponent(params[k]); });
    var hd = { "Accept": "application/json", "X-ZH-Importador": "1" };
    if (cuerpo) hd["Content-Type"] = "application/json";
    var c = clave(); if (c) hd["X-Importador-Clave"] = c;
    return fetch(API + q, { method: metodo || "GET", headers: hd, credentials: "same-origin", cache: "no-store", body: cuerpo ? JSON.stringify(cuerpo) : undefined })
      .then(function (r) {
        return r.json().catch(function () { return { ok: false, error: "El servicio del importador no respondió bien (" + r.status + ")." }; })
          .then(function (d) { d = d || {}; d._status = r.status; return d; });
      }, function () { return { ok: false, error: "No hay conexión con el servicio del importador.", _status: 0 }; });
  }

  /* ---------- sesión ---------- */
  function bloqueo(txt, conLogin) {
    $("bloqueo").hidden = false;
    $("bloqueoTxt").textContent = txt;
    $("bloqueoAcc").hidden = !conLogin;
    $("claveBox").hidden = false;
    $("tabs").hidden = true;
    document.querySelectorAll(".vista").forEach(function (v) { v.hidden = true; });
  }
  function arrancar() {
    pedir("sesion").then(function (d) {
      if (!d.ok) {
        if (d._status === 401) return bloqueo("Para usar el importador tenés que entrar con tu cuenta de administrador de ZonaHack.", true);
        if (d._status === 403) return bloqueo(d.error || "Tu cuenta no tiene permisos de administrador.", false);
        return bloqueo(d.error || "El servicio del importador no responde.", false);
      }
      S.sesion = d;
      $("bloqueo").hidden = true;
      $("tabs").hidden = false;
      $("quien").textContent = d.usuario + (d.via === "clave" ? " · clave de servicio" : "");
      if (!d.almacen) {
        var a = $("avisoAlmacen");
        a.hidden = false;
        a.textContent = "El análisis funciona, pero todavía no se puede guardar nada: falta conectar la base de datos (correr supabase.sql y cargar SUPABASE_SERVICE_KEY en el servicio). Está explicado en importador-api/LEEME.md.";
      }
      $("listaFija").textContent = (d.listaFija || []).join(" · ");
      irA(location.hash.replace("#", "") || "analizar");
    });
  }

  /* ---------- pestañas ---------- */
  function irA(tab) {
    if (!S.sesion) return;
    if (!$("vista-" + tab)) tab = "analizar";
    document.querySelectorAll(".vista").forEach(function (v) { v.hidden = v.id !== "vista-" + tab; });
    document.querySelectorAll("#tabs button").forEach(function (b) { b.classList.toggle("activo", b.getAttribute("data-tab") === tab); });
    if (location.hash !== "#" + tab) history.replaceState(null, "", "#" + tab);
    if (tab === "catalogo") cargarPelis();
    if (tab === "licencias") cargarPelis().then(pintarLicencias);
    if (tab === "fuentes") cargarFuentes();
    if (tab === "historial") cargarHistorial();
    if (tab === "analizar") setTimeout(function () { $("url").focus(); }, 30);
  }
  $("tabs").addEventListener("click", function (e) { var b = e.target.closest("button[data-tab]"); if (b) irA(b.getAttribute("data-tab")); });

  /* ---------- analizar ---------- */
  $("formAnalizar").addEventListener("submit", function (e) {
    e.preventDefault();
    analizar($("url").value, $("tituloBusca").value, $("anioBusca").value);
  });
  function analizar(url, titulo, anio) {
    var res = vaciar($("resultado"));
    res.appendChild(h("p", { "class": "cargando", texto: "Analizando el enlace y buscando la ficha…" }));
    $("btnAnalizar").disabled = true;
    return pedir("analizar", "POST", { url: url, titulo: titulo || undefined, anio: anio || undefined }).then(function (d) {
      $("btnAnalizar").disabled = false;
      vaciar(res);
      if (!d.ok) { res.appendChild(h("p", { "class": "error", texto: d.error || "No se pudo analizar." })); return; }
      S.ultimo = d.analisis;
      res.appendChild(vistaAnalisis(d.analisis));
    });
  }

  function bloquePoster(poster, titulo) {
    var p = h("div", { "class": "poster" });
    if (poster && esUrlSegura(poster.url)) {
      var img = h("img", { src: poster.url, alt: "", loading: "lazy", referrerpolicy: "no-referrer" });
      img.onerror = function () { img.remove(); p.appendChild(h("span", { "class": "sin", texto: titulo || "" })); };
      p.appendChild(img);
    } else p.appendChild(h("span", { "class": "sin", texto: titulo || "Sin póster autorizado" }));
    return p;
  }
  function filaDatos(dl, k, v) {
    if (v == null || v === "" || (Array.isArray(v) && !v.length)) return;
    dl.appendChild(h("dt", { texto: k }));
    dl.appendChild(h("dd", null, [typeof v === "string" ? v : v.nodeType ? v : String(v)]));
  }

  function vistaAnalisis(a) {
    var f = a.ficha || {};
    var izq = h("div", null, [bloquePoster(f.poster, f.titulo), f.poster ? h("p", { "class": "poster-fuente" }, ["Póster: ", enlace(f.poster.pagina, f.poster.fuente)]) : null]);
    var der = h("div");
    der.appendChild(chipEstado(a.estado));
    der.appendChild(h("h2", { texto: f.titulo || "No pude identificar la película" }));
    if (f.tituloOriginal) der.appendChild(h("p", { "class": "orig", texto: "Título original: " + f.tituloOriginal }));
    der.appendChild(h("p", { "class": "linea-datos", texto: [f.anio, f.duracionMin ? f.duracionMin + " min" : null, (f.generos || []).slice(0, 3).join(", ")].filter(Boolean).join("  ·  ") }));
    if (f.sinopsis) {
      der.appendChild(h("p", { "class": "sinopsis", texto: f.sinopsis.texto }));
      der.appendChild(h("p", { "class": "cita" }, ["Fuente: ", enlace(f.sinopsis.url, f.sinopsis.fuente), f.sinopsis.licencia ? " (" + f.sinopsis.licencia + ")" : ""]));
    }
    var dl = h("dl", { "class": "datos" });
    filaDatos(dl, "Dominio", h("span", { "class": "mono", texto: a.host }));
    filaDatos(dl, "Plataforma", a.plataformaNombre);
    filaDatos(dl, "Reproductor", a.reproductor && a.reproductor.disponible ? "Reproductor oficial de " + a.plataformaNombre : (a.reproductor && a.reproductor.motivo) || "No disponible");
    filaDatos(dl, "Integración oficial", a.integracionOficial ? "Sí" : "No");
    if (a.reproductoresDetectados && a.reproductoresDetectados.length) filaDatos(dl, "Reproductores en la página", a.reproductoresDetectados.join(", "));
    filaDatos(dl, "Dirección", f.director);
    filaDatos(dl, "Idioma", f.idioma);
    filaDatos(dl, "Subtítulos", (f.subtitulos || []).join(", "));
    filaDatos(dl, "Subido por", f.autor);
    filaDatos(dl, "Wikidata", f.wikidata ? enlace(f.wikidata, f.wikidata.replace("https://www.wikidata.org/wiki/", "")) : null);
    // A los sitios no autorizados no se les pone enlace clickeable.
    filaDatos(dl, "Fuente original", a.tipo === "no_autorizado" ? h("span", { "class": "mono", texto: a.enlaceOriginal }) : enlace(a.enlaceOriginal));
    der.appendChild(dl);
    if (a.base) der.appendChild(h("div", { "class": "base" }, [h("b", { texto: "Base legal: " }), a.base.texto + " ", enlace(a.base.evidencia, "Ver la prueba")]));
    if (a.motivos && a.motivos.length) der.appendChild(h("ul", { "class": "motivos" }, a.motivos.map(function (m) { return h("li", { texto: m }); })));
    if (a.integracionesOficiales && a.integracionesOficiales.length) {
      der.appendChild(h("div", { "class": "alternativas" }, [h("h3", { texto: "Reproductores oficiales dentro de la página" }),
        h("ul", null, a.integracionesOficiales.map(function (o) { return h("li", null, [h("span", { "class": "mono", texto: o.url }), h("button", { "class": "btn btn-sec btn-chico", type: "button", texto: "Analizar este", onclick: function () { $("url").value = o.url; analizar(o.url); } })]); }))]));
    }
    if (a.alternativasLegales && a.alternativasLegales.length) {
      der.appendChild(h("div", { "class": "alternativas" }, [h("h3", { texto: "Copias en dominio público en Internet Archive" }),
        h("ul", null, a.alternativasLegales.map(function (o) {
          return h("li", null, [enlace(o.url, o.titulo + (o.anio ? " (" + o.anio + ")" : "")), h("button", { "class": "btn btn-sec btn-chico", type: "button", texto: "Analizar esta", onclick: function () { $("url").value = o.url; analizar(o.url); } })]);
        }))]));
    }
    // edición previa a importar
    var ed = null;
    if (a.modos && a.modos.ficha && !a.yaImportada) {
      ed = h("details", { "class": "editar" }, [h("summary", { texto: "Corregir datos antes de importar" })]);
      var campos = h("div", { "class": "editar" });
      campos.appendChild(h("div", { "class": "dos" }, [
        h("label", null, ["Título", h("input", { name: "titulo", maxlength: "200", value: f.titulo || "" })]),
        h("label", null, ["Año", h("input", { name: "anio", type: "number", min: "1880", max: "2100", value: f.anio || "" })])
      ]));
      campos.appendChild(h("div", { "class": "dos" }, [
        h("label", null, ["Géneros (separados por coma)", h("input", { name: "generos", maxlength: "300", value: (f.generos || []).join(", ") })]),
        h("label", null, ["Idioma", h("input", { name: "idioma", maxlength: "80", value: f.idioma || "" })])
      ]));
      var ta = h("textarea", { name: "sinopsis", maxlength: "2000" }); ta.value = "";
      ta.placeholder = "Dejalo vacío para usar la sinopsis de la fuente";
      campos.appendChild(h("label", null, ["Sinopsis propia", ta]));
      ed.appendChild(campos);
    }
    if (ed) der.appendChild(ed);
    var acc = h("div", { "class": "acciones" });
    if (a.yaImportada) {
      acc.appendChild(h("p", { "class": "nota", texto: "Este enlace ya está importado y figura como " + (NOMBRE_ESTADO[a.yaImportada.estado] || a.yaImportada.estado).toLowerCase() + "." }));
      acc.appendChild(h("button", { "class": "btn btn-sec", type: "button", texto: "Abrir la película", onclick: function () { abrirDetalle(a.yaImportada.id); } }));
    } else {
      var puedeRep = a.modos && a.modos.reproduccion;
      var bF = h("button", { "class": "btn " + (puedeRep ? "btn-sec" : "btn-pri"), type: "button", texto: "Importar ficha", disabled: !(a.modos && a.modos.ficha) || !S.sesion.almacen });
      var bR = h("button", { "class": "btn btn-pri", type: "button", texto: "Importar reproducción", disabled: !puedeRep || !S.sesion.almacen });
      bF.onclick = function () { importar(a, "ficha", ed, [bF, bR]); };
      bR.onclick = function () { importar(a, "reproduccion", ed, [bF, bR]); };
      acc.appendChild(bR); acc.appendChild(bF);
      var nota = !S.sesion.almacen ? "Para importar hace falta conectar la base de datos."
        : puedeRep ? "La reproducción usa el reproductor oficial de " + a.plataformaNombre + ". No se descarga ni se copia el video."
        : a.estado === "verificado" ? "Está verificada, pero la fuente no tiene un video que se pueda reproducir acá."
        : a.estado === "pendiente" ? "Podés importar la ficha ahora. La reproducción se habilita cuando verifiques los derechos desde la película."
        : "Solo se puede guardar la ficha. Queda como no autorizada y no se publica.";
      if (!(a.modos && a.modos.ficha)) nota = "Escribí el título en \"Buscar la ficha con otro título\" para poder importar la ficha.";
      acc.appendChild(h("p", { "class": "nota", texto: nota }));
    }
    der.appendChild(acc);
    return h("article", { "class": "ficha" }, [izq, der]);
  }

  function leerEdicion(ed) {
    if (!ed) return undefined;
    var o = {};
    ed.querySelectorAll("input,textarea").forEach(function (i) { if (i.value.trim()) o[i.name] = i.value.trim(); });
    if (o.generos) o.generos = o.generos.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    return o;
  }
  function importar(a, modo, ed, botones) {
    botones.forEach(function (b) { b.disabled = true; });
    pedir("importar", "POST", { url: a.url, modo: modo, titulo_busqueda: $("tituloBusca").value || undefined, anio: $("anioBusca").value || undefined, ficha: leerEdicion(ed) }).then(function (d) {
      if (!d.ok) { botones.forEach(function (b) { b.disabled = false; }); toast(d.error || "No se pudo importar."); return; }
      var p = d.pelicula;
      toast(p.estado === "verificado" ? (p.modo === "reproduccion" ? "Importada y publicada en ZonaHack Movies." : "Ficha importada y publicada.") : p.estado === "pendiente" ? "Ficha guardada como pendiente. No se publica hasta verificarla." : "Ficha guardada como no autorizada. No se publica.");
      S.pelis = [];
      abrirDetalle(p.id);
    });
  }

  /* ---------- películas ---------- */
  function cargarPelis() {
    if (!S.sesion.almacen) { vaciar($("grilla")).appendChild(h("p", { "class": "vacio", texto: "Todavía no hay base de datos conectada." })); return Promise.resolve([]); }
    return pedir("lista").then(function (d) {
      if (!d.ok) { toast(d.error); return []; }
      S.pelis = d.peliculas || [];
      pintarGrilla();
      return S.pelis;
    });
  }
  function pintarGrilla() {
    var g = vaciar($("grilla"));
    var q = ($("buscaPeli").value || "").toLowerCase().trim();
    var cuenta = { "": S.pelis.length, verificado: 0, pendiente: 0, no_autorizado: 0 };
    S.pelis.forEach(function (p) { cuenta[p.estado]++; });
    document.querySelectorAll(".filtros span[data-n]").forEach(function (s) { s.textContent = cuenta[s.getAttribute("data-n")] || 0; });
    var lista = S.pelis.filter(function (p) {
      if (S.filtro && p.estado !== S.filtro) return false;
      if (!q) return true;
      return [p.titulo, p.titulo_original, p.anio, p.fuente_nombre, p.dominio].join(" ").toLowerCase().indexOf(q) >= 0;
    });
    if (!lista.length) { g.appendChild(h("p", { "class": "vacio", texto: S.pelis.length ? "No hay películas con ese filtro." : "Todavía no importaste nada. Empezá pegando un enlace en Analizar." })); return; }
    lista.forEach(function (p) {
      var pos = bloquePoster(p.poster_url ? { url: p.poster_url } : null, p.titulo);
      pos.appendChild(chipEstado(p.estado));
      g.appendChild(h("button", { "class": "tarjeta", type: "button", onclick: function () { abrirDetalle(p.id); } }, [pos,
        h("span", { "class": "tarjeta-t", texto: p.titulo }),
        h("span", { "class": "tarjeta-y", texto: [p.anio, p.fuente_nombre, p.modo === "reproduccion" ? "con reproductor" : "solo ficha"].filter(Boolean).join(" · ") })]));
    });
  }
  document.querySelector(".filtros").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-estado]"); if (!b) return;
    S.filtro = b.getAttribute("data-estado");
    document.querySelectorAll(".filtros button").forEach(function (x) { x.classList.toggle("activo", x === b); });
    pintarGrilla();
  });
  $("buscaPeli").addEventListener("input", pintarGrilla);

  /* ---------- detalle de una película ---------- */
  var focoAntes = null;
  function cerrarDetalle() { $("detalle").hidden = true; document.body.style.overflow = ""; if (focoAntes) try { focoAntes.focus(); } catch (e) {} }
  $("detFondo").addEventListener("click", cerrarDetalle);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("detalle").hidden) cerrarDetalle(); });

  function abrirDetalle(id) {
    focoAntes = document.activeElement;
    var c = vaciar($("detCuerpo"));
    c.appendChild(h("p", { "class": "cargando", texto: "Cargando…" }));
    $("detalle").hidden = false;
    document.body.style.overflow = "hidden";
    pedir("obtener", "GET", null, { id: id }).then(function (d) {
      vaciar(c);
      if (!d.ok) { c.appendChild(h("p", { "class": "error", texto: d.error })); return; }
      pintarDetalle(d.pelicula);
    });
  }
  function accion(nombre, cuerpo, msgOk) {
    return pedir(nombre, "POST", cuerpo).then(function (d) {
      if (!d.ok) { toast(d.error || "No se pudo."); return null; }
      if (msgOk) toast(msgOk);
      (d.avisos || []).forEach(function (a, i) { setTimeout(function () { toast(a); }, 1600 * (i + 1)); });
      S.pelis = [];
      if (!$("vista-catalogo").hidden) cargarPelis();
      if (!$("vista-licencias").hidden) cargarPelis().then(pintarLicencias);
      return d;
    });
  }
  function pintarDetalle(p) {
    var c = vaciar($("detCuerpo"));
    var cerrar = h("button", { "class": "cerrar", type: "button", texto: "Cerrar", onclick: cerrarDetalle });
    c.appendChild(cerrar);
    var der = h("div");
    der.appendChild(chipEstado(p.estado));
    der.appendChild(h("h2", { id: "detTitulo", texto: p.titulo }));
    if (p.titulo_original) der.appendChild(h("p", { "class": "orig", texto: "Título original: " + p.titulo_original }));
    der.appendChild(h("p", { "class": "linea-datos", texto: [p.anio, p.duracion_min ? p.duracion_min + " min" : null, (p.generos || []).join(", ")].filter(Boolean).join("  ·  ") }));
    if (p.sinopsis) der.appendChild(h("p", { "class": "sinopsis", texto: p.sinopsis }));
    var dl = h("dl", { "class": "datos" });
    filaDatos(dl, "Publicada", p.estado === "verificado" ? (p.modo === "reproduccion" ? "Sí, con reproductor oficial" : "Sí, solo la ficha") : "No");
    filaDatos(dl, "Fuente", p.fuente_nombre);
    filaDatos(dl, "Enlace original", p.plataforma === "no_autorizado" || p.plataforma === "servidor_sin_licencia" || p.plataforma === "bloqueada_admin" ? h("span", { "class": "mono", texto: p.enlace_original }) : enlace(p.enlace_original));
    filaDatos(dl, "Reproductor", p.reproductor ? "Oficial de " + p.fuente_nombre : "Ninguno");
    filaDatos(dl, "Dirección", p.director);
    filaDatos(dl, "Idioma", p.idioma);
    filaDatos(dl, "Subtítulos", (p.subtitulos || []).join(", "));
    filaDatos(dl, "Base legal", p.base_legal_texto);
    filaDatos(dl, "Prueba", p.evidencia_url ? enlace(p.evidencia_url) : null);
    filaDatos(dl, "Verificación", p.verificacion ? (p.verificacion === "manual" ? "Manual, por " : "Automática, por ") + p.verificado_por + " el " + fecha(p.verificado_en) : null);
    filaDatos(dl, "Licencia vence", p.licencia_vence);
    filaDatos(dl, "Motivo del rechazo", p.motivo_rechazo);
    filaDatos(dl, "Importó", (p.creado_por || "") + " el " + fecha(p.creado));
    der.appendChild(dl);
    if (p.motivos && p.motivos.length) der.appendChild(h("ul", { "class": "motivos" }, p.motivos.map(function (m) { return h("li", { texto: m }); })));
    c.appendChild(h("article", { "class": "ficha" }, [bloquePoster(p.poster_url ? { url: p.poster_url } : null, p.titulo), der]));

    var EMBED = { youtube: 1, vimeo: 1, dailymotion: 1, internet_archive: 1, wikimedia_commons: 1 };
    // Verificar
    if (p.estado === "pendiente" && EMBED[p.plataforma]) {
      var sel = h("select", { name: "base_tipo", required: true }, [h("option", { value: "", texto: "Elegí en qué te basás" })].concat(Object.keys(S.sesion.basesManuales || {}).map(function (k) { return h("option", { value: k, texto: S.sesion.basesManuales[k] }); })));
      var ev = h("input", { name: "evidencia_url", type: "url", required: true, placeholder: "https://… (licencia, canal oficial, permiso)" });
      var det = h("textarea", { name: "detalle", required: true, minlength: "15", maxlength: "500", placeholder: "Qué comprobaste, en una o dos frases." });
      var vence = h("input", { name: "licencia_vence", type: "date" });
      var modoRep = h("input", { type: "checkbox", name: "rep", checked: !!p.reproductor });
      var f = h("form", { "class": "caja" }, [
        h("h3", { "class": "sub-t", texto: "Verificar derechos" }),
        h("p", { "class": "nota", texto: "Solo si tenés una prueba que cualquiera pueda abrir. Queda registrado con tu usuario y la fecha." }),
        h("label", null, ["Base legal", sel]), h("label", null, ["Enlace a la prueba", ev]), h("label", null, ["Qué comprobaste", det]),
        h("div", { "class": "dos" }, [h("label", null, ["La licencia vence (opcional)", vence]), h("label", { style: "align-self:end;display:flex;gap:8px;align-items:center" }, [modoRep, "Publicar con el reproductor oficial"])]),
        h("div", { "class": "acciones" }, [h("button", { "class": "btn btn-pri", type: "submit", texto: "Marcar como verificada" })])
      ]);
      if (!p.reproductor) modoRep.disabled = true;
      f.onsubmit = function (e) {
        e.preventDefault();
        accion("verificar", { id: p.id, base_tipo: sel.value, evidencia_url: ev.value, detalle: det.value, licencia_vence: vence.value || undefined, modo: modoRep.checked ? "reproduccion" : "ficha" }, "Verificada y publicada.").then(function (d) { if (d) pintarDetalle(d.pelicula); });
      };
      c.appendChild(f);
    }
    // Modo
    if (p.estado === "verificado") {
      var caja = h("div", { "class": "caja" }, [h("h3", { "class": "sub-t", texto: "Cómo se muestra" })]);
      if (p.reproductor) caja.appendChild(h("div", { "class": "acciones" }, [
        h("button", { "class": "btn " + (p.modo === "reproduccion" ? "btn-pri" : "btn-sec"), type: "button", disabled: p.modo === "reproduccion", texto: "Con reproductor", onclick: function () { accion("modo", { id: p.id, modo: "reproduccion" }, "Ahora se puede ver en ZonaHack Movies.").then(function (d) { if (d) pintarDetalle(d.pelicula); }); } }),
        h("button", { "class": "btn " + (p.modo === "ficha" ? "btn-pri" : "btn-sec"), type: "button", disabled: p.modo === "ficha", texto: "Solo la ficha", onclick: function () { accion("modo", { id: p.id, modo: "ficha" }, "Queda solo la ficha, sin reproductor.").then(function (d) { if (d) pintarDetalle(d.pelicula); }); } })
      ]));
      else caja.appendChild(h("p", { "class": "nota", texto: "La fuente no tiene un reproductor oficial disponible: se muestra solo la ficha." }));
      caja.appendChild(h("div", { "class": "acciones" }, [h("button", { "class": "btn btn-sec", type: "button", texto: "Volver a pendiente", onclick: function () { accion("pendiente", { id: p.id }, "Volvió a pendiente y dejó de publicarse.").then(function (d) { if (d) pintarDetalle(d.pelicula); }); } })]));
      c.appendChild(caja);
    }
    if (p.estado === "no_autorizado" && EMBED[p.plataforma]) {
      c.appendChild(h("div", { "class": "caja" }, [h("p", { "class": "nota", texto: "Si la plataforma volvió a permitir la inserción o el rechazo fue un error, podés devolverla a pendiente para revisarla de nuevo." }),
        h("div", { "class": "acciones" }, [h("button", { "class": "btn btn-sec", type: "button", texto: "Volver a pendiente", onclick: function () { accion("pendiente", { id: p.id }, "Volvió a pendiente.").then(function (d) { if (d) pintarDetalle(d.pelicula); }); } })])]));
    }
    // Metadatos
    var mt = h("form", { "class": "caja" }, [h("h3", { "class": "sub-t", texto: "Datos de la ficha" })]);
    var inp = function (n, label, v, attrs) { var i = h("input", Object.assign({ name: n, value: v == null ? "" : v }, attrs || {})); return h("label", null, [label, i]); };
    mt.appendChild(h("div", { "class": "dos" }, [inp("titulo", "Título", p.titulo, { maxlength: "200", required: true }), inp("titulo_original", "Título original", p.titulo_original, { maxlength: "200" })]));
    mt.appendChild(h("div", { "class": "dos" }, [inp("anio", "Año", p.anio, { type: "number", min: "1880", max: "2100" }), inp("duracion_min", "Duración (min)", p.duracion_min, { type: "number", min: "1", max: "1200" })]));
    mt.appendChild(h("div", { "class": "dos" }, [inp("generos", "Géneros", (p.generos || []).join(", "), { maxlength: "300" }), inp("idioma", "Idioma", p.idioma, { maxlength: "80" })]));
    mt.appendChild(h("div", { "class": "dos" }, [inp("director", "Dirección", p.director, { maxlength: "200" }), inp("subtitulos", "Subtítulos", (p.subtitulos || []).join(", "), { maxlength: "300" })]));
    mt.appendChild(inp("poster_url", "Póster (Commons, Internet Archive o miniatura oficial)", p.poster_url, { type: "url", maxlength: "1000" }));
    if (p.estado === "verificado") mt.appendChild(inp("licencia_vence", "La licencia vence", p.licencia_vence, { type: "date" }));
    var sn = h("textarea", { name: "sinopsis", maxlength: "2000" }); sn.value = p.sinopsis || "";
    mt.appendChild(h("label", null, ["Sinopsis", sn]));
    var nt = h("textarea", { name: "notas", maxlength: "1000", placeholder: "Notas internas, no se publican" }); nt.value = p.notas || "";
    mt.appendChild(h("label", null, ["Notas", nt]));
    mt.appendChild(h("div", { "class": "acciones" }, [
      h("button", { "class": "btn btn-pri", type: "submit", texto: "Guardar cambios" }),
      h("button", { "class": "btn btn-sec", type: "button", texto: "Actualizar desde la fuente", onclick: function (e) { e.target.disabled = true; accion("refrescar", { id: p.id }, "Datos actualizados desde la fuente.").then(function (d) { e.target.disabled = false; if (d) pintarDetalle(d.pelicula); }); } })
    ]));
    mt.onsubmit = function (e) {
      e.preventDefault();
      var cambios = {};
      mt.querySelectorAll("input,textarea").forEach(function (i) { cambios[i.name] = i.value.trim(); });
      ["generos", "subtitulos"].forEach(function (k) { cambios[k] = cambios[k] ? cambios[k].split(",").map(function (s) { return s.trim(); }).filter(Boolean) : []; });
      if (cambios.sinopsis === (p.sinopsis || "")) delete cambios.sinopsis;
      accion("actualizar", { id: p.id, cambios: cambios }, "Cambios guardados.").then(function (d) { if (d) pintarDetalle(d.pelicula); });
    };
    c.appendChild(mt);
    // Rechazar / eliminar
    var pel = h("div", { "class": "caja peligro" }, [h("h3", { "class": "sub-t", texto: "Rechazar o eliminar" })]);
    if (p.estado !== "no_autorizado") {
      var mot = h("input", { placeholder: "Por qué no corresponde publicarla", maxlength: "500" });
      pel.appendChild(h("label", null, ["Motivo", mot]));
      pel.appendChild(h("div", { "class": "acciones" }, [h("button", { "class": "btn btn-peligro", type: "button", texto: "Rechazar", onclick: function () { accion("rechazar", { id: p.id, motivo: mot.value }, "Rechazada. Ya no se publica.").then(function (d) { if (d) pintarDetalle(d.pelicula); }); } })]));
    }
    pel.appendChild(h("div", { "class": "acciones" }, [h("button", { "class": "btn btn-peligro", type: "button", texto: "Eliminar el registro", onclick: function () {
      if (!confirm("¿Eliminar " + p.titulo + " del importador? Se borra la ficha y deja de publicarse.")) return;
      accion("eliminar", { id: p.id }, "Registro eliminado.").then(function (d) { if (d) cerrarDetalle(); });
    } })]));
    c.appendChild(pel);
    cerrar.focus();
  }

  /* ---------- licencias ---------- */
  function pintarLicencias() {
    var tb = vaciar($("tablaLic").tBodies[0]);
    var hoy = new Date().toISOString().slice(0, 10);
    var en30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
    var vs = S.pelis.filter(function (p) { return p.estado === "verificado"; });
    if (!vs.length) { tb.appendChild(h("tr", null, [h("td", { colspan: "5", texto: "No hay películas verificadas todavía." })])); return; }
    vs.forEach(function (p) {
      var cls = p.licencia_vence && p.licencia_vence < hoy ? "vencida" : p.licencia_vence && p.licencia_vence <= en30 ? "por-vencer" : null;
      tb.appendChild(h("tr", { "class": cls }, [
        h("td", null, [h("button", { "class": "btn-txt", type: "button", texto: p.titulo, onclick: function () { abrirDetalle(p.id); } })]),
        h("td", { texto: p.base_legal_texto || "" }),
        h("td", null, [p.evidencia_url ? enlace(p.evidencia_url, "Abrir") : ""]),
        h("td", { texto: (p.verificacion === "manual" ? "A mano: " : "Automática: ") + (p.verificado_por || "") }),
        h("td", { texto: p.licencia_vence ? p.licencia_vence + (cls === "vencida" ? " (vencida, no se muestra)" : cls ? " (vence pronto)" : "") : "Sin vencimiento" })
      ]));
    });
  }

  /* ---------- fuentes ---------- */
  var NOMBRE_FUENTE = { autorizada: "Autorizada", bloqueada: "Bloqueada", revisar: "En revisión" };
  function cargarFuentes() {
    var tb = vaciar($("tablaFuentes").tBodies[0]);
    if (!S.sesion.almacen) { tb.appendChild(h("tr", null, [h("td", { colspan: "4", texto: "Hace falta la base de datos para guardar fuentes." })])); return; }
    pedir("fuentes").then(function (d) {
      if (!d.ok) return toast(d.error);
      if (!d.fuentes.length) tb.appendChild(h("tr", null, [h("td", { colspan: "4", texto: "No marcaste ninguna fuente todavía." })]));
      d.fuentes.forEach(function (f) {
        tb.appendChild(h("tr", null, [h("td", { "class": "url", texto: f.dominio }), h("td", { texto: NOMBRE_FUENTE[f.estado] || f.estado }), h("td", { texto: f.notas || "" }),
          h("td", null, [h("button", { "class": "btn btn-sec btn-chico", type: "button", texto: "Quitar", onclick: function () { accion("borrar_fuente", { dominio: f.dominio }, "Fuente quitada.").then(cargarFuentes); } })])]));
      });
    });
  }
  $("formFuente").addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(e.target), o = {};
    fd.forEach(function (v, k) { o[k] = String(v).trim(); });
    accion("guardar_fuente", o, "Fuente guardada.").then(function (d) { if (d) { e.target.reset(); cargarFuentes(); } });
  });

  /* ---------- historial ---------- */
  function cargarHistorial() {
    var tb = vaciar($("tablaHist").tBodies[0]);
    if (!S.sesion.almacen) { tb.appendChild(h("tr", null, [h("td", { colspan: "6", texto: "El historial se guarda cuando la base de datos está conectada." })])); return; }
    pedir("historial").then(function (d) {
      if (!d.ok) return toast(d.error);
      if (!d.historial.length) tb.appendChild(h("tr", null, [h("td", { colspan: "6", texto: "Todavía no se analizó ningún enlace." })]));
      d.historial.forEach(function (r) {
        tb.appendChild(h("tr", null, [
          h("td", { texto: fecha(r.creado) }), h("td", { "class": "url", texto: r.url }), h("td", { texto: r.plataforma || "" }),
          h("td", null, [r.estado ? chipEstado(r.estado) : h("span", { texto: r.error || "Error" }), r.titulo ? h("div", { "class": "nota", texto: r.titulo }) : null]),
          h("td", { texto: r.usuario }),
          h("td", null, [h("button", { "class": "btn btn-sec btn-chico", type: "button", texto: "Analizar de nuevo", onclick: function () { irA("analizar"); $("url").value = r.url; analizar(r.url); } }), " ",
            h("button", { "class": "btn btn-txt", type: "button", texto: "Borrar", onclick: function () { accion("borrar_historial", { id: r.id }).then(cargarHistorial); } })])
        ]));
      });
    });
  }

  /* ---------- clave de servicio ---------- */
  $("claveForm").addEventListener("submit", function (e) {
    e.preventDefault();
    try { sessionStorage.setItem("zh_imp_clave", $("claveIn").value); } catch (er) {}
    $("claveIn").value = "";
    arrancar();
  });

  // Espera a zh_auth.js (si existe) solo para no pisar su redirección; el permiso lo decide el servidor.
  var A = window.ZH_AUTH;
  if (A && A.ready && A.ready.then) A.ready.then(arrancar, arrancar); else arrancar();
})();
