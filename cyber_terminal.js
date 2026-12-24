/* ZonaHack // Cyber Division: Terminal web
   Terminal simulada: un sistema de archivos ficticio en memoria y comandos educativos.
   No ejecuta nada en el servidor ni en tu equipo, y no acepta comandos arbitrarios. */
(function () {
  'use strict';
  var Z = window.ZHC, u = Z.u, esc = u.esc, $ = u.$;

  var K = new TextEncoder().encode('zonahack-cd');
  Z.des = function (b64) { var b = Z.b64.a(b64); return new TextDecoder().decode(b.map(function (x, i) { return x ^ K[i % K.length]; })); };

  function generarLog() {
    var s = 99, out = [], ser = ['nginx', 'cron', 'sshd', 'kernel', 'systemd'];
    function r() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
    var msgs = ['conexión aceptada', 'tarea programada ejecutada', 'certificado renovado', 'uso de disco 61%', 'servicio reiniciado', 'respuesta 200 en 12 ms', 'backup incremental completo', 'paquetes actualizados'];
    for (var i = 0; i < 480; i++) {
      var h = Math.floor(i / 20), m = (i * 7) % 60;
      out.push('Dec 22 ' + (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + ('0' + Math.floor(r() * 60)).slice(-2) + ' zh-lab ' + ser[Math.floor(r() * ser.length)] + ': ' + msgs[Math.floor(r() * msgs.length)]);
      if (i === 313) out.push('Dec 22 15:41:09 zh-lab auditoria: nota del equipo azul, bandera ' + Z.des('ICcVBhoEEzRIEDsOGjEABQgEBFA='));
    }
    return out.join('\n');
  }

  function nuevoFS() {
    return { t: 'd', c: {
      home: { t: 'd', c: { alumno: { t: 'd', c: {
        'LEEME.txt': { t: 'f', p: '-rw-r--r--', x: 'Bienvenido a la terminal de Cyber Division.\nEs un sistema de archivos ficticio para practicar comandos.\n\nProbá: ls, cd ctf, ls -a, cat, grep, find, man <comando>\nAlgunos retos del CTF se resuelven acá.' },
        'notas.txt': { t: 'f', p: '-rw-r--r--', x: 'Pendientes:\n- revisar permisos de ctf/script.sh\n- algo quedó escondido en ctf/\n- el log de auditoría está en /var/log/ctf.log' },
        ctf: { t: 'd', c: {
          '.bandera': { t: 'f', p: '-rw-------', x: function () { return 'Bien encontrado. Los archivos que empiezan con punto no se muestran con ls a secas.\n' + Z.des('ICcVABoCCwJbDBclAA0UBBUMGFA=') + '\n'; } },
          'script.sh': { t: 'f', p: '-rwxr-x---', x: '#!/bin/bash\n# Pregunta del CTF: ¿cuál es el valor octal de los permisos de este archivo?\necho "Hola desde script.sh"' },
          'pista.txt': { t: 'f', p: '-rw-r--r--', x: 'No todo lo que está en una carpeta aparece en la lista. Probá ls -a.' }
        } }
      } } } },
      etc: { t: 'd', c: {
        hostname: { t: 'f', p: '-rw-r--r--', x: 'zh-lab' },
        motd: { t: 'f', p: '-rw-r--r--', x: 'Sistema de laboratorio de ZonaHack. Todo lo que ves acá es ficticio.' },
        passwd: { t: 'f', p: '-rw-r--r--', x: 'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nalumno:x:1000:1000:Alumno,,,:/home/alumno:/bin/bash\n\n# La x significa que el hash de la contraseña está en /etc/shadow, que solo lee root.' },
        shadow: { t: 'f', p: '-rw-r-----', priv: true }
      } },
      var: { t: 'd', c: { log: { t: 'd', c: {
        'ctf.log': { t: 'f', p: '-rw-r--r--', x: generarLog },
        'auth.log': { t: 'f', p: '-rw-r-----', priv: true }
      } } } },
      opt: { t: 'd', c: { proyecto: { t: 'd', c: {
        src: { t: 'd', c: { 'main.py': { t: 'f', p: '-rw-r--r--', x: 'print("proyecto ficticio")' } } },
        docs: { t: 'd', c: { 'manual.txt': { t: 'f', p: '-rw-r--r--', x: 'Manual en construcción.' } } },
        config: { t: 'd', c: { viejo: { t: 'd', c: { 'respaldo.flag': { t: 'f', p: '-rw-r--r--', x: function () { return Z.des('ICcVBwEPBzRIDQcPCgAVGgA8H0IHCwc='); } } } } } }
      } } } },
      tmp: { t: 'd', c: {} }
    } };
  }

  var MAN = {
    help: ['help', 'Lista los comandos disponibles.'],
    about: ['about', 'Qué es esta terminal y qué no hace.'],
    whoami: ['whoami', 'Muestra con qué usuario estás trabajando. En un servidor real te dice si sos root (el administrador) o un usuario común.'],
    clear: ['clear', 'Limpia la pantalla. Atajo: Ctrl+L.'],
    date: ['date', 'Muestra la fecha y hora. En los servidores conviene usar UTC para que los logs coincidan.'],
    ls: ['ls [-a] [-l] [ruta]', 'Lista archivos. `-a` muestra los ocultos (los que empiezan con punto) y `-l` muestra permisos, dueño y tamaño.'],
    pwd: ['pwd', 'Muestra la carpeta en la que estás (print working directory).'],
    cd: ['cd [ruta]', 'Cambia de carpeta. `cd ..` sube un nivel, `cd ~` o `cd` solo vuelve a tu carpeta personal, `cd /` va a la raíz.'],
    cat: ['cat archivo', 'Muestra el contenido de un archivo.'],
    echo: ['echo texto', 'Repite el texto. En scripts se usa para mostrar mensajes.'],
    history: ['history', 'Muestra los comandos que escribiste. En Linux real se guardan en ~/.bash_history, y por eso nunca conviene escribir contraseñas en la línea de comandos.'],
    grep: ['grep [-i] [-c] [-n] patrón [archivo]', 'Busca líneas que contengan un texto. `-i` ignora mayúsculas, `-c` cuenta, `-n` muestra el número de línea. Funciona con tuberías: `cat archivo | grep error`.'],
    find: ['find [ruta] -name patrón', 'Busca archivos por nombre. Acepta comodines: `find / -name "*.txt"`.'],
    head: ['head [-n N] archivo', 'Muestra las primeras líneas (10 por defecto).'],
    tail: ['tail [-n N] archivo', 'Muestra las últimas líneas. En servidores se usa `tail -f` para seguir un log en vivo.'],
    wc: ['wc [-l] archivo', 'Cuenta líneas, palabras y caracteres. `-l` solo líneas.'],
    uname: ['uname [-a]', 'Muestra información del sistema operativo.'],
    id: ['id', 'Muestra tu identificador de usuario y los grupos a los que pertenecés.'],
    'network-info': ['network-info', 'Muestra la configuración de red del laboratorio (ficticia) y lo que tu navegador informa de tu conexión.'],
    'scan-demo': ['scan-demo [ip]', 'Simula un escaneo de puertos contra una máquina ficticia del laboratorio, para que veas cómo se lee la salida de un escáner como nmap. No envía ningún paquete.'],
    'hash-demo': ['hash-demo texto', 'Calcula de verdad el SHA-256 y el MD5 del texto, con la criptografía de tu navegador.'],
    'python-demo': ['python-demo', 'Muestra un script de Python de ejemplo con su salida. Para correr Python de verdad usá el editor Python de Cyber Tools.'],
    man: ['man comando', 'Muestra la ayuda de un comando.'],
    sudo: ['sudo comando', 'Ejecuta como administrador. En esta terminal está deshabilitado a propósito.']
  };

  Z.vistas.terminal = function (main) {
    var fs = nuevoFS(), cwd = ['home', 'alumno'], hist = [], hPos = 0;
    try { hist = JSON.parse(sessionStorage.getItem('zhc_term_hist') || '[]'); } catch (e) {}
    main.innerHTML = '<span class="etiqueta">Terminal web</span><h1>Terminal</h1><p class="chico" style="max-width:74ch">Una terminal simulada con un sistema de archivos ficticio. Sirve para practicar comandos de Linux sin miedo a romper nada, y algunos retos del CTF se resuelven acá. No se conecta a ningún servidor ni ejecuta nada en tu equipo.</p>' +
      '<div class="cols" style="margin-top:14px"><div class="term"><div class="term-top"><i></i><i></i><i></i><span>alumno@zh-lab</span></div><div class="term-out" id="tOut" aria-live="polite"></div><div class="term-in"><span class="prompt" id="tPrompt"></span><input id="tIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Comando"></div></div>' +
      '<aside class="lateral"><div class="panel"><h3>Comandos</h3><div class="chips">' + Object.keys(MAN).map(function (k) { return '<button class="chip" style="border:0;cursor:pointer" data-cmd="' + esc(k) + '">' + esc(k) + '</button>'; }).join('') + '</div><p class="chico" style="margin-top:10px">Tocá uno para ver qué hace. Tab completa nombres y las flechas recorren el historial.</p><div id="tAyuda" class="chico"></div></div></aside></div>';
    var out = $('#tOut'), inp = $('#tIn');
    function ruta() { var p = '/' + cwd.join('/'); return p.replace(/^\/home\/alumno/, '~'); }
    function prompt() { $('#tPrompt').innerHTML = 'alumno@zh-lab:<span class="t-dir">' + esc(ruta()) + '</span>$'; }
    function escribir(html, cls) { var d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; }
    function txt(s, cls) { escribir(esc(s), cls); }
    function resolver(p) {
      if (p === undefined || p === null || p === '') return cwd.slice();
      if (p === '~') return ['home', 'alumno'];
      var partes = p.charAt(0) === '/' ? [] : (p.indexOf('~') === 0 ? ['home', 'alumno'] : cwd.slice());
      p.replace(/^~/, '').split('/').forEach(function (x) { if (!x || x === '.') return; if (x === '..') partes.pop(); else partes.push(x); });
      return partes;
    }
    function nodo(partes) { var n = fs; for (var i = 0; i < partes.length; i++) { if (!n || n.t !== 'd' || !n.c[partes[i]]) return null; n = n.c[partes[i]]; } return n; }
    function contenido(n) { return typeof n.x === 'function' ? n.x() : (n.x || ''); }
    function leer(arg) {
      var n = nodo(resolver(arg));
      if (!n) return { err: arg + ': no existe ese archivo o carpeta' };
      if (n.t === 'd') return { err: arg + ': es una carpeta' };
      if (n.priv) return { err: arg + ': permiso denegado (solo lo lee root, y en esta terminal no hay root)' };
      return { x: contenido(n) };
    }
    function glob(g) { return new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'); }

    var CMD = {
      help: function () { return 'Comandos disponibles:\n' + Object.keys(MAN).map(function (k) { return '  ' + (MAN[k][0] + '                         ').slice(0, 34) + MAN[k][1].split('.')[0]; }).join('\n') + '\n\nUsá man <comando> para más detalle.'; },
      about: function () { return 'Terminal web de ZonaHack // Cyber Division.\nEs una simulación: el sistema de archivos es ficticio y vive en la memoria de tu navegador.\nNo hay acceso al servidor, a tus archivos ni al sistema operativo, y solo existen los comandos de la lista.'; },
      whoami: function () { return 'alumno'; },
      id: function () { return 'uid=1000(alumno) gid=1000(alumno) grupos=1000(alumno),27(estudiantes)'; },
      uname: function (a) { return a[0] === '-a' ? 'Linux zh-lab 6.8.0-ficticio #1 SMP x86_64 GNU/Linux (simulado)' : 'Linux'; },
      date: function () { return new Date().toString(); },
      pwd: function () { return '/' + cwd.join('/'); },
      echo: function (a) { return a.join(' '); },
      history: function () { return hist.map(function (h, i) { return ('   ' + (i + 1)).slice(-4) + '  ' + h; }).join('\n'); },
      clear: function () { out.innerHTML = ''; return null; },
      cd: function (a) { var p = resolver(a[0] === undefined ? '~' : a[0]); var n = nodo(p); if (!n) throw new Error('cd: ' + a[0] + ': no existe'); if (n.t !== 'd') throw new Error('cd: ' + a[0] + ': no es una carpeta'); cwd = p; return null; },
      ls: function (a) {
        var todo = false, largo = false, objetivo = null;
        a.forEach(function (x) { if (x.charAt(0) === '-') { if (x.indexOf('a') >= 0) todo = true; if (x.indexOf('l') >= 0) largo = true; } else objetivo = x; });
        var n = nodo(resolver(objetivo)); if (!n) throw new Error('ls: ' + objetivo + ': no existe');
        if (n.t === 'f') return objetivo;
        var nombres = Object.keys(n.c).sort().filter(function (k) { return todo || k.charAt(0) !== '.'; });
        if (todo) nombres = ['.', '..'].concat(nombres);
        if (!largo) return { html: nombres.map(function (k) { var x = n.c[k]; return x && x.t === 'd' || k === '.' || k === '..' ? '<span class="t-dir">' + esc(k) + '</span>' : esc(k); }).join('  ') };
        return { html: nombres.map(function (k) {
          var x = n.c[k] || { t: 'd' }, perm = x.t === 'd' ? 'drwxr-xr-x' : x.p, tam = x.t === 'd' ? 4096 : (x.priv ? 1024 : new TextEncoder().encode(contenido(x)).length);
          var dueno = x.priv ? 'root     root    ' : 'alumno   alumno  ';
          return esc(perm + ' 1 ' + dueno + ('       ' + tam).slice(-7) + ' dic 22 15:41 ') + (x.t === 'd' ? '<span class="t-dir">' + esc(k) + '</span>' : esc(k));
        }).join('\n') };
      },
      cat: function (a, entrada) { if (!a.length) return entrada || ''; return a.map(function (f) { var r = leer(f); if (r.err) throw new Error('cat: ' + r.err); return r.x; }).join('\n'); },
      head: function (a, entrada) { var n = 10, f = []; for (var i = 0; i < a.length; i++) { if (a[i] === '-n') n = +a[++i] || 10; else if (/^-\d+$/.test(a[i])) n = +a[i].slice(1); else f.push(a[i]); } var t = f.length ? CMD.cat(f) : (entrada || ''); return t.split('\n').slice(0, n).join('\n'); },
      tail: function (a, entrada) { var n = 10, f = []; for (var i = 0; i < a.length; i++) { if (a[i] === '-n') n = +a[++i] || 10; else if (/^-\d+$/.test(a[i])) n = +a[i].slice(1); else if (a[i] === '-f') return 'tail -f sigue el archivo en vivo; acá no hay nada que se esté escribiendo.'; else f.push(a[i]); } var t = f.length ? CMD.cat(f) : (entrada || ''); var l = t.split('\n'); return l.slice(Math.max(0, l.length - n)).join('\n'); },
      wc: function (a, entrada) { var soloL = a.indexOf('-l') >= 0, f = a.filter(function (x) { return x.charAt(0) !== '-'; }); var t = f.length ? CMD.cat(f) : (entrada || ''); var l = t ? t.split('\n').length : 0; return soloL ? String(l) : l + ' ' + (t.split(/\s+/).filter(Boolean).length) + ' ' + t.length + (f[0] ? ' ' + f[0] : ''); },
      grep: function (a, entrada) {
        var fl = '', resto = [];
        a.forEach(function (x) { if (/^-[a-z]+$/.test(x)) fl += x.slice(1); else resto.push(x); });
        if (!resto.length) throw new Error('grep: falta el patrón. Uso: grep patrón archivo');
        var pat = resto[0], archivos = resto.slice(1), t = archivos.length ? CMD.cat(archivos) : (entrada || '');
        var re; try { re = new RegExp(pat.replace(/[.+^${}()|[\]\\?*]/g, '\\$&'), fl.indexOf('i') >= 0 ? 'i' : ''); } catch (e) { throw new Error('grep: patrón inválido'); }
        var lin = t.split('\n'), hits = [];
        lin.forEach(function (l, i) { if (re.test(l) !== (fl.indexOf('v') >= 0)) hits.push((fl.indexOf('n') >= 0 ? (i + 1) + ':' : '') + l); });
        if (fl.indexOf('c') >= 0) return String(hits.length);
        return hits.join('\n');
      },
      find: function (a) {
        var base = a[0] && a[0].charAt(0) !== '-' ? a[0] : '.', i = a.indexOf('-name'), re = i >= 0 && a[i + 1] ? glob(a[i + 1].replace(/^["']|["']$/g, '')) : null;
        var inicio = resolver(base), n = nodo(inicio); if (!n) throw new Error('find: ' + base + ': no existe');
        var res = [], pref = base === '.' ? '.' : ('/' + inicio.join('/')).replace(/^\/\//, '/');
        (function rec(nd, camino) {
          if (!re || re.test(camino.split('/').pop())) res.push(camino);
          if (nd.t === 'd') Object.keys(nd.c).sort().forEach(function (k) { rec(nd.c[k], (camino === '/' ? '' : camino) + '/' + k); });
        })(n, pref === '' ? '/' : pref);
        return res.filter(function (x) { return x !== '/' || !re; }).join('\n');
      },
      man: function (a) { var m = MAN[a[0]]; if (!a[0]) return '¿De qué comando? Ejemplo: man ls'; if (!m) throw new Error('No hay manual para ' + a[0]); return 'NOMBRE\n    ' + a[0] + '\n\nUSO\n    ' + m[0] + '\n\nDESCRIPCIÓN\n    ' + m[1].replace(/`/g, ''); },
      sudo: function () { return { html: '<span class="t-err">alumno no está en el archivo sudoers. Este incidente será reportado.</span>\n<span class="t-dim">(Es el mensaje real de Linux. Acá sudo está deshabilitado a propósito: el laboratorio no tiene administrador.)</span>' }; },
      'network-info': function () {
        var nc = navigator.connection;
        return 'Laboratorio (ficticio):\n  eth0     10.10.0.15/24   gateway 10.10.0.1\n  lo       127.0.0.1/8\n  DNS      10.10.0.53\n\nTu navegador informa:\n  en línea:      ' + (navigator.onLine ? 'sí' : 'no') + '\n  tipo de red:   ' + ((nc && nc.effectiveType) || 'no disponible') + '\n  conexión con ZonaHack: ' + location.protocol.replace(':', '').toUpperCase() + '\n\nNota: un navegador no puede ver tu IP ni tu red local. En Linux real usarías `ip a`, `ip route` y `ss -tulpn`.';
      },
      'scan-demo': function (a) {
        var ip = a[0] || '10.10.0.20';
        if (!/^10\.10\.0\.\d{1,3}$/.test(ip)) return { html: '<span class="t-err">scan-demo solo apunta a máquinas ficticias del laboratorio (10.10.0.0/24).</span>\n<span class="t-dim">Escanear equipos ajenos sin permiso puede ser delito. Practicá en tu propio laboratorio.</span>' };
        return 'Simulación de escaneo de ' + ip + ' (no se envió ningún paquete)\n\nPUERTO    ESTADO    SERVICIO   VERSIÓN\n22/tcp    abierto   ssh        OpenSSH 9.6\n80/tcp    abierto   http       nginx 1.24\n443/tcp   abierto   https      nginx 1.24\n3306/tcp  filtrado  mysql\n8080/tcp  cerrado   http-proxy\n\nCómo se lee:\n  abierto   un servicio responde en ese puerto\n  cerrado   el equipo responde pero no hay servicio\n  filtrado  un firewall bloquea y no se sabe qué hay\n\nLo que haría un defensor: dejar 22 solo con llaves, cerrar 3306 a internet y\nconfirmar que nginx esté actualizado.';
      },
      'hash-demo': function (a) {
        var t = a.join(' ');
        if (!t) return 'Uso: hash-demo texto';
        return u.sha('SHA-256', t).then(function (h) { return 'texto:   ' + t + '\nSHA-256: ' + h + '\nMD5:     ' + Z.md5(new TextEncoder().encode(t)) + '\n\nCambiá una letra y volvé a probar: el hash cambia por completo.'; });
      },
      'python-demo': function () { return { html: '<span class="t-dim"># contar intentos fallidos por IP</span>\n<span class="t-vio">import</span> re\n<span class="t-vio">from</span> collections <span class="t-vio">import</span> Counter\nlineas = open(<span class="t-ok">"auth.log"</span>).read()\nips = re.findall(<span class="t-ok">r"Failed password .* from (\\S+)"</span>, lineas)\n<span class="t-vio">for</span> ip, n <span class="t-vio">in</span> Counter(ips).most_common(3):\n    print(ip, n)\n\n<span class="t-dim">$ python3 contar.py</span>\n203.0.113.77 23\n203.0.113.12 9\n203.0.113.150 7\n\n<span class="t-dim">Para correr Python de verdad, abrí el </span><a href="#/tools/python">editor Python</a>.' }; }
    };
    CMD.ll = function (a) { return CMD.ls(['-la'].concat(a)); };

    function partir(linea) {
      var r = [], m, re = /"([^"]*)"|'([^']*)'|(\S+)/g;
      while ((m = re.exec(linea))) r.push(m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3]);
      return r;
    }
    function ejecutar(linea) {
      var etapas = linea.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      var entrada = null, p = Promise.resolve();
      etapas.forEach(function (et, i) {
        p = p.then(function (prev) {
          if (i > 0) entrada = typeof prev === 'string' ? prev : (prev && prev.html ? prev.html.replace(/<[^>]+>/g, '') : '');
          var a = partir(et), c = a.shift();
          if (!CMD[c]) throw new Error(c + ': comando no encontrado. Escribí help para ver la lista.');
          if (i > 0 && ['grep', 'head', 'tail', 'wc', 'cat'].indexOf(c) < 0) throw new Error(c + ' no lee de una tubería en esta terminal');
          return CMD[c](a, entrada);
        });
      });
      return p;
    }
    function enviar() {
      var linea = inp.value; inp.value = '';
      escribir('<span class="prompt">alumno@zh-lab:<span class="t-dir">' + esc(ruta()) + '</span>$</span> ' + esc(linea));
      if (!linea.trim()) return;
      hist.push(linea); if (hist.length > 100) hist.shift(); hPos = hist.length;
      try { sessionStorage.setItem('zhc_term_hist', JSON.stringify(hist)); } catch (e) {}
      Z.E.terminal = (Z.E.terminal || 0) + 1; Z.guardar();
      if (Z.E.terminal === 25) Z.revisarInsignias();
      if (Z.E.terminal === 5) Z.sumarXP('terminal:5', 10, 'Primeros comandos en la terminal', 'terminal');
      ejecutar(linea.trim()).then(function (r) {
        if (r === null || r === undefined || r === '') { prompt(); return; }
        if (typeof r === 'object' && r.html !== undefined) escribir(r.html); else txt(String(r));
        prompt();
      }).catch(function (e) { txt(e.message, 't-err'); prompt(); });
    }
    inp.onkeydown = function (e) {
      if (e.key === 'Enter') { e.preventDefault(); enviar(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (hPos > 0) inp.value = hist[--hPos] || ''; }
      else if (e.key === 'ArrowDown') { e.preventDefault(); if (hPos < hist.length) inp.value = hist[++hPos] || ''; }
      else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.innerHTML = ''; }
      else if (e.key === 'Tab') {
        e.preventDefault();
        var partes = inp.value.split(' '), ult = partes.pop();
        var opciones = partes.length ? (function () { var dir = ult.lastIndexOf('/') >= 0 ? ult.slice(0, ult.lastIndexOf('/') + 1) : ''; var n = nodo(resolver(dir || '.')); return n && n.t === 'd' ? Object.keys(n.c).map(function (k) { return dir + k + (n.c[k].t === 'd' ? '/' : ''); }) : []; })() : Object.keys(CMD);
        var m = opciones.filter(function (o) { return o.indexOf(ult) === 0; });
        if (m.length === 1) { partes.push(m[0]); inp.value = partes.join(' ') + (m[0].slice(-1) === '/' ? '' : ' '); }
        else if (m.length > 1) txt(m.join('  '), 't-dim');
      }
    };
    $$q('[data-cmd]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-cmd'); $('#tAyuda').innerHTML = '<p style="margin-top:10px"><code>' + esc(MAN[k][0]) + '</code></p><p>' + u.md(MAN[k][1]) + '</p>'; inp.value = k === 'man' ? 'man ls' : k.split(' ')[0]; inp.focus(); }; });
    function $$q(s) { return u.$$(s, main); }
    out.onclick = function () { if (!window.getSelection().toString()) inp.focus(); };
    escribir('<span class="t-ok">ZonaHack // Cyber Division · terminal de práctica</span>\n<span class="t-dim">Sistema de archivos ficticio. Escribí </span>help<span class="t-dim"> para ver los comandos o </span>cat LEEME.txt<span class="t-dim"> para empezar.</span>');
    prompt(); inp.focus();
  };
})();
