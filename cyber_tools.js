/* ZonaHack // Cyber Division: Cyber Tools
   Herramientas que corren en el navegador. Ninguna manda datos a ZonaHack.
   Cuando algo necesita un servicio externo, la herramienta lo avisa antes. */
(function () {
  'use strict';
  var Z = window.ZHC, u = Z.u, esc = u.esc, md = u.md, $ = u.$, $$ = u.$$;

  function tool(t) { Z.tools.push(t); Z.toolMap[t.id] = t; }
  function cargarScript(src) {
    return new Promise(function (ok, mal) {
      if (document.querySelector('script[data-src="' + src + '"]')) return ok();
      var s = document.createElement('script'); s.src = src; s.setAttribute('data-src', src);
      s.onload = function () { ok(); }; s.onerror = function () { mal(new Error('No se pudo cargar ' + src)); };
      document.head.appendChild(s);
    });
  }
  Z.cargarScript = cargarScript;
  function conTimeout(p, ms) {
    return Promise.race([p, new Promise(function (_, mal) { setTimeout(function () { mal(new Error('tiempo')); }, ms); })]);
  }
  function senal(nivel, txt) { return '<div class="senal ' + nivel + '"><i></i><div>' + txt + '</div></div>'; }
  function copiarBtn(id) { return '<button class="btn sec chico" data-copiar="' + id + '">Copiar</button>'; }
  function activarCopiar(cont) {
    $$('[data-copiar]', cont).forEach(function (b) {
      b.onclick = function () {
        var el = document.getElementById(b.getAttribute('data-copiar'));
        var txt = el ? (el.value !== undefined ? el.value : el.textContent) : '';
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { Z.aviso('Copiado'); }).catch(function () { Z.aviso('No se pudo copiar, seleccioná el texto a mano.'); });
      };
    });
  }
  function bytesLegibles(n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(2) + ' MB';
  }
  Z.bytesLegibles = bytesLegibles;

  /* ---------- MD5 (solo para comparar con sumas viejas, no es seguro) ---------- */
  function md5(bytes) {
    function add(x, y) { return (x + y) | 0; }
    function rol(x, c) { return (x << c) | (x >>> (32 - c)); }
    var K = [], S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
    for (var i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
    var len = bytes.length, nbloq = ((len + 8) >> 6) + 1, w = new Int32Array(nbloq * 16);
    for (i = 0; i < len; i++) w[i >> 2] |= bytes[i] << ((i % 4) * 8);
    w[len >> 2] |= 0x80 << ((len % 4) * 8);
    w[nbloq * 16 - 2] = (len * 8) | 0;
    w[nbloq * 16 - 1] = Math.floor(len / 536870912);
    var a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476;
    for (var o = 0; o < w.length; o += 16) {
      var A = a0, B = b0, C = c0, D = d0;
      for (i = 0; i < 64; i++) {
        var F, g;
        if (i < 16) { F = (B & C) | (~B & D); g = i; }
        else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        var t = D; D = C; C = B;
        B = add(B, rol(add(add(A, F), add(K[i], w[o + g])), S[i]));
        A = t;
      }
      a0 = add(a0, A); b0 = add(b0, B); c0 = add(c0, C); d0 = add(d0, D);
    }
    var out = '';
    [a0, b0, c0, d0].forEach(function (v) { for (var j = 0; j < 4; j++) { var x = (v >>> (j * 8)) & 255; out += (x < 16 ? '0' : '') + x.toString(16); } });
    return out;
  }
  Z.md5 = md5;
  function todosLosHashes(bytes) {
    return Promise.all(['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'].map(function (a) { return u.sha(a, bytes); })).then(function (r) {
      return { 'MD5': md5(bytes), 'SHA-1': r[0], 'SHA-256': r[1], 'SHA-384': r[2], 'SHA-512': r[3] };
    });
  }

  /* ---------- análisis de URLs (compartido) ---------- */
  var SUFIJOS2 = ['com.ar', 'gob.ar', 'gov.ar', 'org.ar', 'net.ar', 'edu.ar', 'int.ar', 'mil.ar', 'tur.ar', 'co.uk', 'org.uk', 'gov.uk', 'ac.uk', 'com.br', 'gov.br', 'com.mx', 'gob.mx', 'com.es', 'com.co', 'gov.co', 'com.pe', 'gob.pe', 'com.uy', 'gub.uy', 'cl', 'com.au', 'co.jp', 'com.cn'];
  var MARCAS = {
    mercadolibre: ['mercadolibre.com.ar', 'mercadolibre.com', 'mercadolivre.com.br'], mercadopago: ['mercadopago.com.ar', 'mercadopago.com'],
    galicia: ['bancogalicia.com', 'galicia.ar'], santander: ['santander.com.ar', 'santander.com'], bbva: ['bbva.com.ar', 'bbva.com'], macro: ['macro.com.ar'],
    bna: ['bna.com.ar'], afip: ['afip.gob.ar', 'arca.gob.ar'], arca: ['arca.gob.ar'], anses: ['anses.gob.ar'], whatsapp: ['whatsapp.com', 'whatsapp.net', 'wa.me'],
    instagram: ['instagram.com'], facebook: ['facebook.com', 'fb.com'], google: ['google.com', 'google.com.ar', 'goo.gl', 'youtube.com'], microsoft: ['microsoft.com', 'live.com', 'office.com', 'microsoftonline.com'],
    apple: ['apple.com', 'icloud.com'], paypal: ['paypal.com'], netflix: ['netflix.com'], correoargentino: ['correoargentino.com.ar'], andreani: ['andreani.com'],
    uala: ['uala.com.ar'], naranjax: ['naranjax.com'], brubank: ['brubank.com'], binance: ['binance.com'], amazon: ['amazon.com'], steam: ['steampowered.com', 'steamcommunity.com']
  };
  var TLD_RAROS = ['zip', 'mov', 'xyz', 'top', 'click', 'icu', 'tk', 'ml', 'ga', 'cf', 'gq', 'rest', 'cam', 'sbs', 'cfd', 'lol', 'buzz', 'monster', 'quest', 'cyou', 'bond', 'live', 'shop', 'online', 'site', 'fun'];
  var ACORTADORES = ['bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'is.gd', 'shorturl.at', 'acortar.link', 'rb.gy', 'ow.ly', 'goo.su', 'tiny.cc', 'bitly.com', 'rebrand.ly', 'linktr.ee', 's.id', 'v.gd'];
  var PALABRAS = ['login', 'signin', 'verific', 'actualiz', 'segur', 'cuenta', 'password', 'clave', 'token', 'premio', 'regalo', 'reintegro', 'suspend', 'bloque', 'desbloque', 'confirm', 'billetera', 'wallet', 'pago'];
  function dominioRegistrado(host) {
    var p = host.split('.');
    if (p.length <= 2) return host;
    var dos = p.slice(-2).join('.');
    if (SUFIJOS2.indexOf(dos) >= 0) return p.slice(-3).join('.');
    return dos;
  }
  function analizarURL(raw) {
    var s = String(raw || '').trim();
    var out = { url: s, senales: [], puntaje: 0, host: '', dominio: '' };
    if (!s) return out;
    function add(nivel, txt, pts) { out.senales.push({ nivel: nivel, txt: txt }); out.puntaje += pts || 0; }
    if (/^(javascript|data|vbscript):/i.test(s)) { add('alta', 'Usa el esquema `' + s.split(':')[0] + ':`, que ejecuta código o incrusta contenido en vez de llevarte a un sitio.', 60); return out; }
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'http://' + s;
    var noAscii = /[^\x00-\x7F]/.test(s.split('/').slice(0, 3).join('/'));
    var url;
    try { url = new URL(s); } catch (e) { add('media', 'No es una dirección válida.', 10); return out; }
    var host = url.hostname.toLowerCase().replace(/\.$/, '');
    out.host = host; out.dominio = dominioRegistrado(host);
    if (url.protocol === 'http:') add('media', 'No usa HTTPS: lo que escribas viaja sin cifrar.', 15);
    if (url.protocol === 'https:') add('ok', 'Usa HTTPS. Ojo: el candadito solo dice que la conexión está cifrada, no que el sitio sea legítimo.', 0);
    if (url.username || url.password) add('alta', 'Tiene un `@` antes del dominio. Todo lo que está antes del `@` se ignora: el sitio real es `' + host + '`.', 40);
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.indexOf(':') >= 0 || /^\[/.test(url.host)) add('alta', 'Apunta a una dirección IP en vez de a un dominio. Los sitios legítimos casi nunca te mandan así.', 35);
    if (noAscii) add('alta', 'El dominio tiene caracteres que no son ASCII. Puede ser un ataque homográfico (letras de otro alfabeto que se ven iguales).', 40);
    if (/(^|\.)xn--/.test(host)) add('alta', 'El dominio está en punycode (`xn--`), o sea que lleva letras especiales. Revisalo letra por letra.', 30);
    var tld = host.split('.').pop();
    if (TLD_RAROS.indexOf(tld) >= 0) add('media', 'Termina en `.' + tld + '`, una extensión barata muy usada en campañas de phishing. No es prueba de nada, pero suma.', 12);
    if (ACORTADORES.indexOf(host) >= 0) add('media', 'Es un acortador de enlaces: no se ve a dónde te lleva. Desconfiá si vino en un mensaje que no esperabas.', 15);
    var sub = host.split('.').length - out.dominio.split('.').length;
    if (sub >= 3) add('media', 'Tiene muchos subdominios (' + sub + '). Es un truco para que el principio de la dirección parezca de una marca conocida.', 15);
    var guiones = (out.dominio.match(/-/g) || []).length;
    if (guiones >= 2) add('media', 'El dominio tiene varios guiones, algo típico de sitios armados para imitar (por ejemplo `seguridad-banco-cliente`).', 10);
    var hostPlano = host.replace(/[^a-z0-9]/g, '');
    Object.keys(MARCAS).forEach(function (m) {
      if (hostPlano.indexOf(m) >= 0 || (url.pathname + url.search).toLowerCase().indexOf(m) >= 0) {
        var oficial = MARCAS[m].some(function (d) { return host === d || host.slice(-(d.length + 1)) === '.' + d; });
        if (!oficial) add('alta', 'Menciona a **' + m + '** pero el dominio real es `' + out.dominio + '`, que no es de esa marca.', 35);
        else add('ok', 'El dominio coincide con uno oficial de ' + m + '.', -10);
      }
    });
    var resto = (url.pathname + url.search).toLowerCase();
    var pal = PALABRAS.filter(function (p) { return resto.indexOf(p) >= 0 || hostPlano.indexOf(p) >= 0; });
    if (pal.length) add('media', 'Usa palabras típicas de engaño: ' + pal.map(function (p) { return '`' + p + '`'; }).join(', ') + '.', 6 * Math.min(pal.length, 3));
    if (url.port && ['80', '443'].indexOf(url.port) < 0) add('media', 'Usa el puerto ' + url.port + ', poco común para un sitio público.', 8);
    var redir = Array.from(url.searchParams.entries()).filter(function (kv) { return /^(https?:|\/\/)/i.test(kv[1]); });
    if (redir.length) add('media', 'Lleva otra dirección dentro de un parámetro (`' + redir[0][0] + '`). Puede ser una redirección hacia otro sitio.', 12);
    if (s.length > 140) add('info', 'Es muy larga (' + s.length + ' caracteres). Las direcciones largas suelen esconder el dominio real.', 4);
    if (/\.(exe|apk|scr|bat|js|vbs|msi|zip|rar|iso)(\?|$)/i.test(url.pathname)) add('alta', 'Descarga un archivo ejecutable o comprimido (`' + url.pathname.split('.').pop() + '`).', 25);
    out.puntaje = Math.max(0, out.puntaje);
    return out;
  }
  Z.analizarURL = analizarURL;
  function veredicto(p) {
    if (p >= 40) return { n: 'alta', t: 'Muy sospechoso' };
    if (p >= 18) return { n: 'media', t: 'Con señales de alerta' };
    return { n: 'ok', t: 'Sin señales fuertes' };
  }
  function informeURL(a) {
    var v = veredicto(a.puntaje);
    return '<div class="panel"><div class="fila" style="justify-content:space-between"><h3 style="margin:0">' + esc(v.t) + '</h3><span class="chip">puntaje ' + a.puntaje + '</span></div>' +
      (a.host ? '<p class="chico" style="margin-top:6px">Dominio real: <code>' + esc(a.dominio) + '</code>' + (a.host !== a.dominio ? ' · host completo: <code>' + esc(a.host) + '</code>' : '') + '</p>' : '') +
      a.senales.map(function (s) { return senal(s.nivel, md(s.txt)); }).join('') + '</div>';
  }
  function extraerURLs(txt) {
    var re = /\b((?:https?:\/\/|www\.)[^\s"'<>()]+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|ar|net|org|xyz|top|ly|io|co|me|info|site|online|shop|link|click|app|dev|gob|edu|br|mx|es|uy|cl|tk|ml|zip|mov)(?:\.[a-z]{2})?(?:\/[^\s"'<>()]*)?)/gi;
    var m, out = [], vistos = {};
    while ((m = re.exec(txt))) {
      var x = m[1].replace(/[.,;:!?)]+$/, '');
      if (!vistos[x]) { vistos[x] = 1; out.push(x); }
    }
    return out;
  }

  /* ---------- contraseñas (compartido) ---------- */
  var COMUNES = ('123456 123456789 12345678 password 12345 qwerty 1234567 111111 123123 abc123 password1 1234 1234567890 000000 iloveyou 654321 qwerty123 dragon monkey 123321 666666 7777777 1q2w3e4r 1qaz2wsx ' +
    'princess sunshine football baseball welcome admin root master letmein shadow superman batman trustno1 qwertyuiop asdfgh zxcvbnm passw0rd starwars pokemon charlie michael jordan ' +
    'contraseña contrasena clave hola holamundo hola123 teamo teamo123 amor amorcito princesa river riverplate boca bocajuniors argentina messi maradona futbol racing independiente sanlorenzo ' +
    'mariposa estrella tequiero corazon familia dios jesus martin lucas sofia valentina mateo camila gonzalo tomas juan maria facundo nicolas lionel ' +
    'abcdef abcd1234 aaaaaa 112233 121212 159753 147258 987654321 555555 asdasd qweqwe zaq12wsx juniors plate verano invierno rosario cordoba mendoza').split(' ');
  var FILAS = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm', '1234567890', 'abcdefghijklmnopqrstuvwxyz'];
  function desleet(s) { return s.replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!]/g, 'i').replace(/0/g, 'o').replace(/\$|5/g, 's').replace(/7/g, 't'); }
  function evaluarClave(p) {
    var r = { largo: p.length, pool: 0, bits: 0, patrones: [], comun: false };
    if (!p) return r;
    if (/[a-z]/.test(p)) r.pool += 26;
    if (/[A-Z]/.test(p)) r.pool += 26;
    if (/[0-9]/.test(p)) r.pool += 10;
    if (/[^a-zA-Z0-9]/.test(p)) r.pool += 33;
    if (/[^\x00-\x7F]/.test(p)) r.pool += 40;
    var bits = p.length * Math.log2(Math.max(r.pool, 1));
    var low = p.toLowerCase(), dl = desleet(low), base = dl.replace(/[\d!@#$%^&*._-]+$/g, '').replace(/^[\d]+/, '');
    if (COMUNES.indexOf(low) >= 0 || COMUNES.indexOf(dl) >= 0) { r.comun = true; r.patrones.push('Está en las listas de contraseñas más usadas.'); bits = Math.min(bits, 10); }
    else if (base.length >= 4 && COMUNES.indexOf(base) >= 0) { r.patrones.push('Es una contraseña muy común (`' + esc(base) + '`) con algo agregado al final o al principio.'); bits = Math.min(bits, 22); }
    var resto = dl, nPal = 0;
    COMUNES.filter(function (w) { return w.length >= 4 && /^[a-zñ]+$/.test(w); }).sort(function (a, b) { return b.length - a.length; }).forEach(function (w) {
      if (resto.indexOf(w) >= 0) { resto = resto.split(w).join(''); nPal++; }
    });
    if (nPal && !r.comun) {
      var b2 = resto.length * Math.log2(Math.max(r.pool, 1)) + 12 * nPal;
      if (b2 < bits) { bits = b2; r.patrones.push('Está armada con ' + (nPal === 1 ? 'una palabra muy usada' : nPal + ' palabras muy usadas') + ' en contraseñas (nombres, equipos, palabras comunes). Los diccionarios de ataque las prueban primero.'); }
    }
    if (/(.)\1{2,}/.test(p)) { r.patrones.push('Repite el mismo carácter varias veces seguidas.'); bits -= 8; }
    var seq = 0;
    FILAS.forEach(function (f) {
      for (var i = 0; i + 4 <= f.length; i++) { var t = f.substr(i, 4); if (low.indexOf(t) >= 0 || low.indexOf(t.split('').reverse().join('')) >= 0) seq++; }
    });
    if (seq) { r.patrones.push('Tiene secuencias de teclado o de abecedario (como `1234`, `qwer` o `abcd`).'); bits -= 6 * Math.min(seq, 3); }
    if (/(19|20)\d{2}/.test(p)) { r.patrones.push('Incluye algo que parece un año. Los atacantes prueban años primero.'); bits -= 6; }
    if (/\b\d{2}[\/.-]?\d{2}[\/.-]?(\d{2}|\d{4})\b/.test(p)) { r.patrones.push('Parece una fecha, como un cumpleaños.'); bits -= 8; }
    if (/^[A-Z][a-z]+\d+[!.]?$/.test(p)) { r.patrones.push('Sigue el molde Palabra + números + símbolo, el primero que prueban los diccionarios.'); bits -= 8; }
    if (/^\d+$/.test(p)) r.patrones.push('Son solo números.');
    r.bits = Math.max(0, Math.round(bits));
    return r;
  }
  function tiempo(seg) {
    if (!isFinite(seg) || seg > 3.15e17) return 'más que la edad del universo';
    if (seg < 1) return 'menos de un segundo';
    var u2 = [['año', 31557600], ['día', 86400], ['hora', 3600], ['minuto', 60], ['segundo', 1]];
    for (var i = 0; i < u2.length; i++) {
      if (seg >= u2[i][1]) {
        var n = seg / u2[i][1];
        if (u2[i][0] === 'año' && n >= 1e6) return (n >= 1e9 ? Math.round(n / 1e9) + ' mil millones de años' : Math.round(n / 1e6) + ' millones de años');
        n = Math.round(n);
        return n + ' ' + u2[i][0] + (n === 1 ? '' : (u2[i][0] === 'mes' ? 'es' : 's'));
      }
    }
    return Math.round(seg) + ' segundos';
  }
  Z.evaluarClave = evaluarClave; Z.tiempo = tiempo;
  function informeClave(p) {
    var r = evaluarClave(p);
    if (!p) return '<p class="vacio">Escribí una contraseña para analizarla. No sale de tu navegador.</p>';
    var intentos = Math.pow(2, r.bits) / 2;
    var nivel = r.bits < 28 ? ['alta', 'Muy débil', 10] : r.bits < 45 ? ['media', 'Débil', 35] : r.bits < 65 ? ['info', 'Aceptable', 60] : r.bits < 85 ? ['ok', 'Fuerte', 82] : ['ok', 'Muy fuerte', 100];
    var color = { alta: 'var(--rojo)', media: 'var(--ambar)', info: 'var(--azul)', ok: 'var(--verde)' }[nivel[0]];
    return '<div class="panel"><h3>' + nivel[1] + '</h3><div class="medidor"><div class="barra-xp"><i style="width:' + nivel[2] + '%;background:' + color + '"></i></div><b>' + r.bits + ' bits aprox.</b></div>' +
      '<div class="tabla-wrap"><table class="tabla"><tbody>' +
      '<tr><th>Largo</th><td>' + r.largo + ' caracteres</td></tr><tr><th>Juego de caracteres</th><td>' + r.pool + ' símbolos posibles por posición</td></tr>' +
      '<tr><th>Ataque en línea con límite de intentos</th><td>' + tiempo(intentos / (10 / 60)) + ' <span class="tenue">(10 intentos por minuto)</span></td></tr>' +
      '<tr><th>Robo de base con bcrypt</th><td>' + tiempo(intentos / 2e4) + ' <span class="tenue">(20 mil intentos por segundo)</span></td></tr>' +
      '<tr><th>Robo de base con hash rápido sin sal</th><td>' + tiempo(intentos / 1e10) + ' <span class="tenue">(10 mil millones por segundo, una GPU)</span></td></tr>' +
      '</tbody></table></div>' +
      (r.patrones.length ? '<h3 style="margin-top:14px">Lo que la debilita</h3>' + r.patrones.map(function (x) { return senal('media', md(x)); }).join('') : senal('ok', 'No encontré patrones comunes.')) +
      '<p class="chico" style="margin-top:12px">Es una estimación. Un atacante con datos tuyos (nombre, mascota, equipo) prueba esas palabras primero, así que lo que cuenta de verdad es que sea larga, al azar y única para cada sitio.</p></div>';
  }
  function pwned(p) {
    return u.sha('SHA-1', p).then(function (h) {
      h = h.toUpperCase();
      var pre = h.slice(0, 5), suf = h.slice(5);
      return conTimeout(fetch('https://api.pwnedpasswords.com/range/' + pre, { headers: { 'Add-Padding': 'true' }, cache: 'no-store', referrerPolicy: 'no-referrer' }), 12000)
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) {
          var n = 0;
          t.split('\n').some(function (l) { var x = l.trim().split(':'); if (x[0] === suf) { n = parseInt(x[1], 10) || 0; return true; } return false; });
          return n;
        });
    });
  }
  function bloquePwned(idInput) {
    return '<div class="panel"><h3>Comprobar si apareció en filtraciones</h3><p class="chico">Usa el servicio público Pwned Passwords con k-anonimato: tu navegador calcula el SHA-1 de la contraseña y manda solo los primeros 5 caracteres del hash. La contraseña nunca sale de tu equipo, pero sí se hace una consulta a api.pwnedpasswords.com.</p>' +
      '<button class="btn sec chico" data-pwned="' + idInput + '">Comprobar en filtraciones</button><div class="resultado" data-pwned-res></div></div>';
  }
  function activarPwned(cont) {
    $$('[data-pwned]', cont).forEach(function (b) {
      b.onclick = function () {
        var p = document.getElementById(b.getAttribute('data-pwned')).value;
        var res = b.parentNode.querySelector('[data-pwned-res]');
        if (!p) { res.className = 'resultado mal'; res.textContent = 'Primero escribí una contraseña.'; return; }
        res.className = 'resultado'; res.textContent = 'Consultando...';
        pwned(p).then(function (n) {
          if (n) { res.className = 'resultado mal'; res.innerHTML = '<strong>Apareció ' + n.toLocaleString('es-AR') + ' veces en filtraciones.</strong> No la uses en ningún lado y cambiala donde la tengas.'; }
          else { res.className = 'resultado ok'; res.textContent = 'No aparece en las filtraciones que conoce el servicio. Eso no la hace fuerte: también tiene que ser larga y única.'; }
        }).catch(function (e) { res.className = 'resultado mal'; res.textContent = 'No se pudo consultar el servicio (' + e.message + '). Puede estar caído o bloqueado por tu red.'; });
      };
    });
  }

  /* ---------- EXIF y metadatos (compartido) ---------- */
  var TAGS = { 0x010E: 'Descripción', 0x010F: 'Fabricante', 0x0110: 'Modelo', 0x0112: 'Orientación', 0x0131: 'Software', 0x0132: 'Fecha de modificación', 0x013B: 'Autor', 0x8298: 'Copyright',
    0x9003: 'Fecha de captura', 0x9004: 'Fecha de digitalización', 0xA434: 'Lente', 0xA433: 'Fabricante del lente', 0xA420: 'ID único de imagen', 0xA002: 'Ancho', 0xA003: 'Alto', 0x829A: 'Exposición', 0x829D: 'Apertura', 0x8827: 'ISO', 0x9286: 'Comentario', 0xA431: 'Número de serie del cuerpo', 0xA435: 'Número de serie del lente' };
  function leerExif(dv, inicio) {
    var res = {};
    if (dv.getUint32(inicio) !== 0x45786966) return res;
    var t = inicio + 6, le = dv.getUint16(t) === 0x4949;
    function u16(o) { return dv.getUint16(o, le); }
    function u32(o) { return dv.getUint32(o, le); }
    function valor(ent) {
      var tipo = u16(ent + 2), n = u32(ent + 4), tam = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8][tipo] || 1;
      var off = n * tam > 4 ? t + u32(ent + 8) : ent + 8;
      if (off + n * tam > dv.byteLength) return null;
      if (tipo === 2) { var s = ''; for (var i = 0; i < n; i++) { var c = dv.getUint8(off + i); if (!c) break; s += String.fromCharCode(c); } return s.trim(); }
      if (tipo === 3) return n === 1 ? u16(off) : Array.from({ length: n }, function (_, i) { return u16(off + i * 2); });
      if (tipo === 4) return n === 1 ? u32(off) : Array.from({ length: n }, function (_, i) { return u32(off + i * 4); });
      if (tipo === 5 || tipo === 10) { var arr = []; for (var j = 0; j < n; j++) { var a = tipo === 5 ? u32(off + j * 8) : dv.getInt32(off + j * 8, le), b = tipo === 5 ? u32(off + j * 8 + 4) : dv.getInt32(off + j * 8 + 4, le); arr.push(b ? a / b : 0); } return n === 1 ? arr[0] : arr; }
      if (tipo === 7) { var bs = ''; for (var k = 0; k < Math.min(n, 64); k++) { var cc = dv.getUint8(off + k); bs += cc >= 32 && cc < 127 ? String.fromCharCode(cc) : ''; } return bs.trim() || ('(' + n + ' bytes)'); }
      return null;
    }
    function ifd(off, mapa, destino) {
      if (off + 2 > dv.byteLength) return;
      var n = u16(off);
      for (var i = 0; i < n; i++) {
        var ent = off + 2 + i * 12; if (ent + 12 > dv.byteLength) break;
        var tag = u16(ent);
        if (tag === 0x8769) ifd(t + u32(ent + 8), TAGS, destino);
        else if (tag === 0x8825) { var g = {}; ifdGps(t + u32(ent + 8), g); if (Object.keys(g).length) destino.__gps = g; }
        else if (mapa[tag]) { var v = valor(ent); if (v !== null && v !== '') destino[mapa[tag]] = v; }
      }
    }
    function ifdGps(off, g) {
      if (off + 2 > dv.byteLength) return;
      var n = u16(off);
      for (var i = 0; i < n; i++) { var ent = off + 2 + i * 12; if (ent + 12 > dv.byteLength) break; g[u16(ent)] = valor(ent); }
    }
    try { ifd(t + u32(t + 4), TAGS, res); } catch (e) {}
    if (res.__gps && res.__gps[2] && res.__gps[4]) {
      var la = res.__gps[2], lo = res.__gps[4];
      var lat = la[0] + la[1] / 60 + la[2] / 3600, lon = lo[0] + lo[1] / 60 + lo[2] / 3600;
      if (res.__gps[1] === 'S') lat = -lat; if (res.__gps[3] === 'W') lon = -lon;
      res['Ubicación GPS'] = lat.toFixed(6) + ', ' + lon.toFixed(6);
    }
    delete res.__gps;
    return res;
  }
  function metaJPEG(buf) {
    var dv = new DataView(buf), out = { campos: {}, bloques: [] };
    if (dv.getUint16(0) !== 0xFFD8) return null;
    var o = 2;
    while (o + 4 < dv.byteLength) {
      if (dv.getUint8(o) !== 0xFF) break;
      var m = dv.getUint8(o + 1), len = dv.getUint16(o + 2);
      if (m === 0xDA || m === 0xD9) break;
      if (m === 0xE1) {
        if (dv.getUint32(o + 4) === 0x45786966) { out.bloques.push('EXIF (' + len + ' bytes)'); Object.assign(out.campos, leerExif(dv, o + 4)); }
        else out.bloques.push('XMP (' + len + ' bytes)');
      } else if (m === 0xED) out.bloques.push('IPTC / Photoshop (' + len + ' bytes)');
      else if (m === 0xFE) { var c = ''; for (var i = 0; i < Math.min(len - 2, 200); i++) c += String.fromCharCode(dv.getUint8(o + 4 + i)); out.campos['Comentario JPEG'] = c; }
      else if (m === 0xE2) out.bloques.push('Perfil de color ICC (' + len + ' bytes)');
      o += 2 + len;
    }
    return out;
  }
  function metaPNG(buf) {
    var dv = new DataView(buf), out = { campos: {}, bloques: [] };
    if (dv.getUint32(0) !== 0x89504E47) return null;
    var o = 8, dec = new TextDecoder('latin1');
    while (o + 8 < dv.byteLength) {
      var len = dv.getUint32(o), tipo = dec.decode(new Uint8Array(buf, o + 4, 4));
      if (tipo === 'tEXt' || tipo === 'iTXt' || tipo === 'zTXt') {
        var datos = new Uint8Array(buf, o + 8, Math.min(len, 4000)), txt = dec.decode(datos), k = txt.split('\0')[0];
        var v = tipo === 'tEXt' ? txt.slice(k.length + 1) : (tipo === 'iTXt' ? txt.split('\0').slice(-1)[0] : '(comprimido)');
        out.campos[k] = v.slice(0, 300);
      } else if (tipo === 'eXIf') { out.bloques.push('EXIF (' + len + ' bytes)'); }
      else if (tipo === 'tIME') { out.campos['Fecha de modificación'] = dv.getUint16(o + 8) + '-' + dv.getUint8(o + 10) + '-' + dv.getUint8(o + 11); }
      else if (tipo === 'IHDR') { out.campos['Ancho'] = dv.getUint32(o + 8); out.campos['Alto'] = dv.getUint32(o + 12); }
      if (tipo === 'IEND') break;
      o += 12 + len;
    }
    return out;
  }
  function metaPDF(buf) {
    var t = new TextDecoder('latin1').decode(new Uint8Array(buf));
    if (t.slice(0, 5) !== '%PDF-') return null;
    var out = { campos: { 'Versión PDF': t.slice(5, 8) }, bloques: [] };
    ['Title', 'Author', 'Subject', 'Keywords', 'Creator', 'Producer', 'CreationDate', 'ModDate'].forEach(function (k) {
      var m = t.match(new RegExp('/' + k + '\\s*\\(([^)]{0,300})\\)'));
      if (m) out.campos[k] = m[1];
    });
    var x = t.match(/<dc:creator>[\s\S]{0,400}?<rdf:li>([^<]{0,200})/);
    if (x) out.campos['Autor (XMP)'] = x[1];
    var tool = t.match(/<xmp:CreatorTool>([^<]{0,200})/); if (tool) out.campos['Herramienta (XMP)'] = tool[1];
    if (/<x:xmpmeta/.test(t)) out.bloques.push('XMP');
    if (/\/JavaScript|\/JS\s*[(<]/.test(t)) out.bloques.push('Contiene JavaScript embebido: revisalo con cuidado');
    if (/\/EmbeddedFile/.test(t)) out.bloques.push('Contiene archivos adjuntos embebidos');
    return out;
  }
  function metaOffice(file) {
    return cargarScript('/jszip.min.js').then(function () { return window.JSZip.loadAsync(file); }).then(function (zip) {
      var core = zip.file('docProps/core.xml'), app = zip.file('docProps/app.xml');
      if (!core && !app) return null;
      return Promise.all([core ? core.async('string') : '', app ? app.async('string') : '']).then(function (x) {
        var out = { campos: {}, bloques: ['Documento Office (OOXML)'] };
        var mapa = { 'dc:creator': 'Autor', 'cp:lastModifiedBy': 'Última modificación por', 'dcterms:created': 'Creado', 'dcterms:modified': 'Modificado', 'dc:title': 'Título', 'cp:revision': 'Revisión', 'Application': 'Aplicación', 'Company': 'Empresa', 'Manager': 'Responsable', 'TotalTime': 'Minutos de edición', 'Template': 'Plantilla' };
        Object.keys(mapa).forEach(function (k) {
          var m = (x[0] + x[1]).match(new RegExp('<' + k + '[^>]*>([^<]{0,300})</' + k + '>'));
          if (m && m[1].trim()) out.campos[mapa[k]] = m[1];
        });
        return out;
      });
    }).catch(function () { return null; });
  }
  function firmaArchivo(b) {
    var h = Array.from(b.slice(0, 8)).map(function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join(' ').toUpperCase();
    var tipos = [['FF D8 FF', 'JPEG'], ['89 50 4E 47', 'PNG'], ['47 49 46 38', 'GIF'], ['25 50 44 46', 'PDF'], ['50 4B 03 04', 'ZIP (también DOCX, XLSX, APK, JAR)'], ['4D 5A', 'Ejecutable de Windows (EXE/DLL)'], ['7F 45 4C 46', 'Ejecutable ELF (Linux)'], ['52 61 72 21', 'RAR'], ['1F 8B', 'GZIP'], ['49 44 33', 'MP3 con ID3'], ['52 49 46 46', 'RIFF (WAV, AVI o WebP)'], ['00 00 00', 'MP4/MOV (probable)'], ['37 7A BC AF', '7-Zip']];
    for (var i = 0; i < tipos.length; i++) if (h.indexOf(tipos[i][0]) === 0) return { hex: h, tipo: tipos[i][1] };
    return { hex: h, tipo: 'No reconocido' };
  }
  Z.meta = { jpeg: metaJPEG, png: metaPNG, pdf: metaPDF, firma: firmaArchivo };
  function analizarArchivo(file) {
    return file.slice(0, Math.min(file.size, 64 * 1048576)).arrayBuffer().then(function (buf) {
      var f = firmaArchivo(new Uint8Array(buf));
      var m = metaJPEG(buf) || metaPNG(buf) || metaPDF(buf);
      var p = m ? Promise.resolve(m) : (f.tipo.indexOf('ZIP') === 0 ? metaOffice(file) : Promise.resolve(null));
      return p.then(function (m2) { return { firma: f, meta: m2 }; });
    });
  }
  function tablaCampos(campos) {
    var ks = Object.keys(campos || {});
    if (!ks.length) return '<p class="vacio">No encontré metadatos legibles.</p>';
    var sens = /GPS|Autor|Fabricante|Modelo|serie|Software|Aplicación|Empresa|modificación por|Comentario|Author|Creator|Producer|único/i;
    return '<div class="tabla-wrap"><table class="tabla"><tbody>' + ks.map(function (k) {
      var v = campos[k]; if (Array.isArray(v)) v = v.join(', '); if (typeof v === 'number') v = Math.round(v * 1000) / 1000;
      return '<tr><th>' + esc(k) + (sens.test(k) ? ' <span class="chip media">sensible</span>' : '') + '</th><td class="mono">' + esc(v) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function zonaArchivo(id, texto, accept) {
    return '<label class="dropzone" id="' + id + '-zona"><input type="file" id="' + id + '" ' + (accept ? 'accept="' + accept + '"' : '') + ' hidden><strong>' + esc(texto) + '</strong><br><span class="chico">Hacé clic o arrastralo acá. No se sube a ningún lado.</span></label>';
  }
  function activarZona(id, alElegir) {
    var inp = document.getElementById(id), zona = document.getElementById(id + '-zona');
    inp.onchange = function () { if (inp.files[0]) alElegir(inp.files[0]); };
    zona.ondragover = function (e) { e.preventDefault(); zona.classList.add('sobre'); };
    zona.ondragleave = function () { zona.classList.remove('sobre'); };
    zona.ondrop = function (e) { e.preventDefault(); zona.classList.remove('sobre'); if (e.dataTransfer.files[0]) alElegir(e.dataTransfer.files[0]); };
  }
  Z.zonaArchivo = zonaArchivo; Z.activarZona = activarZona;

  /* =================== HERRAMIENTAS =================== */

  tool({ id: 'url', grupo: 'analisis', nombre: 'Analizador de URLs sospechosas', corto: 'Desarma un enlace y marca las señales de engaño.', icono: 'cadena', color: 'azul',
    desc: 'Pegá un enlace y la herramienta lo desarma: cuál es el dominio real, si usa trucos como el `@`, letras de otro alfabeto, subdominios engañosos o marcas que no corresponden.',
    instr: ['Pegá el enlace completo, tal como te llegó.', 'Mirá primero el dominio real: es lo único que dice a qué sitio vas.', 'Leé las señales. El puntaje es orientativo.'],
    limite: 'El análisis es local y heurístico: mira cómo está armada la dirección, no visita el sitio ni consulta listas negras. Para eso podés buscar el enlace en servicios como VirusTotal o urlscan.io, sabiendo que ahí sí lo estás compartiendo con un tercero.',
    render: function (c) {
      c.innerHTML = '<label class="campo"><span>Enlace</span><input type="text" id="tUrl" class="mono" placeholder="https://mercadolibre.com.ar.verificar-cuenta.xyz/login" spellcheck="false"></label><button class="btn" id="tUrlOk">Analizar</button><div id="tUrlRes" style="margin-top:14px"></div>';
      function go() { var v = $('#tUrl').value; if (!v.trim()) return; $('#tUrlRes').innerHTML = informeURL(analizarURL(v)); Z.registrarUso('url', 'el analizador de URLs'); }
      $('#tUrlOk').onclick = go; $('#tUrl').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    } });

  tool({ id: 'headers', grupo: 'analisis', nombre: 'Analizador de cabeceras HTTP', corto: 'Revisa las cabeceras de seguridad de un sitio.', icono: 'servidor', color: 'violeta',
    desc: 'Revisa si un sitio manda las cabeceras de seguridad recomendadas (HSTS, CSP, X-Content-Type-Options, Referrer-Policy y otras) y si filtra datos como la versión del servidor.',
    instr: ['Para ZonaHack, tocá Analizar este sitio: la lectura es directa y completa.', 'Para otro dominio que administres o tengas permiso de revisar, ejecutá `curl -sI https://tu-dominio` en una terminal y pegá la salida.', 'También podés probar la consulta directa, pero el navegador solo deja ver algunas cabeceras.'],
    limite: 'Por la política CORS, un navegador no puede leer las cabeceras completas de otro dominio. Por eso, para sitios externos lo confiable es pegar la salida de curl. La consulta directa muestra solo lo que el otro sitio expone.',
    render: function (c) {
      c.innerHTML = '<div class="pestanas"><button class="activo" data-m="propio">Este sitio</button><button data-m="pegar">Pegar cabeceras</button><button data-m="directo">Consulta directa</button></div><div id="hModo"></div><div id="hRes" style="margin-top:14px"></div>';
      var modos = {
        propio: '<p class="chico">Se pide la portada de ZonaHack y se leen todas las cabeceras de la respuesta.</p><button class="btn" id="hGo">Analizar este sitio</button>',
        pegar: '<label class="campo"><span>Salida de curl -sI</span><textarea id="hTxt" placeholder="HTTP/2 200&#10;content-type: text/html&#10;strict-transport-security: max-age=31536000"></textarea></label><button class="btn" id="hGo">Analizar</button>',
        directo: '<label class="campo"><span>URL (de un sitio tuyo o autorizado)</span><input type="text" id="hUrl" class="mono" placeholder="https://ejemplo.com"></label><button class="btn" id="hGo">Consultar</button>'
      };
      function modo(m) {
        $$('.pestanas button', c).forEach(function (b) { b.classList.toggle('activo', b.getAttribute('data-m') === m); });
        $('#hModo').innerHTML = modos[m]; $('#hRes').innerHTML = '';
        $('#hGo').onclick = function () {
          if (m === 'propio') fetch('/', { cache: 'no-store' }).then(function (r) { mostrar(cabsDe(r), 'Respuesta ' + r.status + ' de ' + location.host); }).catch(function (e) { $('#hRes').innerHTML = '<p class="resultado mal">No se pudo pedir la portada: ' + esc(e.message) + '</p>'; });
          if (m === 'pegar') { var h = {}; $('#hTxt').value.split(/\r?\n/).forEach(function (l) { var i = l.indexOf(':'); if (i > 0 && !/^HTTP\//i.test(l)) h[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim(); }); mostrar(h, 'Cabeceras pegadas'); }
          if (m === 'directo') {
            var url = $('#hUrl').value.trim(); if (!/^https?:\/\//.test(url)) url = 'https://' + url;
            $('#hRes').innerHTML = '<p class="chico">Consultando...</p>';
            conTimeout(fetch(url, { mode: 'cors', cache: 'no-store', referrerPolicy: 'no-referrer' }), 12000).then(function (r) {
              var h = cabsDe(r);
              mostrar(h, 'Respuesta ' + r.status + '. Solo se ven las cabeceras que ese sitio permite leer por CORS, así que una cabecera que falta acá puede estar igual.', true);
            }).catch(function () {
              $('#hRes').innerHTML = '<div class="limite">El navegador bloqueó la lectura (lo normal por CORS) o el sitio no respondió. Para ese dominio, usá la pestaña Pegar cabeceras con la salida de <code>curl -sI</code>.</div>';
            });
          }
          Z.registrarUso('headers', 'el analizador de cabeceras');
        };
      }
      function cabsDe(r) { var h = {}; r.headers.forEach(function (v, k) { h[k.toLowerCase()] = v; }); return h; }
      function mostrar(h, titulo, parcial) {
        var chequeos = [
          ['strict-transport-security', 'HSTS obliga a usar HTTPS en las próximas visitas.', function (v) { var m = /max-age=(\d+)/.exec(v); return m && +m[1] >= 15552000 ? 'ok' : 'media'; }],
          ['content-security-policy', 'CSP limita de dónde se cargan scripts y otros recursos. Es la mejor defensa contra XSS.', function (v) { return /unsafe-inline/.test(v) ? 'media' : 'ok'; }],
          ['x-content-type-options', 'Evita que el navegador adivine el tipo de archivo (debe ser nosniff).', function (v) { return /nosniff/i.test(v) ? 'ok' : 'media'; }],
          ['x-frame-options', 'Impide que te metan en un iframe ajeno (clickjacking). CSP frame-ancestors lo reemplaza.', function () { return 'ok'; }],
          ['referrer-policy', 'Controla qué dirección se envía al seguir un enlace.', function () { return 'ok'; }],
          ['permissions-policy', 'Apaga funciones como cámara o micrófono para el sitio y sus iframes.', function () { return 'ok'; }],
          ['cross-origin-opener-policy', 'Aísla la pestaña de las ventanas que abre.', function () { return 'ok'; }]
        ];
        var html = '<div class="panel"><h3>' + esc(titulo) + '</h3>';
        var ok = 0;
        chequeos.forEach(function (ch) {
          var v = h[ch[0]];
          if (v) { var n = ch[2](v); if (n === 'ok') ok++; html += senal(n, '<strong>' + esc(ch[0]) + '</strong>: ' + esc(ch[1]) + '<br><code>' + esc(v.slice(0, 300)) + (v.length > 300 ? '…' : '') + '</code>' + (n === 'media' ? '<br><span class="chico">Está, pero se puede ajustar.</span>' : '')); }
          else html += senal(parcial ? 'info' : (ch[0] === 'cross-origin-opener-policy' || ch[0] === 'permissions-policy' ? 'info' : 'alta'), '<strong>' + esc(ch[0]) + '</strong>: ' + (parcial ? 'no visible desde acá. ' : 'falta. ') + esc(ch[1]));
        });
        ['server', 'x-powered-by', 'x-aspnet-version'].forEach(function (k) { if (h[k]) html += senal('media', '<strong>' + esc(k) + '</strong>: <code>' + esc(h[k]) + '</code>. Revela tecnología del servidor; si incluye versión, conviene ocultarla.'); });
        html += '<p class="chico" style="margin-top:12px">Cabeceras de seguridad presentes y bien configuradas: ' + ok + ' de ' + chequeos.length + '.</p>';
        html += '<details><summary class="chico" style="cursor:pointer">Ver todas las cabeceras recibidas</summary><pre class="salida">' + esc(Object.keys(h).map(function (k) { return k + ': ' + h[k]; }).join('\n')) + '</pre></details></div>';
        $('#hRes').innerHTML = html;
      }
      $$('.pestanas button', c).forEach(function (b) { b.onclick = function () { modo(b.getAttribute('data-m')); }; });
      modo('propio');
    } });

  tool({ id: 'ssl', grupo: 'analisis', nombre: 'Comprobador de certificados SSL', corto: 'Verifica que el certificado de un dominio sea aceptado y busca su historial.', icono: 'candado', color: 'verde',
    desc: 'Hace dos comprobaciones reales: intenta una conexión HTTPS al dominio (si el certificado es inválido, vencido o de otro dominio, el navegador la corta) y busca los certificados emitidos para ese dominio en los registros públicos de Certificate Transparency.',
    instr: ['Escribí solo el dominio, sin https:// ni rutas.', 'Mirá si el navegador aceptó la conexión.', 'Revisá en el historial quién emitió los certificados y cuándo vencen.'],
    limite: 'Un navegador no deja leer los datos del certificado de otro sitio, así que la primera prueba solo dice aceptado o rechazado. El historial sale de crt.sh, un servicio público y gratuito que a veces está lento o no permite la consulta desde el navegador. Si falla, abrilo directo o usá SSL Labs.',
    render: function (c) {
      c.innerHTML = '<div class="fila"><input type="text" id="sDom" class="mono crece" placeholder="ejemplo.com" spellcheck="false" aria-label="Dominio"><button class="btn" id="sGo">Comprobar</button></div><div id="sRes" style="margin-top:14px"></div>';
      $('#sGo').onclick = function () {
        var d = $('#sDom').value.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
        if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)) { $('#sRes').innerHTML = '<p class="resultado mal">Escribí un dominio válido.</p>'; return; }
        Z.registrarUso('ssl', 'el comprobador de certificados');
        $('#sRes').innerHTML = '<div class="panel" id="sA"><h3>Conexión HTTPS</h3><p class="chico">Probando...</p></div><div class="panel" id="sB"><h3>Historial de certificados</h3><p class="chico">Consultando crt.sh, puede tardar...</p></div>';
        var t0 = performance.now();
        conTimeout(fetch('https://' + d + '/?zhc=' + Date.now(), { mode: 'no-cors', cache: 'no-store', referrerPolicy: 'no-referrer' }), 12000).then(function () {
          $('#sA').innerHTML = '<h3>Conexión HTTPS</h3>' + senal('ok', 'Tu navegador aceptó el certificado de <code>' + esc(d) + '</code> (conexión en ' + Math.round(performance.now() - t0) + ' ms). Eso significa que es válido, no venció y corresponde al dominio.');
        }).catch(function () {
          $('#sA').innerHTML = '<h3>Conexión HTTPS</h3>' + senal('alta', 'La conexión HTTPS falló. Puede ser un certificado inválido o vencido, que el dominio no exista, que no tenga HTTPS o que tu red lo bloquee. Desde el navegador no se puede saber cuál de esas es.');
        });
        conTimeout(fetch('https://crt.sh/?q=' + encodeURIComponent(d) + '&output=json&exclude=expired', { cache: 'no-store', referrerPolicy: 'no-referrer' }), 25000).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (lista) {
          if (!lista.length) { $('#sB').innerHTML = '<h3>Historial de certificados</h3><p class="vacio">No hay certificados vigentes registrados para ese dominio.</p>'; return; }
          lista.sort(function (a, b) { return new Date(b.not_before) - new Date(a.not_before); });
          var hoyMs = Date.now();
          $('#sB').innerHTML = '<h3>Certificados vigentes (' + lista.length + ')</h3><div class="tabla-wrap"><table class="tabla"><thead><tr><th>Nombres</th><th>Emisor</th><th>Desde</th><th>Vence</th></tr></thead><tbody>' + lista.slice(0, 12).map(function (x) {
            var dias = Math.round((new Date(x.not_after) - hoyMs) / 86400000);
            return '<tr><td class="mono">' + esc(String(x.name_value).split('\n').slice(0, 3).join(', ')) + '</td><td>' + esc((String(x.issuer_name).match(/O=([^,]+)/) || [0, x.issuer_name])[1]) + '</td><td class="mono">' + esc(String(x.not_before).slice(0, 10)) + '</td><td class="mono">' + esc(String(x.not_after).slice(0, 10)) + ' <span class="chip ' + (dias < 15 ? 'dificil' : 'facil') + '">' + dias + ' días</span></td></tr>';
          }).join('') + '</tbody></table></div><p class="chico">Fuente: registros de Certificate Transparency vía crt.sh. Si ves certificados que no pediste para tu dominio, investigalo.</p>';
        }).catch(function () {
          $('#sB').innerHTML = '<h3>Historial de certificados</h3><div class="limite">No se pudo consultar crt.sh desde el navegador (puede estar saturado o no permitirlo por CORS). Podés abrir <a href="https://crt.sh/?q=' + encodeURIComponent(d) + '" target="_blank" rel="noopener noreferrer">crt.sh</a> o <a href="https://www.ssllabs.com/ssltest/analyze.html?d=' + encodeURIComponent(d) + '" target="_blank" rel="noopener noreferrer">SSL Labs</a> en otra pestaña.</div>';
        });
      };
    } });

  tool({ id: 'hash-archivo', grupo: 'analisis', nombre: 'Analizador de archivos por hash', corto: 'Calcula los hashes de un archivo y los compara con el publicado.', icono: 'archivo', color: 'azul',
    desc: 'Calcula MD5, SHA-1, SHA-256 y SHA-512 de un archivo sin subirlo, detecta su tipo real por los primeros bytes y lo compara con el hash que publicó quien lo distribuye.',
    instr: ['Elegí el archivo (por ejemplo, un instalador o una ISO).', 'Pegá el hash que figura en la página oficial de descarga.', 'Si no coincide, el archivo está dañado o fue modificado: no lo uses.'],
    limite: 'Que el hash coincida prueba que el archivo es idéntico al publicado, no que sea seguro. Para saber si un hash es conocido como malicioso podés buscarlo en VirusTotal (eso sí lo consulta un tercero). Archivos de más de 1 GB pueden trabar el navegador.',
    render: function (c) {
      c.innerHTML = zonaArchivo('haFile', 'Elegí un archivo') + '<label class="campo" style="margin-top:12px"><span>Hash esperado (opcional)</span><input type="text" id="haEsp" class="mono" placeholder="pegá acá el SHA-256 publicado"></label><div id="haRes"></div>';
      var ultimo = null;
      function comparar() {
        if (!ultimo) return;
        var e = $('#haEsp').value.trim().toLowerCase().replace(/\s/g, ''), box = $('#haCmp');
        if (!e) { box.innerHTML = ''; return; }
        var alg = Object.keys(ultimo).filter(function (k) { return ultimo[k] === e; })[0];
        box.innerHTML = alg ? senal('ok', '<strong>Coincide</strong> con el ' + alg + '. El archivo es idéntico al publicado.') : senal('alta', '<strong>No coincide</strong> con ninguno de los hashes calculados. No uses el archivo y descargalo de nuevo desde la fuente oficial.');
      }
      $('#haEsp').oninput = comparar;
      activarZona('haFile', function (f) {
        if (f.size > 1073741824) { $('#haRes').innerHTML = '<p class="resultado mal">El archivo pesa más de 1 GB. Para eso usá sha256sum o Get-FileHash en tu computadora.</p>'; return; }
        $('#haRes').innerHTML = '<p class="chico">Calculando...</p>';
        f.arrayBuffer().then(function (buf) {
          var b = new Uint8Array(buf), firma = firmaArchivo(b);
          return todosLosHashes(b).then(function (h) {
            ultimo = h;
            var ext = (f.name.split('.').pop() || '').toLowerCase();
            $('#haRes').innerHTML = '<div class="panel"><h3>' + esc(f.name) + '</h3><p class="chico">' + bytesLegibles(f.size) + ' · primeros bytes <code>' + esc(firma.hex) + '</code> · tipo real: <strong>' + esc(firma.tipo) + '</strong></p>' +
              (firma.tipo.indexOf('Ejecutable') === 0 && ['exe', 'dll', 'msi', 'scr', 'com'].indexOf(ext) < 0 ? senal('alta', 'Es un ejecutable aunque su extensión dice <code>.' + esc(ext) + '</code>. Es un truco típico para engañar.') : '') +
              '<div class="tabla-wrap"><table class="tabla"><tbody>' + Object.keys(h).map(function (k) { return '<tr><th>' + k + (k === 'MD5' || k === 'SHA-1' ? ' <span class="chip media">obsoleto</span>' : '') + '</th><td class="mono" id="ha-' + k + '">' + h[k] + '</td><td>' + copiarBtn('ha-' + k) + '</td></tr>'; }).join('') + '</tbody></table></div><div id="haCmp"></div></div>';
            activarCopiar(c); comparar();
            Z.registrarUso('hash-archivo', 'el analizador de archivos por hash');
          });
        }).catch(function (e) { $('#haRes').innerHTML = '<p class="resultado mal">No se pudo leer el archivo: ' + esc(e.message) + '</p>'; });
      });
    } });

  function toolHashTexto(id, algo, nombre) {
    tool({ id: id, grupo: 'analisis', nombre: 'Generador ' + algo, corto: 'Calcula el ' + algo + ' de un texto.', icono: 'hash', color: algo === 'SHA-256' ? 'verde' : 'violeta',
      desc: 'Calcula el hash ' + algo + ' de un texto con la API criptográfica del navegador (Web Crypto). El mismo texto siempre da el mismo resultado y cualquier cambio mínimo lo cambia por completo.',
      instr: ['Escribí o pegá el texto.', 'El hash se actualiza solo.', 'Probá cambiar una sola letra y mirá cómo cambia todo el resultado.'],
      limite: 'Un hash no es cifrado: no se puede descifrar, pero sí adivinar probando. Para guardar contraseñas no alcanza con ' + algo + ' solo, hace falta una función lenta como bcrypt o Argon2.',
      render: function (c) {
        c.innerHTML = '<label class="campo"><span>Texto</span><textarea id="' + id + 'T" placeholder="hola"></textarea></label><div class="fila" style="justify-content:space-between"><span class="chico">' + algo + ' en hexadecimal</span>' + copiarBtn(id + 'R') + '</div><div class="salida" id="' + id + 'R"></div>';
        var t = $('#' + id + 'T'), usado = false;
        t.oninput = function () { u.sha(algo, t.value).then(function (h) { $('#' + id + 'R').textContent = h; }); if (!usado && t.value) { usado = true; Z.registrarUso(id, nombre); } };
        t.oninput(); activarCopiar(c);
      } });
  }
  toolHashTexto('sha256', 'SHA-256', 'el generador SHA-256');
  toolHashTexto('sha512', 'SHA-512', 'el generador SHA-512');

  tool({ id: 'pass-check', grupo: 'analisis', nombre: 'Verificador de contraseñas débiles', corto: 'Estima cuánto aguanta una contraseña y qué la debilita.', icono: 'llave', color: 'ambar',
    desc: 'Estima la fortaleza de una contraseña: largo, variedad de caracteres, patrones comunes (años, fechas, secuencias de teclado, palabras populares) y cuánto tardaría en caer según el tipo de ataque.',
    instr: ['Escribí una contraseña de prueba o una parecida a la que usás (mejor no la real).', 'Leé qué patrones encontró.', 'Si querés, comprobá si apareció en filtraciones conocidas.'],
    limite: 'El análisis corre entero en tu navegador. La comprobación de filtraciones es opcional y usa k-anonimato: se manda solo un fragmento del hash a un servicio público.',
    render: function (c) {
      c.innerHTML = '<label class="campo"><span>Contraseña</span><div class="fila"><input type="password" id="pcIn" class="crece mono" autocomplete="off" spellcheck="false"><label class="check"><input type="checkbox" id="pcVer"> Mostrar</label></div></label><div id="pcRes"></div>' + bloquePwned('pcIn');
      var usado = false;
      $('#pcIn').oninput = function () { $('#pcRes').innerHTML = informeClave(this.value); if (!usado && this.value) { usado = true; Z.registrarUso('pass-check', 'el verificador de contraseñas'); } };
      $('#pcVer').onchange = function () { $('#pcIn').type = this.checked ? 'text' : 'password'; };
      $('#pcRes').innerHTML = informeClave(''); activarPwned(c);
    } });

  var PALABRAS_ES = ('agua arbol arena barco bosque cable camino campo canal casa cielo cinta clavo cobre colina copa cuerda dado diente dragon duna eco eje espejo faro fiesta flecha foco fuego gato globo grano guante hielo hilo hoja isla jardin jarra lago lana lapiz leche lente libro lima llama lobo luna madera mango manta mapa mar marco mesa metal miel molino monte motor muro nave niebla nieve nube nudo ola olivo oro oso pala palma papel pasto perro piedra pino pipa plato pluma polvo puente puerta pulpo queso radio rama raton red reloj rio roca rueda sal selva silla sol sombra taza techo tela tierra tigre torre tren trigo tubo uva vaca valle vapor vaso vela viento vidrio volcan yerba zorro abeja ancla ballena bufanda caballo cactus camion cereza cometa conejo cuaderno delfin escalera estrella foca girasol guitarra helado hormiga iguana jirafa koala limon mochila naranja nogal oveja panda paraguas pelota pinguino pizarra rayo robot sandia semilla tambor tortuga trompeta tucan ventana violin yate cebra').split(' ');
  function azar(n) { var lim = Math.floor(4294967296 / n) * n, b = new Uint32Array(1); do { crypto.getRandomValues(b); } while (b[0] >= lim); return b[0] % n; }
  Z.azar = azar;
  tool({ id: 'pass-gen', grupo: 'analisis', nombre: 'Generador de contraseñas seguras', corto: 'Contraseñas y frases al azar con el generador criptográfico.', icono: 'llave', color: 'verde',
    desc: 'Genera contraseñas o frases de contraseña con `crypto.getRandomValues`, el generador criptográfico del navegador, sin sesgo. Te dice cuánta entropía tiene cada una.',
    instr: ['Elegí el tipo: caracteres al azar o frase de palabras.', 'Ajustá el largo. Para cuentas importantes, 16 caracteres o 5 palabras como mínimo.', 'Guardala en un gestor de contraseñas: nadie se acuerda de una buena contraseña al azar.'],
    limite: null,
    render: function (c) {
      c.innerHTML = '<div class="pestanas"><button class="activo" data-m="car">Caracteres</button><button data-m="frase">Frase de palabras</button></div>' +
        '<div id="pgCar"><label class="campo"><span>Largo: <b id="pgLv">20</b></span><input type="range" id="pgL" min="8" max="64" value="20"></label>' +
        '<div class="fila" style="margin-bottom:12px"><label class="check"><input type="checkbox" id="pgMin" checked> minúsculas</label><label class="check"><input type="checkbox" id="pgMay" checked> mayúsculas</label><label class="check"><input type="checkbox" id="pgNum" checked> números</label><label class="check"><input type="checkbox" id="pgSim" checked> símbolos</label><label class="check"><input type="checkbox" id="pgAmb"> sin ambiguos (0 O l 1 I)</label></div></div>' +
        '<div id="pgFra" hidden><label class="campo"><span>Palabras: <b id="pgPv">5</b></span><input type="range" id="pgP" min="3" max="10" value="5"></label><label class="campo"><span>Separador</span><select id="pgSep"><option value="-">guion</option><option value=".">punto</option><option value=" ">espacio</option><option value="_">guion bajo</option></select></label><label class="check" style="margin-bottom:12px"><input type="checkbox" id="pgNumF" checked> agregar un número al final</label></div>' +
        '<button class="btn" id="pgGo">Generar 5</button><div id="pgRes" style="margin-top:12px"></div>';
      var modo = 'car';
      function gen() {
        var out = [], bits;
        if (modo === 'car') {
          var amb = $('#pgAmb').checked, pool = '';
          if ($('#pgMin').checked) pool += 'abcdefghijkmnopqrstuvwxyz' + (amb ? '' : 'l');
          if ($('#pgMay').checked) pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ' + (amb ? '' : 'IO');
          if ($('#pgNum').checked) pool += '23456789' + (amb ? '' : '01');
          if ($('#pgSim').checked) pool += '!@#$%&*+-=?_.:;';
          if (!pool) { $('#pgRes').innerHTML = '<p class="resultado mal">Elegí al menos un tipo de carácter.</p>'; return; }
          var L = +$('#pgL').value; bits = Math.round(L * Math.log2(pool.length));
          for (var i = 0; i < 5; i++) { var s = ''; for (var j = 0; j < L; j++) s += pool[azar(pool.length)]; out.push(s); }
        } else {
          var P = +$('#pgP').value, sep = $('#pgSep').value, num = $('#pgNumF').checked;
          bits = Math.round(P * Math.log2(PALABRAS_ES.length) + (num ? Math.log2(100) : 0));
          for (var k = 0; k < 5; k++) { var w = []; for (var m = 0; m < P; m++) w.push(PALABRAS_ES[azar(PALABRAS_ES.length)]); out.push(w.join(sep) + (num ? sep + azar(100) : '')); }
        }
        $('#pgRes').innerHTML = '<p class="chico">Entropía de cada una: <strong>' + bits + ' bits</strong>. ' + (bits >= 80 ? 'Muy buena.' : bits >= 60 ? 'Buena para la mayoría de las cuentas.' : 'Corta: subí el largo.') + '</p>' + out.map(function (s, i) { return '<div class="fila" style="margin-bottom:6px"><div class="salida crece" id="pgO' + i + '">' + esc(s) + '</div>' + copiarBtn('pgO' + i) + '</div>'; }).join('');
        activarCopiar(c);
      }
      $('#pgL').oninput = function () { $('#pgLv').textContent = this.value; };
      $('#pgP').oninput = function () { $('#pgPv').textContent = this.value; };
      $$('.pestanas button', c).forEach(function (b) { b.onclick = function () { modo = b.getAttribute('data-m'); $$('.pestanas button', c).forEach(function (x) { x.classList.toggle('activo', x === b); }); $('#pgCar').hidden = modo !== 'car'; $('#pgFra').hidden = modo !== 'frase'; gen(); }; });
      $('#pgGo').onclick = function () { gen(); Z.registrarUso('pass-gen', 'el generador de contraseñas'); }; gen();
    } });

  tool({ id: 'qr', grupo: 'analisis', nombre: 'Generador de códigos QR', corto: 'Texto, enlaces o datos de Wi-Fi en un QR descargable.', icono: 'qr', color: 'azul',
    desc: 'Genera códigos QR en tu navegador, sin servicios externos. Sirve para enlaces, texto o para compartir tu Wi-Fi sin dictar la clave.',
    instr: ['Elegí el tipo de contenido.', 'Completá los datos.', 'Descargá la imagen en PNG.'],
    limite: 'Antes de escanear un QR que encontrás pegado en la calle o en un local, mirá a dónde lleva: es un truco común tapar el QR original con uno falso.',
    render: function (c) {
      c.innerHTML = '<div class="pestanas"><button class="activo" data-m="txt">Texto o enlace</button><button data-m="wifi">Wi-Fi</button></div><div id="qrForm"></div><div class="fila"><label class="campo" style="margin:0"><span>Corrección de errores</span><select id="qrEc"><option value="M">Media</option><option value="L">Baja</option><option value="Q">Alta</option><option value="H">Máxima</option></select></label></div><div class="qr-salida" id="qrOut" style="margin-top:14px"></div><div class="fila" style="margin-top:10px"><button class="btn sec" id="qrBajar" disabled>Descargar PNG</button></div>';
      var modo = 'txt', canvas = null;
      function form() {
        $('#qrForm').innerHTML = modo === 'txt' ? '<label class="campo"><span>Contenido</span><textarea id="qrT" placeholder="https://offlinevideoplayer.vercel.app/cyber"></textarea></label>' :
          '<label class="campo"><span>Nombre de la red (SSID)</span><input type="text" id="qrS"></label><label class="campo"><span>Contraseña</span><input type="text" id="qrP" class="mono"></label><label class="campo"><span>Seguridad</span><select id="qrE"><option value="WPA">WPA/WPA2/WPA3</option><option value="WEP">WEP (insegura)</option><option value="nopass">Sin contraseña</option></select></label>';
        $$('#qrForm input, #qrForm textarea, #qrForm select').forEach(function (x) { x.oninput = dibujar; });
      }
      function texto() {
        if (modo === 'txt') return $('#qrT').value;
        var e = function (s) { return s.replace(/([\\;,:"])/g, '\\$1'); };
        return 'WIFI:T:' + $('#qrE').value + ';S:' + e($('#qrS').value) + ';' + ($('#qrE').value !== 'nopass' ? 'P:' + e($('#qrP').value) + ';' : '') + ';';
      }
      function dibujar() {
        var t = texto();
        if (!t || (modo === 'wifi' && !$('#qrS').value)) { $('#qrOut').innerHTML = '<p class="vacio">Completá el contenido.</p>'; $('#qrBajar').disabled = true; return; }
        cargarScript('/cyber-vendor-qrcode.js?v=1').then(function () {
          var q = window.qrcode;
          if (q.stringToBytesFuncs && q.stringToBytesFuncs['UTF-8']) q.stringToBytes = q.stringToBytesFuncs['UTF-8'];
          var qr = q(0, $('#qrEc').value); qr.addData(t, 'Byte'); qr.make();
          var n = qr.getModuleCount(), cel = Math.max(4, Math.floor(320 / n)), m = cel * 2;
          canvas = document.createElement('canvas'); canvas.width = canvas.height = n * cel + m * 2;
          var g = canvas.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.fillStyle = '#000';
          for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (qr.isDark(y, x)) g.fillRect(m + x * cel, m + y * cel, cel, cel);
          $('#qrOut').innerHTML = ''; $('#qrOut').appendChild(canvas);
          $('#qrBajar').disabled = false;
          Z.registrarUso('qr', 'el generador de QR');
        }).catch(function (e) { $('#qrOut').innerHTML = '<p class="resultado mal">' + esc(/overflow|length/i.test(e.message) ? 'El contenido es demasiado largo para un QR.' : 'No se pudo generar: ' + e.message) + '</p>'; });
      }
      $('#qrEc').onchange = dibujar;
      $('#qrBajar').onclick = function () { if (canvas) canvas.toBlob(function (b) { u.descargar('codigo-qr.png', b); }); };
      $$('.pestanas button', c).forEach(function (b) { b.onclick = function () { modo = b.getAttribute('data-m'); $$('.pestanas button', c).forEach(function (x) { x.classList.toggle('activo', x === b); }); form(); dibujar(); }; });
      form(); dibujar();
    } });

  tool({ id: 'metadatos', grupo: 'analisis', nombre: 'Analizador de metadatos de archivos propios', corto: 'Muestra lo que un archivo cuenta de vos sin que lo sepas.', icono: 'ojo', color: 'violeta',
    desc: 'Lee los metadatos de fotos (EXIF, incluida la ubicación GPS), PNG, PDF y documentos de Office (autor, empresa, programa, fechas). Todo se lee en tu navegador.',
    instr: ['Elegí un archivo tuyo.', 'Revisá los campos marcados como sensibles.', 'Si vas a publicar una foto, limpiala antes con el limpiador de metadatos.'],
    limite: 'Lee EXIF de JPEG, bloques de texto de PNG, la información de PDF y las propiedades de DOCX, XLSX y PPTX. Otros formatos (HEIC, MP4, RAW) muestran solo datos básicos. Si una foto vino por WhatsApp o redes, casi seguro ya le borraron el EXIF.',
    render: function (c) {
      c.innerHTML = zonaArchivo('mdFile', 'Elegí una foto, PDF o documento') + '<div id="mdRes" style="margin-top:14px"></div>';
      activarZona('mdFile', function (f) {
        $('#mdRes').innerHTML = '<p class="chico">Leyendo...</p>';
        analizarArchivo(f).then(function (r) {
          var m = r.meta || { campos: {}, bloques: [] };
          var gps = m.campos['Ubicación GPS'];
          $('#mdRes').innerHTML = '<div class="panel"><h3>' + esc(f.name) + '</h3><div class="tabla-wrap"><table class="tabla"><tbody>' +
            '<tr><th>Tamaño</th><td>' + bytesLegibles(f.size) + '</td></tr><tr><th>Tipo declarado</th><td>' + esc(f.type || 'sin tipo') + '</td></tr><tr><th>Tipo real (por sus bytes)</th><td>' + esc(r.firma.tipo) + '</td></tr><tr><th>Última modificación</th><td>' + esc(u.fechaHora(f.lastModified)) + '</td></tr>' +
            (m.bloques.length ? '<tr><th>Bloques encontrados</th><td>' + esc(m.bloques.join(' · ')) + '</td></tr>' : '') + '</tbody></table></div>' +
            (gps ? senal('alta', 'La foto tiene <strong>coordenadas GPS</strong>: ' + esc(gps) + '. Cualquiera que la reciba puede saber dónde se sacó.') : '') +
            '<h3 style="margin-top:14px">Metadatos</h3>' + tablaCampos(m.campos) + '</div>';
          Z.registrarUso('metadatos', 'el analizador de metadatos');
        }).catch(function (e) { $('#mdRes').innerHTML = '<p class="resultado mal">No se pudo leer: ' + esc(e.message) + '</p>'; });
      });
    } });

  tool({ id: 'conexion', grupo: 'analisis', nombre: 'Comprobador de seguridad de la conexión', corto: 'Qué ve cualquier sitio de tu navegador y tu conexión.', icono: 'wifi', color: 'verde',
    desc: 'Revisa la conexión con ZonaHack y muestra lo que cualquier página puede saber de tu navegador sin pedirte permiso: idioma, zona horaria, pantalla, tipo de red y si WebRTC expone direcciones locales.',
    instr: ['Tocá Comprobar.', 'Leé cada punto: verde está bien, ámbar es mejorable.', 'Usá esto para entender el rastreo, no para alarmarte.'],
    limite: 'Desde el navegador no se puede revisar tu router, tu red Wi-Fi ni tu IP pública sin consultar a un servicio externo, así que eso no está incluido.',
    render: function (c) {
      c.innerHTML = '<button class="btn" id="cxGo">Comprobar</button><div id="cxRes" style="margin-top:14px"></div>';
      $('#cxGo').onclick = function () {
        var s = [];
        s.push(location.protocol === 'https:' ? senal('ok', 'Tu conexión con ZonaHack va por <strong>HTTPS</strong>: nadie en tu red puede leer lo que mandás.') : senal('alta', 'Tu conexión con esta página <strong>no</strong> está cifrada.'));
        s.push(window.isSecureContext ? senal('ok', 'La página corre en un <strong>contexto seguro</strong>, el requisito para usar criptografía y otras API sensibles.') : senal('media', 'No es un contexto seguro.'));
        var nc = navigator.connection;
        if (nc) s.push(senal('info', 'Tipo de red estimado: <strong>' + esc(nc.effectiveType || '?') + '</strong>' + (nc.downlink ? ', unos ' + esc(nc.downlink) + ' Mbps' : '') + (nc.saveData ? ', con ahorro de datos' : '') + '.'));
        s.push(senal('info', 'Idioma: <code>' + esc(navigator.language) + '</code> · zona horaria: <code>' + esc(Intl.DateTimeFormat().resolvedOptions().timeZone) + '</code> · pantalla: <code>' + screen.width + 'x' + screen.height + '</code> · núcleos: <code>' + (navigator.hardwareConcurrency || '?') + '</code>. Combinados sirven para reconocerte entre visitas (huella digital del navegador).'));
        s.push(senal('info', 'Identificación del navegador: <code>' + esc(navigator.userAgent) + '</code>'));
        s.push(navigator.globalPrivacyControl ? senal('ok', 'Tenés activado <strong>Global Privacy Control</strong>: le pide a los sitios que no vendan ni compartan tus datos.') : senal('info', 'No tenés activado Global Privacy Control. Algunos navegadores y extensiones lo ofrecen.'));
        s.push(navigator.cookieEnabled ? senal('info', 'Las cookies están habilitadas (normal). Borrarlas seguido o usar contenedores reduce el rastreo.') : senal('ok', 'Las cookies están deshabilitadas.'));
        $('#cxRes').innerHTML = '<div class="panel">' + s.join('') + '<div id="cxRtc">' + senal('info', 'Revisando WebRTC...') + '</div></div>';
        try {
          var pc = new RTCPeerConnection({ iceServers: [] }), ips = {};
          pc.createDataChannel('x');
          pc.onicecandidate = function (e) {
            if (!e.candidate) { pc.close(); fin(); return; }
            var m = /([0-9]{1,3}(\.[0-9]{1,3}){3}|[a-f0-9-]+\.local)/i.exec(e.candidate.candidate);
            if (m) ips[m[1]] = 1;
          };
          pc.createOffer().then(function (o) { return pc.setLocalDescription(o); });
          setTimeout(fin, 2500);
          var hecho = false;
          var fin = function () {
            if (hecho) return; hecho = true;
            var l = Object.keys(ips);
            $('#cxRtc').innerHTML = !l.length ? senal('ok', 'WebRTC no expuso direcciones locales.') :
              l.every(function (x) { return /\.local$/.test(x); }) ? senal('ok', 'WebRTC solo muestra un nombre anónimo (<code>' + esc(l[0]) + '</code>), no tu IP local. Tu navegador la protege.') :
              senal('media', 'WebRTC expone tu IP local: <code>' + esc(l.join(', ')) + '</code>. No es grave por sí sola, pero suma a la huella digital.');
          };
        } catch (e) { $('#cxRtc').innerHTML = senal('ok', 'WebRTC no está disponible en este navegador.'); }
        Z.registrarUso('conexion', 'el comprobador de conexión');
      };
    } });

  tool({ id: 'enlaces', grupo: 'privacidad', nombre: 'Detector de enlaces sospechosos', corto: 'Pegá un texto o un mail y revisa todos los enlaces juntos.', icono: 'cadena', color: 'ambar',
    desc: 'Encuentra todos los enlaces dentro de un texto, un mensaje o el código HTML de un mail, y analiza cada uno con las mismas reglas que el analizador de URLs.',
    instr: ['Pegá el mensaje completo. Si es un mail, mejor el código fuente (en Gmail: Mostrar original).', 'Mirá la tabla: los rojos primero.', 'Abrí el detalle de cada uno para ver por qué.'],
    limite: 'Es un análisis local de cómo están armadas las direcciones. No visita los enlaces ni consulta listas de reputación.',
    render: function (c) {
      c.innerHTML = '<label class="campo"><span>Texto, mensaje o HTML</span><textarea id="enT" placeholder="Hola, tu paquete quedó retenido. Pagá el envío en https://correoargentino-envios.top/pago"></textarea></label><button class="btn" id="enGo">Buscar enlaces</button><div id="enRes" style="margin-top:14px"></div>';
      $('#enGo').onclick = function () {
        var urls = extraerURLs($('#enT').value);
        if (!urls.length) { $('#enRes').innerHTML = '<p class="vacio">No encontré enlaces en el texto.</p>'; return; }
        var as = urls.map(analizarURL).sort(function (a, b) { return b.puntaje - a.puntaje; });
        $('#enRes').innerHTML = '<p class="chico">' + urls.length + ' enlaces encontrados.</p>' + as.map(function (a, i) {
          var v = veredicto(a.puntaje);
          return '<details class="panel"' + (i === 0 ? ' open' : '') + '><summary style="cursor:pointer"><span class="chip ' + (v.n === 'alta' ? 'dificil' : v.n === 'media' ? 'media' : 'facil') + '">' + esc(v.t) + '</span> <code>' + esc(a.url.slice(0, 90)) + '</code></summary>' + informeURL(a) + '</details>';
        }).join('');
        Z.registrarUso('enlaces', 'el detector de enlaces');
      };
    } });

  var REGLAS_PHISH = [
    [/urgente|inmediat|de inmediato|en las pr[oó]ximas \d+ ?h|24 ?h|hoy mismo|[uú]ltimo aviso|a la brevedad/i, 'Mete apuro. La urgencia es para que actúes sin pensar.', 14],
    [/suspend|bloque|inhabilit|dar[aá] de baja|cancelar[aá]|restringid/i, 'Amenaza con bloquear, suspender o cancelar algo.', 14],
    [/ganaste|ganador|premio|sorteo|regalo|reintegro|beneficio exclusivo|bono/i, 'Promete un premio, regalo o reintegro que no esperabas.', 12],
    [/contrase[nñ]a|clave|token|pin\b|cvv|c[oó]digo de seguridad|datos de (tu )?tarjeta|usuario y clave|home ?banking/i, 'Pide claves, códigos o datos de tarjeta. Ninguna empresa seria te los pide por mensaje.', 25],
    [/c[oó]digo de (6|seis) d[ií]gitos|c[oó]digo de verificaci[oó]n|c[oó]digo que te (lleg|mand)|reenvi[aá]me el c[oó]digo/i, 'Pide un código de verificación. Es el método para robar cuentas de WhatsApp y de bancos.', 30],
    [/\bcbu\b|\bcvu\b|alias|transfer[ií]|deposit[aá]|se[nñ]a|abon[aá]|mand[aá] (la )?plata/i, 'Pide una transferencia o un pago.', 18],
    [/estimad[oa] (cliente|usuario)|querid[oa] usuario|apreciad[oa] cliente/i, 'Saludo genérico: no te nombra, porque se lo mandaron a miles.', 8],
    [/cambi[eé] (de )?n[uú]mero|nuevo n[uú]mero|soy tu (hijo|hija|sobrin|nieto|nieta)|perd[ií] el celu/i, 'Alguien dice ser un familiar con número nuevo: es el cuento del tío por WhatsApp.', 25],
    [/no le (cuentes|digas) a nadie|confidencial|que quede entre nosotros/i, 'Pide secreto. Aislarte es parte del engaño.', 15],
    [/\.(zip|rar|exe|apk|scr|js|iso|html?)\b|archivo adjunto|factura adjunta|descarg[aá] (el|la) (archivo|app|aplicaci)/i, 'Te manda a abrir un adjunto o instalar una aplicación.', 15],
    [/soporte|servicio t[eé]cnico|[aá]rea de seguridad|departamento de fraude|banco central|afip|arca|anses/i, 'Se presenta como soporte, área de seguridad o un organismo. Verificá por un canal oficial.', 8],
    [/hac[eé] clic|ingres[aá] (al|en el) (link|enlace)|toc[aá] (el|este) (link|enlace)|verific[aá] tu (cuenta|identidad)/i, 'Insiste en que toques un enlace para verificar algo.', 10]
  ];
  function analizarMensaje(t) {
    var s = [], p = 0;
    REGLAS_PHISH.forEach(function (r) { var m = t.match(r[0]); if (m) { s.push({ n: r[2] >= 20 ? 'alta' : 'media', t: r[1] + ' <span class="tenue">(“' + esc(m[0]) + '”)</span>' }); p += r[2]; } });
    var urls = extraerURLs(t);
    urls.forEach(function (x) { var a = analizarURL(x); if (a.puntaje >= 18) { s.push({ n: 'alta', t: 'Trae un enlace con señales de engaño: <code>' + esc(x.slice(0, 80)) + '</code> (dominio real <code>' + esc(a.dominio) + '</code>).' }); p += Math.min(a.puntaje, 35); } });
    if (/(\+?54 ?9?|011|15)[ -]?\d{4}[ -]?\d{4}/.test(t)) s.push({ n: 'info', t: 'Incluye un número de teléfono. Si te piden llamar, buscá vos el número oficial en lugar de usar ese.' });
    return { senales: s, puntaje: p, urls: urls.length };
  }
  Z.analizarMensaje = analizarMensaje;
  tool({ id: 'phishing', grupo: 'privacidad', nombre: 'Analizador de intentos de phishing', corto: 'Pegá un mail, SMS o WhatsApp sospechoso y mirá sus señales.', icono: 'cerebro', color: 'violeta',
    desc: 'Busca en un mensaje las señales típicas de engaño: urgencia, amenazas, premios, pedido de claves o códigos, transferencias, falsos familiares y enlaces truchos. Incluye las estafas más comunes en Argentina.',
    instr: ['Copiá el texto del mensaje sospechoso.', 'Pegalo y analizá.', 'Ante la duda, no respondas: contactá a la empresa o a la persona por un canal que vos ya conozcas.'],
    limite: 'Es un análisis de texto con reglas. Un mensaje sin señales igual puede ser falso, y uno con alguna señal puede ser legítimo. No revisa el remitente real ni las cabeceras del mail.',
    render: function (c) {
      c.innerHTML = '<label class="campo"><span>Mensaje</span><textarea id="phT" placeholder="Estimado cliente, su cuenta será suspendida en 24 horas. Ingrese al link y confirme su usuario y clave."></textarea></label><button class="btn" id="phGo">Analizar</button><div id="phRes" style="margin-top:14px"></div>';
      $('#phGo').onclick = function () {
        var t = $('#phT').value; if (!t.trim()) return;
        var r = analizarMensaje(t), v = r.puntaje >= 40 ? ['alta', 'Muy probablemente es un engaño'] : r.puntaje >= 18 ? ['media', 'Tiene señales de alerta'] : ['ok', 'No encontré señales fuertes'];
        $('#phRes').innerHTML = '<div class="panel"><div class="fila" style="justify-content:space-between"><h3 style="margin:0">' + v[1] + '</h3><span class="chip">puntaje ' + r.puntaje + '</span></div>' + (r.senales.length ? r.senales.map(function (x) { return senal(x.n, x.t); }).join('') : senal('ok', 'Sin señales típicas. Igual, si no esperabas el mensaje, verificá por otro canal.')) +
          '<h3 style="margin-top:14px">Qué hacer</h3><ul class="chico"><li>No toques enlaces ni descargues adjuntos.</li><li>Nunca pases códigos que te lleguen por SMS o WhatsApp.</li><li>Si dice ser tu banco, llamá al número que figura en tu tarjeta.</li><li>Si ya pasaste datos, cambiá la clave y avisá al banco cuanto antes.</li></ul></div>';
        Z.registrarUso('phishing', 'el analizador de phishing');
      };
    } });

  tool({ id: 'limpiar-meta', grupo: 'privacidad', nombre: 'Limpiador de metadatos de imágenes', corto: 'Borra el EXIF y el GPS de una foto antes de compartirla.', icono: 'ojo', color: 'verde',
    desc: 'Vuelve a dibujar la imagen en tu navegador y la guarda limpia, sin EXIF, GPS, modelo de cámara ni comentarios. Respeta la orientación original.',
    instr: ['Elegí una foto JPEG, PNG o WebP.', 'Mirá qué metadatos tenía.', 'Descargá la versión limpia y compartí esa.'],
    limite: 'Al volver a guardar, la imagen se recomprime (JPEG al 92 %), así que puede cambiar un poco de peso. No limpia videos ni archivos HEIC: para esos, convertilos primero.',
    render: function (c) {
      c.innerHTML = zonaArchivo('lmFile', 'Elegí una foto', 'image/jpeg,image/png,image/webp') + '<div id="lmRes" style="margin-top:14px"></div>';
      activarZona('lmFile', function (f) {
        if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { $('#lmRes').innerHTML = '<p class="resultado mal">Ese formato no está soportado. Usá JPEG, PNG o WebP.</p>'; return; }
        $('#lmRes').innerHTML = '<p class="chico">Procesando...</p>';
        f.arrayBuffer().then(function (buf) {
          var antes = metaJPEG(buf) || metaPNG(buf) || { campos: {}, bloques: [] };
          return createImageBitmap(f, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(f); }).then(function (bmp) {
            var cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
            cv.getContext('2d').drawImage(bmp, 0, 0);
            return new Promise(function (ok) { cv.toBlob(ok, f.type, 0.92); });
          }).then(function (blob) {
            return blob.arrayBuffer().then(function (b2) {
              var despues = metaJPEG(b2) || metaPNG(b2) || { campos: {}, bloques: [] };
              var nombre = f.name.replace(/(\.[^.]+)?$/, '-limpia$1');
              var nAntes = Object.keys(antes.campos).length, nDesp = Object.keys(despues.campos).filter(function (k) { return k !== 'Ancho' && k !== 'Alto'; }).length;
              $('#lmRes').innerHTML = '<div class="panel"><h3>Listo</h3>' + senal(nAntes ? 'media' : 'info', 'Antes: ' + nAntes + ' campos de metadatos' + (antes.bloques.length ? ' (' + esc(antes.bloques.join(', ')) + ')' : '') + (antes.campos['Ubicación GPS'] ? ', <strong>con GPS</strong>' : '') + '.') +
                senal('ok', 'Después: ' + nDesp + ' campos. Peso: ' + bytesLegibles(f.size) + ' → ' + bytesLegibles(blob.size) + '.') + '<button class="btn verde" id="lmBajar" style="margin-top:10px">Descargar ' + esc(nombre) + '</button></div>';
              $('#lmBajar').onclick = function () { u.descargar(nombre, blob); };
              Z.registrarUso('limpiar-meta', 'el limpiador de metadatos');
            });
          });
        }).catch(function (e) { $('#lmRes').innerHTML = '<p class="resultado mal">No se pudo procesar la imagen: ' + esc(e.message) + '</p>'; });
      });
    } });

  var WIFI = [
    ['Cambiaste la contraseña que venía de fábrica en el router (la del panel de administración, no solo la del Wi-Fi).', 3],
    ['La red usa WPA2-AES o WPA3. Nada de WEP ni WPA con TKIP.', 3],
    ['La clave del Wi-Fi tiene 12 caracteres o más y no es tu nombre, dirección ni teléfono.', 2],
    ['Tenés WPS desactivado (el botón o PIN de conexión rápida).', 2],
    ['El firmware del router está actualizado o se actualiza solo.', 2],
    ['La administración remota del router (desde internet) está apagada.', 2],
    ['Las visitas usan una red de invitados separada.', 1],
    ['Los dispositivos de casa inteligente (cámaras, enchufes, TV) están en la red de invitados o en una aparte.', 1],
    ['Revisaste la lista de dispositivos conectados y reconocés todos.', 1],
    ['UPnP está apagado si no lo necesitás (lo usan algunas consolas).', 1],
    ['El nombre de la red no dice tu apellido, departamento ni marca del router.', 1],
    ['En Wi-Fi públicas usás datos móviles o una VPN de confianza para cosas sensibles.', 1]
  ];
  tool({ id: 'wifi', grupo: 'privacidad', nombre: 'Consejos para proteger tu Wi-Fi', corto: 'Una lista para revisar tu router punto por punto.', icono: 'wifi', color: 'azul',
    desc: 'Una lista de chequeo para la red de tu casa. Marcá lo que ya tenés hecho y la herramienta te dice qué priorizar.',
    instr: ['Entrá al panel de tu router (suele estar en 192.168.0.1 o 192.168.1.1, figura en la etiqueta).', 'Revisá cada punto y marcá los que cumplís.', 'Empezá por los de mayor peso.'],
    limite: 'Es una guía: el navegador no puede revisar tu router por vos. Tus respuestas se guardan solo en este navegador.',
    render: function (c) {
      var g; try { g = JSON.parse(localStorage.getItem('zhc_wifi') || '[]'); } catch (e) { g = []; }
      c.innerHTML = '<div class="panel">' + WIFI.map(function (w, i) { return '<label class="check" style="padding:8px 0;border-bottom:1px solid var(--linea);align-items:flex-start"><input type="checkbox" data-w="' + i + '" ' + (g.indexOf(i) >= 0 ? 'checked' : '') + ' style="margin-top:3px"> <span>' + esc(w[0]) + ' <span class="chip">' + (w[1] === 3 ? 'clave' : w[1] === 2 ? 'importante' : 'suma') + '</span></span></label>'; }).join('') + '</div><div id="wfRes" style="margin-top:14px"></div>';
      function calc() {
        var marc = $$('[data-w]', c).filter(function (x) { return x.checked; }).map(function (x) { return +x.getAttribute('data-w'); });
        localStorage.setItem('zhc_wifi', JSON.stringify(marc));
        var tot = 0, ok = 0; WIFI.forEach(function (w, i) { tot += w[1]; if (marc.indexOf(i) >= 0) ok += w[1]; });
        var pct = Math.round(ok / tot * 100), falta = WIFI.map(function (w, i) { return [w, i]; }).filter(function (x) { return marc.indexOf(x[1]) < 0; }).sort(function (a, b) { return b[0][1] - a[0][1]; });
        $('#wfRes').innerHTML = '<div class="panel"><div class="medidor"><div class="barra-xp"><i style="width:' + pct + '%"></i></div><b>' + pct + ' % protegida</b></div>' + (falta.length ? '<p class="chico">Lo próximo para hacer:</p>' + falta.slice(0, 3).map(function (x) { return senal(x[0][1] === 3 ? 'alta' : 'media', esc(x[0][0])); }).join('') : senal('ok', 'Tenés todo cubierto.')) + '</div>';
      }
      $$('[data-w]', c).forEach(function (x) { x.onchange = function () { calc(); Z.registrarUso('wifi', 'la guía de Wi-Fi'); }; });
      calc();
    } });

  tool({ id: 'exposicion', grupo: 'privacidad', nombre: 'Verificador de exposición de información personal', corto: 'Filtraciones de contraseñas y qué se encuentra de vos en público.', icono: 'lupa', color: 'violeta',
    desc: 'Junta las comprobaciones legítimas que podés hacer sobre vos mismo: si una contraseña aparece en filtraciones (real, con Pwned Passwords) y búsquedas guiadas para ver qué datos tuyos están publicados.',
    instr: ['Probá tus contraseñas en la primera parte (no salen de tu equipo).', 'Para tu mail, usá el sitio de Have I Been Pwned.', 'Hacé las búsquedas sobre tu propio nombre y anotá qué querés borrar.'],
    limite: 'Saber si un mail apareció en filtraciones requiere la API paga de Have I Been Pwned, así que esa parte se hace en su sitio oficial. Las búsquedas guiadas abren el buscador en otra pestaña y le mandan lo que escribas: hacelo solo sobre vos.',
    render: function (c) {
      c.innerHTML = '<div class="panel"><h3>1. Contraseñas filtradas</h3><input type="password" id="exP" class="mono" placeholder="una contraseña tuya" autocomplete="off" aria-label="Contraseña"></div>' + bloquePwned('exP') +
        '<div class="panel"><h3>2. Tu correo en filtraciones</h3><p class="chico">Entrá a <a href="https://haveibeenpwned.com/" target="_blank" rel="noopener noreferrer">haveibeenpwned.com</a> y escribí tu mail. Si aparece, cambiá la contraseña de ese servicio y de cualquier otro donde la hayas repetido, y activá la verificación en dos pasos.</p></div>' +
        '<div class="panel"><h3>3. Qué se ve de vos en público</h3><p class="chico">Escribí tu nombre o tu usuario habitual. Se arman búsquedas que abrís vos.</p><input type="text" id="exN" placeholder="Nombre Apellido o usuario" aria-label="Nombre o usuario"><div id="exL" class="fila" style="margin-top:10px"></div>' +
        '<ul class="chico" style="margin-top:12px"><li>Buscá también tu número de teléfono entre comillas.</li><li>Revisá que tus redes muestren lo mínimo a quien no te sigue.</li><li>Google tiene un formulario para pedir que saquen resultados con datos personales.</li></ul></div>';
      activarPwned(c);
      $('#exN').oninput = function () {
        var q = this.value.trim(); if (!q) { $('#exL').innerHTML = ''; return; }
        var e = encodeURIComponent;
        $('#exL').innerHTML = [['Google', 'https://www.google.com/search?q=' + e('"' + q + '"')], ['Google imágenes', 'https://www.google.com/search?tbm=isch&q=' + e('"' + q + '"')], ['DuckDuckGo', 'https://duckduckgo.com/?q=' + e('"' + q + '"')], ['Documentos PDF', 'https://www.google.com/search?q=' + e('"' + q + '" filetype:pdf')]].map(function (x) { return '<a class="btn sec chico" target="_blank" rel="noopener noreferrer" href="' + esc(x[1]) + '">' + esc(x[0]) + '</a>'; }).join('');
        Z.registrarUso('exposicion', 'el verificador de exposición');
      };
    } });

  tool({ id: 'editor-web', grupo: 'desarrollo', nombre: 'Editor HTML, CSS y JavaScript', corto: 'Escribí y probá código web en vivo, aislado.', icono: 'codigo', color: 'azul',
    desc: 'Un editor con vista previa en vivo. El resultado corre en un iframe aislado (sandbox), sin acceso a ZonaHack ni a tus datos, y la consola muestra lo que imprimas con `console.log`.',
    instr: ['Escribí en las tres pestañas.', 'La vista previa se actualiza sola.', 'Tu código se guarda en este navegador.'],
    limite: 'El código corre aislado: no puede leer cookies, almacenamiento ni páginas de ZonaHack, ni abrir ventanas emergentes.',
    render: function (c) {
      var g; try { g = JSON.parse(localStorage.getItem('zhc_editor') || 'null'); } catch (e) { g = null; }
      g = g || { html: '<h1>Hola, ZonaHack</h1>\n<button id="b">Contar</button>\n<p id="n">0</p>', css: 'body { font-family: sans-serif; padding: 20px; }\nh1 { color: #3d8bff; }', js: 'let n = 0;\ndocument.getElementById("b").onclick = () => {\n  n++;\n  document.getElementById("n").textContent = n;\n  console.log("clic", n);\n};' };
      c.innerHTML = '<div class="editor-grid"><div><div class="pestanas"><button class="activo" data-p="html">HTML</button><button data-p="css">CSS</button><button data-p="js">JavaScript</button></div><textarea id="edT" style="min-height:340px" spellcheck="false"></textarea></div>' +
        '<div><iframe class="marco" id="edF" sandbox="allow-scripts" title="Vista previa"></iframe><div class="fila" style="justify-content:space-between;margin-top:8px"><span class="chico">Consola</span><button class="btn sec chico" id="edLimp">Limpiar</button></div><div class="salida" id="edC" style="max-height:140px;overflow:auto"></div></div></div>';
      var pest = 'html', t = $('#edT'), f = $('#edF'), tm;
      t.value = g[pest];
      function correr() {
        localStorage.setItem('zhc_editor', JSON.stringify(g));
        var puente = '<script>(function(){var P=parent;["log","warn","error","info"].forEach(function(k){var o=console[k];console[k]=function(){try{P.postMessage({zhcEditor:1,k:k,a:[].slice.call(arguments).map(function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}})},"*")}catch(e){}o.apply(console,arguments)}});window.onerror=function(m,s,l){P.postMessage({zhcEditor:1,k:"error",a:[m+" (línea "+l+")"]},"*")}})();<\/script>';
        f.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + g.css.replace(/<\/style/gi, '<\\/style') + '</style>' + puente + '</head><body>' + g.html + '<script>' + g.js.replace(/<\/script/gi, '<\\/script') + '<\/script></body></html>';
      }
      function msg(e) {
        if (e.source !== f.contentWindow || !e.data || !e.data.zhcEditor) return;
        var d = document.createElement('div'); d.className = e.data.k === 'error' ? 't-err' : e.data.k === 'warn' ? 't-vio' : '';
        d.textContent = '> ' + (e.data.a || []).join(' '); $('#edC').appendChild(d); $('#edC').scrollTop = 1e9;
      }
      window.addEventListener('message', msg); Z.alSalir(function () { window.removeEventListener('message', msg); });
      t.oninput = function () { g[pest] = t.value; clearTimeout(tm); tm = setTimeout(correr, 450); Z.registrarUso('editor-web', 'el editor web'); };
      t.onkeydown = function (e) { if (e.key === 'Tab') { e.preventDefault(); var s = t.selectionStart; t.setRangeText('  ', s, t.selectionEnd, 'end'); t.oninput(); } };
      $('#edLimp').onclick = function () { $('#edC').innerHTML = ''; };
      $$('.pestanas button', c).forEach(function (b) { b.onclick = function () { pest = b.getAttribute('data-p'); $$('.pestanas button', c).forEach(function (x) { x.classList.toggle('activo', x === b); }); t.value = g[pest]; }; });
      correr();
    } });

  var PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  tool({ id: 'python', grupo: 'desarrollo', nombre: 'Editor Python educativo', corto: 'Python 3 de verdad corriendo en tu navegador.', icono: 'codigo', color: 'verde',
    desc: 'Corre Python 3 real dentro del navegador con Pyodide (CPython compilado a WebAssembly), en un proceso aparte que podés frenar si un bucle no termina. Incluye la biblioteca estándar: `hashlib`, `re`, `json`, `base64` y más.',
    instr: ['Escribí tu código o elegí un ejemplo.', 'Tocá Ejecutar (la primera vez descarga unos 10 MB, después queda en caché).', 'Si se cuelga, tocá Frenar.'],
    limite: 'Pyodide se descarga de cdn.jsdelivr.net la primera vez. `input()` no funciona y no hay acceso a la red con sockets, ni a archivos de tu computadora. Para eso usá Python instalado en tu equipo.',
    render: function (c) {
      var EJ = {
        hash: 'import hashlib\n\nfor palabra in ["hola", "Hola", "hola!"]:\n    print(palabra, hashlib.sha256(palabra.encode()).hexdigest()[:16])',
        logs: 'import re\nfrom collections import Counter\n\nlog = """Failed password for root from 203.0.113.5 port 52811\nAccepted password for ana from 198.51.100.7 port 40022\nFailed password for admin from 203.0.113.5 port 52812\nFailed password for root from 203.0.113.9 port 50120"""\n\nips = re.findall(r"Failed password for \\S+ from (\\d+\\.\\d+\\.\\d+\\.\\d+)", log)\nfor ip, n in Counter(ips).most_common():\n    print(ip, n, "intentos fallidos")',
        cesar: 'def cesar(texto, k):\n    out = ""\n    for ch in texto:\n        if ch.isalpha():\n            base = ord("A") if ch.isupper() else ord("a")\n            out += chr((ord(ch) - base + k) % 26 + base)\n        else:\n            out += ch\n    return out\n\nsecreto = cesar("Ataque al amanecer", 3)\nprint(secreto)\nprint(cesar(secreto, -3))',
        clave: 'import secrets, string\n\nalfabeto = string.ascii_letters + string.digits + "!@#$%"\nfor _ in range(3):\n    print("".join(secrets.choice(alfabeto) for _ in range(20)))'
      };
      c.innerHTML = '<div class="fila" style="margin-bottom:10px"><span class="chico">Ejemplos:</span>' + Object.keys(EJ).map(function (k) { return '<button class="btn sec chico" data-ej="' + k + '">' + { hash: 'hashes', logs: 'leer logs', cesar: 'cifrado César', clave: 'claves seguras' }[k] + '</button>'; }).join('') + '</div>' +
        '<textarea id="pyT" style="min-height:260px" spellcheck="false"></textarea><div class="fila" style="margin:10px 0"><button class="btn verde" id="pyGo">Ejecutar</button><button class="btn sec" id="pyStop" disabled>Frenar</button><span class="chico" id="pyEst">Python sin cargar</span></div><div class="salida" id="pyOut" style="max-height:340px;overflow:auto"></div>';
      var t = $('#pyT'); t.value = localStorage.getItem('zhc_python') || EJ.hash;
      var worker = null, listo = false;
      function nuevoWorker() {
        var src = 'var py=null,cola=[];importScripts("' + PYODIDE + 'pyodide.js");' +
          'loadPyodide({indexURL:"' + PYODIDE + '",stdout:function(s){postMessage({t:"out",s:s})},stderr:function(s){postMessage({t:"err",s:s})}}).then(function(p){py=p;py.setStdin({stdin:function(){throw new Error("input() no está disponible en el navegador")}});postMessage({t:"listo"});cola.forEach(correr);cola=[]}).catch(function(e){postMessage({t:"falla",s:String(e)})});' +
          'function correr(code){py.runPythonAsync(code).then(function(r){if(r!==undefined&&r!==null)postMessage({t:"out",s:String(r)});postMessage({t:"fin"})}).catch(function(e){postMessage({t:"err",s:String(e.message||e)});postMessage({t:"fin"})})}' +
          'onmessage=function(e){if(py)correr(e.data);else cola.push(e.data)};';
        var w;
        try { w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); } catch (e) { $('#pyEst').textContent = 'Este navegador no permite crear el proceso de Python.'; return null; }
        $('#pyEst').textContent = 'Descargando Python...';
        w.onmessage = function (e) {
          var d = e.data, o = $('#pyOut');
          if (d.t === 'listo') { listo = true; $('#pyEst').textContent = 'Python listo'; }
          else if (d.t === 'out' || d.t === 'err') { var div = document.createElement('div'); if (d.t === 'err') div.className = 't-err'; div.textContent = d.s; o.appendChild(div); o.scrollTop = 1e9; }
          else if (d.t === 'fin') { $('#pyStop').disabled = true; $('#pyGo').disabled = false; $('#pyEst').textContent = 'Terminó'; }
          else if (d.t === 'falla') { $('#pyEst').textContent = 'No se pudo cargar Python'; o.innerHTML = '<span class="t-err">' + esc(d.s) + '</span>\n\nPuede ser que tu red bloquee cdn.jsdelivr.net o que el navegador no soporte WebAssembly.'; $('#pyGo').disabled = false; $('#pyStop').disabled = true; worker = null; }
        };
        w.onerror = function (e) { $('#pyEst').textContent = 'No se pudo cargar Python'; $('#pyOut').innerHTML = '<span class="t-err">' + esc(e.message || 'error del proceso') + '</span>\n\nPuede ser que tu red bloquee cdn.jsdelivr.net.'; $('#pyGo').disabled = false; $('#pyStop').disabled = true; worker = null; };
        return w;
      }
      $('#pyGo').onclick = function () {
        localStorage.setItem('zhc_python', t.value);
        $('#pyOut').innerHTML = '';
        if (!worker) { listo = false; worker = nuevoWorker(); if (!worker) return; }
        $('#pyGo').disabled = true; $('#pyStop').disabled = false;
        if (listo) $('#pyEst').textContent = 'Ejecutando...';
        worker.postMessage(t.value);
        Z.registrarUso('python', 'el editor de Python');
      };
      $('#pyStop').onclick = function () { if (worker) worker.terminate(); worker = null; listo = false; $('#pyGo').disabled = false; this.disabled = true; $('#pyEst').textContent = 'Frenado. La próxima ejecución vuelve a cargar Python.'; };
      $$('[data-ej]', c).forEach(function (b) { b.onclick = function () { t.value = EJ[b.getAttribute('data-ej')]; }; });
      t.onkeydown = function (e) { if (e.key === 'Tab') { e.preventDefault(); var s = t.selectionStart; t.setRangeText('    ', s, t.selectionEnd, 'end'); } };
      Z.alSalir(function () { if (worker) worker.terminate(); });
    } });

  tool({ id: 'json', grupo: 'desarrollo', nombre: 'Formateador JSON', corto: 'Valida, ordena y compacta JSON.', icono: 'codigo', color: 'violeta',
    desc: 'Valida un JSON y te dice dónde está el error, lo formatea con sangría o lo compacta en una línea. También ordena las claves alfabéticamente.',
    instr: ['Pegá el JSON.', 'Elegí formatear, compactar u ordenar.', 'Si hay un error, te marca la línea y la columna.'],
    limite: null,
    render: function (c) {
      c.innerHTML = '<textarea id="jsT" style="min-height:220px" spellcheck="false" placeholder=\'{"usuario":"ana","roles":["lector"]}\'></textarea><div class="fila" style="margin:10px 0"><button class="btn" data-a="fmt">Formatear</button><button class="btn sec" data-a="min">Compactar</button><button class="btn sec" data-a="ord">Ordenar claves</button>' + copiarBtn('jsT') + '</div><div id="jsRes"></div>';
      function ordenar(v) { if (Array.isArray(v)) return v.map(ordenar); if (v && typeof v === 'object') { var o = {}; Object.keys(v).sort().forEach(function (k) { o[k] = ordenar(v[k]); }); return o; } return v; }
      $$('[data-a]', c).forEach(function (b) {
        b.onclick = function () {
          var txt = $('#jsT').value;
          try {
            var v = JSON.parse(txt), a = b.getAttribute('data-a');
            if (a === 'ord') v = ordenar(v);
            $('#jsT').value = JSON.stringify(v, null, a === 'min' ? 0 : 2);
            $('#jsRes').innerHTML = '<p class="resultado ok">JSON válido. ' + ($('#jsT').value.length) + ' caracteres.</p>';
          } catch (e) {
            var m = /position (\d+)/.exec(e.message), pos = m ? +m[1] : -1, info = '';
            if (pos >= 0) { var antes = txt.slice(0, pos).split('\n'); info = ' Línea ' + antes.length + ', columna ' + (antes[antes.length - 1].length + 1) + '.'; }
            $('#jsRes').innerHTML = '<p class="resultado mal">JSON inválido: ' + esc(e.message) + '.' + info + '</p>';
          }
          Z.registrarUso('json', 'el formateador JSON');
        };
      });
      activarCopiar(c);
    } });

  function b64Desde(bytes) { var s = ''; for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
  function b64A(str) { var s = atob(str); var b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  Z.b64 = { desde: b64Desde, a: b64A };
  tool({ id: 'base64', grupo: 'desarrollo', nombre: 'Codificador y decodificador Base64', corto: 'Texto o archivos a Base64 y de vuelta.', icono: 'hash', color: 'azul',
    desc: 'Convierte texto (en UTF-8, con tildes y eñes) o archivos a Base64 y al revés. Incluye la variante para URL.',
    instr: ['Escribí el texto y elegí codificar o decodificar.', 'Para archivos, elegilo abajo.', 'Recordá: Base64 no es cifrado, cualquiera lo revierte.'],
    limite: null,
    render: function (c) {
      c.innerHTML = '<label class="campo"><span>Entrada</span><textarea id="b6In" spellcheck="false"></textarea></label><div class="fila" style="margin-bottom:10px"><button class="btn" id="b6Cod">Codificar</button><button class="btn sec" id="b6Dec">Decodificar</button><label class="check"><input type="checkbox" id="b6Url"> variante URL (- y _ sin =)</label></div><div class="fila" style="justify-content:space-between"><span class="chico">Resultado</span>' + copiarBtn('b6Out') + '</div><div class="salida" id="b6Out"></div><h3 style="margin-top:18px">Archivo a Base64</h3>' + zonaArchivo('b6File', 'Elegí un archivo (hasta 5 MB)');
      function fin(s) { $('#b6Out').textContent = s; Z.registrarUso('base64', 'el conversor Base64'); }
      $('#b6Cod').onclick = function () { var r = b64Desde(new TextEncoder().encode($('#b6In').value)); if ($('#b6Url').checked) r = r.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); fin(r); };
      $('#b6Dec').onclick = function () {
        var s = $('#b6In').value.trim().replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
        try { var b = b64A(s); var t = new TextDecoder('utf-8', { fatal: true }).decode(b); fin(t); }
        catch (e) { try { var bb = b64A(s); fin('(no es texto UTF-8; ' + bb.length + ' bytes)\n' + Array.from(bb.slice(0, 256)).map(function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join(' ')); } catch (e2) { $('#b6Out').innerHTML = '<span class="t-err">No es Base64 válido.</span>'; } }
      };
      activarZona('b6File', function (f) {
        if (f.size > 5242880) { $('#b6Out').innerHTML = '<span class="t-err">El archivo pesa más de 5 MB.</span>'; return; }
        f.arrayBuffer().then(function (buf) { fin('data:' + (f.type || 'application/octet-stream') + ';base64,' + b64Desde(new Uint8Array(buf))); });
      });
      activarCopiar(c);
    } });

  tool({ id: 'hex', grupo: 'desarrollo', nombre: 'Conversor hexadecimal', corto: 'Texto ↔ hex y números entre bases.', icono: 'hash', color: 'violeta',
    desc: 'Convierte texto a bytes en hexadecimal y al revés, y pasa números entre decimal, hexadecimal, binario y octal sin límite de tamaño.',
    instr: ['Para texto, escribí arriba.', 'Para números, escribí en cualquiera de los cuatro campos y se actualizan los demás.'],
    limite: null,
    render: function (c) {
      c.innerHTML = '<div class="panel"><h3>Texto y hexadecimal</h3><div class="editor-grid"><label class="campo"><span>Texto (UTF-8)</span><textarea id="hxT"></textarea></label><label class="campo"><span>Hexadecimal</span><textarea id="hxH" placeholder="48 6f 6c 61"></textarea></label></div><p class="chico" id="hxE"></p></div>' +
        '<div class="panel"><h3>Bases numéricas</h3><div class="grilla">' + [['dec', 'Decimal', 10], ['hex', 'Hexadecimal', 16], ['bin', 'Binario', 2], ['oct', 'Octal', 8]].map(function (b) { return '<label class="campo"><span>' + b[1] + '</span><input type="text" class="mono" data-b="' + b[2] + '"></label>'; }).join('') + '</div><p class="chico" id="hxN"></p></div>';
      $('#hxT').oninput = function () { $('#hxH').value = Array.from(new TextEncoder().encode(this.value)).map(function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join(' '); $('#hxE').textContent = ''; Z.registrarUso('hex', 'el conversor hexadecimal'); };
      $('#hxH').oninput = function () {
        var h = this.value.replace(/0x/gi, '').replace(/[^0-9a-f]/gi, '');
        if (h.length % 2) { $('#hxE').textContent = 'Falta un dígito: cada byte son dos caracteres hex.'; return; }
        var b = new Uint8Array(h.length / 2); for (var i = 0; i < b.length; i++) b[i] = parseInt(h.substr(i * 2, 2), 16);
        $('#hxT').value = new TextDecoder().decode(b); $('#hxE').textContent = b.length + ' bytes';
      };
      $$('[data-b]', c).forEach(function (inp) {
        inp.oninput = function () {
          var base = +inp.getAttribute('data-b'), v = inp.value.trim().toLowerCase().replace(/^(0x|0b|0o)/, '');
          var val;
          try {
            if (!v) throw 0;
            if (!new RegExp('^[' + '0123456789abcdef'.slice(0, base) + ']+$').test(v)) throw 1;
            val = BigInt(base === 10 ? v : (base === 16 ? '0x' : base === 2 ? '0b' : '0o') + v);
          } catch (e) { $('#hxN').textContent = v ? 'Ese valor no es válido en base ' + base + '.' : ''; return; }
          $$('[data-b]', c).forEach(function (o) { if (o !== inp) o.value = val.toString(+o.getAttribute('data-b')); });
          $('#hxN').textContent = val.toString(2).length + ' bits';
          Z.registrarUso('hex', 'el conversor hexadecimal');
        };
      });
    } });

  tool({ id: 'hashes', grupo: 'desarrollo', nombre: 'Generador de hashes', corto: 'MD5, SHA-1, SHA-256, SHA-512 y HMAC a la vez.', icono: 'hash', color: 'verde',
    desc: 'Calcula todos los hashes comunes de un texto a la vez y, si ponés una clave, también el HMAC-SHA256, que sirve para firmar mensajes y verificar webhooks.',
    instr: ['Escribí el texto.', 'Opcional: poné una clave para el HMAC.', 'Copiá el que necesites.'],
    limite: 'MD5 y SHA-1 están rotos para seguridad (se pueden fabricar colisiones). Están solo para comparar con sumas viejas.',
    render: function (c) {
      c.innerHTML = '<label class="campo"><span>Texto</span><textarea id="hsT"></textarea></label><label class="campo"><span>Clave para HMAC-SHA256 (opcional)</span><input type="text" id="hsK" class="mono"></label><div id="hsRes"></div>';
      function calc() {
        var b = new TextEncoder().encode($('#hsT').value), k = $('#hsK').value;
        todosLosHashes(b).then(function (h) {
          var p = k ? crypto.subtle.importKey('raw', new TextEncoder().encode(k), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']).then(function (key) { return crypto.subtle.sign('HMAC', key, b); }).then(u.hex) : Promise.resolve('');
          return p.then(function (hm) {
            if (hm) h['HMAC-SHA256'] = hm;
            $('#hsRes').innerHTML = '<div class="tabla-wrap"><table class="tabla"><tbody>' + Object.keys(h).map(function (x) { return '<tr><th>' + x + '</th><td class="mono" id="hs-' + x + '">' + h[x] + '</td><td>' + copiarBtn('hs-' + x) + '</td></tr>'; }).join('') + '</tbody></table></div>';
            activarCopiar(c);
          });
        });
      }
      $('#hsT').oninput = function () { calc(); Z.registrarUso('hashes', 'el generador de hashes'); }; $('#hsK').oninput = calc; calc();
    } });

  tool({ id: 'regex', grupo: 'desarrollo', nombre: 'Analizador de expresiones regulares', corto: 'Probá un patrón y mirá qué atrapa.', icono: 'lupa', color: 'azul',
    desc: 'Probá expresiones regulares de JavaScript sobre un texto: resalta las coincidencias, muestra los grupos y trae patrones útiles para seguridad (IP, mail, URL, hash).',
    instr: ['Escribí el patrón sin barras.', 'Elegí las banderas (g, i, m).', 'Pegá el texto de prueba.'],
    limite: 'Usa el motor de JavaScript. Python y grep tienen pequeñas diferencias de sintaxis.',
    render: function (c) {
      var PRE = { 'IPv4': '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', 'Mail': '[\\w.+-]+@[\\w-]+\\.[\\w.-]+', 'URL': 'https?:\\/\\/[^\\s"\'<>]+', 'SHA-256': '\\b[a-f0-9]{64}\\b', 'Login fallido': 'Failed password for (\\S+) from (\\S+)' };
      c.innerHTML = '<div class="fila" style="margin-bottom:10px"><span class="chico">Patrones:</span>' + Object.keys(PRE).map(function (k) { return '<button class="btn sec chico" data-pre="' + esc(k) + '">' + esc(k) + '</button>'; }).join('') + '</div>' +
        '<div class="fila"><input type="text" id="rxP" class="mono crece" value="Failed password for (\\S+) from (\\S+)" aria-label="Patrón"><input type="text" id="rxF" class="mono" value="g" style="width:80px" aria-label="Banderas"></div>' +
        '<label class="campo" style="margin-top:10px"><span>Texto de prueba</span><textarea id="rxT">Dec 23 10:01:02 srv sshd[812]: Failed password for root from 203.0.113.5 port 52811\nDec 23 10:01:09 srv sshd[812]: Accepted password for ana from 198.51.100.7 port 40022\nDec 23 10:02:11 srv sshd[814]: Failed password for admin from 203.0.113.5 port 52812</textarea></label><div id="rxRes"></div>';
      function calc() {
        var p = $('#rxP').value, fl = $('#rxF').value.replace(/[^gimsuy]/g, ''), t = $('#rxT').value, re;
        try { re = new RegExp(p, fl.indexOf('g') < 0 ? fl + 'g' : fl); } catch (e) { $('#rxRes').innerHTML = '<p class="resultado mal">Patrón inválido: ' + esc(e.message) + '</p>'; return; }
        var m, lista = [], html = '', ult = 0, n = 0;
        while ((m = re.exec(t)) && n < 500) { if (m[0] === '') { re.lastIndex++; continue; } n++; lista.push(m); html += esc(t.slice(ult, m.index)) + '<mark class="coincide">' + esc(m[0]) + '</mark>'; ult = m.index + m[0].length; if (fl.indexOf('g') < 0) break; }
        html += esc(t.slice(ult));
        $('#rxRes').innerHTML = '<p class="chico">' + n + ' coincidencias.</p><div class="salida">' + html + '</div>' + (lista.length && lista[0].length > 1 ? '<div class="tabla-wrap" style="margin-top:10px"><table class="tabla"><thead><tr><th>#</th>' + lista[0].slice(1).map(function (_, i) { return '<th>grupo ' + (i + 1) + '</th>'; }).join('') + '</tr></thead><tbody>' + lista.slice(0, 50).map(function (x, i) { return '<tr><td>' + (i + 1) + '</td>' + x.slice(1).map(function (g) { return '<td class="mono">' + esc(g == null ? '' : g) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '');
      }
      ['#rxP', '#rxF', '#rxT'].forEach(function (s) { $(s).oninput = function () { calc(); Z.registrarUso('regex', 'el analizador de regex'); }; });
      $$('[data-pre]', c).forEach(function (b) { b.onclick = function () { $('#rxP').value = PRE[b.getAttribute('data-pre')]; calc(); }; });
      calc();
    } });

  tool({ id: 'http', grupo: 'desarrollo', nombre: 'Probador de solicitudes HTTP', corto: 'Mandá GET, POST y más a una API tuya o autorizada.', icono: 'servidor', color: 'violeta',
    desc: 'Arma una solicitud HTTP (método, cabeceras, cuerpo), la manda desde tu navegador y te muestra el código, el tiempo, las cabeceras visibles y la respuesta formateada.',
    instr: ['Escribí la URL de una API tuya o de un servicio público pensado para pruebas.', 'Elegí el método y, si hace falta, cabeceras y cuerpo.', 'Mirá la respuesta. Si falla por CORS, el problema es la configuración del servidor, no tu solicitud.'],
    limite: 'Las solicitudes salen de tu navegador, así que están sujetas a CORS: solo funcionan con servidores que permiten ser consultados desde otras páginas. Usalo solo con servicios propios o autorizados. No guarda nada de lo que mandás.',
    render: function (c) {
      c.innerHTML = '<div class="fila"><select id="htM" style="width:110px" aria-label="Método"><option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option><option>HEAD</option></select><input type="text" id="htU" class="mono crece" value="' + esc(location.origin) + '/manifest.json" aria-label="URL"><button class="btn" id="htGo">Enviar</button></div>' +
        '<div class="editor-grid" style="margin-top:10px"><label class="campo"><span>Cabeceras (una por línea)</span><textarea id="htH" placeholder="Content-Type: application/json"></textarea></label><label class="campo"><span>Cuerpo</span><textarea id="htB" placeholder=\'{"hola": "mundo"}\'></textarea></label></div><div id="htRes"></div>';
      $('#htGo').onclick = function () {
        var url = $('#htU').value.trim(), m = $('#htM').value, h = {};
        if (!/^https:\/\//.test(url) && url.indexOf(location.origin) !== 0) { $('#htRes').innerHTML = '<p class="resultado mal">Usá una dirección https.</p>'; return; }
        $('#htH').value.split('\n').forEach(function (l) { var i = l.indexOf(':'); if (i > 0) h[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
        var op = { method: m, headers: h, cache: 'no-store', referrerPolicy: 'no-referrer', credentials: 'omit' };
        if (['GET', 'HEAD'].indexOf(m) < 0 && $('#htB').value) op.body = $('#htB').value;
        var t0 = performance.now(); $('#htRes').innerHTML = '<p class="chico">Enviando...</p>';
        conTimeout(fetch(url, op), 20000).then(function (r) {
          var ms = Math.round(performance.now() - t0), cab = []; r.headers.forEach(function (v, k) { cab.push(k + ': ' + v); });
          return r.text().then(function (body) {
            var pretty = body; try { pretty = JSON.stringify(JSON.parse(body), null, 2); } catch (e) {}
            $('#htRes').innerHTML = '<div class="panel"><div class="fila"><span class="chip ' + (r.ok ? 'facil' : 'dificil') + '">' + r.status + ' ' + esc(r.statusText) + '</span><span class="chip">' + ms + ' ms</span><span class="chip">' + bytesLegibles(body.length) + '</span></div><h3 style="margin-top:12px">Cabeceras visibles</h3><pre class="salida">' + esc(cab.join('\n')) + '</pre><h3 style="margin-top:12px">Respuesta</h3><pre class="salida" style="max-height:360px;overflow:auto">' + esc(pretty.slice(0, 50000)) + '</pre></div>';
          });
        }).catch(function (e) {
          $('#htRes').innerHTML = '<div class="limite">' + (e.message === 'tiempo' ? 'El servidor no respondió en 20 segundos.' : 'La solicitud falló. Lo más común es que el servidor no permita CORS desde otras páginas, o que la dirección no exista. Probalo con curl desde tu terminal para descartar.') + '</div>';
        });
        Z.registrarUso('http', 'el probador HTTP');
      };
    } });

  /* ---------- vista de herramientas ---------- */
  var GRUPOS = [
    ['analisis', 'Análisis y diagnóstico', ['url', 'headers', 'ssl', 'hash-archivo', 'sha256', 'sha512', 'pass-check', 'pass-gen', 'qr', 'metadatos', 'conexion']],
    ['privacidad', 'Privacidad', ['enlaces', 'phishing', 'limpiar-meta', ['pass-gen', 'Generador de contraseñas aleatorias'], 'wifi', 'exposicion']],
    ['desarrollo', 'Desarrollo', ['editor-web', 'python', 'json', 'base64', 'hex', 'hashes', 'regex', 'http']]
  ];
  Z.vistas.tools = function (main, r) {
    if (r.a) {
      var t = Z.toolMap[r.a];
      if (!t) { main.innerHTML = '<p class="vacio">Esa herramienta no existe.</p>'; return; }
      main.innerHTML = '<div class="migas"><a href="#/tools">Cyber Tools</a><span>/</span><span>' + esc(t.nombre) + '</span></div>' +
        '<div class="cols"><div><div class="tool-cab"><span class="ico ' + esc(t.color) + '" style="--c:var(--' + esc(t.color === 'ambar' ? 'ambar' : t.color) + ')">' + Z.icono(t.icono) + '</span><div><h1 style="font-size:clamp(24px,3vw,34px)">' + esc(t.nombre) + '</h1><p>' + md(t.desc) + '</p></div></div><div class="panel" id="toolCuerpo"></div></div>' +
        '<aside class="lateral"><div class="panel instr"><h3>Cómo se usa</h3><ol>' + t.instr.map(function (i) { return '<li>' + md(i) + '</li>'; }).join('') + '</ol></div>' +
        (t.limite ? '<div class="panel"><h3>Límites</h3><p class="chico">' + md(t.limite) + '</p></div>' : '') +
        '<div class="panel"><h3>Privacidad</h3><p class="chico">Lo que cargás en esta herramienta se procesa en tu navegador y no se guarda en ZonaHack.</p></div></aside></div>';
      t.render($('#toolCuerpo'));
      return;
    }
    main.innerHTML = '<span class="etiqueta">Cyber Tools</span><h1>Herramientas</h1><p class="chico" style="max-width:72ch">' + Z.tools.length + ' herramientas que corren dentro de la página, sin descargar nada. Cada una explica qué hace y qué no puede comprobar desde un navegador.</p>' +
      GRUPOS.map(function (g) {
        return '<div class="tool-grupo">' + esc(g[1]) + '</div><div class="grilla">' + g[2].map(function (x) {
          var id = Array.isArray(x) ? x[0] : x, t = Z.toolMap[id]; if (!t) return '';
          var nombre = Array.isArray(x) ? x[1] : t.nombre;
          return '<a class="tarjeta ' + esc(t.color) + '" href="#/tools/' + esc(id) + '">' + (Z.E.tools[id] ? '<span class="hecho">Usada</span>' : '') + '<span class="ico">' + Z.icono(t.icono) + '</span><h3>' + esc(nombre) + '</h3><p>' + esc(t.corto) + '</p></a>';
        }).join('') + '</div>';
      }).join('');
  };
})();
