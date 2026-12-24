/* ZonaHack // Cyber Division: Cyber Lab
   Laboratorios aislados con datos ficticios. Nada sale del navegador ni toca sistemas reales. */
(function () {
  'use strict';
  var Z = window.ZHC, u = Z.u, esc = u.esc, md = u.md, $ = u.$, $$ = u.$$;
  function lab(l) { Z.labs.push(l); Z.labMap[l.id] = l; }
  function senal(n, t) { return '<div class="senal ' + n + '"><i></i><div>' + t + '</div></div>'; }
  function rng(semilla) { var s = semilla >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* ---------- 1. Phishing ---------- */
  var MENSAJES = [
    { canal: 'Correo', de: 'Banco Austral <alertas@bancoaustral-seguridad.com>', asunto: 'Su cuenta fue bloqueada', cuerpo: 'Estimado cliente: detectamos movimientos inusuales y su cuenta fue bloqueada de forma preventiva. Para evitar la baja definitiva ingrese dentro de las próximas 24 horas en https://bancoaustral-seguridad.com/desbloqueo y confirme su usuario, clave y token.', es: true, por: 'Saludo genérico, apuro de 24 horas, amenaza de baja y pedido de clave y token. Además el dominio no es el del banco: es uno que solo contiene su nombre.' },
    { canal: 'SMS', de: '+54 9 11 5555-0192', asunto: '', cuerpo: 'Envios Patagonia: tu paquete quedo retenido por falta de pago de $1.850 de aduana. Abonalo aca para liberarlo: http://envios-patagonia.top/pago', es: true, por: 'Llega de un número común, cobra un monto chico para que no lo pienses y el enlace va a un dominio .top que no es de la empresa.' },
    { canal: 'SMS', de: 'TiendaSur', asunto: '', cuerpo: 'TiendaSur: tu codigo de verificacion es 482913. No lo compartas con nadie, ni siquiera con nosotros. Si no lo pediste, ignora este mensaje.', es: false, por: 'Es el mensaje que llega cuando vos pedís entrar a tu cuenta. No pide nada y te dice que no lo compartas. Si no lo pediste, alguien está intentando entrar: no se lo des a nadie que te lo pida.' },
    { canal: 'WhatsApp', de: '+54 9 351 555-0144', asunto: '', cuerpo: 'Hola ma, cambie de numero, agendame este. Necesito pagar una cosa urgente y no me anda el homebanking, me transferis 85 mil al alias pago.urgente.mp? Te los devuelvo mañana, no le digas a papá.', es: true, por: 'Es el cuento del tío por WhatsApp: número nuevo, urgencia, transferencia a un alias desconocido y pedido de secreto. Antes de mandar nada, llamá al número de siempre.' },
    { canal: 'Correo', de: 'TiendaSur <pedidos@tiendasur.com.ar>', asunto: 'Tu pedido 30-11872 está en camino', cuerpo: 'Hola Ramiro, tu pedido de auriculares salió del centro de distribución. Podés seguirlo desde la sección Mis compras de la app o del sitio. No te vamos a pedir datos de pago por este medio.', es: false, por: 'Te nombra, habla de una compra concreta, no tiene enlaces raros ni pide datos y te manda a la app o al sitio que ya conocés.' },
    { canal: 'Correo', de: 'Soporte de Cuentas <no-reply@micorreo-verificacion.net>', asunto: 'Tu casilla llegó al 99 % de capacidad', cuerpo: 'Tu buzón está lleno y vas a dejar de recibir mensajes. Hacé clic en el botón para ampliar el espacio gratis y volvé a ingresar tu contraseña del correo para confirmar.', es: true, por: 'Pide la contraseña del correo en una página aparte. Tu proveedor de correo te avisa de la capacidad adentro de la propia casilla y nunca te pide la clave por mail.' },
    { canal: 'Correo', de: 'Recursos Humanos <rrhh@empresa-ficticia.com>', asunto: 'Recibo de sueldo de noviembre', cuerpo: 'Hola, ya está disponible tu recibo de sueldo en el portal de empleados de siempre. Si tenés dudas escribinos a este mismo correo.', es: false, por: 'No trae adjuntos ni enlaces, te remite al portal que ya usás y no pide datos. Igual, si dudás, entrá al portal escribiendo la dirección vos.' },
    { canal: 'Correo', de: 'Mesa de Ayuda <it-soporte@empresa-ficticia.com.verificar.xyz>', asunto: 'Actualización obligatoria de seguridad', cuerpo: 'Por una auditoría, todos los empleados deben instalar el certificado de seguridad adjunto (actualizacion.zip) antes de las 18 hs. Quien no lo haga perderá el acceso a la red.', es: true, por: 'El dominio real es verificar.xyz, no el de la empresa. Además pide abrir un .zip y amenaza con cortar el acceso. Consultalo con sistemas por otro canal.' }
  ];
  lab({ id: 'phishing', nombre: 'Detección de phishing', corto: 'Ocho mensajes: decidí cuáles son engaños.', nivel: 'principiante', icono: 'cerebro', color: 'violeta',
    desc: 'Vas a ver ocho mensajes ficticios (correos, SMS y WhatsApp). Para cada uno decidí si es un intento de phishing o un mensaje legítimo. Después te explica en qué fijarte.',
    objetivos: ['Clasificar los ocho mensajes', 'Acertar al menos seis'],
    render: function (c, api) {
      var resp = {};
      c.innerHTML = MENSAJES.map(function (m, i) {
        return '<div class="panel" data-m="' + i + '"><div class="chips"><span class="chip">' + esc(m.canal) + '</span><span class="chip">Mensaje ' + (i + 1) + ' de ' + MENSAJES.length + '</span></div>' +
          '<p class="chico" style="margin-top:8px"><strong>De:</strong> <code>' + esc(m.de) + '</code>' + (m.asunto ? '<br><strong>Asunto:</strong> ' + esc(m.asunto) : '') + '</p>' +
          '<div class="salida" style="font-family:var(--sans);font-size:15px">' + esc(m.cuerpo) + '</div>' +
          '<div class="fila" style="margin-top:10px"><button class="btn peligro chico" data-r="1">Es phishing</button><button class="btn sec chico" data-r="0">Es legítimo</button></div><div class="resultado"></div></div>';
      }).join('') + '<div id="phFin"></div>';
      $$('[data-m]', c).forEach(function (p) {
        var i = +p.getAttribute('data-m'), m = MENSAJES[i];
        $$('[data-r]', p).forEach(function (b) {
          b.onclick = function () {
            if (resp[i] !== undefined) return;
            var dijo = b.getAttribute('data-r') === '1'; resp[i] = dijo === m.es;
            $$('[data-r]', p).forEach(function (x) { x.disabled = true; });
            var r = $('.resultado', p); r.className = 'resultado ' + (resp[i] ? 'ok' : 'mal');
            r.innerHTML = '<strong>' + (resp[i] ? 'Bien.' : 'No.') + ' Era ' + (m.es ? 'phishing' : 'legítimo') + '.</strong> ' + esc(m.por);
            var n = Object.keys(resp).length;
            if (n === MENSAJES.length) {
              api.objetivo(0);
              var ok = Object.keys(resp).filter(function (k) { return resp[k]; }).length;
              $('#phFin').innerHTML = '<div class="panel"><h3>' + ok + ' de ' + MENSAJES.length + ' correctas</h3>' + (ok >= 6 ? '<p>Buen ojo. Lo que se repite en los engaños: apuro, amenazas, pedidos de claves o códigos y dominios que solo se parecen al real.</p>' : '<p>Volvé a leer las explicaciones y probá de nuevo.</p><button class="btn sec" id="phOtra">Reintentar</button>') + '</div>';
              if (ok >= 6) api.objetivo(1); else $('#phOtra').onclick = function () { Z.render(); };
            }
          };
        });
      });
    } });

  /* ---------- 2. Fuerza bruta ---------- */
  var DICC = ('123456 password 12345678 qwerty 123456789 12345 1234 111111 1234567 dragon 123123 baseball abc123 football monkey letmein shadow master 666666 qwertyuiop 123321 mustang 1234567890 michael 654321 superman 1qaz2wsx 7777777 121212 000000 qazwsx 123qwe killer trustno1 jordan jennifer zxcvbnm asdfgh hunter buster soccer harley batman andrew tigger sunshine iloveyou 2000 charlie robert thomas hockey ranger daniel starwars klaster 112233 george computer michelle jessica pepper 1111 zxcvbn 555555 11111111 131313 freedom 777777 pass maggie 159753 aaaaaa ginger princess joshua cheese amanda summer love ashley nicole chelsea biteme matthew access yankees 987654321 dallas austin thunder taylor matrix ' +
    'admin admin123 administrador root toor test test123 usuario user guest invitado ' +
    'teamo teamo123 amor amorcito princesa princesa1 hola hola123 holamundo river river123 river1901 boca boca123 bocajuniors racing independiente argentina argentina10 messi messi10 maradona diego10 futbol mariposa estrella corazon familia valentina sofia camila lucas mateo martin tomas nicolas facundo gonzalo').split(' ');
  var VICTIMAS = [['lucia', 'princesa'], ['marcos', 'boca123'], ['admin', 'admin123'], ['sofi', 'Tres.Lunas-Azules.42'], ['tomas', 'qwerty']];
  lab({ id: 'fuerza-bruta', nombre: 'Simulador de fuerza bruta', corto: 'Atacá una base filtrada ficticia y mirá qué frena el ataque.', nivel: 'intermedio', icono: 'llave', color: 'ambar',
    desc: 'Una tienda ficticia sufrió una filtración y su tabla de usuarios quedó expuesta. Vas a correr un ataque de diccionario real (dentro de tu navegador) contra esos hashes, y después vas a ver cómo cambian las cosas con sal, una función lenta y defensas en el login.',
    objetivos: ['Romper hashes SHA-256 sin sal con un diccionario', 'Medir el costo de PBKDF2 con sal', 'Activar defensas hasta que el ataque en línea tarde más de un año'],
    render: function (c, api) {
      var hashes = [], msAtaque = null;
      c.innerHTML = '<div class="panel"><h3>1. La tabla filtrada (SHA-256 sin sal)</h3><div class="tabla-wrap"><table class="tabla" id="fbTabla"><thead><tr><th>Usuario</th><th>Hash guardado</th><th>Contraseña</th></tr></thead><tbody></tbody></table></div>' +
        '<p class="chico">Diccionario: ' + DICC.length + ' contraseñas comunes. El ataque calcula el SHA-256 de cada una y lo compara con la tabla.</p><button class="btn" id="fbGo">Correr ataque de diccionario</button><div class="resultado" id="fbRes"></div></div>' +
        '<div class="panel"><h3>2. La misma tabla bien guardada (PBKDF2-SHA256 con sal, 210.000 iteraciones)</h3><p class="chico">Con sal, cada usuario tiene un valor aleatorio propio, así que hay que atacar uno por uno y no sirven las tablas precalculadas. Con muchas iteraciones, cada intento cuesta caro. Vamos a medir cuánto tarda tu equipo en probar una sola contraseña.</p><button class="btn" id="fbMed">Medir un intento</button><div class="resultado" id="fbMedRes"></div></div>' +
        '<div class="panel"><h3>3. Ataque en línea contra el login</h3><p class="chico">Ahora el atacante no tiene la base: prueba contra el formulario de login. Supongamos una contraseña de 8 caracteres en minúsculas y números (unos 2,8 billones de combinaciones).</p>' +
        '<div class="fila" style="flex-direction:column;align-items:flex-start;gap:6px"><label class="check"><input type="checkbox" id="fbRl"> Limitar a 10 intentos por minuto por IP</label><label class="check"><input type="checkbox" id="fbBl"> Bloquear la cuenta 15 minutos cada 5 intentos fallidos</label><label class="check"><input type="checkbox" id="fbCap"> Pedir una verificación humana después de 3 fallos</label><label class="check"><input type="checkbox" id="fb2fa"> Exigir un segundo factor (código TOTP)</label></div><div id="fbOn" style="margin-top:12px"></div></div>';
      var tb = $('#fbTabla tbody');
      Promise.all(VICTIMAS.map(function (v) { return u.sha('SHA-256', v[1]); })).then(function (hs) {
        hashes = hs;
        tb.innerHTML = VICTIMAS.map(function (v, i) { return '<tr><td>' + esc(v[0]) + '</td><td class="mono">' + hs[i].slice(0, 24) + '…</td><td class="mono" id="fbP' + i + '">?</td></tr>'; }).join('');
      });
      $('#fbGo').onclick = function () {
        var b = this; b.disabled = true; var t0 = performance.now(), mapa = {};
        $('#fbRes').textContent = 'Probando...';
        hashes.forEach(function (h, i) { mapa[h] = i; });
        var rotas = 0, k = 0;
        (function lote() {
          var trozo = DICC.slice(k, k + 40); k += 40;
          Promise.all(trozo.map(function (w) { return u.sha('SHA-256', w).then(function (h) { return [w, h]; }); })).then(function (res) {
            res.forEach(function (x) { if (mapa[x[1]] !== undefined) { var i = mapa[x[1]]; var cel = $('#fbP' + i); if (cel.textContent === '?') { cel.innerHTML = '<span class="t-err">' + esc(x[0]) + '</span>'; rotas++; } } });
            if (k < DICC.length) return lote();
            var ms = Math.round(performance.now() - t0); msAtaque = ms;
            VICTIMAS.forEach(function (v, i) { var cel = $('#fbP' + i); if (cel.textContent === '?') cel.innerHTML = '<span class="t-ok">no apareció</span>'; });
            $('#fbRes').className = 'resultado ok';
            $('#fbRes').innerHTML = 'Rompiste <strong>' + rotas + ' de ' + VICTIMAS.length + '</strong> en ' + ms + ' ms probando ' + DICC.length + ' palabras. Una GPU hace lo mismo con miles de millones por segundo. Solo resistió la contraseña larga y que no está en ningún diccionario.';
            api.objetivo(0);
          });
        })();
      };
      $('#fbMed').onclick = function () {
        var b = this; b.disabled = true; $('#fbMedRes').textContent = 'Calculando...';
        var sal = crypto.getRandomValues(new Uint8Array(16)), t0 = performance.now();
        crypto.subtle.importKey('raw', new TextEncoder().encode('princesa'), 'PBKDF2', false, ['deriveBits']).then(function (k) {
          return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: sal, iterations: 210000, hash: 'SHA-256' }, k, 256);
        }).then(function () {
          var ms = performance.now() - t0, total = ms * DICC.length / 1000;
          $('#fbMedRes').className = 'resultado ok';
          $('#fbMedRes').innerHTML = 'Un intento tardó <strong>' + Math.round(ms) + ' ms</strong> en tu equipo. Probar el diccionario entero contra <em>un solo</em> usuario llevaría unos ' + Z.tiempo(total) + ', ' + (msAtaque !== null ? 'contra los ' + msAtaque + ' ms que tardó el punto 1 para toda la tabla' : 'mientras que sin sal y con SHA-256 toda la tabla cae en milisegundos') + '. Con una contraseña buena, el atacante no llega nunca. Por eso OWASP recomienda Argon2id, bcrypt o PBKDF2 con muchas iteraciones.';
          api.objetivo(1); b.disabled = false;
        });
      };
      function online() {
        var esp = Math.pow(36, 8) / 2, porMin = 600;
        if ($('#fbRl').checked) porMin = Math.min(porMin, 10);
        if ($('#fbBl').checked) porMin = Math.min(porMin, 5 / 15);
        if ($('#fbCap').checked) porMin = porMin * 0.2;
        var seg = esp / porMin * 60, dos = $('#fb2fa').checked;
        var html = '<div class="tabla-wrap"><table class="tabla"><tbody><tr><th>Intentos por minuto</th><td>' + (porMin >= 1 ? Math.round(porMin) : porMin.toFixed(2)) + '</td></tr><tr><th>Tiempo para acertar (en promedio)</th><td>' + (dos ? 'no alcanza con la contraseña: además necesita el código del celular de la víctima' : Z.tiempo(seg)) + '</td></tr></tbody></table></div>';
        html += dos ? senal('ok', 'Con segundo factor, adivinar la contraseña ya no alcanza. Es la defensa que más rinde para cuentas personales.') : seg > 31557600 ? senal('ok', 'Más de un año: el ataque en línea deja de ser práctico.') : senal('media', 'Sin defensas, el formulario aguanta cientos de intentos por minuto. Probá activar algunas.');
        $('#fbOn').innerHTML = html;
        if (dos || seg > 31557600) api.objetivo(2);
      }
      ['#fbRl', '#fbBl', '#fbCap', '#fb2fa'].forEach(function (s) { $(s).onchange = online; });
      online();
    } });

  /* ---------- 3. Contraseñas ---------- */
  var CANDIDATAS = ['123456', 'Maria1990', 'Boca.Juniors!', 'gT7#kq2', 'caballo-rueda-faro', 'mesa.vela.trigo.oso.lima.88'];
  lab({ id: 'contrasenas', nombre: 'Laboratorio de contraseñas', corto: 'Ordená seis contraseñas de la más débil a la más fuerte.', nivel: 'principiante', icono: 'candado', color: 'verde',
    desc: 'Seis contraseñas mezcladas. Ordenalas de la más débil a la más fuerte según cuánto resistirían un ataque, y después mirá los números.',
    objetivos: ['Ordenar las seis contraseñas', 'Probar una contraseña propia en el medidor'],
    render: function (c, api) {
      var ord = CANDIDATAS.slice().sort(function (a, b) { return Z.evaluarClave(a).bits - Z.evaluarClave(b).bits; });
      var mezcla = u.mezclar(CANDIDATAS, 42);
      c.innerHTML = '<div class="panel"><h3>De la más débil (arriba) a la más fuerte (abajo)</h3><ol class="ordenar" id="ctO">' + mezcla.map(function (p) { return '<li data-p="' + esc(p) + '"><span class="mono">' + esc(p) + '</span><button aria-label="Subir">↑</button><button aria-label="Bajar">↓</button></li>'; }).join('') + '</ol><button class="btn verde" id="ctOk">Comprobar</button><div class="resultado" id="ctRes"></div></div>' +
        '<div class="panel"><h3>Probá una tuya (no la real)</h3><input type="password" id="ctMia" class="mono" autocomplete="off" aria-label="Contraseña"><div id="ctMiaR" style="margin-top:10px"></div></div>';
      var ol = $('#ctO');
      ol.onclick = function (ev) { var b = ev.target.closest('button'); if (!b) return; var li = b.parentNode; if (b.textContent === '↑' && li.previousElementSibling) ol.insertBefore(li, li.previousElementSibling); if (b.textContent === '↓' && li.nextElementSibling) ol.insertBefore(li.nextElementSibling, li); };
      $('#ctOk').onclick = function () {
        var act = $$('li', ol).map(function (li) { return li.getAttribute('data-p'); });
        var ok = act.every(function (p, i) { return p === ord[i]; });
        $('#ctRes').className = 'resultado ' + (ok ? 'ok' : 'mal');
        $('#ctRes').innerHTML = (ok ? '<strong>Perfecto.</strong> ' : 'Todavía no. ') + (ok ? '' : 'Pista: el largo pesa más que los símbolos, y una palabra común con números al final cae enseguida.') +
          (ok ? '<div class="tabla-wrap" style="margin-top:10px"><table class="tabla"><thead><tr><th>Contraseña</th><th>Bits aprox.</th><th>Con hash rápido robado</th></tr></thead><tbody>' + ord.map(function (p) { var r = Z.evaluarClave(p); return '<tr><td class="mono">' + esc(p) + '</td><td>' + r.bits + '</td><td>' + Z.tiempo(Math.pow(2, r.bits) / 2 / 1e10) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="chico">La frase de palabras al azar le gana a la contraseña corta llena de símbolos, y además se puede recordar.</p>' : '');
        if (ok) api.objetivo(0);
      };
      $('#ctMia').oninput = function () {
        var r = Z.evaluarClave(this.value);
        $('#ctMiaR').innerHTML = this.value ? '<p class="chico">' + r.bits + ' bits aproximados. Con un hash rápido robado: ' + Z.tiempo(Math.pow(2, r.bits) / 2 / 1e10) + '.</p>' + r.patrones.map(function (x) { return senal('media', md(x)); }).join('') : '';
        if (this.value.length >= 4) api.objetivo(1);
      };
    } });

  /* ---------- 4. SQL Injection ---------- */
  var SQL_INI = "CREATE TABLE usuarios (id INTEGER PRIMARY KEY, usuario TEXT, clave TEXT, rol TEXT);" +
    "INSERT INTO usuarios VALUES (1,'admin','Zr9!kq-ficticia','admin'),(2,'lucia','gatito22','cliente'),(3,'marcos','m4rc0s','cliente'),(4,'soporte','Soporte2026','empleado');" +
    "CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio INTEGER);" +
    "INSERT INTO productos VALUES (1,'Auriculares inalámbricos',45000),(2,'Teclado mecánico',62000),(3,'Mouse óptico',18000),(4,'Monitor 24 pulgadas',210000),(5,'Cable USB-C',6500);" +
    "CREATE TABLE notas_internas (id INTEGER PRIMARY KEY, nota TEXT);" +
    "INSERT INTO notas_internas VALUES (1,'Código de cierre del laboratorio: TABLA-OCULTA-7');";
  var sqlPromesa = null;
  function cargarSQL() {
    if (!sqlPromesa) sqlPromesa = Z.cargarScript('/cyber-vendor-sqljs.js?v=1').then(function () { return window.initSqlJs({ locateFile: function () { return '/cyber-sql-wasm.wasm'; } }); });
    return sqlPromesa;
  }
  Z.cargarSQL = cargarSQL;
  function tablaRes(res) {
    if (!res || !res.length) return '<p class="chico">La consulta no devolvió filas.</p>';
    return res.map(function (r) { return '<div class="tabla-wrap"><table class="tabla"><thead><tr>' + r.columns.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + r.values.map(function (f) { return '<tr>' + f.map(function (v) { return '<td class="mono">' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }).join('');
  }
  lab({ id: 'sqli', nombre: 'Simulador de SQL Injection', corto: 'Una base SQLite ficticia corriendo en tu navegador.', nivel: 'intermedio', icono: 'servidor', color: 'azul',
    desc: 'Una tienda ficticia con un login y un buscador mal programados: arman la consulta pegando lo que escribís. La base es SQLite real, corre en tu navegador y se crea de cero cada vez. Primero rompela; después activá el modo seguro y mirá por qué deja de funcionar.',
    objetivos: ['Entrar como admin sin saber su contraseña', 'Sacar la nota de la tabla notas_internas desde el buscador', 'Repetir lo mismo con el modo seguro activado y ver que falla'],
    render: function (c, api) {
      c.innerHTML = '<p class="chico">Cargando el motor SQLite (unos 700 KB)...</p>';
      cargarSQL().then(function (SQL) {
        var db;
        function reset() { if (db) db.close(); db = new SQL.Database(); db.run(SQL_INI); }
        reset();
        c.innerHTML = '<div class="fila" style="margin-bottom:12px"><label class="check"><input type="checkbox" id="sqSeg"> Modo seguro (consultas parametrizadas)</label><button class="btn sec chico" id="sqReset">Reiniciar la base</button></div>' +
          '<div class="panel"><h3>Login</h3><div class="grilla"><label class="campo"><span>Usuario</span><input type="text" id="sqU" class="mono" autocomplete="off" spellcheck="false"></label><label class="campo"><span>Contraseña</span><input type="text" id="sqP" class="mono" autocomplete="off" spellcheck="false"></label></div><button class="btn" id="sqLog">Entrar</button><p class="chico" style="margin-top:10px">Consulta que se ejecuta:</p><pre class="bloque" id="sqQ1"></pre><div id="sqR1"></div></div>' +
          '<div class="panel"><h3>Buscador de productos</h3><div class="fila"><input type="text" id="sqB" class="mono crece" placeholder="teclado" autocomplete="off" spellcheck="false" aria-label="Buscar"><button class="btn" id="sqBus">Buscar</button></div><p class="chico" style="margin-top:10px">Consulta que se ejecuta:</p><pre class="bloque" id="sqQ2"></pre><div id="sqR2"></div></div>' +
          '<details class="panel"><summary style="cursor:pointer"><strong>Pistas</strong></summary><ul class="chico"><li>En el login, la consulta termina en <code>AND clave = \'...\'</code>. Si cerrás la comilla del usuario y comentás el resto con <code>--</code>, la condición de la clave desaparece.</li><li>En el buscador se muestran dos columnas. Con <code>UNION SELECT</code> podés agregar filas de otra tabla, siempre que traigas la misma cantidad de columnas.</li><li>La tabla secreta se llama <code>notas_internas</code> y tiene las columnas <code>id</code> y <code>nota</code>.</li></ul></details>' +
          '<div class="panel"><h3>Cómo se corrige</h3><pre class="bloque" data-lang="python"># Vulnerable: el texto del usuario pasa a ser parte del SQL\ncur.execute("SELECT * FROM usuarios WHERE usuario = \'" + u + "\' AND clave = \'" + p + "\'")\n\n# Seguro: el motor recibe la consulta y los datos por separado\ncur.execute("SELECT * FROM usuarios WHERE usuario = ? AND clave = ?", (u, p))</pre><p class="chico">Con parámetros, lo que escribís siempre es un dato, nunca código. Además, las contraseñas nunca deberían guardarse en texto plano como en esta tabla de juguete.</p></div>';
        var hizo = { login: false, union: false };
        function seguro() { return $('#sqSeg').checked; }
        $('#sqReset').onclick = function () { reset(); Z.aviso('Base reiniciada'); };
        $('#sqLog').onclick = function () {
          var us = $('#sqU').value, pw = $('#sqP').value, res, q;
          try {
            if (seguro()) {
              q = 'SELECT id, usuario, rol FROM usuarios WHERE usuario = ? AND clave = ?\n-- parámetros: [' + JSON.stringify(us) + ', ' + JSON.stringify(pw) + ']';
              var st = db.prepare('SELECT id, usuario, rol FROM usuarios WHERE usuario = ? AND clave = ?'); st.bind([us, pw]);
              var filas = []; while (st.step()) filas.push(st.get()); st.free();
              res = filas.length ? [{ columns: ['id', 'usuario', 'rol'], values: filas }] : [];
            } else {
              q = "SELECT id, usuario, rol FROM usuarios WHERE usuario = '" + us + "' AND clave = '" + pw + "'";
              res = db.exec(q);
            }
            $('#sqQ1').textContent = q;
            var fila = res.length && res[0].values[0];
            var esAdmin = res.length && res[0].values.some(function (f) { return f[2] === 'admin'; });
            $('#sqR1').innerHTML = (fila ? senal(esAdmin ? 'alta' : 'ok', 'Entraste como <strong>' + esc(fila[1]) + '</strong> (rol ' + esc(fila[2]) + ').') : senal('info', 'Usuario o contraseña incorrectos.')) + tablaRes(res);
            if (esAdmin && pw !== 'Zr9!kq-ficticia') {
              if (!seguro()) { hizo.login = true; api.objetivo(0); $('#sqR1').innerHTML += '<p class="resultado ok">Lo lograste: la comilla cerró el texto y el resto de la consulta quedó comentado o anulado.</p>'; }
            }
            if (seguro() && hizo.login && !esAdmin && /['"]|--/.test(us + pw)) { $('#sqR1').innerHTML += '<p class="resultado ok">Mismo truco, cero efecto: con parámetros, tu comilla es solo un carácter del usuario.</p>'; api.objetivo(2); }
          } catch (e) { $('#sqQ1').textContent = q; $('#sqR1').innerHTML = senal('media', 'Error de SQL: <code>' + esc(e.message) + '</code>. Los errores visibles también le dan pistas a un atacante.'); }
        };
        $('#sqBus').onclick = function () {
          var b = $('#sqB').value, res, q;
          try {
            if (seguro()) {
              q = "SELECT nombre, precio FROM productos WHERE nombre LIKE ?\n-- parámetro: " + JSON.stringify('%' + b + '%');
              var st = db.prepare('SELECT nombre, precio FROM productos WHERE nombre LIKE ?'); st.bind(['%' + b + '%']);
              var filas = []; while (st.step()) filas.push(st.get()); st.free();
              res = filas.length ? [{ columns: ['nombre', 'precio'], values: filas }] : [];
            } else {
              q = "SELECT nombre, precio FROM productos WHERE nombre LIKE '%" + b + "%'";
              res = db.exec(q);
            }
            $('#sqQ2').textContent = q;
            $('#sqR2').innerHTML = tablaRes(res);
            var sacoNota = res.some(function (r) { return r.values.some(function (f) { return f.some(function (v) { return String(v).indexOf('TABLA-OCULTA-7') >= 0; }); }); });
            if (sacoNota && !seguro()) { hizo.union = true; api.objetivo(1); $('#sqR2').innerHTML += '<p class="resultado ok">Sacaste datos de una tabla que el buscador nunca debió mostrar.</p>'; }
            if (seguro() && hizo.union && /union/i.test(b) && !sacoNota) { $('#sqR2').innerHTML += '<p class="resultado ok">Con parámetros, tu UNION se busca como texto dentro de los nombres de productos.</p>'; api.objetivo(2); }
          } catch (e) { $('#sqQ2').textContent = q; $('#sqR2').innerHTML = senal('media', 'Error de SQL: <code>' + esc(e.message) + '</code>'); }
        };
        $('#sqU').onkeydown = $('#sqP').onkeydown = function (e) { if (e.key === 'Enter') $('#sqLog').click(); };
        $('#sqB').onkeydown = function (e) { if (e.key === 'Enter') $('#sqBus').click(); };
        $('#sqQ1').textContent = "SELECT id, usuario, rol FROM usuarios WHERE usuario = '' AND clave = ''";
        $('#sqQ2').textContent = "SELECT nombre, precio FROM productos WHERE nombre LIKE '%%'";
        Z.alSalir(function () { try { db.close(); } catch (e) {} });
      }).catch(function (e) { c.innerHTML = '<div class="limite">No se pudo cargar el motor SQLite: ' + esc(e.message) + '. Probá recargar la página.</div>'; });
    } });

  /* ---------- 5. XSS ---------- */
  lab({ id: 'xss', nombre: 'Laboratorio XSS', corto: 'Un libro de visitas aislado que muestra lo que escribís sin filtrar.', nivel: 'intermedio', icono: 'codigo', color: 'violeta',
    desc: 'Un libro de visitas ficticio que muestra los comentarios tal cual. Corre en un iframe aislado (sandbox, origen propio), así que nada de lo que ejecutes puede tocar ZonaHack ni tus datos. La página tiene una función `robarSesion()` que simula lo que haría un atacante con tu sesión.',
    objetivos: ['Hacer que la página ejecute robarSesion() con un comentario', 'Publicar el mismo comentario en modo seguro y ver que se muestra como texto'],
    render: function (c, api) {
      var coms = [{ n: 'Laura', t: 'Muy buena atención, volvería.' }, { n: 'Javi', t: 'El envío tardó un poco pero llegó bien.' }];
      var logrado = false;
      c.innerHTML = '<div class="fila" style="margin-bottom:12px"><label class="check"><input type="checkbox" id="xsSeg"> Modo seguro (escapar la salida + CSP)</label><button class="btn sec chico" id="xsLimp">Borrar comentarios</button></div>' +
        '<div class="editor-grid"><div class="panel"><h3>Nuevo comentario</h3><label class="campo"><span>Nombre</span><input type="text" id="xsN" value="Visitante"></label><label class="campo"><span>Comentario</span><textarea id="xsT" placeholder="Escribí algo..." spellcheck="false"></textarea></label><button class="btn" id="xsPub">Publicar</button><div id="xsRes" style="margin-top:10px"></div></div>' +
        '<div><iframe class="marco" id="xsF" sandbox="allow-scripts" title="Libro de visitas ficticio"></iframe><p class="chico" style="margin-top:6px">Página aislada. <code>alert()</code> está bloqueado acá: para probar, llamá a <code>robarSesion()</code>.</p></div></div>' +
        '<details class="panel"><summary style="cursor:pointer"><strong>Pistas</strong></summary><ul class="chico"><li>El comentario se mete en el HTML de la página sin filtrar, así que podés escribir etiquetas.</li><li>Además de <code>&lt;script&gt;</code>, hay atributos que corren código ante un evento: las imágenes tienen uno que se dispara cuando no cargan.</li></ul></details>' +
        '<div class="panel"><h3>Cómo se corrige</h3><pre class="bloque" data-lang="js">// Vulnerable\ncaja.innerHTML = comentario;\n\n// Seguro: el navegador lo trata como texto\ncaja.textContent = comentario;</pre><p class="chico">Además, una cabecera Content-Security-Policy sin <code>unsafe-inline</code> impide que corran atributos como <code>onerror</code> aunque se cuelen, y las cookies de sesión con <code>HttpOnly</code> no se pueden leer desde JavaScript.</p></div>';
      var f = $('#xsF');
      function pintar() {
        var seg = $('#xsSeg').checked;
        var lista = coms.map(function (x) { return '<div class="c"><b>' + esc(x.n) + '</b><p>' + (seg ? esc(x.t) : x.t) + '</p></div>'; }).join('');
        f.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8">' + (seg ? '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'sha256-' + HASH_SCRIPT + '\'">' : '') +
          '<style>body{font-family:Georgia,serif;background:#fdfaf3;color:#222;padding:14px;margin:0}h1{font:700 20px sans-serif;margin:0 0 10px}.c{background:#fff;border-radius:8px;padding:10px 12px;margin-bottom:8px;box-shadow:0 1px 3px rgba(0,0,0,.12)}.c p{margin:4px 0 0}small{color:#777}</style>' +
          '<script>' + SCRIPT_XSS + '<\/script></head><body><h1>Libro de visitas · Café Ficticio</h1><small>Sesión de prueba: sesion=CAFE-1234-ficticia</small>' + lista + '</body></html>';
      }
      function msg(e) {
        if (e.source !== f.contentWindow || !e.data || !e.data.zhcXss) return;
        logrado = true;
        $('#xsRes').innerHTML = '<div class="resultado ok"><strong>Se ejecutó tu código.</strong> En un sitio real, el atacante se habría llevado: <code>' + esc(String(e.data.dato).slice(0, 80)) + '</code></div>';
        api.objetivo(0);
      }
      window.addEventListener('message', msg); Z.alSalir(function () { window.removeEventListener('message', msg); });
      $('#xsPub').onclick = function () {
        var t = $('#xsT').value; if (!t.trim()) return;
        coms.push({ n: $('#xsN').value || 'Anónimo', t: t });
        $('#xsRes').innerHTML = '';
        pintar();
        if ($('#xsSeg').checked && logrado && /[<>]/.test(t)) setTimeout(function () { $('#xsRes').innerHTML = '<div class="resultado ok">En modo seguro tu comentario aparece como texto y no corre nada.</div>'; api.objetivo(1); }, 400);
      };
      $('#xsSeg').onchange = pintar;
      $('#xsLimp').onclick = function () { coms = coms.slice(0, 2); pintar(); };
      pintar();
    } });
  var SCRIPT_XSS = 'window.sesion="sesion=CAFE-1234-ficticia";function robarSesion(){parent.postMessage({zhcXss:1,dato:window.sesion},"*")}';
  var HASH_SCRIPT = '';
  u.sha('SHA-256', SCRIPT_XSS).then(function (h) {
    var b = new Uint8Array(h.match(/../g).map(function (x) { return parseInt(x, 16); }));
    HASH_SCRIPT = Z.b64 ? Z.b64.desde(b) : '';
  });

  /* ---------- 6. Logs ---------- */
  function generarLogs() {
    var r = rng(20261223), auth = [], web = [];
    var usuarios = ['ana', 'jperez', 'mgomez', 'soporte', 'deploy'], normales = ['198.51.100.7', '198.51.100.12', '192.0.2.44'];
    var atac = '203.0.113.77', otros = ['203.0.113.12', '203.0.113.150'];
    function hora(s) { var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
    var t = 0;
    for (var i = 0; i < 150; i++) {
      t += 20 + Math.floor(r() * 300);
      var tipo = r();
      if (tipo < 0.25) auth.push([t, 'Accepted publickey for ' + usuarios[Math.floor(r() * 3)] + ' from ' + normales[Math.floor(r() * 3)] + ' port ' + (40000 + Math.floor(r() * 9999)) + ' ssh2']);
      else if (tipo < 0.4) auth.push([t, 'Failed password for invalid user ' + ['test', 'oracle', 'pi', 'ubuntu'][Math.floor(r() * 4)] + ' from ' + otros[Math.floor(r() * 2)] + ' port ' + (50000 + Math.floor(r() * 9999)) + ' ssh2']);
      else auth.push([t, 'pam_unix(cron:session): session opened for user root by (uid=0)']);
    }
    var ini = 3 * 3600 + 2 * 60 + 11, fallos = 0;
    ['root', 'admin', 'soporte', 'root', 'admin', 'soporte', 'ubuntu', 'soporte', 'root', 'soporte', 'admin', 'soporte', 'test', 'soporte', 'root', 'soporte', 'admin', 'soporte', 'soporte', 'root', 'soporte', 'admin', 'soporte'].forEach(function (us, i) {
      auth.push([ini + i * 7, 'Failed password for ' + (us === 'ubuntu' || us === 'test' ? 'invalid user ' : '') + us + ' from ' + atac + ' port ' + (51000 + i) + ' ssh2']); fallos++;
    });
    var exito = ini + 23 * 7 + 3;
    auth.push([exito, 'Accepted password for soporte from ' + atac + ' port 51040 ssh2']);
    auth.push([exito + 1, 'pam_unix(sshd:session): session opened for user soporte by (uid=0)']);
    auth.push([exito + 95, 'soporte : TTY=pts/0 ; PWD=/home/soporte ; USER=root ; COMMAND=/usr/bin/cat /etc/shadow']);
    auth.sort(function (a, b) { return a[0] - b[0]; });
    var authTxt = auth.map(function (x, i) { return 'Dec 22 ' + hora(x[0] % 86400) + ' srv-tienda sshd[' + (900 + i) + ']: ' + x[1]; }).join('\n');
    var scan = '198.51.100.23', rutas = ['/', '/productos', '/producto/12', '/carrito', '/contacto', '/img/logo.png'], adm = ['/admin', '/wp-admin', '/wp-login.php', '/phpmyadmin', '/.env', '/.git/config', '/backup.zip', '/config.php', '/administrator', '/server-status', '/admin/login', '/db.sql'];
    var n404 = 0, tw = 10 * 3600;
    for (var j = 0; j < 120; j++) {
      tw += Math.floor(r() * 90);
      if (j >= 40 && j < 80) {
        var ruta = adm[(j - 40) % adm.length], cod = ruta === '/admin' || ruta === '/admin/login' ? 403 : 404;
        if (cod === 404) n404++;
        web.push(scan + ' - - [22/Dec/2026:' + hora(tw) + ' -0300] "GET ' + ruta + ' HTTP/1.1" ' + cod + ' 162 "-" "Mozilla/5.00 (Nikto/2.5.0)"');
      } else {
        var ip = normales[Math.floor(r() * 3)], rr = rutas[Math.floor(r() * rutas.length)];
        web.push(ip + ' - - [22/Dec/2026:' + hora(tw) + ' -0300] "GET ' + rr + ' HTTP/1.1" 200 ' + (1000 + Math.floor(r() * 9000)) + ' "-" "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"');
      }
    }
    return { auth: authTxt, web: web.join('\n'), resp: { ip: atac, usuario: 'soporte', hora: hora(exito), herramienta: 'nikto', n404: String(n404), archivo: '/etc/shadow' } };
  }
  lab({ id: 'logs', nombre: 'Análisis de logs', corto: 'Investigá un acceso indebido en los registros de un servidor ficticio.', nivel: 'intermedio', icono: 'archivo', color: 'azul',
    desc: 'Un servidor ficticio de una tienda tuvo un acceso raro durante la madrugada. Tenés su registro de SSH (auth.log) y el de su servidor web (access.log). Filtrá las líneas y respondé las preguntas como lo haría un analista.',
    objetivos: ['Responder las seis preguntas de la investigación'],
    render: function (c, api) {
      var L = generarLogs();
      var P = [['¿Qué IP hizo la mayor cantidad de intentos fallidos de SSH?', 'ip'], ['¿Con qué usuario logró entrar esa IP?', 'usuario'], ['¿A qué hora fue ese acceso exitoso? (HH:MM:SS)', 'hora'], ['¿Qué archivo sensible leyó con sudo después de entrar?', 'archivo'], ['En access.log, ¿qué herramienta de escaneo aparece en el User-Agent?', 'herramienta'], ['¿Cuántas respuestas 404 recibió la IP 198.51.100.23?', 'n404']];
      c.innerHTML = '<div class="pestanas"><button class="activo" data-l="auth">auth.log</button><button data-l="web">access.log</button></div><div class="fila"><input type="text" id="lgF" class="mono crece" placeholder="filtro, como grep: Failed password" aria-label="Filtro"><label class="check"><input type="checkbox" id="lgRe"> regex</label><span class="chico" id="lgN"></span></div><pre class="salida" id="lgV" style="max-height:340px;overflow:auto;margin-top:10px;white-space:pre"></pre>' +
        '<div class="panel"><h3>Preguntas</h3>' + P.map(function (p, i) { return '<label class="campo"><span>' + (i + 1) + '. ' + esc(p[0]) + '</span><div class="fila"><input type="text" class="mono crece" data-p="' + i + '" autocomplete="off" spellcheck="false"><span data-ok="' + i + '" class="chico"></span></div></label>'; }).join('') + '<button class="btn verde" id="lgOk">Comprobar respuestas</button><div class="resultado" id="lgRes"></div></div>' +
        '<details class="panel"><summary style="cursor:pointer"><strong>Pistas</strong></summary><ul class="chico"><li>Filtrá por <code>Failed password</code> y mirá qué IP se repite.</li><li>Después filtrá por esa IP sola.</li><li>En access.log filtrá por <code> 404 </code> y por la IP.</li></ul></details>';
      var actual = 'auth';
      function ver() {
        var txt = L[actual].split('\n'), f = $('#lgF').value, re = null;
        if (f && $('#lgRe').checked) { try { re = new RegExp(f, 'i'); } catch (e) { $('#lgN').textContent = 'regex inválida'; return; } }
        var vis = f ? txt.filter(function (l) { return re ? re.test(l) : l.toLowerCase().indexOf(f.toLowerCase()) >= 0; }) : txt;
        $('#lgV').textContent = vis.join('\n'); $('#lgN').textContent = vis.length + ' de ' + txt.length + ' líneas';
      }
      $('#lgF').oninput = ver; $('#lgRe').onchange = ver;
      $$('[data-l]', c).forEach(function (b) { b.onclick = function () { actual = b.getAttribute('data-l'); $$('[data-l]', c).forEach(function (x) { x.classList.toggle('activo', x === b); }); ver(); }; });
      ver();
      $('#lgOk').onclick = function () {
        var bien = 0;
        P.forEach(function (p, i) {
          var v = u.norm($('[data-p="' + i + '"]', c).value), ok = v === L.resp[p[1]] || (p[1] === 'herramienta' && v.indexOf('nikto') >= 0) || (p[1] === 'archivo' && v.replace(/^.*\//, '') === 'shadow');
          $('[data-ok="' + i + '"]', c).innerHTML = ok ? '<span class="t-ok">correcto</span>' : '<span class="t-err">revisá</span>';
          if (ok) bien++;
        });
        $('#lgRes').className = 'resultado ' + (bien === P.length ? 'ok' : 'mal');
        $('#lgRes').innerHTML = bien === P.length ? '<strong>Investigación cerrada.</strong> Fue un ataque de fuerza bruta contra SSH que encontró la clave débil del usuario soporte, y después escaló con sudo para leer las contraseñas del sistema. Para cortarlo: SSH solo con llaves, fail2ban, quitarle sudo a soporte y rotar todas las claves.' : bien + ' de ' + P.length + ' correctas.';
        if (bien === P.length) api.objetivo(0);
      };
    } });

  /* ---------- 7. Redes ---------- */
  function ip2n(ip) { return ip.split('.').reduce(function (a, b) { return a * 256 + (+b); }, 0); }
  function n2ip(n) { return [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255].join('.'); }
  function calcRed(ip, pre) {
    var n = ip2n(ip), mask = pre === 0 ? 0 : (0xFFFFFFFF << (32 - pre)) >>> 0, red = (n & mask) >>> 0, bc = (red | (~mask >>> 0)) >>> 0;
    return { red: n2ip(red), bc: n2ip(bc), mask: n2ip(mask), hosts: pre >= 31 ? (pre === 31 ? 2 : 1) : Math.pow(2, 32 - pre) - 2, primero: pre >= 31 ? n2ip(red) : n2ip(red + 1), ultimo: pre >= 31 ? n2ip(bc) : n2ip(bc - 1) };
  }
  Z.calcRed = calcRed;
  lab({ id: 'redes', nombre: 'Laboratorio de redes', corto: 'Subredes: dirección de red, broadcast, máscara y hosts.', nivel: 'intermedio', icono: 'red', color: 'verde',
    desc: 'Practicá el cálculo de subredes, lo que más se usa al configurar redes y firewalls. Tenés una calculadora para entenderlo y un entrenador con ejercicios al azar.',
    objetivos: ['Usar la calculadora con una red', 'Resolver cinco ejercicios completos seguidos'],
    render: function (c, api) {
      var racha = 0, ej;
      c.innerHTML = '<div class="panel"><h3>Calculadora</h3><div class="fila"><input type="text" id="rdIp" class="mono crece" value="192.168.10.77/26" aria-label="Dirección con prefijo"><button class="btn" id="rdCalc">Calcular</button></div><div id="rdRes" style="margin-top:12px"></div></div>' +
        '<div class="panel"><h3>Entrenador <span class="chip" id="rdRacha">racha 0 de 5</span></h3><p id="rdQ" class="mono" style="font-size:18px"></p><div class="grilla"><label class="campo"><span>Dirección de red</span><input type="text" class="mono" data-k="red"></label><label class="campo"><span>Broadcast</span><input type="text" class="mono" data-k="bc"></label><label class="campo"><span>Máscara</span><input type="text" class="mono" data-k="mask"></label><label class="campo"><span>Hosts usables</span><input type="text" class="mono" data-k="hosts"></label></div><div class="fila"><button class="btn verde" id="rdOk">Comprobar</button><button class="btn sec" id="rdOtro">Otro ejercicio</button></div><div class="resultado" id="rdR"></div></div>';
      function calc() {
        var m = /^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/.exec($('#rdIp').value.trim());
        if (!m || m[1].split('.').some(function (x) { return +x > 255; }) || +m[2] > 32) { $('#rdRes').innerHTML = '<p class="resultado mal">Escribilo así: 192.168.10.77/26</p>'; return; }
        var r = calcRed(m[1], +m[2]);
        var bin = function (ip) { return ip.split('.').map(function (x) { return ('00000000' + (+x).toString(2)).slice(-8); }).join('.'); };
        $('#rdRes').innerHTML = '<div class="tabla-wrap"><table class="tabla"><tbody><tr><th>Máscara</th><td class="mono">' + r.mask + ' <span class="tenue">' + bin(r.mask) + '</span></td></tr><tr><th>Red</th><td class="mono">' + r.red + '</td></tr><tr><th>Broadcast</th><td class="mono">' + r.bc + '</td></tr><tr><th>Rango usable</th><td class="mono">' + r.primero + ' a ' + r.ultimo + '</td></tr><tr><th>Hosts usables</th><td class="mono">' + r.hosts.toLocaleString('es-AR') + '</td></tr><tr><th>IP en binario</th><td class="mono">' + bin(m[1]) + '</td></tr></tbody></table></div><p class="chico">Con /' + m[2] + ', los primeros ' + m[2] + ' bits son la red y los ' + (32 - m[2]) + ' restantes identifican al equipo. La primera dirección es la red y la última el broadcast, por eso se restan 2.</p>';
        api.objetivo(0);
      }
      function nuevo() {
        var pre = 20 + Math.floor(Math.random() * 11), ip = [10 + Math.floor(Math.random() * 3) * 81, Math.floor(Math.random() * 256), Math.floor(Math.random() * 256), 1 + Math.floor(Math.random() * 254)].join('.');
        if (Math.random() < .4) ip = '192.168.' + Math.floor(Math.random() * 256) + '.' + (1 + Math.floor(Math.random() * 254));
        ej = { ip: ip, pre: pre, r: calcRed(ip, pre) };
        $('#rdQ').textContent = ip + '/' + pre;
        $$('[data-k]', c).forEach(function (i) { i.value = ''; i.style.boxShadow = ''; });
        $('#rdR').textContent = '';
      }
      $('#rdCalc').onclick = calc; $('#rdIp').onkeydown = function (e) { if (e.key === 'Enter') calc(); };
      $('#rdOtro').onclick = nuevo;
      $('#rdOk').onclick = function () {
        var todo = true;
        $$('[data-k]', c).forEach(function (i) {
          var k = i.getAttribute('data-k'), v = i.value.trim().replace(/\./g, k === 'hosts' ? '' : '.'), ok = String(ej.r[k]) === v;
          i.style.boxShadow = 'inset 0 0 0 1px ' + (ok ? 'var(--verde)' : 'var(--rojo)'); if (!ok) todo = false;
        });
        if (todo) { racha++; $('#rdR').className = 'resultado ok'; $('#rdR').textContent = 'Todo bien.'; if (racha >= 5) api.objetivo(1); setTimeout(nuevo, 900); }
        else { racha = 0; $('#rdR').className = 'resultado mal'; $('#rdR').innerHTML = 'Hay campos mal. La respuesta era: red ' + ej.r.red + ', broadcast ' + ej.r.bc + ', máscara ' + ej.r.mask + ', ' + ej.r.hosts + ' hosts.'; }
        $('#rdRacha').textContent = 'racha ' + Math.min(racha, 5) + ' de 5';
      };
      calc(); nuevo();
    } });

  /* ---------- 8. Detección de vulnerabilidades ---------- */
  var TIPOS_V = ['Inyección SQL', 'XSS (cross-site scripting)', 'Inyección de comandos', 'IDOR (acceso a objetos ajenos)', 'Secretos expuestos', 'Path traversal', 'Contraseñas mal guardadas', 'Redirección abierta'];
  var SNIPS = [
    { lang: 'php', code: '$id = $_GET["id"];\n$r = mysqli_query($con, "SELECT * FROM pedidos WHERE id = " . $id);', ok: 0, fix: '$st = $con->prepare("SELECT * FROM pedidos WHERE id = ?");\n$st->bind_param("i", $id);\n$st->execute();', por: 'El valor de la URL se pega dentro del SQL. Con `1 OR 1=1` trae todos los pedidos.' },
    { lang: 'js', code: 'const nombre = new URLSearchParams(location.search).get("nombre");\ndocument.getElementById("saludo").innerHTML = "Hola " + nombre;', ok: 1, fix: 'document.getElementById("saludo").textContent = "Hola " + nombre;', por: 'Lo que viene en la URL se inserta como HTML. Un enlace armado puede ejecutar código en la sesión de quien lo abra.' },
    { lang: 'python', code: 'import os\nhost = request.args.get("host")\nos.system("ping -c 1 " + host)', ok: 2, fix: 'import subprocess, ipaddress\nip = str(ipaddress.ip_address(request.args.get("host")))\nsubprocess.run(["ping", "-c", "1", ip], check=False)', por: 'Si el usuario manda `8.8.8.8; cat /etc/passwd`, el shell ejecuta los dos comandos.' },
    { lang: 'js', code: 'app.get("/factura/:id", requiereLogin, async (req, res) => {\n  const f = await db.facturas.findById(req.params.id);\n  res.json(f);\n});', ok: 3, fix: 'const f = await db.facturas.findOne({ id: req.params.id, clienteId: req.user.id });\nif (!f) return res.sendStatus(404);\nres.json(f);', por: 'Comprueba que estés logueado pero no que la factura sea tuya. Cambiando el número en la URL ves las de otros clientes.' },
    { lang: 'js', code: '// config.js (se sirve al navegador)\nexport const STRIPE_SECRET = "sk_live_51Hficticia...";\nexport const DB_PASSWORD = "Produccion2026";', ok: 4, fix: '// Solo en el servidor, en variables de entorno:\nconst stripeSecret = process.env.STRIPE_SECRET;', por: 'Cualquier archivo que llega al navegador es público. Las claves secretas van en el servidor, en variables de entorno, y si se filtraron hay que rotarlas.' },
    { lang: 'python', code: 'nombre = request.args.get("archivo")\nreturn open("uploads/" + nombre, "rb").read()', ok: 5, fix: 'from pathlib import Path\nbase = Path("uploads").resolve()\nruta = (base / nombre).resolve()\nif base not in ruta.parents: abort(400)\nreturn ruta.read_bytes()', por: 'Con `../../etc/passwd` el atacante sale de la carpeta y lee cualquier archivo del servidor.' },
    { lang: 'python', code: 'import hashlib\ndef guardar(usuario, clave):\n    h = hashlib.md5(clave.encode()).hexdigest()\n    db.execute("INSERT INTO usuarios VALUES (?, ?)", (usuario, h))', ok: 6, fix: 'import bcrypt\nh = bcrypt.hashpw(clave.encode(), bcrypt.gensalt(rounds=12))', por: 'MD5 es rapidísimo y sin sal: una GPU prueba miles de millones por segundo. Hace falta una función lenta y con sal como bcrypt o Argon2.' },
    { lang: 'js', code: 'app.get("/salir", (req, res) => {\n  req.session.destroy();\n  res.redirect(req.query.volver);\n});', ok: 7, fix: 'const destino = req.query.volver;\nres.redirect(destino && destino.startsWith("/") && !destino.startsWith("//") ? destino : "/");', por: 'Un enlace legítimo de tu dominio termina mandando a la víctima a cualquier sitio, ideal para phishing.' }
  ];
  lab({ id: 'vulns', nombre: 'Detección de vulnerabilidades', corto: 'Ocho fragmentos de código: encontrá el fallo de cada uno.', nivel: 'avanzado', icono: 'lupa', color: 'ambar',
    desc: 'Ocho fragmentos de código reales en su forma, inventados en su contenido. Cada uno tiene una vulnerabilidad clásica. Identificala y mirá cómo se corrige.',
    objetivos: ['Identificar las ocho vulnerabilidades'],
    render: function (c, api) {
      var hechos = {};
      c.innerHTML = SNIPS.map(function (s, i) {
        return '<div class="panel" data-s="' + i + '"><div class="chips"><span class="chip">Fragmento ' + (i + 1) + '</span><span class="chip">' + esc(s.lang) + '</span></div><pre class="bloque" data-lang="' + esc(s.lang) + '" style="margin-top:10px">' + esc(s.code) + '</pre><div class="fila">' + TIPOS_V.map(function (t, j) { return '<button class="btn sec chico" data-t="' + j + '">' + esc(t) + '</button>'; }).join('') + '</div><div class="resultado"></div></div>';
      }).join('');
      $$('[data-s]', c).forEach(function (p) {
        var i = +p.getAttribute('data-s'), s = SNIPS[i];
        $$('[data-t]', p).forEach(function (b) {
          b.onclick = function () {
            if (hechos[i]) return;
            var r = $('.resultado', p);
            if (+b.getAttribute('data-t') === s.ok) {
              hechos[i] = 1; b.className = 'btn verde chico';
              r.className = 'resultado ok'; r.innerHTML = '<strong>Correcto: ' + esc(TIPOS_V[s.ok]) + '.</strong> ' + md(s.por) + '<p class="chico" style="margin:8px 0 4px">Corrección:</p><pre class="bloque">' + esc(s.fix) + '</pre>';
              if (Object.keys(hechos).length === SNIPS.length) api.objetivo(0);
            } else { b.disabled = true; r.className = 'resultado mal'; r.textContent = 'No es eso. Mirá de dónde sale el dato y a dónde va.'; }
          };
        });
      });
    } });

  /* ---------- 9. Criptografía ---------- */
  function cesar(t, k) { return t.replace(/[a-z]/gi, function (ch) { var b = ch <= 'Z' ? 65 : 97; return String.fromCharCode((ch.charCodeAt(0) - b + k + 260) % 26 + b); }); }
  function vigenere(t, clave, dir) { var j = 0; return t.replace(/[a-z]/gi, function (ch) { var b = ch <= 'Z' ? 65 : 97, k = clave.toLowerCase().charCodeAt(j++ % clave.length) - 97; return String.fromCharCode((ch.charCodeAt(0) - b + dir * k + 260) % 26 + b); }); }
  Z.cesar = cesar; Z.vigenere = vigenere;
  var DESAF = [
    { t: 'César', d: 'Un mensaje cifrado con César. El desplazamiento no se sabe: probalos.', gen: function () { return cesar('el cortafuegos esta caido', 11); }, r: 'el cortafuegos esta caido', ayuda: 'cesar' },
    { t: 'Base64', d: 'Esto no está cifrado, está codificado. Decodificalo.', gen: function () { return btoa('nunca reutilices claves'); }, r: 'nunca reutilices claves', ayuda: 'b64' },
    { t: 'Hexadecimal', d: 'Bytes en hexadecimal. Pasalos a texto.', gen: function () { return Array.from(new TextEncoder().encode('tunel cifrado')).map(function (x) { return x.toString(16); }).join(' '); }, r: 'tunel cifrado', ayuda: 'hex' },
    { t: 'ROT13', d: 'ROT13 es César con desplazamiento 13: aplicarlo dos veces devuelve el original.', gen: function () { return cesar('la sombra del servidor', 13); }, r: 'la sombra del servidor', ayuda: 'cesar' },
    { t: 'Vigenère', d: 'Cifrado con Vigenère. La clave es el nombre del cifrado más famoso de Roma, en minúsculas.', gen: function () { return vigenere('ataque a medianoche', 'cesar', 1); }, r: 'ataque a medianoche', ayuda: 'vig' },
    { t: 'XOR de un byte', d: 'Cada byte se combinó con XOR con la misma clave de un byte. Probá las 256 claves y quedate con la que da texto legible.', gen: function () { return Array.from(new TextEncoder().encode('la llave esta debajo')).map(function (x) { var v = x ^ 0x5a; return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }, r: 'la llave esta debajo', ayuda: 'xor' }
  ];
  lab({ id: 'cripto', nombre: 'Desafíos de criptografía', corto: 'Seis mensajes cifrados o codificados para romper.', nivel: 'principiante', icono: 'candado', color: 'violeta',
    desc: 'Seis desafíos que van de la codificación (que no protege nada) a cifrados clásicos y XOR. Cada uno trae una herramienta para ayudarte. Escribí el texto original en minúsculas.',
    objetivos: ['Resolver los seis desafíos'],
    render: function (c, api) {
      var hechos = {};
      c.innerHTML = DESAF.map(function (d, i) {
        var ayuda = { cesar: '<label class="campo"><span>Desplazamiento: <b data-dv>0</b></span><input type="range" min="0" max="25" value="0" data-desp></label><div class="salida" data-prev></div>', b64: '<button class="btn sec chico" data-b64>Decodificar Base64</button><div class="salida" data-prev style="margin-top:8px"></div>', hex: '<button class="btn sec chico" data-hex>Hex a texto</button><div class="salida" data-prev style="margin-top:8px"></div>', vig: '<div class="fila"><input type="text" class="mono crece" placeholder="clave" data-vk aria-label="Clave"><button class="btn sec chico" data-vig>Descifrar</button></div><div class="salida" data-prev style="margin-top:8px"></div>', xor: '<label class="campo"><span>Clave XOR: <b data-xv>0x00</b></span><input type="range" min="0" max="255" value="0" data-xor></label><div class="salida" data-prev></div>' }[d.ayuda];
        return '<div class="panel" data-d="' + i + '"><h3>' + (i + 1) + '. ' + esc(d.t) + '</h3><p class="chico">' + esc(d.d) + '</p><pre class="bloque">' + esc(d.gen()) + '</pre>' + ayuda + '<div class="fila" style="margin-top:10px"><input type="text" class="mono crece" data-r placeholder="texto original" aria-label="Respuesta"><button class="btn verde chico" data-ok>Comprobar</button></div><div class="resultado"></div></div>';
      }).join('');
      $$('[data-d]', c).forEach(function (p) {
        var i = +p.getAttribute('data-d'), d = DESAF[i], ct = d.gen(), prev = $('[data-prev]', p);
        var de = $('[data-desp]', p); if (de) de.oninput = function () { $('[data-dv]', p).textContent = de.value; prev.textContent = cesar(ct, -(+de.value)); };
        var bb = $('[data-b64]', p); if (bb) bb.onclick = function () { try { prev.textContent = new TextDecoder().decode(Z.b64.a(ct)); } catch (e) { prev.textContent = 'error'; } };
        var bh = $('[data-hex]', p); if (bh) bh.onclick = function () { prev.textContent = new TextDecoder().decode(new Uint8Array(ct.split(' ').map(function (x) { return parseInt(x, 16); }))); };
        var bv = $('[data-vig]', p); if (bv) bv.onclick = function () { var k = $('[data-vk]', p).value.replace(/[^a-z]/gi, ''); prev.textContent = k ? vigenere(ct, k, -1) : 'Escribí una clave.'; };
        var bx = $('[data-xor]', p); if (bx) bx.oninput = function () { var k = +bx.value; $('[data-xv]', p).textContent = '0x' + (k < 16 ? '0' : '') + k.toString(16); prev.textContent = ct.match(/../g).map(function (h) { var v = parseInt(h, 16) ^ k; return v >= 32 && v < 127 ? String.fromCharCode(v) : '·'; }).join(''); };
        $('[data-ok]', p).onclick = function () {
          var r = $('.resultado', p), ok = u.norm($('[data-r]', p).value) === d.r;
          r.className = 'resultado ' + (ok ? 'ok' : 'mal'); r.textContent = ok ? 'Correcto.' : 'Todavía no.';
          if (ok) { hechos[i] = 1; if (Object.keys(hechos).length === DESAF.length) api.objetivo(0); }
        };
      });
    } });

  /* ---------- 10. OSINT ---------- */
  lab({ id: 'osint', nombre: 'Investigación OSINT con identidades ficticias', corto: 'Armá el perfil de una persona inventada con lo que publicó.', nivel: 'principiante', icono: 'lupa', color: 'azul',
    desc: 'Ramira Toscanelli es una persona inventada para este laboratorio. Vas a revisar su perfil en una red social ficticia, un foro y el registro de su dominio. La idea es ver cuánto se puede deducir de publicaciones sueltas, y por qué las preguntas de seguridad como el nombre de la mascota no sirven.',
    objetivos: ['Responder las seis preguntas sobre la persona ficticia'],
    render: function (c, api) {
      var PAG = {
        'perfil': '<h4>@ramitosca_ok</h4><p><strong>Rami T.</strong> · Diseño y café · Del Paraná con amor</p><hr><p><strong>14 de marzo</strong>: 38 vueltas al sol. Gracias a todos por los saludos, los quiero.</p><p><strong>2 de febrero</strong>: Primer día en el estudio nuevo. Pampa Gráfica, allá vamos.</p><p><strong>20 de enero</strong>: Tango cumple 5 y sigue rompiendo zapatillas. [foto de un perro salchicha]</p><p><strong>3 de enero</strong>: Atardecer desde el Monumento a la Bandera, no me canso nunca.</p>',
        'foro': '<h4>Foro Ficticio de Diseño · Hilo: busco tipografías libres</h4><p><strong>ramitosca_ok</strong> escribió (2019): Si alguien tiene el pack, me lo puede pasar a rami.tosca88@correo-ficticio.example que mi mail del trabajo bloquea adjuntos.</p>',
        'whois': '<pre>Domain Name: ramiratoscanelli.example\nRegistrant Name: REDACTED FOR PRIVACY\nRegistrant Organization: Estudio Pampa Grafica\nRegistrant City: Rosario\nCreation Date: 2024-02-10\nName Server: ns1.hosting-ficticio.example</pre>'
      };
      var P = [['¿En qué ciudad vive?', ['rosario']], ['¿Dónde trabaja?', ['pampa grafica', 'estudio pampa grafica', 'pampa gráfica', 'estudio pampa gráfica']], ['¿Cómo se llama su mascota?', ['tango']], ['¿Qué día cumple años? (dd/mm)', ['14/03', '14/3']], ['¿En qué año nació? (posts publicados en 2026)', ['1988']], ['¿Qué correo personal viejo dejó publicado?', ['rami.tosca88@correo-ficticio.example']]];
      c.innerHTML = '<div class="navfic"><div class="navfic-barra"><button class="btn sec chico" data-pg="perfil">Red social</button><button class="btn sec chico" data-pg="foro">Foro</button><button class="btn sec chico" data-pg="whois">WHOIS del dominio</button></div><div class="navfic-cuerpo" id="osV"></div></div>' +
        '<div class="panel"><h3>Lo que tenés que averiguar</h3>' + P.map(function (p, i) { return '<label class="campo"><span>' + (i + 1) + '. ' + esc(p[0]) + '</span><div class="fila"><input type="text" class="crece" data-p="' + i + '" autocomplete="off"><span data-ok="' + i + '" class="chico"></span></div></label>'; }).join('') + '<button class="btn verde" id="osOk">Comprobar</button><div class="resultado" id="osRes"></div></div>';
      function ver(pg) { $('#osV').innerHTML = PAG[pg]; $$('[data-pg]', c).forEach(function (b) { b.className = 'btn chico ' + (b.getAttribute('data-pg') === pg ? '' : 'sec'); }); }
      $$('[data-pg]', c).forEach(function (b) { b.onclick = function () { ver(b.getAttribute('data-pg')); }; });
      ver('perfil');
      $('#osOk').onclick = function () {
        var bien = 0;
        P.forEach(function (p, i) { var v = u.norm($('[data-p="' + i + '"]', c).value), ok = p[1].indexOf(v) >= 0; $('[data-ok="' + i + '"]', c).innerHTML = ok ? '<span class="t-ok">correcto</span>' : '<span class="t-err">revisá</span>'; if (ok) bien++; });
        $('#osRes').className = 'resultado ' + (bien === P.length ? 'ok' : 'mal');
        $('#osRes').innerHTML = bien === P.length ? '<strong>Perfil armado.</strong> Ciudad, trabajo, mascota, cumpleaños, año de nacimiento y un correo viejo: justo lo que piden muchas preguntas de recuperación de cuentas. Con eso un atacante intenta resetear contraseñas o arma un phishing creíble. Para protegerte: perfiles privados, no publicar fechas ni nombres de mascotas y usar respuestas inventadas (guardadas en tu gestor) en las preguntas de seguridad.' : bien + ' de ' + P.length + ' correctas. Cruzá los datos entre las tres fuentes.';
        if (bien === P.length) api.objetivo(0);
      };
    } });

  /* ---------- vistas ---------- */
  Z.completarLab = function (id) {
    var l = Z.labMap[id]; if (!l) return;
    if (!Z.E.labs[id]) { Z.E.labs[id] = Date.now(); Z.guardar(); }
    Z.sumarXP('lab:' + id, 80, 'Completaste el laboratorio ' + l.nombre, 'lab');
  };
  Z.vistas.lab = function (main, r) {
    if (r.a) {
      var l = Z.labMap[r.a];
      if (!l) { main.innerHTML = '<p class="vacio">Ese laboratorio no existe.</p>'; return; }
      var hechos = {}, completo = !!Z.E.labs[l.id];
      main.innerHTML = '<div class="migas"><a href="#/lab">Cyber Lab</a><span>/</span><span>' + esc(l.nombre) + '</span></div>' +
        '<div class="cols"><div><div class="chips"><span class="chip ' + esc(l.nivel) + '">' + esc(l.nivel) + '</span><span class="chip">datos ficticios</span><span class="chip">80 XP</span></div><h1 style="margin-top:10px;font-size:clamp(24px,3vw,36px)">' + esc(l.nombre) + '</h1><p style="color:var(--txt2);max-width:72ch">' + md(l.desc) + '</p><div id="labCuerpo" style="margin-top:16px"></div></div>' +
        '<aside class="lateral"><div class="panel"><h3>Objetivos</h3><ul class="historial" id="labObj">' + l.objetivos.map(function (o, i) { return '<li data-o="' + i + '"><span class="mono" style="color:' + (completo ? 'var(--verde)' : 'var(--txt3)') + '">' + (completo ? '✓' : '○') + '</span><span>' + esc(o) + '</span></li>'; }).join('') + '</ul>' + (completo ? '<p class="chico t-ok" style="margin-top:10px">Laboratorio completado el ' + u.fecha(Z.E.labs[l.id]) + '.</p>' : '') + '</div>' +
        '<div class="panel"><h3>Aislado y ficticio</h3><p class="chico">Todo corre en tu navegador con datos inventados. Lo que practicás acá, hacelo afuera solo en sistemas propios o con permiso por escrito.</p></div></aside></div>';
      var api = {
        objetivo: function (i) {
          if (hechos[i]) return; hechos[i] = 1;
          var li = $('#labObj [data-o="' + i + '"] .mono'); if (li) { li.textContent = '✓'; li.style.color = 'var(--verde)'; }
          if (Object.keys(hechos).length === l.objetivos.length) Z.completarLab(l.id);
        }
      };
      l.render($('#labCuerpo'), api);
      return;
    }
    main.innerHTML = '<span class="etiqueta">Cyber Lab</span><h1>Laboratorios prácticos</h1><p class="chico" style="max-width:72ch">' + Z.labs.length + ' laboratorios para aprender haciendo. Corren aislados en tu navegador, con datos y personas inventadas. Ninguno ataca sistemas reales.</p>' +
      '<div class="grilla" style="margin-top:18px">' + Z.labs.map(Z.tarjetaLab).join('') + '</div>';
  };
})();
