/* ZonaHack // Cyber Division: CTF
   Retos con banderas ficticias. Las banderas se comprueban comparando su SHA-256,
   así que no están escritas en el código. Resolverlos leyendo el código no te enseña nada. */
(function () {
  'use strict';
  var Z = window.ZHC, u = Z.u, esc = u.esc, md = u.md, $ = u.$, $$ = u.$$;
  var H = {"w1":"f78cf5ec1fceb3b09f8922a467e44d6037202ca24e4e1fe2b3df05ec4d8e2666","w2":"fe7a2861e405b2a840e86f14de13c8c9aebcd1af0aa8b9658674ca2aa65019df","w3":"337cc89d231eee42b9b113ae796e0d6364f9570e9ffe91a09aff561d2238487b","w4":"7cec5717654b873b1f97bb7738cda09b8dd83999663c490b53fd1c8ad8316bf8","w5":"e7648d9ea76ad9eb04ec8782c5340d1d72ce1585e569c0af24c3e57476810d21","c1":"de902e898ba089793bc81a2b0ad9395d2e02cebd2a2e4c17cd9260e074f0a3df","c2":"3d73596afd4e177c40e4b35b96556049ff7553f73c6009af2a5cdcab82934f1c","c3":"52164f6d231b04a8a41f9fa3beaa9194ae6bb877c02acd4370647d404ee88351","c4":"8f04532abca249c33bacc142405765a8f674ad73f44436fa5f2c19f6fff316d4","c5":"754e640b4d57d51f893c6346805f33c327a60be50b890514e5399a779a68b8f6","l1":"106d7e5ee9321b0312a121bee41d41b30c52d0b48ce71a6cef57e1bb881f2223","l2":"2cc6c2ca0d3dd913ff934b1b913ac31972c0c293afdf84874503ef48e79a34f8","l3":"f8a03ed3d56f1ff74b62c5065d15746123b80a817245e8f1093f67519ed1ea40","l4":"299b67171520742d1c106e24104b58d1a32faaa2dfc873e093186473144467a4","f1":"c086a796f29674300b3d7379fb7cbcdf85044588b0da81e2c49f8558e46a10fb","f2":"13f5b3f66e2391700caf2948fe32cd46d795a09f9ff78f812fcd4e9bc2d70f20","f3":"7ae65d64d6c1357a1c9665b3e3195448a608566b743174567652979bd8d5e309","o1":"787fd7bcc9ffd8e88fba7692b4ed8f7a214e4e56698c39efd712990a13820318","o2":"e95abda5ff4810281bdc8c3ecb21c510563c03c3da1f65b43ba1ab00400a4d17","p1":"23841153ddf9f30978d346d5cc204fa556dd5d8a8ddd6761a82d832c3d18ffa3","p2":"6ea30df3d15e83f2206e2f2d44135e907d3d5abb1fe6df74e06576e4d46b5fe7","p3":"e8c89e517d33766ab2dd6face3c6f8894a64fa88627e638ea4a617cf9e3aa2d0","r1":"593a54a550b61da838319ed5975adbc7998be4de92ec3b30045dea2162ddd28a","r2":"259e70f9b62d69bf692144707c686dc982a79048e16d47680ce58fdd0ad246b9"};
  var PTS = { facil: 50, media: 100, dificil: 200 };
  var CATS = ['Web', 'Criptografía', 'Linux', 'Forense', 'OSINT', 'Programación', 'Reversing'];
  function reto(r) { r.pts = PTS[r.dif]; r.h = H[r.id]; Z.retos.push(r); Z.retoMap[r.id] = r; }

  /* ---------- navegador ficticio ---------- */
  function navFic(cont, sitio) {
    var cookies = JSON.parse(JSON.stringify(sitio.cookies || {}));
    cont.innerHTML = '<div class="navfic"><div class="navfic-barra"><input type="text" class="mono" data-dir aria-label="Dirección" spellcheck="false"><button class="btn chico" data-ir>Ir</button>' + (sitio.fuente ? '<button class="btn sec chico" data-src>Ver código fuente</button>' : '') + (sitio.cookies ? '<button class="btn sec chico" data-ck>Cookies</button>' : '') + '</div><div data-ckp hidden style="padding:10px;background:#0e1726"></div><div class="navfic-cuerpo" data-body></div></div><p class="chico" style="margin-top:6px">Sitio ficticio que solo existe en esta página. Podés escribir rutas en la barra.</p>';
    var dir = $('[data-dir]', cont), body = $('[data-body]', cont), actual = null, verFuente = false;
    function ir(texto) {
      var url; try { url = new URL(texto || '/', 'https://' + sitio.host); } catch (e) { url = new URL('https://' + sitio.host + '/'); }
      if (url.host !== sitio.host) { body.innerHTML = '<h4>Fuera del laboratorio</h4><p>Este navegador ficticio solo abre ' + esc(sitio.host) + '.</p>'; return; }
      var r = sitio.ruta(url.pathname, url.searchParams, cookies) || { html: '<h4>404 Not Found</h4><p>No existe ' + esc(url.pathname) + '</p>' };
      actual = r; dir.value = 'https://' + sitio.host + url.pathname + url.search;
      body.innerHTML = verFuente ? '<pre>' + esc(r.html) + '</pre>' : r.html;
      $$('a[data-ruta]', body).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); ir(a.getAttribute('data-ruta')); }; });
    }
    $('[data-ir]', cont).onclick = function () { ir(dir.value); };
    dir.onkeydown = function (e) { if (e.key === 'Enter') ir(dir.value); };
    var bs = $('[data-src]', cont); if (bs) bs.onclick = function () { verFuente = !verFuente; bs.textContent = verFuente ? 'Ver página' : 'Ver código fuente'; ir(dir.value); };
    var bc = $('[data-ck]', cont), panel = $('[data-ckp]', cont);
    if (bc) bc.onclick = function () {
      panel.hidden = !panel.hidden;
      panel.innerHTML = '<p class="chico" style="margin:0 0 6px">Cookies de ' + esc(sitio.host) + ' (las podés editar, igual que en las herramientas de desarrollo de tu navegador):</p>' + Object.keys(cookies).map(function (k) { return '<div class="fila" style="margin-bottom:6px"><code style="min-width:80px">' + esc(k) + '</code><input type="text" class="mono crece" data-c="' + esc(k) + '" value="' + esc(cookies[k]) + '"></div>'; }).join('') + '<button class="btn chico" data-cg>Guardar y recargar</button>';
      $('[data-cg]', panel).onclick = function () { $$('[data-c]', panel).forEach(function (i) { cookies[i.getAttribute('data-c')] = i.value; }); ir(dir.value); };
    };
    ir(sitio.inicio || '/');
  }

  function descargarBoton(cont, texto, nombre, generar) {
    var b = document.createElement('button'); b.className = 'btn sec'; b.textContent = texto;
    b.onclick = function () { Promise.resolve(generar()).then(function (blob) { u.descargar(nombre, blob); }); };
    cont.appendChild(b);
  }
  function jpegConExif(desc, artista) {
    var cv = document.createElement('canvas'); cv.width = 480; cv.height = 300;
    var g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 300);
    gr.addColorStop(0, '#f7a35c'); gr.addColorStop(.6, '#c4577a'); gr.addColorStop(1, '#2a2350');
    g.fillStyle = gr; g.fillRect(0, 0, 480, 300); g.fillStyle = '#ffd38a'; g.beginPath(); g.arc(240, 210, 60, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1b1530'; g.fillRect(0, 230, 480, 70); g.fillStyle = '#fff'; g.font = '16px sans-serif'; g.fillText('atardecer.jpg (foto ficticia)', 14, 26);
    return new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', 0.9); }).then(function (b) { return b.arrayBuffer(); }).then(function (buf) {
      var te = new TextEncoder(), d1 = te.encode(desc + '\0'), d2 = te.encode(artista + '\0'), d3 = te.encode('Camara Ficticia X100\0');
      var off = 8 + 2 + 3 * 12 + 4, tiff = new Uint8Array(off + d1.length + d2.length + d3.length), dv = new DataView(tiff.buffer);
      tiff.set([0x49, 0x49, 0x2A, 0x00, 8, 0, 0, 0]); dv.setUint16(8, 3, true);
      function ent(i, tag, d, o) { var p = 10 + i * 12; dv.setUint16(p, tag, true); dv.setUint16(p + 2, 2, true); dv.setUint32(p + 4, d.length, true); dv.setUint32(p + 8, o, true); }
      ent(0, 0x010E, d1, off); ent(1, 0x0110, d3, off + d1.length); ent(2, 0x013B, d2, off + d1.length + d3.length);
      tiff.set(d1, off); tiff.set(d3, off + d1.length); tiff.set(d2, off + d1.length + d3.length);
      var app1 = new Uint8Array(4 + 6 + tiff.length); app1.set([0xFF, 0xE1, (app1.length - 2) >> 8, (app1.length - 2) & 255, 0x45, 0x78, 0x69, 0x66, 0, 0]); app1.set(tiff, 10);
      var orig = new Uint8Array(buf), out = new Uint8Array(orig.length + app1.length);
      out.set(orig.subarray(0, 2)); out.set(app1, 2); out.set(orig.subarray(2), 2 + app1.length);
      return new Blob([out], { type: 'image/jpeg' });
    });
  }
  function pdfConAutor(autor) {
    var partes = [], offs = [], s = '%PDF-1.4\n';
    var stream = 'BT /F1 16 Tf 30 80 Td (Informe trimestral ficticio) Tj ET';
    var objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 320 160] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>', '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', '<< /Title (Informe trimestral) /Author (' + autor + ') /Creator (Procesador Ficticio 3.1) /Producer (ZonaHack CTF) >>'];
    objs.forEach(function (o, i) { offs.push(s.length); s += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var x = s.length;
    s += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + offs.map(function (o) { return ('0000000000' + o).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R /Info 6 0 R >>\nstartxref\n' + x + '\n%%EOF\n';
    return new Blob([s], { type: 'application/pdf' });
  }
  function ira(id, txt) { return '<a href="#/' + id + '">' + esc(txt) + '</a>'; }

  /* ---------- retos ---------- */
  reto({ id: 'w1', cat: 'Web', dif: 'facil', titulo: 'Comentario olvidado', enun: 'Un desarrollador apurado publicó la tienda y se olvidó de algo en el código. Lo que el navegador no muestra, igual viaja hasta vos.',
    pistas: ['Los navegadores tienen una opción para ver el código fuente de la página.', 'Buscá algo entre `<!--` y `-->`.'],
    recurso: function (c) { navFic(c, { host: 'tienda-ficticia.example', fuente: true, ruta: function (p) { if (p === '/') return { html: '<h4>Tienda Ficticia</h4><!-- TODO: sacar esto antes de publicar. Bandera de prueba: ' + Z.des('ICcVDx0PAApyAAsUCQcEGz4GBXIGCCUHGgwEHA==') + ' --><p>Bienvenido. Mirá nuestras ofertas de verano.</p><p><a href="#" data-ruta="/ofertas">Ofertas</a></p>' }; if (p === '/ofertas') return { html: '<h4>Ofertas</h4><p>Termo de acero: $25.000</p>' }; } }); } });
  reto({ id: 'w2', cat: 'Web', dif: 'facil', titulo: 'Robots indiscretos', enun: 'El archivo `robots.txt` le dice a los buscadores qué no indexar. Algunos lo usan para esconder cosas, y eso es justamente lo que lo vuelve interesante.',
    pistas: ['Escribí /robots.txt en la barra de direcciones.', 'Seguí la ruta que dice Disallow y revisá lo que haya adentro.'],
    recurso: function (c) { navFic(c, { host: 'municipio-ficticio.example', ruta: function (p) {
      if (p === '/') return { html: '<h4>Municipio Ficticio</h4><p>Trámites en línea, horarios y noticias.</p>' };
      if (p === '/robots.txt') return { html: '<pre>User-agent: *\nDisallow: /respaldo-viejo/\nDisallow: /intranet/</pre>' };
      if (p === '/intranet/' || p === '/intranet') return { html: '<h4>403 Forbidden</h4>' };
      if (p === '/respaldo-viejo/' || p === '/respaldo-viejo') return { html: '<h4>Index of /respaldo-viejo/</h4><pre><a href="#" data-ruta="/respaldo-viejo/notas.txt">notas.txt</a>       2025-11-03  1.2K\nbase-2024.sql.gz   2025-11-03  (borrado)</pre>' };
      if (p === '/respaldo-viejo/notas.txt') return { html: '<pre>Recordatorio: borrar esta carpeta.\n' + Z.des('ICcVEwcDDB9ePAoVMAsSNxIGDFgRDR4OChw=') + '</pre>' };
    } }); } });
  reto({ id: 'w3', cat: 'Web', dif: 'media', titulo: 'Cookie de admin', enun: 'El panel de administración de este sitio ficticio decide quién sos leyendo una cookie. El servidor confía en lo que manda el navegador. Mal.',
    pistas: ['Abrí el panel de cookies del navegador ficticio.', 'Hay una cookie que dice tu rol. ¿Qué pasa si la cambiás?'],
    recurso: function (c) { navFic(c, { host: 'club-ficticio.example', inicio: '/panel', cookies: { sesion: '7f3a91c2', rol: 'socio' }, ruta: function (p, q, ck) {
      if (p === '/') return { html: '<h4>Club Ficticio</h4><p><a href="#" data-ruta="/panel">Ir al panel</a></p>' };
      if (p === '/panel') return ck.rol === 'admin' ? { html: '<h4>Panel de administración</h4><p>Hola, admin. Socios activos: 1.204.</p><p>' + Z.des('ICcVBAQ+AAdEBgoOCjEMAQQNH0ge') + '</p>' } : { html: '<h4>Panel</h4><p>Hola, ' + esc(ck.rol) + '. Esta sección es solo para el rol <strong>admin</strong>.</p>' };
    } }); } });
  reto({ id: 'w4', cat: 'Web', dif: 'media', titulo: 'Factura ajena', enun: 'Podés ver tu factura en `/factura?id=1043`. El sitio comprueba que estés logueado, pero no que la factura sea tuya. Encontrá la del administrador, que fue el primer cliente del sistema.',
    pistas: ['El número de factura va en la URL. Probá otros.', 'Si la tuya es la 1043, el primer cliente tendría un número mucho más bajo.'],
    recurso: function (c) { navFic(c, { host: 'facturas-ficticias.example', inicio: '/factura?id=1043', ruta: function (p, q) {
      if (p !== '/factura') return { html: '<h4>Facturas Ficticias</h4><p><a href="#" data-ruta="/factura?id=1043">Ver mi factura</a></p>' };
      var id = parseInt(q.get('id'), 10);
      if (!(id >= 1000 && id <= 1050)) return { html: '<h4>Factura no encontrada</h4>' };
      if (id === 1001) return { html: '<h4>Factura 1001</h4><p>Cliente: Administrador del sistema</p><p>Concepto: licencia anual</p><p>Nota interna: ' + Z.des('ICcVCAwOETRIDTsWDjEHCQIXHl8CGQ==') + '</p>' };
      if (id === 1000) return { html: '<h4>Factura 1000</h4><p>Factura de prueba anulada.</p>' };
      return { html: '<h4>Factura ' + id + '</h4><p>Cliente: ' + (id === 1043 ? 'vos' : 'Cliente ' + (id * 7 % 97)) + '</p><p>Total: $' + (id * 137 % 90000 + 1000).toLocaleString('es-AR') + '</p>' };
    } }); } });
  reto({ id: 'w5', cat: 'Web', dif: 'dificil', titulo: 'Token sin firma', enun: 'Esta vez la sesión va en un token. No es texto plano, pero tampoco está firmado: el servidor solo lo decodifica y le cree.',
    pistas: ['El valor del token termina en `=`. Eso suele delatar Base64.', 'Decodificalo, cambiá lo que haga falta, volvé a codificarlo y guardalo en la cookie. Tenés el conversor Base64 en Cyber Tools.'],
    recurso: function (c) { navFic(c, { host: 'portal-ficticio.example', inicio: '/admin', cookies: { token: 'eyJ1IjoiaW52aXRhZG8iLCJhZG1pbiI6ZmFsc2V9' }, ruta: function (p, q, ck) {
      if (p !== '/admin') return { html: '<h4>Portal Ficticio</h4><p><a href="#" data-ruta="/admin">Administración</a></p>' };
      var d; try { d = JSON.parse(new TextDecoder().decode(Z.b64.a(ck.token))); } catch (e) { return { html: '<h4>400</h4><p>Token mal formado.</p>' }; }
      if (d && d.admin === true) return { html: '<h4>Administración</h4><p>Bienvenido, ' + esc(d.u) + '.</p><p>' + Z.des('ICcVBwETDgpyFxEJMBoOAwQNGFA=') + '</p><p><small>Moraleja: un token que el cliente puede leer y armar tiene que estar firmado (por ejemplo, un JWT con HMAC) y el servidor tiene que verificar la firma.</small></p>' };
      return { html: '<h4>Administración</h4><p>Usuario ' + esc(d && d.u) + ': no tenés permisos de administrador.</p>' };
    } }); } });

  reto({ id: 'c1', cat: 'Criptografía', dif: 'facil', titulo: 'Base64 de bienvenida', enun: 'Te mandaron esto por chat diciendo que estaba "encriptado":\n\n`Wkh7YmFzZTY0X25vX2VzX2NpZnJhZG99`',
    pistas: ['Las letras, números y el `=` final son típicos de Base64.'], recurso: function (c) { c.innerHTML = '<p class="chico">Herramienta útil: ' + ira('tools/base64', 'Base64') + '.</p>'; } });
  reto({ id: 'c2', cat: 'Criptografía', dif: 'facil', titulo: 'César en la puerta', enun: 'Un mensaje cifrado con César. Sabés que las banderas empiezan con ZH{.\n\n`GO{jlzhy_zl_yvtwl_lu_zlnbukvz}`',
    pistas: ['¿Cuántos lugares hay entre la Z y la G si das la vuelta al abecedario?', 'El desplazamiento es 7. Hay que restarlo.'], recurso: function (c) { c.innerHTML = '<p class="chico">En el ' + ira('lab/cripto', 'laboratorio de criptografía') + ' tenés un deslizador de César, y en la ' + ira('terminal', 'terminal') + ' no hace falta nada: es puro razonamiento.</p>'; } });
  reto({ id: 'c3', cat: 'Criptografía', dif: 'media', titulo: 'La clave era corta', enun: 'Cifrado con Vigenère. La clave es una palabra de cinco letras, en minúsculas: la gran llanura argentina.\n\n`OH{xp_caaht_ega_odria}`',
    pistas: ['La llanura es la pampa.', 'Vigenère solo cambia letras: las llaves y los guiones bajos quedan como están.'], recurso: function (c) { c.innerHTML = '<p class="chico">El ' + ira('lab/cripto', 'laboratorio de criptografía') + ' tiene un descifrador de Vigenère.</p>'; } });
  reto({ id: 'c4', cat: 'Criptografía', dif: 'dificil', titulo: 'XOR con clave repetida', enun: 'Estos bytes (en hexadecimal) se cifraron con XOR usando una clave de dos bytes que se repite. No tenés la clave, pero sabés cómo empieza el texto.\n\n`20200110151a250b1506250b16090c0d251a1f181f1c130c1b15`',
    pistas: ['Si sabés que el texto empieza con `ZH`, hacé XOR entre esos caracteres y los dos primeros bytes: eso te da la clave.', 'XOR es reversible: texto XOR clave = cifrado, y cifrado XOR clave = texto.'], recurso: function (c) { c.innerHTML = '<p class="chico">Podés resolverlo en el ' + ira('tools/python', 'editor Python') + ' con `bytes.fromhex()` y el operador `^`.</p>'; } });
  reto({ id: 'c5', cat: 'Criptografía', dif: 'media', titulo: 'Hash conocido', enun: 'En una base filtrada ficticia apareció este hash SHA-256 sin sal. La contraseña es una de las más usadas del mundo: un animal mitológico, en minúsculas. La bandera es ZH{contraseña}.\n\n`a9c43be948c5cabd56ef2bacffb77cdaa5eec49dd5eb0cc4129cf3eda5f0e74c`',
    pistas: ['Calculá el SHA-256 de candidatos con el generador y compará.', 'Escupe fuego.'], recurso: function (c) { c.innerHTML = '<p class="chico">Herramienta útil: ' + ira('tools/sha256', 'Generador SHA-256') + '.</p>'; } });

  reto({ id: 'l1', cat: 'Linux', dif: 'facil', titulo: 'Archivos ocultos', enun: 'En la terminal, en tu carpeta `~/ctf`, hay un archivo que no aparece con un `ls` común.', pistas: ['En Linux, los archivos que empiezan con punto están ocultos.', 'Probá `ls -a` y después `cat`.'], recurso: function (c) { c.innerHTML = '<a class="btn sec" href="#/terminal">Abrir la terminal</a>'; } });
  reto({ id: 'l2', cat: 'Linux', dif: 'media', titulo: 'Aguja en el pajar', enun: 'El archivo `/var/log/ctf.log` tiene casi 500 líneas. Una de ellas es una nota del equipo azul con una bandera.', pistas: ['No hace falta leerlo entero.', '`grep` busca líneas que contienen un texto. Las banderas empiezan con ZH.'], recurso: function (c) { c.innerHTML = '<a class="btn sec" href="#/terminal">Abrir la terminal</a>'; } });
  reto({ id: 'l3', cat: 'Linux', dif: 'facil', titulo: 'Permisos en octal', enun: 'Mirá los permisos de `~/ctf/script.sh` con `ls -l` y pasalos a notación octal (tres dígitos). La bandera es ZH{número}.', pistas: ['r vale 4, w vale 2 y x vale 1. Se suman por grupo: dueño, grupo y otros.', '`rwx` = 7, `r-x` = 5, `---` = 0.'], recurso: function (c) { c.innerHTML = '<a class="btn sec" href="#/terminal">Abrir la terminal</a>'; } });
  reto({ id: 'l4', cat: 'Linux', dif: 'media', titulo: 'Perdido en /opt', enun: 'Alguien dejó un respaldo con extensión `.flag` en algún lugar del sistema de archivos de la terminal. No sabés en qué carpeta.', pistas: ['`find` recorre carpetas buscando por nombre.', '`find / -name "*.flag"`'], recurso: function (c) { c.innerHTML = '<a class="btn sec" href="#/terminal">Abrir la terminal</a>'; } });

  reto({ id: 'f1', cat: 'Forense', dif: 'media', titulo: 'La foto delatora', enun: 'Esta foto ficticia se publicó en una red que no borra metadatos. Descargala y revisá qué dice de quien la sacó.', pistas: ['Las fotos JPEG guardan datos EXIF.', 'Usá el analizador de metadatos de Cyber Tools.'],
    recurso: function (c) { c.innerHTML = '<p class="chico">Después abrí el ' + ira('tools/metadatos', 'analizador de metadatos') + ' y cargá el archivo.</p>'; descargarBoton(c, 'Descargar atardecer.jpg', 'atardecer.jpg', function () { return jpegConExif('Atardecer en la costanera', Z.des('ICcVBBAIBTROFgEUGw8+HA4HBFA=')); }); } });
  reto({ id: 'f2', cat: 'Forense', dif: 'facil', titulo: 'Extensión mentirosa', enun: 'Un archivo se llama `informe.txt`, pero sus primeros bytes son estos:\n\n`89 50 4E 47 0D 0A 1A 0A 00 00 00 0D 49 48 44 52`\n\n¿Qué tipo de archivo es en realidad? La bandera es ZH{tipo} en minúsculas, con las siglas del formato.', pistas: ['Los primeros bytes de un archivo se llaman número mágico o firma.', 'Fijate qué dicen en ASCII los bytes 2 a 4.'] });
  reto({ id: 'f3', cat: 'Forense', dif: 'media', titulo: 'El intruso', enun: 'Fragmento de un auth.log ficticio. Alguien entró después de muchos intentos. La bandera es ZH{usuario@ip}.',
    pistas: ['Buscá la línea Accepted que viene después de una seguidilla de Failed desde la misma IP.'],
    recurso: function (c) {
      var l = [], ip = '192.0.2.201', t = 0;
      ['root', 'admin', 'backup', 'root', 'test', 'backup', 'admin', 'backup', 'oracle', 'backup'].forEach(function (us, i) { t += 3; l.push('Dec 21 04:12:' + ('0' + t).slice(-2) + ' srv sshd[' + (700 + i) + ']: Failed password for ' + us + ' from ' + ip + ' port ' + (40100 + i) + ' ssh2'); });
      l.splice(3, 0, 'Dec 21 04:12:08 srv sshd[690]: Accepted publickey for ana from 198.51.100.7 port 51515 ssh2');
      l.push('Dec 21 04:12:35 srv sshd[711]: Accepted password for backup from ' + ip + ' port 40111 ssh2');
      l.push('Dec 21 04:13:02 srv sshd[712]: Failed password for root from 203.0.113.4 port 39001 ssh2');
      c.innerHTML = '<pre class="salida" style="white-space:pre;overflow-x:auto">' + esc(l.join('\n')) + '</pre>';
    } });

  reto({ id: 'o1', cat: 'OSINT', dif: 'facil', titulo: 'Pregunta de seguridad', enun: 'Ignacio Valdivieso es un personaje inventado. Su banco le pregunta "¿Cómo se llamaba tu primer auto?". Leé sus publicaciones ficticias y respondé por él. La bandera es ZH{respuesta} en minúsculas y con guion bajo en vez de espacios.',
    pistas: ['La gente le pone nombre a sus autos y lo cuenta.'],
    recurso: function (c) { c.innerHTML = '<div class="navfic"><div class="navfic-cuerpo"><h4>@nacho.valdi (perfil ficticio)</h4><p><strong>8 de agosto</strong>: Vendí el auto. Fueron diez años, pero La Pulga merecía descansar. Mi primer auto, mi primer viaje a la costa.</p><p><strong>2 de junio</strong>: Asado en lo de mis viejos en Mar del Plata.</p><p><strong>15 de abril</strong>: Cumpleaños de Lupe, mi sobrina, 7 años ya.</p></div></div>'; } });
  reto({ id: 'o2', cat: 'OSINT', dif: 'media', titulo: 'El autor del informe', enun: 'Una empresa ficticia publicó un informe en PDF en su sitio. Los documentos suelen llevar el nombre de quien los creó. Descargalo y averiguá quién figura como autor.',
    pistas: ['Los PDF guardan título, autor y programa usado.', 'El analizador de metadatos lee PDF.'],
    recurso: function (c) { c.innerHTML = '<p class="chico">Después abrí el ' + ira('tools/metadatos', 'analizador de metadatos') + '.</p>'; descargarBoton(c, 'Descargar informe.pdf', 'informe-trimestral.pdf', function () { return pdfConAutor(Z.des('ICcVBAQ+Ew9LPBATCgAENwAWH0IRGQ==')); }); } });

  reto({ id: 'p1', cat: 'Programación', dif: 'facil', titulo: 'Múltiplos', enun: 'Sumá todos los números naturales menores que 1000 que sean múltiplos de 3 o de 5. La bandera es ZH{resultado}.', pistas: ['Un `for` del 1 al 999 y un `if` con el operador módulo `%`.', 'Ojo con no sumar dos veces los múltiplos de 15.'], recurso: function (c) { c.innerHTML = '<p class="chico">Probalo en el ' + ira('tools/python', 'editor Python') + '.</p>'; } });
  reto({ id: 'p2', cat: 'Programación', dif: 'facil', titulo: 'Códigos de caracteres', enun: 'Cada número es el código ASCII de un carácter. Pasalos a texto.\n\n`[90, 72, 123, 97, 115, 99, 105, 105, 95, 97, 95, 109, 97, 110, 111, 125]`', pistas: ['En Python: `"".join(chr(n) for n in lista)`.', 'También sirve el conversor hexadecimal si antes pasás los números a hex.'] });
  reto({ id: 'p3', cat: 'Programación', dif: 'media', titulo: 'IPs distintas', enun: 'De esta lista de conexiones ficticias, ¿cuántas IP distintas hay? La bandera es ZH{cantidad}.',
    pistas: ['En Python, un `set` elimina los repetidos.', 'En la terminal real sería `sort -u | wc -l`.'],
    recurso: function (c) { c.innerHTML = '<pre class="salida" style="max-height:220px;overflow:auto">' + esc(["10.2.153.187","10.2.131.199","10.2.176.114","10.1.48.17","10.3.147.206","10.3.50.234","10.3.50.234","10.2.32.225","10.2.32.225","10.3.4.128","10.2.176.114","10.3.108.141","10.2.131.199","10.0.124.52","10.2.29.141","10.3.4.128","10.2.176.114","10.2.153.187","10.2.153.187","10.0.142.123","10.2.218.161","10.3.147.206","10.0.142.123","10.3.108.141","10.3.4.128","10.2.218.161","10.2.32.225","10.3.50.234","10.1.102.25","10.2.131.199","10.0.124.52","10.2.131.199","10.2.176.114","10.3.4.128","10.2.176.114","10.2.148.191","10.1.48.17","10.2.153.187","10.1.48.17","10.1.48.17","10.1.48.17","10.2.69.125","10.3.4.128","10.0.142.123","10.3.147.206","10.2.69.125","10.2.153.187","10.2.32.225","10.2.218.161","10.2.176.114","10.2.131.199","10.2.153.187","10.3.4.128","10.2.69.125","10.3.4.128","10.1.102.25","10.0.232.205","10.2.131.199","10.3.108.141","10.2.32.225"].join('\n')) + '</pre>'; } });

  reto({ id: 'r1', cat: 'Reversing', dif: 'media', titulo: 'Validador casero', enun: 'Un programa ficticio valida la bandera con esta función. Encontrá qué entrada devuelve `true`.',
    pistas: ['Leé la función de adentro hacia afuera: qué le hace a cada carácter y en qué orden.', 'Para revertirla: restale 1 a cada código y después invertí el orden.'],
    recurso: function (c) { c.innerHTML = '<pre class="bloque" data-lang="js">' + esc('function validar(entrada) {\n  const resultado = entrada\n    .split("")\n    .reverse()\n    .map(ch => String.fromCharCode(ch.charCodeAt(0) + 1))\n    .join("");\n  return resultado === ' + JSON.stringify("~ffm`ft`btsfwfs`fe|I[") + ';\n}') + '</pre>'; } });
  reto({ id: 'r2', cat: 'Reversing', dif: 'dificil', titulo: 'Pseudoensamblador', enun: 'Seguí este programa en un pseudoensamblador inventado. `jnz b, etiqueta` salta si b no es cero. ¿Cuánto vale `c` al final? La bandera es ZH{valor}.',
    pistas: ['Armá una tabla con los valores de a, b y c en cada vuelta.', 'El bucle da cuatro vueltas. Al final, `xor c, 6` aplica XOR bit a bit.'],
    recurso: function (c) { c.innerHTML = '<pre class="bloque" data-lang="asm">' + esc('    mov a, 5\n    mov b, 4\n    mov c, 0\nbucle:\n    add c, a      ; c = c + a\n    sub a, 1      ; a = a - 1\n    dec b         ; b = b - 1\n    jnz b, bucle\n    xor c, 6') + '</pre>'; } });

  /* ---------- lógica ---------- */
  function normFlag(s) {
    s = String(s || '').trim();
    var m = /^zh\{(.*)\}$/i.exec(s);
    return 'ZH{' + (m ? m[1] : s).trim().toLowerCase() + '}';
  }
  function puntos(r) { var p = Z.E.ctfPistas[r.id] || 0; return Math.max(Math.round(r.pts * 0.25), r.pts - p * Math.round(r.pts / 4)); }
  Z.tarjetaReto = function (r) {
    var ok = Z.E.ctf[r.id];
    return '<a class="tarjeta ' + (r.dif === 'facil' ? 'verde' : r.dif === 'media' ? 'azul' : 'violeta') + '" href="#/ctf/' + esc(r.id) + '">' + (ok ? '<span class="hecho">+' + ok.pts + '</span>' : '') + '<div class="chips"><span class="chip">' + esc(r.cat) + '</span><span class="chip ' + r.dif + '">' + { facil: 'fácil', media: 'media', dificil: 'difícil' }[r.dif] + '</span></div><h3>' + esc(r.titulo) + '</h3><div class="meta"><span>' + r.pts + ' puntos</span>' + (Z.E.ctfPistas[r.id] ? '<span>' + Z.E.ctfPistas[r.id] + ' pista(s)</span>' : '') + '</div></a>';
  };
  function dur(s) { var m = Math.floor(s / 60), x = s % 60; return (m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min ' + (x < 10 ? '0' : '') + x + ' s'); }

  Z.vistas.ctf = function (main, r) {
    var E = Z.E;
    if (r.a && Z.retoMap[r.a]) return vistaReto(main, Z.retoMap[r.a]);
    var pest = r.a || 'retos';
    var totPts = 0; Object.keys(E.ctf).forEach(function (k) { totPts += E.ctf[k].pts; });
    var max = Z.retos.reduce(function (a, x) { return a + x.pts; }, 0);
    main.innerHTML = '<span class="etiqueta">Cyber CTF</span><h1>Capture The Flag</h1><p class="chico" style="max-width:72ch">' + Z.retos.length + ' retos en ' + CATS.length + ' categorías. Cada uno esconde una bandera con el formato <code>ZH{...}</code>. Las pistas ayudan, pero restan un cuarto de los puntos cada una. Los puntos también suman XP.</p>' +
      '<div class="cifras" style="margin:16px 0;max-width:640px"><div class="cifra"><b>' + Object.keys(E.ctf).length + '/' + Z.retos.length + '</b><span>banderas</span></div><div class="cifra"><b>' + totPts + '</b><span>puntos de ' + max + '</span></div><div class="cifra"><b>' + u.semanaISO() + '</b><span>competencia actual</span></div><div class="cifra"><b>' + Z.xpSemanaActual() + '</b><span>tu XP de la semana</span></div></div>' +
      '<div class="pestanas">' + [['retos', 'Retos'], ['ranking', 'Ranking'], ['historial', 'Historial']].map(function (p) { return '<button class="' + (p[0] === pest ? 'activo' : '') + '" data-p="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div><div id="ctfCuerpo"></div>';
    $$('.pestanas button', main).forEach(function (b) { b.onclick = function () { Z.ir('#/ctf/' + b.getAttribute('data-p')); }; });
    var cu = $('#ctfCuerpo');
    if (pest === 'retos') {
      var filtro = sessionStorage.getItem('zhc_ctf_f') || 'Todas';
      cu.innerHTML = '<div class="fila" style="margin-bottom:12px">' + ['Todas'].concat(CATS).map(function (c) { return '<button class="btn chico ' + (c === filtro ? '' : 'sec') + '" data-f="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div><div class="grilla" id="ctfGrilla"></div>';
      function pintar() { $('#ctfGrilla').innerHTML = Z.retos.filter(function (x) { return filtro === 'Todas' || x.cat === filtro; }).map(Z.tarjetaReto).join(''); }
      $$('[data-f]', cu).forEach(function (b) { b.onclick = function () { filtro = b.getAttribute('data-f'); sessionStorage.setItem('zhc_ctf_f', filtro); $$('[data-f]', cu).forEach(function (x) { x.className = 'btn chico ' + (x === b ? '' : 'sec'); }); pintar(); }; });
      pintar();
    } else if (pest === 'historial') {
      var h = Object.keys(E.ctf).map(function (k) { return [k, E.ctf[k]]; }).sort(function (a, b) { return b[1].ts - a[1].ts; });
      cu.innerHTML = h.length ? '<div class="panel tabla-wrap"><table class="tabla"><thead><tr><th>Reto</th><th>Categoría</th><th>Fecha</th><th>Tiempo</th><th>Pistas</th><th>Puntos</th></tr></thead><tbody>' + h.map(function (x) { var rr = Z.retoMap[x[0]] || { titulo: x[0], cat: '' }; return '<tr><td><a href="#/ctf/' + esc(x[0]) + '">' + esc(rr.titulo) + '</a></td><td>' + esc(rr.cat) + '</td><td class="mono">' + u.fechaHora(x[1].ts) + '</td><td class="mono">' + dur(x[1].seg || 0) + '</td><td class="mono">' + (x[1].pistas || 0) + '</td><td class="mono">' + x[1].pts + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="vacio">Todavía no resolviste ningún reto.</p>';
    } else {
      cu.innerHTML = '<div class="panel"><div class="fila" style="justify-content:space-between"><div class="pestanas" style="margin:0"><button class="activo" data-r="semana">Semana ' + esc(u.semanaISO()) + '</button><button data-r="global">Global por XP</button><button data-r="ctf">Puntos CTF</button></div>' + (E.publico ? '<span class="chip facil">aparecés en el ranking</span>' : '<a class="btn sec chico" href="#/perfil">Sumarme al ranking</a>') + '</div><div id="rkTabla" style="margin-top:12px"><p class="chico">Cargando...</p></div><p class="chico" style="margin-top:12px">La competencia semanal suma la XP que gana cada estudiante de lunes a domingo y se reinicia sola. El ranking es público y opcional, y como el progreso vive en cada navegador no está verificado por un servidor: tomalo como un juego.</p></div>';
      var datos = null, modo = 'semana';
      function tabla() {
        var l = datos.slice();
        if (modo === 'semana') l = l.filter(function (d) { return d.semana === u.semanaISO() && d.xpSemana > 0; }).sort(function (a, b) { return b.xpSemana - a.xpSemana; });
        if (modo === 'global') l.sort(function (a, b) { return b.xp - a.xp; });
        if (modo === 'ctf') l = l.filter(function (d) { return d.ctf > 0; }).sort(function (a, b) { return b.ctf - a.ctf; });
        $('#rkTabla').innerHTML = l.length ? '<div class="tabla-wrap"><table class="tabla ranking"><thead><tr><th>#</th><th>Estudiante</th><th>Nivel</th><th>' + (modo === 'semana' ? 'XP semana' : modo === 'ctf' ? 'Puntos' : 'XP') + '</th><th>Banderas</th></tr></thead><tbody>' + l.slice(0, 50).map(function (d, i) { return '<tr class="' + (d.id === Z.E.uid ? 'yo' : '') + '"><td>' + (i + 1) + '</td><td>' + esc(String(d.nick).slice(0, 16)) + (d.cuenta ? ' <span class="chip">cuenta ZH</span>' : '') + '</td><td class="mono">' + esc(d.nivel) + '</td><td class="mono">' + esc(modo === 'semana' ? d.xpSemana : modo === 'ctf' ? d.ctf : d.xp) + '</td><td class="mono">' + esc(d.banderas) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="vacio">Todavía no hay nadie en este ranking. Podés ser el primero.</p>';
      }
      $$('[data-r]', cu).forEach(function (b) { b.onclick = function () { modo = b.getAttribute('data-r'); $$('[data-r]', cu).forEach(function (x) { x.classList.toggle('activo', x === b); }); if (datos) tabla(); }; });
      (E.publico ? Z.ranking.subir() : Promise.resolve()).then(Z.ranking.leer).then(function (d) { datos = d; tabla(); }).catch(function () { $('#rkTabla').innerHTML = '<div class="limite">No se pudo cargar el ranking ahora. Tu progreso local no se ve afectado.</div>'; });
    }
  };

  function vistaReto(main, r) {
    var E = Z.E, ok = E.ctf[r.id];
    if (!E.ctfAbierto[r.id]) { E.ctfAbierto[r.id] = Date.now(); Z.guardar(); }
    var usadas = E.ctfPistas[r.id] || 0;
    main.innerHTML = '<div class="migas"><a href="#/ctf">CTF</a><span>/</span><span>' + esc(r.cat) + '</span></div>' +
      '<div class="cols"><div><div class="chips"><span class="chip">' + esc(r.cat) + '</span><span class="chip ' + r.dif + '">' + { facil: 'fácil', media: 'media', dificil: 'difícil' }[r.dif] + '</span></div><h1 style="margin-top:10px;font-size:clamp(24px,3vw,36px)">' + esc(r.titulo) + '</h1>' +
        '<div class="leccion">' + r.enun.split('\n\n').map(function (p) { return '<p>' + md(p) + '</p>'; }).join('') + '</div><div id="retoRec" style="margin:14px 0"></div>' +
        '<div class="panel"><h3>' + (ok ? 'Resuelto' : 'Enviar bandera') + '</h3>' + (ok ? '<p class="resultado ok">Lo resolviste el ' + u.fechaHora(ok.ts) + ' en ' + dur(ok.seg || 0) + ' y sumaste ' + ok.pts + ' puntos.</p>' : '') +
        '<div class="fila"><input type="text" id="flIn" class="mono crece" placeholder="ZH{...}" autocomplete="off" spellcheck="false" aria-label="Bandera"><button class="btn verde" id="flOk">Comprobar</button></div><div class="resultado" id="flRes"></div></div></div>' +
      '<aside class="lateral"><div class="panel"><div class="ctf-pts" id="rtPts">' + (ok ? ok.pts : puntos(r)) + ' pts</div><div class="timer" id="rtTimer"></div></div>' +
        '<div class="panel"><h3>Pistas</h3><div id="rtPistas"></div></div>' +
        '<div class="panel"><h3>Otros retos</h3><div class="chips">' + Z.retos.filter(function (x) { return x.cat === r.cat && x.id !== r.id; }).map(function (x) { return '<a class="chip" href="#/ctf/' + esc(x.id) + '">' + esc(x.titulo) + (E.ctf[x.id] ? ' ✓' : '') + '</a>'; }).join('') + '</div></div></aside></div>';
    if (r.recurso) r.recurso($('#retoRec'));
    function pintarPistas() {
      var n = E.ctfPistas[r.id] || 0;
      $('#rtPistas').innerHTML = r.pistas.map(function (p, i) { return i < n ? '<div class="caja" style="margin-bottom:8px"><p class="chico">' + md(p) + '</p></div>' : ''; }).join('') +
        (n < r.pistas.length ? '<button class="btn sec chico" id="rtPista">' + (ok ? 'Ver pista ' + (n + 1) : 'Ver pista ' + (n + 1) + ' (−' + Math.round(r.pts / 4) + ' pts)') + '</button>' : '<p class="chico tenue">No hay más pistas.</p>');
      var b = $('#rtPista'); if (b) b.onclick = function () { E.ctfPistas[r.id] = n + 1; Z.guardar(); if (!ok) $('#rtPts').textContent = puntos(r) + ' pts'; pintarPistas(); };
    }
    pintarPistas();
    var tm = setInterval(function () { var el = $('#rtTimer'); if (!el) return clearInterval(tm); el.textContent = ok ? 'Tiempo: ' + dur(ok.seg || 0) : 'Abierto hace ' + dur(Math.round((Date.now() - E.ctfAbierto[r.id]) / 1000)); }, 1000);
    Z.alSalir(function () { clearInterval(tm); });
    function probar() {
      var f = normFlag($('#flIn').value), res = $('#flRes');
      if (f === 'ZH{}') return;
      u.sha('SHA-256', f).then(function (h) {
        if (h !== r.h) { res.className = 'resultado mal'; res.textContent = 'Esa no es la bandera.'; return; }
        if (ok) { res.className = 'resultado ok'; res.textContent = 'Correcta. Ya la tenías.'; return; }
        var seg = Math.round((Date.now() - E.ctfAbierto[r.id]) / 1000), pts = puntos(r);
        E.ctf[r.id] = { ts: Date.now(), pts: pts, seg: seg, pistas: E.ctfPistas[r.id] || 0 }; Z.guardar();
        ok = E.ctf[r.id];
        res.className = 'resultado ok'; res.innerHTML = '<strong>Bandera correcta.</strong> Sumaste ' + pts + ' puntos en ' + dur(seg) + '.';
        Z.sumarXP('ctf:' + r.id, pts, 'Resolviste el reto ' + r.titulo, 'ctf');
        $('#rtPts').textContent = pts + ' pts';
      });
    }
    $('#flOk').onclick = probar; $('#flIn').onkeydown = function (e) { if (e.key === 'Enter') probar(); };
  }
})();
