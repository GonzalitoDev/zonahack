/* ZonaHack Cine — portada, filtros, fichas y reproductor para películas de dominio público.
   Video y datos: Internet Archive (archive.org). Fichas en español: Wikidata y Wikipedia.
   Todo lo personal (seguir viendo, mi lista) queda en el navegador (localStorage). */
(function () {
  "use strict";

  var CAT = (window.ZH_CINE_CATALOGO || []).map(function (p, i) { p.rank = i; return p; });
  var POR_ID = {};
  CAT.forEach(function (p) { POR_ID[p.i] = p; });

  var GENEROS = [
    { k: "terror", n: "Terror" },
    { k: "policial", n: "Policial y cine negro" },
    { k: "comedia", n: "Comedia" },
    { k: "western", n: "Western" },
    { k: "scifi", n: "Ciencia ficción" },
    { k: "mudo", n: "Cine mudo" },
    { k: "accion", n: "Aventura y acción" },
    { k: "romance", n: "Romance" },
    { k: "drama", n: "Drama" },
    { k: "guerra", n: "Bélicas" },
    { k: "musical", n: "Musicales" },
    { k: "animacion", n: "Dibujos animados" }
  ];
  var NOMBRE_GENERO = {};
  GENEROS.forEach(function (g) { NOMBRE_GENERO[g.k] = g.n; });

  /* Destacadas con texto propio, para que la portada no dependa de una API */
  var DESTACADAS = [
    { i: "Night.Of.The.Living.Dead_1080p", txt: "Siete desconocidos se encierran en una casa de campo mientras afuera los muertos se levantan. George A. Romero inventó el zombi moderno con plata prestada y una cámara en blanco y negro." },
    { i: "his_girl_friday", txt: "Cary Grant y Rosalind Russell hablan más rápido que una ametralladora. Un editor de diario hace lo imposible para que su ex esposa no deje el oficio, y de paso no se case con otro." },
    { i: "Nosferatu_DVD_quality", txt: "El vampiro que hizo escuela, cien años antes de que existieran los efectos digitales. F. W. Murnau filmó sombras que todavía dan miedo." },
    { i: "The_General_Buster_Keaton", txt: "Buster Keaton persigue una locomotora robada en plena Guerra Civil y hace las acrobacias él mismo, sin dobles y sin cambiar la cara." },
    { i: "CarnivalofSouls", txt: "Una mujer sobrevive a un accidente y empieza a ver a un hombre pálido que la sigue a todas partes. Poca plata, un órgano de iglesia y una atmósfera que después copió medio Hollywood." },
    { i: "Detour", txt: "Un pianista hace dedo hasta Los Ángeles y en el camino todo sale mal. Cine negro filmado en menos de una semana que terminó siendo un clásico." },
    { i: "DasKabinettdesDoktorCaligariTheCabinetofDrCaligari", titulo: "El gabinete del doctor Caligari", txt: "Un hipnotizador de feria y un sonámbulo que sale a matar de noche. Decorados torcidos, sombras pintadas a mano y el arranque del expresionismo alemán." }
  ].filter(function (d) { return POR_ID[d.i]; });

  /* ---------- utilidades ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function lsGet(k, def) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* lleno o bloqueado */ }
  }
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function tiempo(seg) {
    seg = Math.max(0, Math.floor(seg || 0));
    var h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60), s = seg % 60;
    var mm = h ? String(m).padStart(2, "0") : String(m);
    return (h ? h + ":" : "") + mm + ":" + String(s).padStart(2, "0");
  }
  function duracionTxt(r) {
    if (!r) return "";
    var m = String(r).match(/^(\d+):(\d{1,2}):(\d{1,2})$/);
    if (m) { var min = (+m[1]) * 60 + (+m[2]); return min + " min"; }
    m = String(r).match(/^(\d{1,3}):(\d{2})$/);
    if (m && +m[1] > 20) return m[1] + " min";
    m = String(r).match(/(\d{2,3})\s*min/i);
    if (m) return m[1] + " min";
    return "";
  }
  function imgIA(id) { return "https://archive.org/services/img/" + encodeURIComponent(id); }
  function urlIA(id) { return "https://archive.org/details/" + encodeURIComponent(id); }
  function generosTxt(p) {
    return (p.g || []).filter(function (g) { return g !== "mudo"; }).slice(0, 2).map(function (g) { return NOMBRE_GENERO[g]; }).join(" · ");
  }
  function pedirJSON(url, ms) {
    var ctl = "AbortController" in window ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, ms || 12000) : 0;
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      clearTimeout(t);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }, function (e) { clearTimeout(t); throw e; });
  }
  var toastT = 0;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.add("ver");
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove("ver"); }, 2600);
  }

  /* ---------- datos guardados ---------- */
  var K_PROG = "zhcine_progreso", K_LISTA = "zhcine_lista";
  function progreso() { return lsGet(K_PROG, {}); }
  function guardarProgreso(id, t, d) {
    var p = progreso();
    if (!d || d < 60) return;
    if (t > d * 0.95 || d - t < 90) { delete p[id]; }
    else if (t > 15) { p[id] = { t: Math.floor(t), d: Math.floor(d), u: Date.now() }; }
    var ids = Object.keys(p).sort(function (a, b) { return p[b].u - p[a].u; });
    ids.slice(40).forEach(function (k) { delete p[k]; });
    lsSet(K_PROG, p);
  }
  function lista() { return lsGet(K_LISTA, []); }
  function enLista(id) { return lista().indexOf(id) >= 0; }
  function toggleLista(id) {
    var l = lista(), i = l.indexOf(id);
    if (i >= 0) l.splice(i, 1); else l.unshift(id);
    lsSet(K_LISTA, l);
    return i < 0;
  }

  /* ---------- tarjetas y carriles ---------- */
  function tarjeta(p, opts) {
    opts = opts || {};
    var b = el("button", "tarjeta" + (opts.ancha ? " ancha" : ""));
    b.type = "button";
    b.setAttribute("aria-label", p.t + ", " + p.y);
    var img = new Image();
    img.loading = "lazy";
    img.decoding = "async";
    img.alt = "";
    var guardado = p.ext ? null : lsGet(K_INFO + p.i, null);
    img.onerror = function () {
      if (!p.ext && img.src.indexOf("archive.org") < 0) { img.src = imgIA(p.i); return; }
      img.remove(); b.insertBefore(el("span", "sin-img", p.t), b.firstChild);
    };
    if (p.ext && !p.poster) b.appendChild(el("span", "sin-img", p.t));
    else {
      img.src = p.ext ? p.poster : (guardado && guardado.poster ? guardado.poster : imgIA(p.i));
      b.appendChild(img);
    }
    var pie = el("span", "tarjeta-pie");
    pie.appendChild(el("span", "tarjeta-t", p.t));
    var dato = String(p.y);
    if (opts.prog) dato += " · quedan " + Math.max(1, Math.round((opts.prog.d - opts.prog.t) / 60)) + " min";
    pie.appendChild(el("span", "tarjeta-y", dato));
    b.appendChild(pie);
    if (opts.prog) {
      b.classList.add("con-barra");
      var barra = el("span", "tarjeta-barra"), s = el("span");
      s.style.width = Math.min(100, (opts.prog.t / opts.prog.d) * 100).toFixed(1) + "%";
      barra.appendChild(s);
      b.appendChild(barra);
    }
    b.addEventListener("click", function () {
      if (opts.alClic) opts.alClic(p); else abrirFicha(p.i, opts.cola);
    });
    return b;
  }

  function carril(titulo, pelis, opts) {
    opts = opts || {};
    if (!pelis.length) return null;
    var sec = el("section", "carril" + (opts.ancha ? " carril-ancho" : ""));
    sec.setAttribute("aria-label", titulo);
    var cab = el("div", "carril-cab");
    cab.appendChild(el("h2", null, titulo));
    if (opts.verTodo) {
      var a = el("a", "ver-todo", "Ver todo");
      a.href = opts.verTodo;
      cab.appendChild(a);
    }
    var fl = el("div", "flechas");
    var izq = el("button", "flecha izq"), der = el("button", "flecha");
    izq.type = der.type = "button";
    izq.setAttribute("aria-label", "Anteriores");
    der.setAttribute("aria-label", "Siguientes");
    fl.appendChild(izq); fl.appendChild(der);
    cab.appendChild(fl);
    sec.appendChild(cab);
    var pista = el("div", "carril-pista");
    var cola = pelis.map(function (p) { return p.i; });
    pelis.forEach(function (p) {
      pista.appendChild(tarjeta(p, { ancha: opts.ancha, prog: opts.prog ? opts.prog[p.i] : null, cola: cola, alClic: opts.alClic }));
    });
    izq.onclick = function () { pista.scrollBy({ left: -pista.clientWidth * 0.85, behavior: "smooth" }); };
    der.onclick = function () { pista.scrollBy({ left: pista.clientWidth * 0.85, behavior: "smooth" }); };
    sec.appendChild(pista);
    return sec;
  }

  function rotarDelDia(arr, cuantos) {
    if (arr.length <= cuantos) return arr.slice();
    var dia = Math.floor(Date.now() / 86400000);
    var top = arr.slice(0, Math.min(arr.length, cuantos * 2));
    var ini = (dia * 7) % top.length;
    return top.slice(ini).concat(top.slice(0, ini)).slice(0, cuantos);
  }

  function pintarFilas() {
    var cont = $("filas");
    cont.textContent = "";
    var prog = progreso();
    var seguir = Object.keys(prog).filter(function (id) { return POR_ID[id]; })
      .sort(function (a, b) { return prog[b].u - prog[a].u; })
      .map(function (id) { return POR_ID[id]; });
    var nodos = [];
    nodos.push(carril("Seguir viendo", seguir, {
      ancha: true, prog: prog,
      alClic: function (p) { reproducir(p.i, { cola: seguir.map(function (x) { return x.i; }) }); }
    }));
    var ml = lista().map(function (id) { return POR_ID[id]; }).filter(Boolean);
    nodos.push(carril("Mi lista", ml, { verTodo: "#mi-lista" }));
    nodos.push(carril("Recién agregadas, con derechos comprobados", IMPORTADAS.slice(0, 30)));
    nodos.push(carril("Lo más visto en Internet Archive", CAT.slice(0, 24), { verTodo: "#explorar" }));
    GENEROS.forEach(function (g) {
      var pelis = CAT.filter(function (p) { return p.g.indexOf(g.k) >= 0; });
      nodos.push(carril(g.n, rotarDelDia(pelis, 20), { verTodo: "#explorar?g=" + g.k }));
    });
    var decadas = [["Los años 30", 1930, 1939], ["Los años 40", 1940, 1949], ["Los años 50", 1950, 1959]];
    decadas.forEach(function (d) {
      var pelis = CAT.filter(function (p) { return p.y >= d[1] && p.y <= d[2]; });
      nodos.push(carril(d[0], rotarDelDia(pelis, 20), { verTodo: "#explorar?desde=" + d[1] + "&hasta=" + d[2] }));
    });
    nodos.forEach(function (n) { if (n) cont.appendChild(n); });
  }

  /* ---------- hero ---------- */
  var heroIdx = 0, heroT = 0;
  function pintarPuntos() {
    var cont = $("heroPuntos");
    cont.textContent = "";
    DESTACADAS.forEach(function (d, i) {
      var b = el("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", POR_ID[d.i].t);
      b.setAttribute("aria-selected", i === heroIdx ? "true" : "false");
      b.onclick = function () { mostrarHero(i, true); };
      cont.appendChild(b);
    });
  }
  function mostrarHero(i, manual) {
    if (!DESTACADAS.length) return;
    heroIdx = (i + DESTACADAS.length) % DESTACADAS.length;
    var d = DESTACADAS[heroIdx], p = POR_ID[d.i];
    var hero = $("hero");
    hero.classList.remove("hero-entra");
    void hero.offsetWidth;
    hero.classList.add("hero-entra");
    $("heroDato").textContent = [p.y, duracionTxt(p.r), generosTxt(p)].filter(Boolean).join("  ·  ");
    $("heroTitulo").textContent = d.titulo || p.t;
    $("heroSinopsis").textContent = d.txt;
    var ponerImg = function (u) {
      $("heroPoster").style.backgroundImage = "url(\"" + u + "\")";
      $("heroFondo").style.backgroundImage = "url(\"" + u + "\")";
    };
    ponerImg(imgIA(p.i));
    infoExtra(p).then(function (inf) {
      if (DESTACADAS[heroIdx].i === p.i && inf && inf.poster) ponerImg(inf.poster);
    });
    $("heroVer").onclick = function () { reproducir(p.i, { cola: DESTACADAS.map(function (x) { return x.i; }) }); };
    $("heroFicha").onclick = function () { abrirFicha(p.i); };
    pintarPuntos();
    clearTimeout(heroT);
    heroT = setTimeout(function () { mostrarHero(heroIdx + 1); }, manual ? 14000 : 9000);
  }

  /* ---------- Wikidata / Wikipedia: título en español, póster y sinopsis ---------- */
  var K_INFO = "zhcine_info_";
  var enCurso = {};
  function tituloBusqueda(t) {
    var m = t.match(/\(([^)]+)\)/);
    var base = t.replace(/\([^)]*\)?/g, "").replace(/["“”]/g, "").replace(/^Charlie Chaplin'?s\s*/i, "").trim();
    return { base: base, alt: m ? m[1].trim() : "" };
  }
  function anioClaim(ent) {
    var c = ent.claims && ent.claims.P577;
    if (!c) return null;
    for (var i = 0; i < c.length; i++) {
      var v = c[i].mainsnak && c[i].mainsnak.datavalue && c[i].mainsnak.datavalue.value;
      if (v && v.time) return parseInt(v.time.slice(1, 5), 10);
    }
    return null;
  }
  function esPelicula(ent) {
    var c = (ent.claims && ent.claims.P31) || [];
    var films = { Q11424: 1, Q24862: 1, Q506240: 1, Q226730: 1, Q20667187: 1, Q17123180: 1, Q1054574: 1 };
    return c.some(function (x) { var v = x.mainsnak && x.mainsnak.datavalue; return v && films[v.value.id]; });
  }
  function archivoCommons(ent, prop) {
    var c = ent.claims && ent.claims[prop];
    var v = c && c[0] && c[0].mainsnak && c[0].mainsnak.datavalue;
    return v ? v.value : null;
  }
  function infoExtra(p) {
    var cache = lsGet(K_INFO + p.i, null);
    if (cache && cache.v === 2) return Promise.resolve(cache);
    if (enCurso[p.i]) return enCurso[p.i];
    var q = tituloBusqueda(p.t);
    var W = "https://www.wikidata.org/w/api.php?format=json&origin=*&";
    var buscar = function (txt) {
      return pedirJSON(W + "action=wbsearchentities&type=item&limit=7&language=en&uselang=es&search=" + encodeURIComponent(txt), 8000)
        .then(function (r) { return (r.search || []).map(function (s) { return s.id; }); });
    };
    var prom = buscar(q.base).then(function (ids) {
      if (!ids.length && q.alt) return buscar(q.alt);
      return ids;
    }).then(function (ids) {
      if (!ids.length) return null;
      return pedirJSON(W + "action=wbgetentities&props=claims|sitelinks|labels&languages=es|en&sitefilter=eswiki|enwiki&ids=" + ids.join("|"), 9000)
        .then(function (r) {
          var ents = ids.map(function (id) { return r.entities && r.entities[id]; }).filter(Boolean);
          var elegido = null;
          ents.some(function (e) {
            if (!esPelicula(e)) return false;
            var a = anioClaim(e);
            if (a && Math.abs(a - p.y) <= 2) { elegido = e; return true; }
            return false;
          });
          return elegido;
        });
    }).then(function (ent) {
      var info = { v: 2 };
      if (!ent) return info;
      info.qid = ent.id;
      if (ent.labels && ent.labels.es) info.es = ent.labels.es.value;
      var pos = archivoCommons(ent, "P3383") || archivoCommons(ent, "P18");
      if (pos) info.poster = "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(pos) + "?width=500";
      var dir = ent.claims && ent.claims.P57;
      if (dir && dir[0] && dir[0].mainsnak.datavalue) info.dirId = dir[0].mainsnak.datavalue.value.id;
      var es = ent.sitelinks && ent.sitelinks.eswiki;
      if (!es) return info;
      info.wiki = "https://es.wikipedia.org/wiki/" + encodeURIComponent(es.title.replace(/ /g, "_"));
      return pedirJSON("https://es.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(es.title.replace(/ /g, "_")), 8000)
        .then(function (s) {
          if (s && s.extract) info.sinopsis = s.extract;
          if (!info.poster && s && s.thumbnail && s.thumbnail.source) info.poster = s.thumbnail.source;
          return info;
        }, function () { return info; });
    }).then(function (info) {
      if (info && info.dirId) {
        return pedirJSON(W + "action=wbgetentities&props=labels&languages=es|en&ids=" + info.dirId, 6000).then(function (r) {
          var e = r.entities && r.entities[info.dirId];
          var l = e && e.labels && (e.labels.es || e.labels.en);
          if (l) info.director = l.value;
          return info;
        }, function () { return info; });
      }
      return info;
    }).then(function (info) {
      lsSet(K_INFO + p.i, info);
      delete enCurso[p.i];
      return info;
    }, function () {
      delete enCurso[p.i];
      return null; /* sin red o API caída: la ficha sigue con lo que hay */
    });
    enCurso[p.i] = prom;
    return prom;
  }

  /* ---------- descripción de Internet Archive, cuando Wikipedia no tiene nada ---------- */
  var K_DESC = "zhcine_desc_";
  function descripcionIA(p) {
    var c = lsGet(K_DESC + p.i, null);
    if (c) return Promise.resolve(c.d || "");
    return pedirJSON("https://archive.org/metadata/" + encodeURIComponent(p.i) + "/metadata/description", 8000).then(function (r) {
      var d = r && r.result;
      if (Array.isArray(d)) d = d.join(" ");
      var tmp = document.createElement("div");
      tmp.innerHTML = String(d || "").replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ");
      d = (tmp.textContent || "").replace(/\s+/g, " ").trim();
      if (d.length > 420) d = d.slice(0, 417).replace(/\s+\S*$/, "") + "…";
      lsSet(K_DESC + p.i, { d: d });
      return d;
    }, function () { return ""; });
  }

  /* ---------- tráiler (también desde Internet Archive) ---------- */
  var K_TRAILER = "zhcine_trailer_";
  function buscarTrailer(p) {
    var c = lsGet(K_TRAILER + p.i, null);
    if (c) return Promise.resolve(c.id || null);
    var base = tituloBusqueda(p.t).base.replace(/[:"]/g, " ").trim();
    var q = 'title:("' + base + '") AND title:(trailer) AND mediatype:movies';
    var url = "https://archive.org/advancedsearch.php?fl[]=identifier&fl[]=title&fl[]=year&rows=5&output=json&q=" + encodeURIComponent(q);
    return pedirJSON(url, 9000).then(function (r) {
      var docs = (r.response && r.response.docs) || [];
      var nb = norm(base), hit = null;
      docs.some(function (d) {
        var t = norm(d.title);
        if (t.indexOf(nb) >= 0 && /trailer/.test(t)) { hit = d.identifier; return true; }
        return false;
      });
      lsSet(K_TRAILER + p.i, { id: hit });
      return hit;
    }, function () { return null; });
  }

  /* ---------- ficha ---------- */
  var fichaActual = null, fichaCola = null, focoAntes = null;
  function abrirFicha(id, cola, sinHash) {
    var p = POR_ID[id];
    if (!p) return;
    if (p.ext) return abrirFichaImportada(p, cola, sinHash);
    fichaActual = p;
    fichaCola = cola || null;
    if ($("ficha").hidden) focoAntes = document.activeElement;
    $("fichaFondo").hidden = false;
    $("ficha").hidden = false;
    document.body.style.overflow = "hidden";
    $("ficha").scrollTop = 0;
    $("fichaDato").textContent = [p.y, duracionTxt(p.r), generosTxt(p)].filter(Boolean).join("  ·  ");
    $("fichaTitulo").textContent = p.t;
    $("fichaOrig").textContent = "";
    $("fichaPoster").style.backgroundImage = "url(\"" + imgIA(p.i) + "\")";
    var sin = $("fichaSinopsis");
    var dest = DESTACADAS.filter(function (d) { return d.i === p.i; })[0];
    sin.textContent = dest ? dest.txt : "Buscando la sinopsis en español…";
    sin.classList.toggle("cargando", !dest);
    $("fichaFuente").textContent = "";
    pintarDatos(p, null);
    pintarBotonVer(p);
    pintarBotonLista(p);
    var bt = $("fichaTrailer");
    bt.hidden = true;
    buscarTrailer(p).then(function (tid) {
      if (fichaActual !== p || !tid) return;
      bt.hidden = false;
      bt.onclick = function () { reproducir(tid, { trailer: true, titulo: "Tráiler: " + p.t }); };
    });
    pintarSimilares(p);
    infoExtra(p).then(function (inf) {
      if (fichaActual !== p) return;
      inf = inf || {};
      if (inf.poster) {
        var prueba = new Image();
        prueba.onload = function () { if (fichaActual === p) $("fichaPoster").style.backgroundImage = "url(\"" + inf.poster + "\")"; };
        prueba.src = inf.poster;
      }
      if (inf.es && norm(inf.es) !== norm(p.t)) {
        $("fichaTitulo").textContent = inf.es;
        $("fichaOrig").textContent = "Título original: " + p.t;
      }
      var fuente = $("fichaFuente");
      fuente.textContent = "";
      if (inf.sinopsis && !dest) {
        sin.textContent = inf.sinopsis;
        fuente.appendChild(document.createTextNode("Sinopsis de "));
        var a = el("a", null, "Wikipedia");
        a.href = inf.wiki; a.target = "_blank"; a.rel = "noopener";
        fuente.appendChild(a);
      } else if (!dest) {
        descripcionIA(p).then(function (d) {
          if (fichaActual !== p) return;
          sin.textContent = d || "Internet Archive no tiene una descripción para esta película.";
          if (d) fuente.textContent = "Descripción de Internet Archive, en inglés.";
        });
      }
      sin.classList.remove("cargando");
      pintarDatos(p, inf);
    });
    if (!sinHash) history.replaceState(null, "", "#peli/" + encodeURIComponent(p.i));
    $("fichaCerrar").focus();
  }
  function pintarDatos(p, inf) {
    var dl = $("fichaDatos");
    dl.textContent = "";
    var fila = function (k, v) {
      if (!v) return;
      dl.appendChild(el("dt", null, k));
      var dd = el("dd");
      if (v.nodeType) dd.appendChild(v); else dd.textContent = v;
      dl.appendChild(dd);
    };
    fila("Año", String(p.y));
    fila("Duración", duracionTxt(p.r));
    fila("Dirección", inf && inf.director);
    fila("Género", (p.g || []).map(function (g) { return NOMBRE_GENERO[g]; }).join(", "));
    fila("Licencia", "Dominio público, según Internet Archive");
    var a = el("a", null, "archive.org/details/" + p.i);
    a.href = urlIA(p.i); a.target = "_blank"; a.rel = "noopener";
    fila("Fuente", a);
  }
  function pintarBotonVer(p) {
    var pr = progreso()[p.i];
    var b = $("fichaVer"), barra = $("fichaProgreso");
    if (pr) {
      b.textContent = "Seguir desde " + tiempo(pr.t);
      barra.hidden = false;
      barra.firstElementChild.style.width = Math.min(100, pr.t / pr.d * 100).toFixed(1) + "%";
    } else {
      b.textContent = "Ver ahora";
      barra.hidden = true;
    }
    b.onclick = function () { reproducir(p.i, { cola: fichaCola }); };
  }
  function pintarBotonLista(p) {
    var b = $("fichaLista"), si = enLista(p.i);
    b.textContent = si ? "Está en tu lista" : "Guardar en mi lista";
    b.classList.toggle("activo", si);
    b.setAttribute("aria-pressed", si ? "true" : "false");
    b.onclick = function () {
      var ahora = toggleLista(p.i);
      pintarBotonLista(p);
      toast(ahora ? "Guardada en tu lista" : "La sacaste de tu lista");
      pintarFilas();
      if (vistaActual === "milista") pintarMiLista();
    };
  }
  function pintarSimilares(p) {
    var g = (p.g || []).filter(function (x) { return x !== "mudo"; })[0] || p.g[0];
    var pelis = CAT.filter(function (x) {
      return x.i !== p.i && (g ? x.g.indexOf(g) >= 0 : true) && Math.abs(x.y - p.y) <= 15;
    }).slice(0, 14);
    var cont = $("fichaSimilares");
    cont.textContent = "";
    var cola = pelis.map(function (x) { return x.i; });
    pelis.forEach(function (x) {
      cont.appendChild(tarjeta(x, { cola: cola }));
    });
    cont.parentNode.hidden = !pelis.length;
  }
  function cerrarFicha(sinHash) {
    if ($("ficha").hidden) return;
    $("ficha").hidden = true;
    $("fichaFondo").hidden = true;
    document.body.style.overflow = "";
    fichaActual = null;
    if (!sinHash && /^#peli\//.test(location.hash)) history.replaceState(null, "", vistaHash());
    if (focoAntes && document.contains(focoAntes)) focoAntes.focus();
  }

  /* ---------- reproductor ---------- */
  var V = $("video");
  var rep = { id: null, trailer: false, cola: null, guardarT: 0, quietoT: 0, sigT: 0, avisoT: 0, cargaN: 0 };
  var K_ARCH = "zhcine_mp4_";
  var PRIORIDAD = ["h.264", "h.264 IA", "MPEG4", "512Kb MPEG4", "h.264 HD"];

  function archivoVideo(id) {
    var c = lsGet(K_ARCH + id, null);
    if (c && c.n) return Promise.resolve(c.n);
    return pedirJSON("https://archive.org/metadata/" + encodeURIComponent(id) + "/files", 15000).then(function (r) {
      var files = r.result || r.files || [];
      var mp4 = files.filter(function (f) { return /\.mp4$/i.test(f.name || ""); });
      if (!mp4.length) return null;
      mp4.sort(function (a, b) {
        var pa = PRIORIDAD.indexOf(a.format), pb = PRIORIDAD.indexOf(b.format);
        pa = pa < 0 ? 99 : pa; pb = pb < 0 ? 99 : pb;
        if (pa !== pb) return pa - pb;
        return (+b.size || 0) - (+a.size || 0);
      });
      var n = mp4[0].name;
      lsSet(K_ARCH + id, { n: n });
      return n;
    });
  }
  function urlArchivo(id, nombre) {
    return "https://archive.org/download/" + encodeURIComponent(id) + "/" + nombre.split("/").map(encodeURIComponent).join("/");
  }
  function estado(html) {
    var e = $("repEstado");
    if (!html) { e.hidden = true; e.textContent = ""; return; }
    e.hidden = false;
    e.textContent = "";
    html.forEach(function (n) { e.appendChild(n); });
  }
  function aviso(txt, btn, fn, ms) {
    var a = $("repAviso");
    $("repAvisoTxt").textContent = txt;
    var b = $("repAvisoBtn");
    b.hidden = !btn;
    b.textContent = btn || "";
    b.onclick = function () { a.hidden = true; if (fn) fn(); };
    a.hidden = false;
    clearTimeout(rep.avisoT);
    rep.avisoT = setTimeout(function () { a.hidden = true; }, ms || 6000);
  }

  function reproducir(id, opts) {
    opts = opts || {};
    var p = POR_ID[id];
    var titulo = opts.titulo || (p ? p.t : "");
    cancelarSiguiente();
    guardarAhora();
    rep.id = id;
    rep.trailer = !!opts.trailer;
    rep.cola = opts.cola || rep.cola;
    rep.volverFicha = opts.trailer ? (fichaActual && fichaActual.i) : null;
    var n = ++rep.cargaN;
    var R = $("reproductor");
    R.hidden = false;
    document.body.style.overflow = "hidden";
    $("repTitulo").textContent = titulo;
    $("repAviso").hidden = true;
    V.pause();
    V.removeAttribute("src");
    V.load();
    estado([el("p", null, "Pidiendo el video a Internet Archive…")]);
    despertar();
    if (p && p.ext) {
      reproducirImportada(p, n, opts);
      if (!opts.sinFoco) $("repCerrar").focus();
      return;
    }
    archivoVideo(id).then(function (nombre) {
      if (n !== rep.cargaN) return;
      if (!nombre) throw new Error("sin mp4");
      V.src = urlArchivo(id, nombre);
      var pr = !rep.trailer && !opts.desdeCero ? progreso()[id] : null;
      V.addEventListener("loadedmetadata", function alCargar() {
        V.removeEventListener("loadedmetadata", alCargar);
        if (n !== rep.cargaN) return;
        estado(null);
        if (pr && pr.t > 15 && V.duration && pr.t < V.duration - 60) {
          V.currentTime = pr.t;
          aviso("Seguís desde " + tiempo(pr.t), "Empezar de cero", function () { V.currentTime = 0; V.play(); });
        }
      });
      var pl = V.play();
      if (pl && pl.catch) pl.catch(function () { /* el navegador pide un toque para arrancar */ });
    }).catch(function () {
      if (n !== rep.cargaN) return;
      errorVideo();
    });
    if (!opts.sinFoco) $("repCerrar").focus();
  }
  function errorVideo() {
    var pe = POR_ID[rep.id];
    var a = el("a", "btn btn-sec", pe && pe.ext ? "Abrir en " + (pe.fuente || "la fuente") : "Abrir en archive.org");
    a.href = pe && pe.ext ? (pe.orig || "/cine") : urlIA(rep.id); a.target = "_blank"; a.rel = "noopener";
    var p1 = el("p"); p1.appendChild(el("b", null, "Este video no arrancó."));
    estado([p1, el("p", null, "Internet Archive a veces tarda o está caído. Probá de nuevo en un rato o miralo directo allá."), a]);
  }
  V.addEventListener("error", function () { if (rep.id && V.getAttribute("src")) errorVideo(); });
  V.addEventListener("waiting", function () { if (!V.currentTime) estado([el("p", null, "Cargando…")]); });
  V.addEventListener("playing", function () { estado(null); quietoLuego(); });
  V.addEventListener("pause", function () { guardarAhora(); despertar(); });
  V.addEventListener("timeupdate", function () {
    if (rep.trailer || !rep.id) return;
    var ahora = Date.now();
    if (ahora - rep.guardarT > 5000) { rep.guardarT = ahora; guardarProgreso(rep.id, V.currentTime, V.duration); }
  });
  V.addEventListener("ended", function () {
    if (rep.trailer) {
      var vuelta = rep.volverFicha;
      cerrarReproductor();
      if (vuelta) abrirFicha(vuelta);
      return;
    }
    guardarProgreso(rep.id, V.duration, V.duration);
    proponerSiguiente();
  });
  function guardarAhora() {
    if (rep.id && !rep.trailer && V.duration && V.currentTime) guardarProgreso(rep.id, V.currentTime, V.duration);
  }

  function siguienteId() {
    var cola = rep.cola || [];
    var i = cola.indexOf(rep.id);
    if (i >= 0 && i < cola.length - 1) return cola[i + 1];
    var p = POR_ID[rep.id];
    if (!p) return null;
    var g = (p.g || [])[0];
    var cand = CAT.filter(function (x) { return x.i !== p.i && (!g || x.g.indexOf(g) >= 0) && !progreso()[x.i]; });
    return cand.length ? cand[0].i : null;
  }
  function proponerSiguiente() {
    var sig = siguienteId();
    if (!sig || !POR_ID[sig]) return;
    var caja = $("repSiguiente"), n = 8;
    $("repSigTitulo").textContent = POR_ID[sig].t;
    $("repSigCuenta").textContent = n;
    caja.hidden = false;
    despertar();
    $("repSigYa").onclick = function () { cancelarSiguiente(); reproducir(sig, { sinFoco: true }); };
    $("repSigCancelar").onclick = cancelarSiguiente;
    $("repSigYa").focus();
    rep.sigT = setInterval(function () {
      n -= 1;
      $("repSigCuenta").textContent = n;
      if (n <= 0) { cancelarSiguiente(); reproducir(sig, { sinFoco: true }); }
    }, 1000);
  }
  function cancelarSiguiente() {
    clearInterval(rep.sigT);
    rep.sigT = 0;
    $("repSiguiente").hidden = true;
  }
  function siguienteManual() {
    var sig = siguienteId();
    if (sig) { cancelarSiguiente(); reproducir(sig, { sinFoco: true }); }
    else toast("No hay otra película en esta lista");
  }

  function pantallaCompleta() {
    var R = $("reproductor");
    var activo = document.fullscreenElement || document.webkitFullscreenElement;
    if (activo) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (R.requestFullscreen) R.requestFullscreen().catch(function () {});
    else if (V.webkitEnterFullscreen) V.webkitEnterFullscreen();
  }
  function cerrarReproductor() {
    if ($("reproductor").hidden) return;
    guardarAhora();
    cancelarSiguiente();
    clearTimeout(rep.quietoT);
    clearTimeout(rep.avisoT);
    rep.cargaN++;
    var activo = document.fullscreenElement || document.webkitFullscreenElement;
    if (activo) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} }
    V.pause();
    V.removeAttribute("src");
    V.load();
    var M = $("repMarco");
    if (M) { M.removeAttribute("src"); M.hidden = true; }
    V.hidden = false;
    $("reproductor").classList.remove("con-marco");
    $("reproductor").hidden = true;
    $("reproductor").classList.remove("quieto");
    estado(null);
    $("repAviso").hidden = true;
    rep.id = null;
    if ($("ficha").hidden) document.body.style.overflow = "";
    pintarFilas();
    if (fichaActual) { pintarBotonVer(fichaActual); }
  }
  function despertar() {
    $("reproductor").classList.remove("quieto");
    quietoLuego();
  }
  function quietoLuego() {
    clearTimeout(rep.quietoT);
    rep.quietoT = setTimeout(function () {
      if (!V.paused && $("repSiguiente").hidden) $("reproductor").classList.add("quieto");
    }, 2600);
  }
  ["mousemove", "touchstart", "keydown"].forEach(function (ev) {
    $("reproductor").addEventListener(ev, despertar, { passive: true });
  });
  $("repCerrar").onclick = cerrarReproductor;

  /* ---------- buscador ---------- */
  var qEl = $("q"), sugEl = $("sugerencias"), sugSel = -1, sugItems = [];
  function buscarEnCatalogo(q) {
    var n = norm(q);
    if (!n) return [];
    var palabras = n.split(" ");
    var anio = (n.match(/\b(18|19)\d{2}\b/) || [])[0];
    var dec = (n.match(/\b(?:anos?\s*)?(\d0)s?\b/) || [])[1];
    return CAT.map(function (p) {
      var cache = lsGet(K_INFO + p.i, null);
      var txt = norm(p.t + " " + (cache && cache.es ? cache.es : ""));
      var score = 0;
      if (anio && String(p.y) === anio) score += 3;
      var ok = palabras.every(function (w) {
        if (w === anio) return true;
        if (dec && (w === dec || w === dec + "s" || /^anos?$/.test(w))) return true;
        return txt.indexOf(w) >= 0;
      });
      if (!ok) return null;
      if (txt.indexOf(n) === 0) score += 5;
      else if (txt.indexOf(n) > 0) score += 2;
      if (dec && Math.floor((p.y % 100) / 10) * 10 === +dec) score += 1;
      return { p: p, s: score - p.rank / 1000 };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.p; });
  }
  function pintarSugerencias() {
    var q = qEl.value.trim();
    sugEl.textContent = "";
    sugSel = -1;
    if (q.length < 2) { sugEl.hidden = true; return; }
    var res = buscarEnCatalogo(q);
    sugItems = res.slice(0, 6);
    if (!res.length) {
      sugEl.appendChild(el("div", "sug-nada", "No hay nada con \"" + q + "\" en el catálogo."));
    }
    sugItems.forEach(function (p, i) {
      var b = el("button", "sug");
      b.type = "button";
      b.setAttribute("role", "option");
      b.id = "sug" + i;
      var im = new Image(); im.alt = ""; im.loading = "lazy"; im.src = imgIA(p.i);
      im.onerror = function () { im.style.visibility = "hidden"; };
      b.appendChild(im);
      var tx = el("span");
      tx.appendChild(el("span", "sug-t", p.t));
      tx.appendChild(el("span", "sug-y", " " + p.y));
      b.appendChild(tx);
      b.onmousedown = function (e) { e.preventDefault(); };
      b.onclick = function () { cerrarSugerencias(); abrirFicha(p.i, sugItems.map(function (x) { return x.i; })); };
      sugEl.appendChild(b);
    });
    if (res.length > 6) {
      var todo = el("button", "sug-todo", "Ver los " + res.length + " resultados");
      todo.type = "button";
      todo.onmousedown = function (e) { e.preventDefault(); };
      todo.onclick = function () { irAExplorarConBusqueda(); };
      sugEl.appendChild(todo);
    }
    sugEl.hidden = false;
  }
  function cerrarSugerencias() { sugEl.hidden = true; sugSel = -1; }
  function irAExplorarConBusqueda() {
    cerrarSugerencias();
    filtro.q = qEl.value.trim();
    filtro.g = "";
    location.hash = hashExplorar();
  }
  qEl.addEventListener("input", pintarSugerencias);
  qEl.addEventListener("focus", function () { if (qEl.value.trim().length >= 2) pintarSugerencias(); });
  qEl.addEventListener("blur", function () { setTimeout(cerrarSugerencias, 120); });
  qEl.addEventListener("keydown", function (e) {
    var bs = sugEl.querySelectorAll(".sug");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!bs.length) return;
      e.preventDefault();
      sugSel = (sugSel + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length;
      bs.forEach(function (b, i) { b.setAttribute("aria-selected", i === sugSel ? "true" : "false"); });
      qEl.setAttribute("aria-activedescendant", "sug" + sugSel);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (sugSel >= 0 && bs[sugSel]) bs[sugSel].click();
      else if (qEl.value.trim()) irAExplorarConBusqueda();
    } else if (e.key === "Escape") {
      cerrarSugerencias();
      qEl.blur();
    }
  });

  /* ---------- explorar ---------- */
  var filtro = { g: "", desde: 0, hasta: 0, orden: "vistas", q: "" };
  var paginaN = 48, mostrados = 0, resultado = [];
  var ANIOS = CAT.map(function (p) { return p.y; });
  var MIN_A = Math.floor(Math.min.apply(null, ANIOS) / 10) * 10, MAX_A = Math.max.apply(null, ANIOS);

  function hashExplorar() {
    var ps = [];
    if (filtro.g) ps.push("g=" + filtro.g);
    if (filtro.desde) ps.push("desde=" + filtro.desde);
    if (filtro.hasta) ps.push("hasta=" + filtro.hasta);
    if (filtro.orden !== "vistas") ps.push("orden=" + filtro.orden);
    if (filtro.q) ps.push("q=" + encodeURIComponent(filtro.q));
    return "#explorar" + (ps.length ? "?" + ps.join("&") : "");
  }
  function leerFiltro(qs) {
    var f = { g: "", desde: 0, hasta: 0, orden: "vistas", q: "" };
    (qs || "").split("&").forEach(function (kv) {
      var p = kv.split("="), k = p[0], v = decodeURIComponent(p[1] || "");
      if (k === "g" && NOMBRE_GENERO[v]) f.g = v;
      if (k === "desde") f.desde = parseInt(v, 10) || 0;
      if (k === "hasta") f.hasta = parseInt(v, 10) || 0;
      if (k === "orden" && /^(vistas|nuevas|viejas|az)$/.test(v)) f.orden = v;
      if (k === "q") f.q = v.slice(0, 80);
    });
    return f;
  }
  function armarFiltros() {
    var chips = $("chipsGenero");
    var todas = el("button", "chip", "Todas");
    todas.type = "button";
    todas.dataset.g = "";
    chips.appendChild(todas);
    GENEROS.forEach(function (g) {
      var b = el("button", "chip", g.n);
      b.type = "button";
      b.dataset.g = g.k;
      chips.appendChild(b);
    });
    chips.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      filtro.g = b.dataset.g;
      aplicarFiltro();
    });
    var desde = $("fDesde"), hasta = $("fHasta");
    desde.appendChild(new Option("Siempre", "0"));
    hasta.appendChild(new Option("Hoy", "0"));
    for (var a = MIN_A; a <= MAX_A; a += 10) {
      desde.appendChild(new Option(String(a), String(a)));
      hasta.appendChild(new Option(String(Math.min(a + 9, MAX_A)), String(Math.min(a + 9, MAX_A))));
    }
    desde.onchange = function () { filtro.desde = +desde.value; aplicarFiltro(); };
    hasta.onchange = function () { filtro.hasta = +hasta.value; aplicarFiltro(); };
    $("fOrden").onchange = function () { filtro.orden = $("fOrden").value; aplicarFiltro(); };
    $("fLimpiar").onclick = function () { filtro = { g: "", desde: 0, hasta: 0, orden: "vistas", q: "" }; qEl.value = ""; aplicarFiltro(); };
    $("verMas").onclick = function () { pintarGrilla(false); };
  }
  function aplicarFiltro() {
    history.replaceState(null, "", hashExplorar());
    pintarExplorar();
  }
  function opcionCercana(sel, v) {
    var mejor = "0";
    Array.prototype.forEach.call(sel.options, function (o) { if (+o.value && Math.abs(+o.value - v) < 10 && mejor === "0") mejor = o.value; });
    return mejor;
  }
  function pintarExplorar() {
    Array.prototype.forEach.call($("chipsGenero").children, function (b) {
      b.setAttribute("aria-pressed", b.dataset.g === filtro.g ? "true" : "false");
    });
    $("fDesde").value = filtro.desde ? opcionCercana($("fDesde"), filtro.desde) : "0";
    $("fHasta").value = filtro.hasta ? opcionCercana($("fHasta"), filtro.hasta) : "0";
    $("fOrden").value = filtro.orden;
    var base = filtro.q ? buscarEnCatalogo(filtro.q) : CAT.slice();
    resultado = base.filter(function (p) {
      if (filtro.g && p.g.indexOf(filtro.g) < 0) return false;
      if (filtro.desde && p.y < filtro.desde) return false;
      if (filtro.hasta && p.y > filtro.hasta) return false;
      return true;
    });
    if (!filtro.q || filtro.orden !== "vistas") {
      var ord = {
        vistas: function (a, b) { return a.rank - b.rank; },
        nuevas: function (a, b) { return b.y - a.y || a.rank - b.rank; },
        viejas: function (a, b) { return a.y - b.y || a.rank - b.rank; },
        az: function (a, b) { return a.t.localeCompare(b.t, "es"); }
      }[filtro.orden];
      resultado.sort(ord);
    }
    var partes = [];
    if (filtro.q) partes.push("\"" + filtro.q + "\"");
    if (filtro.g) partes.push(NOMBRE_GENERO[filtro.g].toLowerCase());
    $("cuenta").textContent = resultado.length + (resultado.length === 1 ? " película" : " películas") + (partes.length ? " · " + partes.join(" · ") : "");
    pintarGrilla(true);
  }
  function pintarGrilla(reset) {
    var g = $("grilla");
    if (reset) { g.textContent = ""; mostrados = 0; }
    var cola = resultado.map(function (p) { return p.i; });
    resultado.slice(mostrados, mostrados + paginaN).forEach(function (p) {
      g.appendChild(tarjeta(p, { cola: cola }));
    });
    mostrados = Math.min(resultado.length, mostrados + paginaN);
    $("verMas").hidden = mostrados >= resultado.length;
    if (reset && !resultado.length) {
      g.appendChild(el("p", "vacio", "Con esos filtros no queda ninguna. Probá con otra década o sacá el género."));
    }
  }

  function pintarMiLista() {
    var ml = lista().map(function (id) { return POR_ID[id]; }).filter(Boolean);
    var g = $("grillaLista");
    g.textContent = "";
    $("listaVacia").hidden = ml.length > 0;
    var cola = ml.map(function (p) { return p.i; });
    ml.forEach(function (p) { g.appendChild(tarjeta(p, { cola: cola })); });
  }

  /* ---------- navegación por hash ---------- */
  var vistaActual = "inicio", ultimoHashVista = "#inicio";
  function vistaHash() { return ultimoHashVista; }
  function mostrarVista(v) {
    vistaActual = v;
    ["inicio", "explorar", "milista"].forEach(function (k) { $("vista-" + k).hidden = k !== v; });
    document.querySelectorAll(".nav a").forEach(function (a) {
      if (a.dataset.vista === v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }
  function ruta() {
    var h = location.hash || "#inicio";
    if (/^#peli\//.test(h)) {
      var id = decodeURIComponent(h.slice(6));
      if (POR_ID[id]) { abrirFicha(id, null, true); return; }
      h = "#inicio";
    }
    cerrarFicha(true);
    var partes = h.slice(1).split("?");
    var v = partes[0];
    if (v === "explorar") {
      filtro = leerFiltro(partes[1]);
      qEl.value = filtro.q;
      mostrarVista("explorar");
      pintarExplorar();
      ultimoHashVista = h;
      window.scrollTo(0, 0);
    } else if (v === "mi-lista") {
      mostrarVista("milista");
      pintarMiLista();
      ultimoHashVista = h;
      window.scrollTo(0, 0);
    } else {
      mostrarVista("inicio");
      ultimoHashVista = "#inicio";
    }
  }
  window.addEventListener("hashchange", ruta);

  /* ---------- teclado ---------- */
  document.addEventListener("keydown", function (e) {
    var enCampo = /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || "");
    if (!$("reproductor").hidden) {
      if (enCampo) return;
      var k = e.key.toLowerCase();
      if (k === " " || k === "k") { e.preventDefault(); if (V.paused) V.play(); else V.pause(); }
      else if (k === "j") { V.currentTime = Math.max(0, V.currentTime - 10); }
      else if (k === "l") { V.currentTime = Math.min(V.duration || 0, V.currentTime + 10); }
      else if (k === "arrowleft") { e.preventDefault(); V.currentTime = Math.max(0, V.currentTime - 5); }
      else if (k === "arrowright") { e.preventDefault(); V.currentTime = Math.min(V.duration || 0, V.currentTime + 5); }
      else if (k === "f") { pantallaCompleta(); }
      else if (k === "m") { V.muted = !V.muted; toast(V.muted ? "Sin sonido" : "Con sonido"); }
      else if (k === "n" && !rep.trailer) { siguienteManual(); }
      else if (k === "escape" && !(document.fullscreenElement || document.webkitFullscreenElement)) { cerrarReproductor(); }
      return;
    }
    if (!$("ficha").hidden) {
      if (e.key === "Escape") cerrarFicha();
      if (e.key === "Tab") atraparFoco(e, $("ficha"));
      return;
    }
    if (e.key === "/" && !enCampo) { e.preventDefault(); qEl.focus(); qEl.select(); }
  });
  function atraparFoco(e, cont) {
    var f = cont.querySelectorAll("button:not([hidden]),a[href]");
    f = Array.prototype.filter.call(f, function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    var pri = f[0], ult = f[f.length - 1];
    if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
    else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
  }
  $("fichaCerrar").onclick = function () { cerrarFicha(); };
  $("fichaFondo").onclick = function () { cerrarFicha(); };
  window.addEventListener("pagehide", guardarAhora);


  /* ---------- películas agregadas con el importador ----------
     Vienen de /api/importador?accion=catalogo, que solo devuelve lo VERIFICADO.
     El reproductor (si lo hay) es el oficial de la plataforma y lo arma el servidor. */
  var IMPORTADAS = [];
  var CLAVE_GENERO = [
    [/terror|horror|miedo/i, "terror"], [/polic|negro|noir|crimen|suspenso|thriller/i, "policial"], [/comedia|comedy/i, "comedia"],
    [/western|oeste/i, "western"], [/ciencia ficci|sci-?fi|science fiction/i, "scifi"], [/mudo|silent/i, "mudo"],
    [/acci[oó]n|aventura|adventure|action/i, "accion"], [/romance|rom[aá]ntic/i, "romance"], [/drama/i, "drama"],
    [/b[eé]lic|guerra|war/i, "guerra"], [/musical/i, "musical"], [/anima|dibujo|cartoon/i, "animacion"]
  ];
  function clavesGenero(lista) {
    var out = [];
    (lista || []).forEach(function (g) {
      CLAVE_GENERO.forEach(function (c) { if (c[0].test(g) && out.indexOf(c[1]) < 0) out.push(c[1]); });
    });
    return out;
  }
  function esHttps(u) { return /^https:\/\//i.test(String(u || "")); }
  function cargarImportadas() {
    if (!window.fetch) return;
    pedirJSON("/api/importador?accion=catalogo", 10000).then(function (r) {
      var lista = (r && r.ok && r.peliculas) || [];
      var nuevas = [];
      lista.forEach(function (x) {
        var emb = x.reproductor && esHttps(x.reproductor.src) ? x.reproductor : null;
        if (emb && emb.tipo === "archive" && POR_ID[emb.id]) return; // ya está en el catálogo fijo
        var p = {
          i: "imp-" + x.id, t: String(x.titulo || "Sin título"), y: +x.anio || "", g: clavesGenero(x.generos), gl: x.generos || [],
          r: x.duracionMin ? x.duracionMin + " min" : "", ext: true, rank: CAT.length + nuevas.length,
          poster: x.poster && esHttps(x.poster.url) ? x.poster.url : "", posterFuente: x.poster && x.poster.fuente,
          sin: x.sinopsis || "", sinFuente: x.sinopsisFuente || "", sinUrl: esHttps(x.sinopsisUrl) ? x.sinopsisUrl : "",
          tOrig: x.tituloOriginal || "", dir: x.director || "", idioma: x.idioma || "", subs: x.subtitulos || [],
          fuente: (x.fuente && x.fuente.nombre) || "", autor: x.fuente && x.fuente.autor, orig: esHttps(x.enlaceOriginal) ? x.enlaceOriginal : "",
          lic: x.licencia || {}, emb: emb
        };
        nuevas.push(p);
      });
      if (!nuevas.length) return;
      nuevas.forEach(function (p) { CAT.push(p); POR_ID[p.i] = p; IMPORTADAS.push(p); });
      $("pieTotal").textContent = CAT.length;
      pintarFilas();
      if (/^#peli\/imp-/.test(location.hash)) ruta();
    }, function () { /* sin servicio del importador: el catálogo fijo sigue andando */ });
  }
  function abrirFichaImportada(p, cola, sinHash) {
    fichaActual = p;
    fichaCola = cola || null;
    if ($("ficha").hidden) focoAntes = document.activeElement;
    $("fichaFondo").hidden = false;
    $("ficha").hidden = false;
    document.body.style.overflow = "hidden";
    $("ficha").scrollTop = 0;
    $("fichaDato").textContent = [p.y, duracionTxt(p.r), (p.gl || []).slice(0, 2).join(" · ")].filter(Boolean).join("  ·  ");
    $("fichaTitulo").textContent = p.t;
    $("fichaOrig").textContent = p.tOrig && norm(p.tOrig) !== norm(p.t) ? "Título original: " + p.tOrig : "";
    $("fichaPoster").style.backgroundImage = p.poster ? "url(\"" + p.poster.replace(/["\\]/g, "") + "\")" : "none";
    var sin = $("fichaSinopsis");
    sin.classList.remove("cargando");
    sin.textContent = p.sin || "Todavía no hay una sinopsis para esta película.";
    var fuente = $("fichaFuente");
    fuente.textContent = "";
    if (p.sin && p.sinFuente) {
      fuente.appendChild(document.createTextNode("Sinopsis: "));
      if (p.sinUrl) { var a = el("a", null, p.sinFuente); a.href = p.sinUrl; a.target = "_blank"; a.rel = "noopener"; fuente.appendChild(a); }
      else fuente.appendChild(document.createTextNode(p.sinFuente));
    }
    var dl = $("fichaDatos");
    dl.textContent = "";
    var fila = function (k, v) {
      if (!v) return;
      dl.appendChild(el("dt", null, k));
      var dd = el("dd");
      if (v.nodeType) dd.appendChild(v); else dd.textContent = v;
      dl.appendChild(dd);
    };
    fila("Año", p.y ? String(p.y) : "");
    fila("Duración", duracionTxt(p.r));
    fila("Dirección", p.dir);
    fila("Género", (p.gl || []).join(", "));
    fila("Idioma", p.idioma);
    fila("Subtítulos", (p.subs || []).join(", "));
    if (p.lic && p.lic.texto) {
      var lic = el("span", null, p.lic.texto + " ");
      if (esHttps(p.lic.evidencia)) { var ev = el("a", null, "Ver la prueba"); ev.href = p.lic.evidencia; ev.target = "_blank"; ev.rel = "noopener"; lic.appendChild(ev); }
      fila("Derechos", lic);
    }
    if (p.orig) { var o = el("a", null, p.fuente || p.orig); o.href = p.orig; o.target = "_blank"; o.rel = "noopener"; fila("Fuente", o); }
    if (p.autor) fila("Publicado por", p.autor);
    var b = $("fichaVer");
    $("fichaProgreso").hidden = true;
    if (p.emb) {
      var pr = progreso()[p.i];
      b.textContent = pr && p.emb.tipo !== "iframe" ? "Seguir desde " + tiempo(pr.t) : "Ver ahora";
      b.onclick = function () { reproducir(p.i, { cola: fichaCola }); };
    } else {
      b.textContent = p.fuente ? "Ver en " + p.fuente : "Ver en la fuente original";
      b.onclick = function () { if (p.orig) window.open(p.orig, "_blank", "noopener"); };
    }
    pintarBotonLista(p);
    $("fichaTrailer").hidden = true;
    pintarSimilares(p);
    if (!sinHash) history.replaceState(null, "", "#peli/" + encodeURIComponent(p.i));
    $("fichaCerrar").focus();
  }
  function reproducirImportada(p, n, opts) {
    var e = p.emb;
    if (!e) { errorVideo(); return; }
    if (e.tipo === "iframe") {
      // Reproductor oficial de la plataforma (YouTube, Vimeo o Dailymotion), sin tocarlo.
      var M = $("repMarco");
      V.hidden = true;
      $("reproductor").classList.add("con-marco");
      M.hidden = false;
      M.src = e.src;
      estado(null);
      return;
    }
    V.src = e.src;
    var pr = !opts.desdeCero ? progreso()[p.i] : null;
    V.addEventListener("loadedmetadata", function alCargar() {
      V.removeEventListener("loadedmetadata", alCargar);
      if (n !== rep.cargaN) return;
      estado(null);
      if (pr && pr.t > 15 && V.duration && pr.t < V.duration - 60) {
        V.currentTime = pr.t;
        aviso("Seguís desde " + tiempo(pr.t), "Empezar de cero", function () { V.currentTime = 0; V.play(); });
      }
    });
    var pl = V.play();
    if (pl && pl.catch) pl.catch(function () {});
  }

  /* ---------- arranque ---------- */
  $("pieTotal").textContent = CAT.length;
  armarFiltros();
  pintarFilas();
  mostrarHero(Math.floor(Date.now() / 86400000) % Math.max(1, DESTACADAS.length));
  ruta();
  cargarImportadas();
  window.ZHCine = { reproducir: reproducir, abrirFicha: abrirFicha, catalogo: CAT };
})();
