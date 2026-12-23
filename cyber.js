/* ZonaHack // Cyber Division: núcleo
   Estado, XP, insignias, router y vistas de Panel, Academia, Biblioteca y Perfil.
   Todo es nuevo y vive solo en /cyber; no toca ninguna otra página. */
(function () {
  'use strict';

  var CLAVE = 'zhc_estado';
  var ZHC = window.ZHC = {
    vistas: {},
    tools: [],
    toolMap: {},
    labs: [],
    labMap: {},
    retos: [],
    retoMap: {}
  };

  /* ---------- utilidades ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function md(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }
  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }
  function hoy() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fecha(ts) {
    var d = new Date(ts);
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function fechaHora(ts) { var d = new Date(ts); return fecha(ts) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function hex(buf) {
    var b = new Uint8Array(buf), s = '';
    for (var i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16);
    return s;
  }
  function sha(algo, datos) {
    var bytes = typeof datos === 'string' ? new TextEncoder().encode(datos) : datos;
    return crypto.subtle.digest(algo, bytes).then(hex);
  }
  function semanaISO(d) {
    d = d || new Date();
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dia = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dia);
    var ini = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    var n = Math.ceil(((t - ini) / 86400000 + 1) / 7);
    return t.getUTCFullYear() + '-S' + pad(n);
  }
  function mezclar(arr, semilla) {
    var a = arr.slice(), s = semilla || Math.random() * 1e9;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function norm(s) { return String(s || '').toLowerCase().trim().replace(/\s+/g, ' '); }
  function descargar(nombre, contenido, tipo) {
    var blob = contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo || 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  ZHC.u = { esc: esc, md: md, $: $, $$: $$, sha: sha, hex: hex, fecha: fecha, fechaHora: fechaHora, mezclar: mezclar, norm: norm, descargar: descargar, semanaISO: semanaISO };

  /* ---------- íconos (trazos propios) ---------- */
  var IC = {
    escudo: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12 15h5"/>',
    red: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12l-6 5M12 12l6 5"/>',
    globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    lupa: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    bicho: '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 8V5M9 5l1.5 3M15 5l-1.5 3M3 13h4M17 13h4M4 19l3-2M20 19l-3-2"/>',
    servidor: '<rect x="4" y="4" width="16" height="6" rx="1.5"/><rect x="4" y="14" width="16" height="6" rx="1.5"/><path d="M8 7h.01M8 17h.01"/>',
    matraz: '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 006 21h12a1.7 1.7 0 001.5-2.5L14 9V3"/><path d="M7 15h10"/>',
    bandera: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    libro: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5M8 7h7"/>',
    usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    codigo: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    llave: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3M14 9l2 2"/>',
    ojo: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    cadena: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    rayo: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    archivo: '<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v5h5"/>',
    medalla: '<circle cx="12" cy="14" r="6"/><path d="M8 3l2 6M16 3l-2 6M12 11l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z"/>',
    wifi: '<path d="M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0"/><circle cx="12" cy="19" r="1"/>',
    qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/>',
    hash: '<path d="M9 3L7 21M17 3l-2 18M4 8h17M3 16h17"/>',
    cerebro: '<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 006 1V5a2 2 0 00-3-1zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-6 1"/>'
  };
  function icono(n) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || IC.escudo) + '</svg>';
  }
  ZHC.icono = icono;
  var ICONO_CURSO = { 'desde-cero': 'escudo', 'hacking-etico': 'bandera', linux: 'terminal', redes: 'red', web: 'globo', python: 'codigo', osint: 'lupa', cuentas: 'llave', 'ingenieria-social': 'cerebro', cripto: 'candado', malware: 'bicho', servidores: 'servidor', pentesting: 'matraz' };

  /* ---------- estado ---------- */
  function nuevoEstado() {
    return { v: 1, uid: idAleatorio(), nick: '', creado: Date.now(), xp: 0, xpSemana: {}, otorgado: {}, lecciones: {}, ejercicios: {}, quizzes: {}, cursos: {}, labs: {}, ctf: {}, ctfAbierto: {}, ctfPistas: {}, tools: {}, insignias: {}, historial: [], dias: {}, terminal: 0, publico: false };
  }
  function idAleatorio() {
    var b = new Uint8Array(9); crypto.getRandomValues(b);
    return 'u' + hex(b);
  }
  function cargar() {
    try {
      var e = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      if (e && e.v === 1) {
        var base = nuevoEstado();
        Object.keys(base).forEach(function (k) { if (e[k] === undefined) e[k] = base[k]; });
        return e;
      }
    } catch (err) {}
    return nuevoEstado();
  }
  var E = ZHC.E = cargar();
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (err) { aviso('No se pudo guardar el progreso en este navegador.'); }
  }
  ZHC.guardar = guardar;

  /* ---------- niveles, XP e insignias ---------- */
  function xpParaNivel(n) { return 50 * n * (n - 1); }
  function nivelDe(xp) { var n = 1; while (xp >= xpParaNivel(n + 1)) n++; return n; }
  function rango(n) {
    if (n >= 12) return 'Élite';
    if (n >= 9) return 'Experto';
    if (n >= 7) return 'Especialista';
    if (n >= 5) return 'Analista';
    if (n >= 3) return 'Operador';
    if (n >= 2) return 'Aprendiz';
    return 'Novato';
  }
  ZHC.nivelDe = nivelDe; ZHC.rango = rango; ZHC.xpParaNivel = xpParaNivel;

  // Suma XP una sola vez por clave (no se puede farmear repitiendo lo mismo).
  ZHC.sumarXP = function (clave, cantidad, texto, tipo) {
    if (E.otorgado[clave]) return false;
    var antes = nivelDe(E.xp);
    E.otorgado[clave] = Date.now();
    E.xp += cantidad;
    var s = semanaISO(), previo = (E.xpSemana && E.xpSemana[s]) || 0;
    E.xpSemana = {}; E.xpSemana[s] = previo + cantidad;
    E.historial.unshift({ ts: Date.now(), tipo: tipo || 'xp', texto: texto, xp: cantidad });
    if (E.historial.length > 200) E.historial.length = 200;
    marcarDia();
    guardar();
    var despues = nivelDe(E.xp);
    aviso(esc(texto) + ' <b>+' + cantidad + ' XP</b>' + (despues > antes ? ' · Subiste a nivel ' + despues : ''));
    revisarInsignias();
    pintarBarra();
    ZHC.ranking.programar();
    return true;
  };
  ZHC.xpSemanaActual = function () { return (E.xpSemana && E.xpSemana[semanaISO()]) || 0; };
  function marcarDia() { E.dias[hoy()] = 1; }

  ZHC.registrarUso = function (toolId, nombre) {
    E.tools[toolId] = (E.tools[toolId] || 0) + 1;
    guardar();
    ZHC.sumarXP('tool:' + toolId, 5, 'Usaste ' + nombre, 'tool');
    revisarInsignias();
  };

  function cursosCompletos() { return Object.keys(E.cursos).length; }
  function retosResueltos() { return Object.keys(E.ctf).length; }
  var INSIGNIAS = [
    { id: 'primer-paso', t: 'Primer paso', d: 'Terminaste tu primera lección', ic: 'rayo', ok: function () { return Object.keys(E.lecciones).length >= 1; } },
    { id: 'constancia', t: 'Constancia', d: 'Estudiaste tres días distintos', ic: 'medalla', ok: function () { return Object.keys(E.dias).length >= 3; } },
    { id: 'graduado', t: 'Graduado', d: 'Completaste tu primer curso', ic: 'escudo', ok: function () { return cursosCompletos() >= 1; } },
    { id: 'tres-cursos', t: 'Formación sólida', d: 'Completaste tres cursos', ic: 'libro', ok: function () { return cursosCompletos() >= 3; } },
    { id: 'academia', t: 'Academia completa', d: 'Completaste los 13 cursos', ic: 'medalla', ok: function () { return ZHC.cursos().length > 0 && cursosCompletos() >= ZHC.cursos().length; } },
    { id: 'perfecto', t: 'Sin errores', d: 'Sacaste 100 % en un cuestionario', ic: 'rayo', ok: function () { return Object.keys(E.quizzes).some(function (k) { return E.quizzes[k].mejor === 100; }); } },
    { id: 'laboratorista', t: 'Manos a la obra', d: 'Completaste tu primer laboratorio', ic: 'matraz', ok: function () { return Object.keys(E.labs).length >= 1; } },
    { id: 'todos-labs', t: 'Laboratorio completo', d: 'Completaste los 10 laboratorios', ic: 'matraz', ok: function () { return ZHC.labs.length > 0 && Object.keys(E.labs).length >= ZHC.labs.length; } },
    { id: 'primera-bandera', t: 'Primera bandera', d: 'Resolviste un reto CTF', ic: 'bandera', ok: function () { return retosResueltos() >= 1; } },
    { id: 'diez-banderas', t: 'Cazador de banderas', d: 'Resolviste 10 retos CTF', ic: 'bandera', ok: function () { return retosResueltos() >= 10; } },
    { id: 'todas-banderas', t: 'Tablero limpio', d: 'Resolviste todos los retos CTF', ic: 'bandera', ok: function () { return ZHC.retos.length > 0 && retosResueltos() >= ZHC.retos.length; } },
    { id: 'sin-pistas', t: 'Por las mías', d: 'Resolviste un reto difícil sin pistas', ic: 'cerebro', ok: function () { return Object.keys(E.ctf).some(function (k) { var r = ZHC.retoMap[k]; return r && r.dif === 'dificil' && !E.ctf[k].pistas; }); } },
    { id: 'terminal', t: 'Vivo en la terminal', d: 'Usaste 25 comandos en la terminal', ic: 'terminal', ok: function () { return E.terminal >= 25; } },
    { id: 'caja-herramientas', t: 'Caja de herramientas', d: 'Usaste 8 herramientas distintas', ic: 'llave', ok: function () { return Object.keys(E.tools).length >= 8; } },
    { id: 'mil-xp', t: 'Mil puntos', d: 'Llegaste a 1000 XP', ic: 'rayo', ok: function () { return E.xp >= 1000; } },
    { id: 'cinco-mil', t: 'Veterano', d: 'Llegaste a 5000 XP', ic: 'medalla', ok: function () { return E.xp >= 5000; } }
  ];
  ZHC.INSIGNIAS = INSIGNIAS;
  function revisarInsignias() {
    var nuevas = [];
    INSIGNIAS.forEach(function (i) {
      if (!E.insignias[i.id] && i.ok()) { E.insignias[i.id] = Date.now(); nuevas.push(i); }
    });
    if (nuevas.length) {
      nuevas.forEach(function (i) { E.historial.unshift({ ts: Date.now(), tipo: 'insignia', texto: 'Insignia: ' + i.t, xp: 0 }); });
      guardar();
      setTimeout(function () { aviso('Insignia nueva: <b>' + esc(nuevas.map(function (i) { return i.t; }).join(', ')) + '</b>'); }, 1800);
    }
  }
  ZHC.revisarInsignias = revisarInsignias;

  /* ---------- avisos ---------- */
  var tAviso;
  function aviso(html) {
    var t = $('#toast'); if (!t) return;
    t.innerHTML = html; t.classList.add('on');
    clearTimeout(tAviso); tAviso = setTimeout(function () { t.classList.remove('on'); }, 3200);
  }
  ZHC.aviso = aviso;

  function pintarBarra() {
    var n = nivelDe(E.xp);
    var a = $('#navNivel'), b = $('#navXp');
    if (a) a.textContent = 'Nivel ' + n;
    if (b) b.textContent = E.xp + ' XP';
  }
  ZHC.pintarBarra = pintarBarra;

  /* ---------- identidad ---------- */
  ZHC.nombre = function () {
    var a = window.ZH_AUTH;
    if (a && a.verified && a.usuario && a.usuario !== 'anon') return a.usuario;
    return E.nick || '';
  };
  ZHC.cuentaZH = function () {
    var a = window.ZH_AUTH;
    return !!(a && a.verified && a.usuario && a.usuario !== 'anon');
  };
  ZHC.nickValido = function (s) { return /^[A-Za-z0-9_.\-]{3,16}$/.test(s); };

  /* ---------- ranking público (opcional, Firebase existente) ---------- */
  ZHC.ranking = (function () {
    var t = null;
    var COL = 'cyber_ranking';
    function disponible() { return !!window.ZHFirebase; }
    function programar() {
      if (!E.publico || !disponible() || !ZHC.nombre()) return;
      clearTimeout(t); t = setTimeout(subir, 2500);
    }
    function subir() {
      if (!E.publico || !disponible() || !ZHC.nombre()) return Promise.resolve();
      var pts = 0; Object.keys(E.ctf).forEach(function (k) { pts += E.ctf[k].pts || 0; });
      var doc = {
        nick: ZHC.nombre().slice(0, 16), xp: E.xp, nivel: nivelDe(E.xp), ctf: pts, banderas: retosResueltos(),
        cursos: cursosCompletos(), semana: semanaISO(), xpSemana: ZHC.xpSemanaActual(), cuenta: ZHC.cuentaZH(), ts: Date.now()
      };
      return window.ZHFirebase.set(COL + '/' + E.uid, doc).catch(function () {});
    }
    function quitar() {
      if (!disponible()) return Promise.resolve();
      return window.ZHFirebase.remove(COL + '/' + E.uid).catch(function () {});
    }
    function leer() {
      if (!disponible()) return Promise.reject(new Error('sin firebase'));
      return window.ZHFirebase.get(COL).then(function (obj) {
        return Object.keys(obj || {}).map(function (id) { var d = obj[id] || {}; d.id = id; return d; })
          .filter(function (d) { return d && typeof d.nick === 'string' && typeof d.xp === 'number' && d.xp >= 0 && d.xp < 100000; });
      });
    }
    return { programar: programar, subir: subir, quitar: quitar, leer: leer };
  })();

  /* ---------- render de bloques de contenido ---------- */
  function bloques(lista) {
    return (lista || []).map(function (b) {
      switch (b.t) {
        case 'p': return '<p>' + md(b.x) + '</p>';
        case 'h': return '<h2>' + md(b.x) + '</h2>';
        case 'code': return '<pre class="bloque" data-lang="' + esc(b.lang || '') + '">' + esc(b.x) + '</pre>';
        case 'lista': return '<ul>' + (b.items || []).map(function (i) { return '<li>' + md(i) + '</li>'; }).join('') + '</ul>';
        case 'ejemplo': return '<div class="caja"><b class="caja-t">' + esc(b.titulo || 'Ejemplo') + '</b><p>' + md(b.x).replace(/\n/g, '</p><p>') + '</p></div>';
        case 'nota': return '<div class="caja nota"><b class="caja-t">Importante</b><p>' + md(b.x) + '</p></div>';
        default: return '';
      }
    }).join('');
  }
  ZHC.bloques = bloques;

  /* ---------- cursos ---------- */
  ZHC.cursos = function () {
    return (window.ZHC_CURSOS || []).slice().sort(function (a, b) { return a.orden - b.orden; });
  };
  function curso(id) { return ZHC.cursos().filter(function (c) { return c.id === id; })[0]; }
  function progresoCurso(c) {
    var total = c.lecciones.length + 1, hechos = 0;
    c.lecciones.forEach(function (l) { if (E.lecciones[l.id]) hechos++; });
    if (E.quizzes[c.id] && E.quizzes[c.id].aprobado) hechos++;
    return { hechos: hechos, total: total, pct: Math.round(hechos / total * 100) };
  }
  ZHC.progresoCurso = progresoCurso;
  function revisarCurso(c) {
    var p = progresoCurso(c);
    if (p.hechos === p.total && !E.cursos[c.id]) {
      E.cursos[c.id] = { ts: Date.now(), nombre: ZHC.nombre() || 'Estudiante' };
      guardar();
      ZHC.sumarXP('curso:' + c.id, 150, 'Completaste el curso ' + c.titulo, 'curso');
      return true;
    }
    return false;
  }

  /* ---------- router ---------- */
  var seccionActual = '';
  function ruta() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var partes = h.split('/').map(function (p) { try { return decodeURIComponent(p); } catch (e) { return p; } });
    return { sec: partes[0] || 'inicio', a: partes[1], b: partes[2] };
  }
  ZHC.ir = function (h) { if (location.hash === h) render(); else location.hash = h; };
  var limpiadores = [];
  ZHC.alSalir = function (fn) { limpiadores.push(fn); };
  function render() {
    limpiadores.splice(0).forEach(function (fn) { try { fn(); } catch (e) {} });
    var r = ruta();
    var v = ZHC.vistas[r.sec] || ZHC.vistas.inicio;
    var main = $('#vista');
    main.innerHTML = '';
    main.classList.remove('aparece'); void main.offsetWidth; main.classList.add('aparece');
    try { v(main, r); } catch (err) {
      main.innerHTML = '<div class="panel"><h2>Algo falló al abrir esta parte</h2><p class="chico">' + esc(err && err.message) + '</p><a class="btn" href="#/">Volver al panel</a></div>';
      if (window.console) console.error(err);
    }
    $$('.nav a').forEach(function (a) { a.classList.toggle('activo', a.getAttribute('data-sec') === (ZHC.vistas[r.sec] ? r.sec : 'inicio')); });
    if (seccionActual !== r.sec + (r.a || '')) window.scrollTo(0, 0);
    seccionActual = r.sec + (r.a || '');
    var nav = $('#nav'); if (nav) nav.classList.remove('abierto');
    var mb = $('#menuBtn'); if (mb) mb.setAttribute('aria-expanded', 'false');
  }
  ZHC.render = render;

  /* ---------- vista: panel ---------- */
  function cifras() {
    var pts = 0; Object.keys(E.ctf).forEach(function (k) { pts += E.ctf[k].pts || 0; });
    return { cursos: cursosCompletos(), lecciones: Object.keys(E.lecciones).length, labs: Object.keys(E.labs).length, banderas: retosResueltos(), pts: pts };
  }
  function bloqueEstado() {
    var n = nivelDe(E.xp), ini = xpParaNivel(n), fin = xpParaNivel(n + 1);
    var pct = Math.min(100, Math.round((E.xp - ini) / (fin - ini) * 100));
    var c = cifras();
    var nom = ZHC.nombre();
    return '<div class="estado">' +
      '<div class="estado-top"><div><div class="estado-nivel">Nivel ' + n + '</div><div class="estado-rango">' + esc(rango(n)) + (nom ? ' · ' + esc(nom) : '') + '</div></div>' +
      '<div class="mono chico">' + E.xp + ' / ' + fin + ' XP</div></div>' +
      '<div class="barra-xp" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div>' +
      '<div class="cifras">' +
        '<div class="cifra"><b>' + c.cursos + '/' + ZHC.cursos().length + '</b><span>cursos</span></div>' +
        '<div class="cifra"><b>' + c.lecciones + '</b><span>lecciones</span></div>' +
        '<div class="cifra"><b>' + c.labs + '/' + ZHC.labs.length + '</b><span>laboratorios</span></div>' +
        '<div class="cifra"><b>' + c.banderas + '/' + ZHC.retos.length + '</b><span>banderas</span></div>' +
      '</div>' +
      (nom ? '' : '<a class="btn sec chico" href="#/perfil">Elegir un nombre de estudiante</a>') +
      '</div>';
  }
  function siguienteLeccion() {
    var cs = ZHC.cursos();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i];
      var empezado = c.lecciones.some(function (l) { return E.lecciones[l.id]; });
      if (!empezado || E.cursos[c.id]) continue;
      for (var j = 0; j < c.lecciones.length; j++) if (!E.lecciones[c.lecciones[j].id]) return { c: c, l: c.lecciones[j] };
      return { c: c, quiz: true };
    }
    return null;
  }
  var NOVEDADES = [
    { f: '23/12/2026', t: 'Abrió Cyber Division', d: 'Academia con 13 cursos, 24 herramientas, 10 laboratorios, 24 retos CTF con ranking y una terminal para practicar.' },
    { f: '23/12/2026', t: 'Laboratorio de SQL Injection con base real', d: 'Corre una base SQLite ficticia dentro de tu navegador, así que las consultas son de verdad y no salen de tu equipo.' },
    { f: '23/12/2026', t: 'Ranking semanal del CTF', d: 'Si querés aparecer, activalo desde tu perfil. Es opcional.' }
  ];
  ZHC.vistas.inicio = function (main) {
    var sig = siguienteLeccion();
    var seguir = sig ? (sig.quiz ? '<a class="btn" href="#/quiz/' + esc(sig.c.id) + '">Seguir: cuestionario de ' + esc(sig.c.titulo) + '</a>' : '<a class="btn" href="#/leccion/' + esc(sig.c.id) + '/' + esc(sig.l.id) + '">Seguir con ' + esc(sig.l.titulo) + '</a>') : '<a class="btn" href="#/academia">Empezar un curso</a>';
    var cursosHtml = ZHC.cursos().slice(0, 6).map(tarjetaCurso).join('');
    var tools = ['url', 'pass-check', 'hashes', 'phishing', 'metadatos', 'editor-web'].map(function (id) { return ZHC.toolMap[id]; }).filter(Boolean).map(tarjetaTool).join('');
    var labs = ZHC.labs.slice(0, 4).map(tarjetaLab).join('');
    var retos = ZHC.retos.filter(function (r) { return !E.ctf[r.id]; }).slice(0, 4).map(ZHC.tarjetaReto || function () { return ''; }).join('');
    main.innerHTML =
      '<section class="hero">' +
        '<div class="hero-txt"><h1><span>ZONAHACK // CYBER DIVISION</span>Aprendé ciberseguridad haciendo.</h1>' +
        '<p>Cursos en español desde cero, herramientas que funcionan en tu navegador, laboratorios con datos ficticios y desafíos para medirte. Sin instalar nada y sin cuenta obligatoria.</p>' +
        '<div class="hero-acc">' + seguir + '<a class="btn sec" href="#/ctf">Ir al CTF</a><a class="btn sec" href="#/terminal">Abrir la terminal</a></div></div>' +
        bloqueEstado() +
      '</section>' +
      seccion('Cursos disponibles', ZHC.cursos().length + ' cursos con lecciones de nivel principiante, intermedio y avanzado.', '#/academia', 'Ver la academia', '<div class="grilla">' + cursosHtml + '</div>') +
      seccion('Herramientas', 'Funcionan dentro de la página. Cuando algo no se puede comprobar desde un navegador, la herramienta lo dice.', '#/tools', 'Ver las ' + ZHC.tools.length, '<div class="grilla">' + tools + '</div>') +
      seccion('Laboratorios', 'Prácticas aisladas con datos inventados. No tocan sistemas reales.', '#/lab', 'Ver los ' + ZHC.labs.length, '<div class="grilla">' + labs + '</div>') +
      seccion('Desafíos CTF', 'Banderas ficticias, pistas, tiempo y ranking.', '#/ctf', 'Ver el tablero', '<div class="grilla">' + (retos || '<p class="vacio">Resolviste todos los retos. Bien ahí.</p>') + '</div>') +
      seccion('Últimas novedades', '', '', '', '<div class="panel"><ul class="historial">' + NOVEDADES.map(function (n) { return '<li><time>' + esc(n.f) + '</time><span><strong>' + esc(n.t) + '.</strong> ' + esc(n.d) + '</span></li>'; }).join('') + '</ul></div>');
  };
  function seccion(titulo, sub, href, txtLink, cuerpo) {
    return '<section class="seccion"><div class="seccion-cab"><div><h2>' + esc(titulo) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
      (href ? '<a class="btn sec chico" href="' + href + '">' + esc(txtLink) + '</a>' : '') + '</div>' + cuerpo + '</section>';
  }
  ZHC.seccion = seccion;
  function tarjetaCurso(c) {
    var p = progresoCurso(c);
    var niveles = {}; c.lecciones.forEach(function (l) { niveles[l.nivel] = 1; });
    return '<a class="tarjeta ' + esc(c.color) + '" href="#/curso/' + esc(c.id) + '">' +
      (E.cursos[c.id] ? '<span class="hecho">Completo</span>' : '') +
      '<span class="ico">' + icono(ICONO_CURSO[c.id] || 'escudo') + '</span>' +
      '<h3>' + esc(c.titulo) + '</h3><p>' + esc(c.resumen) + '</p>' +
      '<div class="progreso-mini"><i style="width:' + p.pct + '%"></i></div>' +
      '<div class="meta"><span>' + c.lecciones.length + ' lecciones</span><span>' + p.pct + ' %</span></div></a>';
  }
  function tarjetaTool(t) {
    return '<a class="tarjeta ' + (t.color || 'azul') + '" href="#/tools/' + esc(t.id) + '"><span class="ico">' + icono(t.icono) + '</span><h3>' + esc(t.nombre) + '</h3><p>' + esc(t.corto) + '</p></a>';
  }
  function tarjetaLab(l) {
    return '<a class="tarjeta ' + (l.color || 'verde') + '" href="#/lab/' + esc(l.id) + '">' + (E.labs[l.id] ? '<span class="hecho">Completo</span>' : '') + '<span class="ico">' + icono(l.icono || 'matraz') + '</span><h3>' + esc(l.nombre) + '</h3><p>' + esc(l.corto) + '</p><div class="meta"><span class="chip ' + esc(l.nivel) + '">' + esc(l.nivel) + '</span><span>80 XP</span></div></a>';
  }
  ZHC.tarjetaTool = tarjetaTool; ZHC.tarjetaLab = tarjetaLab;

  /* ---------- vista: academia ---------- */
  ZHC.vistas.academia = function (main) {
    var cs = ZHC.cursos();
    main.innerHTML = '<span class="etiqueta">Academia</span><h1>Cyber Academy</h1>' +
      '<p class="chico" style="max-width:70ch">Cada curso tiene cuatro lecciones (dos de principiante, una intermedia y una avanzada), un ejercicio por lección y un cuestionario final. Aprobando el cuestionario con 70 % o más y leyendo todas las lecciones obtenés el certificado interno del curso.</p>' +
      (cs.length ? '<div class="grilla" style="margin-top:18px">' + cs.map(tarjetaCurso).join('') + '</div>' : '<p class="vacio">No se pudieron cargar los cursos.</p>');
  };

  ZHC.vistas.curso = function (main, r) {
    var c = curso(r.a);
    if (!c) { main.innerHTML = '<p class="vacio">Ese curso no existe.</p>'; return; }
    var p = progresoCurso(c);
    var q = E.quizzes[c.id];
    var lis = c.lecciones.map(function (l, i) {
      var ok = !!E.lecciones[l.id];
      return '<a class="tarjeta ' + esc(c.color) + '" href="#/leccion/' + esc(c.id) + '/' + esc(l.id) + '">' + (ok ? '<span class="hecho">Leída</span>' : '') +
        '<div class="chips"><span class="chip ' + esc(l.nivel) + '">' + esc(l.nivel) + '</span><span class="chip">' + (l.minutos || 8) + ' min</span>' + (E.ejercicios[l.id] ? '<span class="chip facil">ejercicio resuelto</span>' : '') + '</div>' +
        '<h3>' + (i + 1) + '. ' + esc(l.titulo) + '</h3></a>';
    }).join('');
    main.innerHTML = '<div class="migas"><a href="#/academia">Academia</a><span>/</span><span>' + esc(c.titulo) + '</span></div>' +
      '<div class="cols"><div>' +
        '<span class="etiqueta">Curso ' + c.orden + ' de ' + ZHC.cursos().length + '</span><h1>' + esc(c.titulo) + '</h1><p style="color:var(--txt2);font-size:17px;max-width:66ch">' + esc(c.resumen) + '</p>' +
        '<div class="grilla dos" style="margin-top:18px">' + lis +
          '<a class="tarjeta violeta" href="#/quiz/' + esc(c.id) + '">' + (q && q.aprobado ? '<span class="hecho">Aprobado ' + q.mejor + ' %</span>' : '') + '<div class="chips"><span class="chip">' + c.quiz.length + ' preguntas</span></div><h3>Cuestionario final</h3><p>Se aprueba con 70 % o más. Podés repetirlo.</p></a>' +
        '</div></div>' +
        '<aside class="lateral"><div class="panel"><h3>Tu avance</h3><div class="medidor"><div class="barra-xp"><i style="width:' + p.pct + '%"></i></div><b>' + p.pct + ' %</b></div>' +
          '<p class="chico">' + p.hechos + ' de ' + p.total + ' pasos hechos. Leer una lección da 20 XP, resolver su ejercicio 30 XP, aprobar el cuestionario 100 XP y terminar el curso 150 XP más.</p>' +
          (E.cursos[c.id] ? '<a class="btn verde" href="#/cert/' + esc(c.id) + '">Ver certificado</a>' : '') +
        '</div></aside></div>';
  };

  ZHC.vistas.leccion = function (main, r) {
    var c = curso(r.a);
    var idx = c ? c.lecciones.map(function (l) { return l.id; }).indexOf(r.b) : -1;
    if (!c || idx < 0) { main.innerHTML = '<p class="vacio">Esa lección no existe.</p>'; return; }
    var l = c.lecciones[idx];
    var ant = c.lecciones[idx - 1], sig = c.lecciones[idx + 1];
    main.innerHTML = '<div class="migas"><a href="#/academia">Academia</a><span>/</span><a href="#/curso/' + esc(c.id) + '">' + esc(c.titulo) + '</a><span>/</span><span>Lección ' + (idx + 1) + '</span></div>' +
      '<div class="cols"><article class="leccion">' +
        '<div class="chips"><span class="chip ' + esc(l.nivel) + '">' + esc(l.nivel) + '</span><span class="chip">' + (l.minutos || 8) + ' min</span></div>' +
        '<h1 style="margin-top:10px">' + esc(l.titulo) + '</h1>' + bloques(l.contenido) +
        '<div class="ejercicio" id="ejercicio"></div>' +
        '<div class="fila" style="margin-top:22px">' +
          (ant ? '<a class="btn sec" href="#/leccion/' + esc(c.id) + '/' + esc(ant.id) + '">Anterior</a>' : '') +
          '<button class="btn" id="btnLeida">' + (E.lecciones[l.id] ? 'Lección leída' : 'Marcar como leída') + '</button>' +
          (sig ? '<a class="btn sec" href="#/leccion/' + esc(c.id) + '/' + esc(sig.id) + '">Siguiente</a>' : '<a class="btn sec" href="#/quiz/' + esc(c.id) + '">Ir al cuestionario</a>') +
        '</div></article>' +
        '<aside class="lateral"><div class="panel"><h3>' + esc(c.titulo) + '</h3><ol class="chico" style="padding-left:18px;margin:0">' +
          c.lecciones.map(function (x, i) { return '<li style="margin:6px 0">' + (i === idx ? '<strong>' + esc(x.titulo) + '</strong>' : '<a href="#/leccion/' + esc(c.id) + '/' + esc(x.id) + '">' + esc(x.titulo) + '</a>') + (E.lecciones[x.id] ? ' <span class="t-ok mono">✓</span>' : '') + '</li>'; }).join('') +
          '</ol></div></aside></div>';
    $('#btnLeida').onclick = function () {
      if (!E.lecciones[l.id]) { E.lecciones[l.id] = Date.now(); guardar(); }
      ZHC.sumarXP('leccion:' + l.id, 20, 'Leíste ' + l.titulo, 'leccion');
      revisarCurso(c);
      this.textContent = 'Lección leída';
    };
    ejercicio($('#ejercicio'), l, function () {
      if (!E.ejercicios[l.id]) { E.ejercicios[l.id] = Date.now(); guardar(); }
      ZHC.sumarXP('ejercicio:' + l.id, 30, 'Resolviste el ejercicio de ' + l.titulo, 'ejercicio');
    });
  };

  function ejercicio(cont, l, alResolver) {
    var e = l.ejercicio;
    if (!e) { cont.remove(); return; }
    var resuelto = !!E.ejercicios[l.id];
    var html = '<h3>Ejercicio' + (resuelto ? ' · resuelto' : '') + '</h3><p>' + md(e.consigna) + '</p>';
    if (e.tipo === 'respuesta') {
      html += '<div class="fila"><input type="text" class="mono crece" id="ejResp" autocomplete="off" spellcheck="false" aria-label="Tu respuesta"><button class="btn verde" id="ejOk">Comprobar</button>' + (e.pista ? '<button class="btn sec" id="ejPista">Pista</button>' : '') + '</div>';
    } else if (e.tipo === 'opcion') {
      html += '<div class="opciones">' + e.opciones.map(function (o, i) { return '<button class="opcion" data-i="' + i + '">' + md(o) + '</button>'; }).join('') + '</div>';
    } else if (e.tipo === 'ordenar') {
      var orden = mezclar(e.items.map(function (x, i) { return i; }), l.id.length * 31 + 7);
      if (orden.every(function (v, i) { return v === i; })) orden.reverse();
      html += '<ol class="ordenar" id="ejOrden">' + orden.map(function (i) { return '<li data-i="' + i + '"><span>' + md(e.items[i]) + '</span><button aria-label="Subir">↑</button><button aria-label="Bajar">↓</button></li>'; }).join('') + '</ol><button class="btn verde" id="ejOk">Comprobar orden</button>';
    }
    html += '<div class="resultado" id="ejRes" aria-live="polite"></div>';
    cont.innerHTML = html;
    var res = $('#ejRes', cont);
    function bien() { res.className = 'resultado ok'; res.innerHTML = '<strong>Correcto.</strong> ' + md(e.explicacion || ''); alResolver(); }
    function mal(txt) { res.className = 'resultado mal'; res.innerHTML = md(txt); }
    if (e.tipo === 'respuesta') {
      var inp = $('#ejResp', cont);
      var probar = function () {
        var v = norm(inp.value);
        if (!v) return mal('Escribí una respuesta.');
        var ok = (e.respuestas || []).some(function (r) { return norm(r) === v; });
        ok ? bien() : mal('Todavía no. Revisá la lección y probá de nuevo.');
      };
      $('#ejOk', cont).onclick = probar;
      inp.onkeydown = function (ev) { if (ev.key === 'Enter') probar(); };
      var bp = $('#ejPista', cont); if (bp) bp.onclick = function () { res.className = 'resultado'; res.innerHTML = '<span class="tenue">Pista:</span> ' + md(e.pista); };
    } else if (e.tipo === 'opcion') {
      $$('.opcion', cont).forEach(function (b) {
        b.onclick = function () {
          var i = +b.getAttribute('data-i');
          if (i === e.correcta) { $$('.opcion', cont).forEach(function (x) { x.disabled = true; }); b.classList.add('ok'); bien(); }
          else { b.classList.add('mal'); b.disabled = true; mal('Esa no es. Probá con otra.'); }
        };
      });
    } else if (e.tipo === 'ordenar') {
      var ol = $('#ejOrden', cont);
      ol.onclick = function (ev) {
        var btn = ev.target.closest('button'); if (!btn) return;
        var li = btn.parentNode;
        if (btn.textContent === '↑' && li.previousElementSibling) ol.insertBefore(li, li.previousElementSibling);
        if (btn.textContent === '↓' && li.nextElementSibling) ol.insertBefore(li.nextElementSibling, li);
      };
      $('#ejOk', cont).onclick = function () {
        var ok = $$('li', ol).every(function (li, i) { return +li.getAttribute('data-i') === i; });
        ok ? bien() : mal('El orden no es ese todavía. Pensá qué tiene que pasar primero.');
      };
    }
  }

  ZHC.vistas.quiz = function (main, r) {
    var c = curso(r.a);
    if (!c) { main.innerHTML = '<p class="vacio">Ese curso no existe.</p>'; return; }
    var resp = {};
    main.innerHTML = '<div class="migas"><a href="#/academia">Academia</a><span>/</span><a href="#/curso/' + esc(c.id) + '">' + esc(c.titulo) + '</a><span>/</span><span>Cuestionario</span></div>' +
      '<div class="leccion"><span class="etiqueta">Cuestionario final</span><h1>' + esc(c.titulo) + '</h1><p class="chico">Elegí una opción por pregunta. Se aprueba con 70 % o más.</p>' +
      c.quiz.map(function (q, i) {
        return '<div class="panel" data-q="' + i + '"><h3>' + (i + 1) + '. ' + md(q.p) + '</h3><div class="opciones">' +
          q.o.map(function (o, j) { return '<button class="opcion" data-j="' + j + '">' + md(o) + '</button>'; }).join('') + '</div><div class="resultado"></div></div>';
      }).join('') +
      '<div class="fila" style="margin-top:16px"><button class="btn verde" id="qFin">Corregir</button><span class="chico" id="qCuenta">0 de ' + c.quiz.length + ' respondidas</span></div><div id="qRes" class="resultado" style="font-size:17px"></div></div>';
    $$('[data-q]', main).forEach(function (bloque) {
      var i = +bloque.getAttribute('data-q');
      $$('.opcion', bloque).forEach(function (b) {
        b.onclick = function () {
          if (bloque.classList.contains('corregido')) return;
          $$('.opcion', bloque).forEach(function (x) { x.style.boxShadow = ''; });
          b.style.boxShadow = 'inset 0 0 0 2px var(--azul)';
          resp[i] = +b.getAttribute('data-j');
          $('#qCuenta').textContent = Object.keys(resp).length + ' de ' + c.quiz.length + ' respondidas';
        };
      });
    });
    $('#qFin').onclick = function () {
      if (Object.keys(resp).length < c.quiz.length) { $('#qRes').className = 'resultado mal'; $('#qRes').textContent = 'Te faltan preguntas por responder.'; return; }
      var bien = 0;
      $$('[data-q]', main).forEach(function (bloque) {
        var i = +bloque.getAttribute('data-q'), q = c.quiz[i];
        bloque.classList.add('corregido');
        var bs = $$('.opcion', bloque);
        bs.forEach(function (x) { x.disabled = true; });
        bs[q.c].classList.add('ok');
        if (resp[i] === q.c) bien++; else bs[resp[i]].classList.add('mal');
        var rr = $('.resultado', bloque); rr.innerHTML = md(q.e || ''); rr.className = 'resultado ' + (resp[i] === q.c ? 'ok' : 'mal');
      });
      var pct = Math.round(bien / c.quiz.length * 100);
      var prev = E.quizzes[c.id] || { mejor: 0, intentos: 0 };
      prev.intentos++; prev.mejor = Math.max(prev.mejor, pct); prev.ts = Date.now();
      if (pct >= 70) prev.aprobado = true;
      E.quizzes[c.id] = prev; guardar();
      var r2 = $('#qRes');
      if (pct >= 70) {
        r2.className = 'resultado ok';
        r2.innerHTML = '<strong>Aprobaste con ' + pct + ' %.</strong> ' + (progresoCurso(c).hechos < progresoCurso(c).total ? 'Para cerrar el curso te falta marcar como leídas algunas lecciones.' : '');
        ZHC.sumarXP('quiz:' + c.id, 100, 'Aprobaste el cuestionario de ' + c.titulo, 'quiz');
        if (revisarCurso(c) || E.cursos[c.id]) r2.innerHTML += ' <a class="btn verde chico" href="#/cert/' + esc(c.id) + '">Ver certificado</a>';
      } else {
        r2.className = 'resultado mal';
        r2.innerHTML = 'Sacaste ' + pct + ' %. Repasá las explicaciones de arriba y volvé a intentarlo. <button class="btn sec chico" id="qOtra">Intentar de nuevo</button>';
        $('#qOtra').onclick = function () { render(); };
      }
      revisarInsignias();
    };
  };

  /* ---------- certificados ---------- */
  ZHC.vistas.cert = function (main, r) {
    var c = curso(r.a);
    if (!c || !E.cursos[c.id]) { main.innerHTML = '<div class="panel"><h2>Todavía no hay certificado para este curso</h2><p>Se genera al leer todas las lecciones y aprobar el cuestionario.</p><a class="btn" href="#/curso/' + esc(r.a || '') + '">Ir al curso</a></div>'; return; }
    var info = E.cursos[c.id];
    var nombre = ZHC.nombre() || info.nombre || 'Estudiante';
    main.innerHTML = '<div class="migas"><a href="#/perfil">Perfil</a><span>/</span><span>Certificado</span></div><h1>Certificado: ' + esc(c.titulo) + '</h1>' +
      '<p class="chico" style="max-width:70ch">Es un certificado interno de ZonaHack que acredita que completaste el curso en esta plataforma. No tiene validez oficial ni académica.</p>' +
      '<div class="cert-prev"><canvas id="certCanvas" width="1600" height="1130"></canvas></div>' +
      '<div class="fila" style="margin-top:14px"><button class="btn verde" id="certBajar">Descargar PNG</button><a class="btn sec" href="#/perfil">Volver al perfil</a></div>';
    sha('SHA-256', [E.uid, c.id, info.ts, nombre].join('|')).then(function (h) {
      var codigo = ('ZHCD-' + h.slice(0, 4) + '-' + h.slice(4, 8) + '-' + h.slice(8, 12)).toUpperCase();
      dibujarCert($('#certCanvas'), nombre, c.titulo, fecha(info.ts), codigo).then(function () {
        $('#certBajar').onclick = function () {
          $('#certCanvas').toBlob(function (b) { descargar('certificado-' + c.id + '.png', b); }, 'image/png');
        };
      });
    });
  };
  function dibujarCert(cv, nombre, curso, f, codigo) {
    var cargas = ['700 60px "CD Archivo"', '400 30px "CD Archivo"', '400 24px "CD Mono"'].map(function (x) { return document.fonts ? document.fonts.load(x) : Promise.resolve(); });
    return Promise.all(cargas).catch(function () {}).then(function () {
      var g = cv.getContext('2d'), W = cv.width, H = cv.height;
      var fondo = g.createLinearGradient(0, 0, W, H);
      fondo.addColorStop(0, '#0a1220'); fondo.addColorStop(1, '#070b12');
      g.fillStyle = fondo; g.fillRect(0, 0, W, H);
      var rad = g.createRadialGradient(W * .85, 0, 10, W * .85, 0, 900);
      rad.addColorStop(0, 'rgba(61,139,255,.28)'); rad.addColorStop(1, 'rgba(61,139,255,0)');
      g.fillStyle = rad; g.fillRect(0, 0, W, H);
      var rad2 = g.createRadialGradient(0, H, 10, 0, H, 800);
      rad2.addColorStop(0, 'rgba(155,109,255,.22)'); rad2.addColorStop(1, 'rgba(155,109,255,0)');
      g.fillStyle = rad2; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(120,160,220,.06)'; g.lineWidth = 1;
      for (var x = 0; x < W; x += 50) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (var y = 0; y < H; y += 50) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.fillStyle = '#3d8bff'; g.fillRect(110, 120, 6, 120);
      g.fillStyle = '#e6edf7'; g.font = '700 34px "CD Archivo", Arial'; g.fillText('ZONAHACK', 140, 160);
      g.fillStyle = '#3ef08a'; g.font = '500 24px "CD Mono", monospace'; g.fillText('// CYBER DIVISION', 140, 200);
      g.fillStyle = '#9fb0c8'; g.font = '400 24px "CD Mono", monospace'; g.fillText('CERTIFICADO INTERNO DE FINALIZACIÓN', 140, 236);
      g.fillStyle = '#9fb0c8'; g.font = '400 30px "CD Archivo", Arial'; g.fillText('Se certifica que', 140, 410);
      g.fillStyle = '#ffffff'; g.font = '700 84px "CD Archivo", Arial'; ajustar(g, nombre, 140, 510, W - 280, 84);
      g.fillStyle = '#9fb0c8'; g.font = '400 30px "CD Archivo", Arial'; g.fillText('completó el curso', 140, 600);
      g.fillStyle = '#77b0ff'; g.font = '700 58px "CD Archivo", Arial'; ajustar(g, curso, 140, 680, W - 280, 58);
      g.fillStyle = '#9fb0c8'; g.font = '400 26px "CD Archivo", Arial';
      g.fillText('Cuatro lecciones, ejercicios prácticos y cuestionario final aprobado.', 140, 750);
      g.strokeStyle = 'rgba(120,160,220,.25)'; g.beginPath(); g.moveTo(140, 900); g.lineTo(W - 140, 900); g.stroke();
      g.fillStyle = '#6b7d97'; g.font = '400 22px "CD Mono", monospace';
      g.fillText('FECHA', 140, 950); g.fillText('CÓDIGO', 620, 950);
      g.fillStyle = '#e6edf7'; g.font = '500 28px "CD Mono", monospace';
      g.fillText(f, 140, 992); g.fillText(codigo, 620, 992);
      g.fillStyle = '#6b7d97'; g.font = '400 20px "CD Archivo", Arial';
      g.fillText('offlinevideoplayer.vercel.app/cyber · Sin validez oficial ni académica', 140, 1060);
    });
  }
  function ajustar(g, txt, x, y, max, tam) {
    var t = tam;
    while (g.measureText(txt).width > max && t > 24) { t -= 4; g.font = g.font.replace(/\d+px/, t + 'px'); }
    g.fillText(txt, x, y);
  }

  /* ---------- vista: biblioteca ---------- */
  var SECCIONES_B = { principiantes: 'Para empezar', linux: 'Linux', redes: 'Redes', web: 'Seguridad web', python: 'Python', 'buenas-practicas': 'Buenas prácticas' };
  ZHC.vistas.biblio = function (main, r) {
    var B = window.ZHC_BIBLIO || { guias: [], glosario: [], casos: [], recursos: [] };
    if (r.a === 'guia') {
      var g = B.guias.filter(function (x) { return x.id === r.b; })[0];
      if (!g) { main.innerHTML = '<p class="vacio">Esa guía no existe.</p>'; return; }
      main.innerHTML = '<div class="migas"><a href="#/biblio">Biblioteca</a><span>/</span><span>' + esc(SECCIONES_B[g.seccion] || g.seccion) + '</span></div><article class="leccion"><h1>' + esc(g.titulo) + '</h1><p class="chico">' + esc(g.resumen) + '</p>' + bloques(g.contenido) + '<a class="btn sec" href="#/biblio">Volver a la biblioteca</a></article>';
      return;
    }
    var pest = r.a || 'guias';
    var cuerpo = '';
    if (pest === 'guias') {
      cuerpo = Object.keys(SECCIONES_B).map(function (s) {
        var gs = B.guias.filter(function (g) { return g.seccion === s; });
        if (!gs.length) return '';
        return '<div class="tool-grupo">' + esc(SECCIONES_B[s]) + '</div><div class="grilla">' + gs.map(function (g) {
          return '<a class="tarjeta azul" href="#/biblio/guia/' + esc(g.id) + '"><span class="ico">' + icono('libro') + '</span><h3>' + esc(g.titulo) + '</h3><p>' + esc(g.resumen) + '</p></a>';
        }).join('') + '</div>';
      }).join('');
    } else if (pest === 'glosario') {
      var letra = '';
      cuerpo = '<label class="campo"><span>Buscar en el glosario</span><input type="search" id="gBusca" placeholder="Ej: firewall, hash, phishing"></label><dl class="glosario panel" id="gLista">' +
        B.glosario.slice().sort(function (a, b) { return a.termino.localeCompare(b.termino, 'es'); }).map(function (t) {
          var l = t.termino.charAt(0).toUpperCase(), cab = '';
          if (l !== letra) { letra = l; cab = '<div class="letra" data-letra>' + esc(l) + '</div>'; }
          return cab + '<div data-t="' + esc(norm(t.termino + ' ' + t.def)) + '"><dt>' + esc(t.termino) + '</dt><dd>' + md(t.def) + '</dd></div>';
        }).join('') + '</dl>';
    } else if (pest === 'casos') {
      cuerpo = '<div class="grilla dos">' + B.casos.slice().sort(function (a, b) { return a.anio - b.anio; }).map(function (c) {
        return '<div class="tarjeta violeta"><div class="chips"><span class="chip">' + esc(c.anio) + '</span></div><h3>' + esc(c.titulo) + '</h3><p>' + md(c.resumen) + '</p><p><strong style="color:var(--verde2)">Qué se aprendió:</strong> ' + md(c.leccion) + '</p></div>';
      }).join('') + '</div>';
    } else if (pest === 'recursos') {
      cuerpo = '<p class="chico">Recursos gratuitos y documentación oficial. Se abren en una pestaña nueva, fuera de ZonaHack.</p><div class="grilla">' + B.recursos.map(function (x) {
        return '<a class="tarjeta verde" href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer"><div class="chips"><span class="chip">' + esc(x.tipo) + '</span></div><h3>' + esc(x.nombre) + '</h3><p>' + esc(x.desc) + '</p><div class="meta"><span>' + esc(x.url.replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</span></div></a>';
      }).join('') + '</div>';
    }
    main.innerHTML = '<span class="etiqueta">Biblioteca</span><h1>Biblioteca de ciberseguridad</h1><p class="chico" style="max-width:70ch">Guías cortas para consultar, un glosario, casos históricos y recursos oficiales gratuitos.</p>' +
      '<div class="pestanas" role="tablist">' + [['guias', 'Guías (' + B.guias.length + ')'], ['glosario', 'Glosario (' + B.glosario.length + ')'], ['casos', 'Casos históricos (' + B.casos.length + ')'], ['recursos', 'Recursos (' + B.recursos.length + ')']].map(function (p) {
        return '<button role="tab" aria-selected="' + (p[0] === pest) + '" class="' + (p[0] === pest ? 'activo' : '') + '" data-p="' + p[0] + '">' + esc(p[1]) + '</button>';
      }).join('') + '</div>' + cuerpo;
    $$('.pestanas button', main).forEach(function (b) { b.onclick = function () { ZHC.ir('#/biblio/' + b.getAttribute('data-p')); }; });
    var gb = $('#gBusca');
    if (gb) gb.oninput = function () {
      var q = norm(gb.value);
      $$('#gLista [data-t]').forEach(function (d) { d.style.display = !q || d.getAttribute('data-t').indexOf(q) >= 0 ? '' : 'none'; });
      $$('#gLista [data-letra]').forEach(function (d) { d.style.display = q ? 'none' : ''; });
    };
  };

  /* ---------- vista: perfil ---------- */
  ZHC.vistas.perfil = function (main) {
    var n = nivelDe(E.xp);
    var c = cifras();
    var cuenta = ZHC.cuentaZH();
    var certs = ZHC.cursos().filter(function (x) { return E.cursos[x.id]; });
    var dias = Object.keys(E.dias).length;
    main.innerHTML = '<span class="etiqueta">Perfil de estudiante</span><h1>' + esc(ZHC.nombre() || 'Estudiante sin nombre') + '</h1>' +
      '<div class="cols"><div>' +
        bloqueEstado() +
        '<section class="seccion"><h2>Insignias</h2><div class="insignias">' + INSIGNIAS.map(function (i) {
          var si = !!E.insignias[i.id];
          return '<div class="insignia ' + (si ? 'si' : '') + '">' + icono(i.ic) + '<b>' + esc(i.t) + '</b><span>' + esc(i.d) + (si ? '<br>' + fecha(E.insignias[i.id]) : '') + '</span></div>';
        }).join('') + '</div></section>' +
        '<section class="seccion"><h2>Certificados</h2>' + (certs.length ? '<div class="grilla">' + certs.map(function (x) {
          return '<a class="tarjeta verde" href="#/cert/' + esc(x.id) + '"><span class="ico">' + icono('medalla') + '</span><h3>' + esc(x.titulo) + '</h3><div class="meta"><span>' + fecha(E.cursos[x.id].ts) + '</span></div></a>';
        }).join('') + '</div>' : '<p class="vacio">Todavía no completaste ningún curso. Cuando termines uno, el certificado aparece acá.</p>') + '</section>' +
        '<section class="seccion"><h2>Estadísticas</h2><div class="panel tabla-wrap"><table class="tabla"><tbody>' +
          fila('Días con actividad', dias) + fila('Lecciones leídas', c.lecciones) + fila('Ejercicios resueltos', Object.keys(E.ejercicios).length) +
          fila('Cuestionarios aprobados', Object.keys(E.quizzes).filter(function (k) { return E.quizzes[k].aprobado; }).length) + fila('Laboratorios completos', c.labs + ' de ' + ZHC.labs.length) +
          fila('Banderas CTF', c.banderas + ' de ' + ZHC.retos.length + ' (' + c.pts + ' puntos)') + fila('Herramientas usadas', Object.keys(E.tools).length + ' de ' + ZHC.tools.length) +
          fila('Comandos en la terminal', E.terminal) + fila('XP esta semana', ZHC.xpSemanaActual()) + fila('Estudiante desde', fecha(E.creado)) +
        '</tbody></table></div></section>' +
        '<section class="seccion"><h2>Historial de aprendizaje</h2><div class="panel">' + (E.historial.length ? '<ul class="historial">' + E.historial.slice(0, 40).map(function (h) {
          return '<li><time>' + fechaHora(h.ts) + '</time><span>' + esc(h.texto) + '</span>' + (h.xp ? '<b>+' + h.xp + '</b>' : '') + '</li>';
        }).join('') + '</ul>' : '<p class="vacio">Acá va a aparecer lo que vayas haciendo.</p>') + '</div></section>' +
      '</div><aside class="lateral">' +
        '<div class="panel"><h3>Tu nombre</h3>' + (cuenta ?
          '<p class="chico">Estás con tu cuenta de ZonaHack, así que se usa tu usuario <strong>' + esc(ZHC.nombre()) + '</strong>.</p>' :
          '<p class="chico">Sin cuenta, elegí un apodo para el ranking y los certificados (3 a 16 letras, números, punto, guion o guion bajo).</p><div class="fila"><input type="text" id="pNick" class="crece mono" maxlength="16" value="' + esc(E.nick) + '" aria-label="Apodo"><button class="btn chico" id="pNickOk">Guardar</button></div><p class="chico" style="margin-top:8px"><a href="/login.html?next=%2Fcyber">Entrar con mi cuenta de ZonaHack</a></p>') +
        '</div>' +
        '<div class="panel"><h3>Ranking público</h3><p class="chico">Si lo activás, tu apodo, XP, nivel y puntos del CTF se publican en el ranking de Cyber Division. Nada más. Podés sacarte cuando quieras.</p>' +
          '<label class="check"><input type="checkbox" id="pPublico" ' + (E.publico ? 'checked' : '') + '> Aparecer en el ranking</label><p class="chico" id="pPubMsg" style="margin-top:8px"></p></div>' +
        '<div class="panel"><h3>Tus datos</h3><p class="chico">Todo tu progreso vive en este navegador. Podés llevártelo a otro equipo con un archivo.</p>' +
          '<div class="fila"><button class="btn sec chico" id="pExp">Exportar</button><label class="btn sec chico" style="cursor:pointer">Importar<input type="file" id="pImp" accept="application/json" hidden></label><button class="btn peligro chico" id="pBorrar">Borrar todo</button></div></div>' +
      '</aside></div>';
    var bn = $('#pNickOk');
    if (bn) bn.onclick = function () {
      var v = $('#pNick').value.trim();
      if (!ZHC.nickValido(v)) { aviso('El apodo tiene que tener de 3 a 16 caracteres: letras, números, punto, guion o guion bajo.'); return; }
      E.nick = v; guardar(); ZHC.ranking.programar(); aviso('Listo, ahora sos <b>' + esc(v) + '</b>'); render();
    };
    $('#pPublico').onchange = function () {
      var msg = $('#pPubMsg');
      if (this.checked && !ZHC.nombre()) { this.checked = false; msg.textContent = 'Primero elegí un apodo.'; return; }
      E.publico = this.checked; guardar();
      if (E.publico) { msg.textContent = 'Subiendo tus puntos...'; ZHC.ranking.subir().then(function () { msg.textContent = 'Ya aparecés en el ranking.'; }); }
      else { msg.textContent = 'Sacando tus datos del ranking...'; ZHC.ranking.quitar().then(function () { msg.textContent = 'Ya no aparecés en el ranking.'; }); }
    };
    $('#pExp').onclick = function () { descargar('cyber-division-progreso.json', JSON.stringify(E, null, 2), 'application/json'); };
    $('#pImp').onchange = function () {
      var f = this.files[0]; if (!f) return;
      f.text().then(function (t) {
        var d = JSON.parse(t);
        if (!d || d.v !== 1 || typeof d.xp !== 'number') throw new Error('formato');
        localStorage.setItem(CLAVE, JSON.stringify(d)); location.reload();
      }).catch(function () { aviso('Ese archivo no es un progreso de Cyber Division.'); });
    };
    $('#pBorrar').onclick = function () {
      if (!confirm('Se borra todo tu progreso de Cyber Division en este navegador: XP, cursos, insignias y certificados. No se puede deshacer. ¿Seguimos?')) return;
      var era = E.publico;
      (era ? ZHC.ranking.quitar() : Promise.resolve()).then(function () { localStorage.removeItem(CLAVE); location.hash = '#/'; location.reload(); });
    };
  };
  function fila(a, b) { return '<tr><th>' + esc(a) + '</th><td class="mono">' + esc(b) + '</td></tr>'; }

  /* ---------- arranque ---------- */
  ZHC.iniciar = function () {
    marcarDia(); guardar();
    pintarBarra();
    var mb = $('#menuBtn');
    if (mb) mb.onclick = function () { var n = $('#nav'); var ab = n.classList.toggle('abierto'); mb.setAttribute('aria-expanded', ab ? 'true' : 'false'); };
    window.addEventListener('hashchange', render);
    render();
    revisarInsignias();
    if (window.ZH_AUTH && window.ZH_AUTH.ready && window.ZH_AUTH.ready.then) {
      window.ZH_AUTH.ready.then(function () { pintarBarra(); if (ZHC.cuentaZH() && ruta().sec === 'perfil') render(); }).catch(function () {});
    }
  };
})();
