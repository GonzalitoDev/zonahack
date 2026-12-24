window.ZHC_CURSOS = window.ZHC_CURSOS || [];

/* ------------------------------------------------------------------ */
/* Curso 6: Python aplicado a seguridad                                */
/* ------------------------------------------------------------------ */
ZHC_CURSOS.push({
  id: 'python',
  orden: 6,
  titulo: 'Python aplicado a seguridad',
  resumen: 'Vas a escribir scripts cortos para leer logs, calcular hashes, buscar IPs sospechosas, probar puertos de tu propia máquina y consultar una API sin dejar secretos en el código.',
  color: 'verde',
  lecciones: [
    {
      id: 'python-1',
      nivel: 'principiante',
      titulo: 'La sintaxis que vas a usar todo el tiempo',
      minutos: 8,
      contenido: [
        { t: 'p', x: 'Para automatizar tareas de seguridad no necesitás saber todo Python. Con variables, listas, diccionarios, bucles, funciones y f-strings ya resolvés la mayoría de los scripts del día a día: revisar un log, comparar una lista de puertos, armar un reporte.' },
        { t: 'h', x: 'Listas y diccionarios' },
        { t: 'p', x: 'Una **lista** guarda elementos en orden, por ejemplo los puertos que encontraste abiertos. Un **diccionario** asocia una clave con un valor, por ejemplo un número de puerto con el nombre del servicio que suele usarlo. El método `.get(clave, valor_por_defecto)` te evita un error cuando la clave no existe.' },
        { t: 'code', lang: 'python', x: 'servicios = {22: "SSH", 80: "HTTP", 443: "HTTPS", 3389: "RDP"}\npuertos_vistos = [22, 443, 8080, 3389]\n\nfor p in puertos_vistos:\n    nombre = servicios.get(p, "desconocido")\n    print(f"Puerto {p}: {nombre}")' },
        { t: 'p', x: 'La salida muestra `Puerto 8080: desconocido`, porque 8080 no está en el diccionario. Fijate que la indentación (cuatro espacios) es parte de la sintaxis: marca qué líneas pertenecen al `for`.' },
        { t: 'h', x: 'Funciones' },
        { t: 'p', x: 'Cuando un cálculo se repite, lo metés en una función con `def`. Así el script se lee mejor y lo podés probar por partes.' },
        { t: 'code', lang: 'python', x: 'def es_privilegiado(puerto):\n    return puerto < 1024\n\nfor p in puertos_vistos:\n    if es_privilegiado(p):\n        print(p, "requiere permisos de administrador para escuchar")' },
        { t: 'p', x: 'En Linux y otros sistemas tipo Unix, los puertos por debajo de 1024 son privilegiados: un programa común no puede ponerse a escuchar en ellos sin permisos de root o una capacidad especial.' },
        { t: 'h', x: 'f-strings y comprensiones' },
        { t: 'p', x: 'Las f-strings (`f"texto {variable}"`) arman mensajes sin concatenar a mano. Las comprensiones de listas filtran en una sola línea: `altos = [p for p in puertos_vistos if p >= 1024]` te deja solo los puertos no privilegiados.' },
        { t: 'lista', items: [
          '`len(lista)` cuenta elementos.',
          '`sorted(lista)` devuelve una copia ordenada.',
          '`set(lista)` elimina duplicados, útil para IPs repetidas.',
          '`if __name__ == "__main__":` separa el código que corre al ejecutar el archivo del que se importa.'
        ] },
        { t: 'nota', x: 'Probá cada script en tu propia máquina o en una máquina virtual. Lo que aprendas acá sirve para analizar datos tuyos, no para apuntar a sistemas ajenos.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: 'Tenés `servicios = {22: "SSH", 80: "HTTP"}`. ¿Qué devuelve `servicios.get(443, "desconocido")`?',
        opciones: ['Un error KeyError', '"HTTPS"', '"desconocido"', 'None'],
        correcta: 2,
        explicacion: 'Como 443 no es una clave del diccionario, `.get` devuelve el valor por defecto que le pasaste, en este caso "desconocido". Con `servicios[443]` sí obtendrías un KeyError.'
      }
    },
    {
      id: 'python-2',
      nivel: 'principiante',
      titulo: 'Archivos, logs y hashes con hashlib',
      minutos: 10,
      contenido: [
        { t: 'p', x: 'Buena parte del trabajo defensivo es leer texto: logs del sistema, exportaciones de un firewall, listas de indicadores. Python lo hace bien y sin cargar todo el archivo en memoria si lo recorrés línea por línea.' },
        { t: 'h', x: 'Abrir archivos con with' },
        { t: 'p', x: 'Usá siempre `with open(...)`: el archivo se cierra solo aunque el script falle a mitad de camino. Para logs conviene pasar `encoding="utf-8"` y `errors="replace"`, así una línea con caracteres raros no corta la lectura.' },
        { t: 'code', lang: 'python', x: 'fallidos = 0\nwith open("auth.log", encoding="utf-8", errors="replace") as f:\n    for linea in f:\n        if "Failed password" in linea:\n            fallidos += 1\nprint(f"Intentos fallidos de SSH: {fallidos}")' },
        { t: 'p', x: 'En Debian y Ubuntu, el servidor SSH registra los intentos de acceso en `/var/log/auth.log`, y cada contraseña rechazada deja una línea con el texto `Failed password for`. Copiá el archivo a tu carpeta de trabajo (necesitás permisos de administrador para leerlo) y trabajá sobre la copia.' },
        { t: 'h', x: 'Qué es un hash y para qué sirve' },
        { t: 'p', x: 'Una función de hash toma cualquier cantidad de datos y devuelve un resumen de tamaño fijo. Si cambia un solo byte del archivo, el hash cambia por completo. Por eso se usa para verificar que una descarga no fue alterada y para identificar muestras de malware sin tener que compartir el archivo. SHA-256 devuelve 64 caracteres hexadecimales. MD5 y SHA-1 todavía aparecen en reportes viejos, pero ya no sirven para garantizar integridad frente a alguien que quiera falsificarla, porque se conocen colisiones.' },
        { t: 'code', lang: 'python', x: 'import hashlib\n\ndef sha256_archivo(ruta):\n    h = hashlib.sha256()\n    with open(ruta, "rb") as f:\n        for bloque in iter(lambda: f.read(65536), b""):\n            h.update(bloque)\n    return h.hexdigest()\n\nprint(sha256_archivo("instalador.iso"))' },
        { t: 'p', x: 'El archivo se abre en modo `"rb"` (binario) y se lee en bloques de 64 KB, así podés calcular el hash de una imagen ISO de varios gigas sin llenar la memoria.' },
        { t: 'ejemplo', titulo: 'Verificar una descarga', x: 'Bajaste la ISO de una distribución Linux y la página oficial publica su SHA-256. Corrés el script, comparás los dos valores y, si coinciden, sabés que el archivo llegó entero y sin modificar. Si no coinciden, no lo instales: volvé a bajarlo desde el sitio oficial.' },
        { t: 'nota', x: 'Un hash no es cifrado: no se puede revertir para recuperar el archivo. Tampoco sirve solo para guardar contraseñas; para eso hay funciones lentas con sal, que vas a ver en la última lección.' }
      ],
      ejercicio: {
        tipo: 'respuesta',
        consigna: 'Escribí la línea que importa el módulo estándar de Python para calcular hashes como SHA-256.',
        respuestas: ['import hashlib', 'from hashlib import sha256', 'from hashlib import *'],
        pista: 'El módulo se llama igual que lo que hace, en inglés: hash + lib.',
        explicacion: 'Con `import hashlib` tenés acceso a `hashlib.sha256()`, `hashlib.md5()` y el resto de los algoritmos, sin instalar nada.'
      }
    },
    {
      id: 'python-3',
      nivel: 'intermedio',
      titulo: 'Expresiones regulares para IPs y sockets en localhost',
      minutos: 12,
      contenido: [
        { t: 'p', x: 'Contar líneas está bien, pero lo útil es saber **desde dónde** vienen los intentos fallidos. Para sacar las direcciones IP de un log usás expresiones regulares con el módulo `re`.' },
        { t: 'h', x: 'Un patrón para IPv4' },
        { t: 'p', x: 'El patrón `\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b` busca cuatro grupos de uno a tres dígitos separados por puntos. El `(?:...)` es un grupo que no captura, así `findall` devuelve la IP entera y no solo un pedazo. Como el patrón también acepta cosas como 999.1.1.1, después validás cada resultado con el módulo `ipaddress`.' },
        { t: 'code', lang: 'python', x: 'import re\nimport ipaddress\nfrom collections import Counter\n\npatron = re.compile(r"\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b")\ncontador = Counter()\n\nwith open("auth.log", encoding="utf-8", errors="replace") as f:\n    for linea in f:\n        if "Failed password" not in linea:\n            continue\n        for ip in patron.findall(linea):\n            try:\n                ipaddress.ip_address(ip)\n                contador[ip] += 1\n            except ValueError:\n                pass\n\nfor ip, veces in contador.most_common(5):\n    print(ip, veces)' },
        { t: 'p', x: 'La `r` delante del string del patrón indica un string crudo: Python no interpreta las barras invertidas y se las pasa tal cual al motor de expresiones regulares. `Counter.most_common(5)` te da las cinco IPs con más intentos, que son las candidatas a bloquear con el firewall o con una herramienta como fail2ban.' },
        { t: 'h', x: 'Sockets: qué son' },
        { t: 'p', x: 'Un socket es el punto de conexión entre dos programas por la red. Una conexión TCP se identifica por IP y puerto de origen y de destino. Cuando un programa escucha en un puerto, otro puede conectarse y completar el saludo de tres pasos de TCP (SYN, SYN-ACK, ACK). Herramientas como nmap automatizan esta idea a gran escala; acá la vas a ver en chico y contra tu propia máquina.' },
        { t: 'ejemplo', titulo: 'Probar un puerto propio', x: 'En una terminal levantá un servidor de prueba con `python3 -m http.server 8000 --bind 127.0.0.1`. En otra, corré el script de abajo. Si el servidor está andando, devuelve True; si lo cortás con Ctrl+C, devuelve False.' },
        { t: 'code', lang: 'python', x: 'import socket\n\ndef puerto_abierto(host, puerto):\n    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:\n        s.settimeout(1)\n        return s.connect_ex((host, puerto)) == 0\n\nprint(puerto_abierto("127.0.0.1", 8000))' },
        { t: 'p', x: '`connect_ex` devuelve 0 si la conexión se estableció y un código de error si no. `settimeout(1)` evita que el script quede colgado esperando.' },
        { t: 'nota', x: 'Probar puertos de equipos que no son tuyos sin autorización por escrito puede ser delito (en Argentina, la Ley 26.388 incorporó el acceso indebido a sistemas al Código Penal). Usá 127.0.0.1, tus máquinas virtuales o un laboratorio propio.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: 'En el patrón `(?:\\d{1,3}\\.){3}\\d{1,3}`, ¿para qué está el `?:` al principio del grupo?',
        opciones: [
          'Hace que el grupo sea opcional',
          'Crea un grupo que no captura, así findall devuelve la coincidencia completa',
          'Obliga a que haya exactamente tres dígitos',
          'Indica que el patrón distingue mayúsculas de minúsculas'
        ],
        correcta: 1,
        explicacion: 'Con un grupo normal, `findall` devolvería solo lo que capturó el grupo (el último octeto con su punto). El grupo no capturador `(?:...)` agrupa para aplicar `{3}` sin capturar, y `findall` devuelve la IP completa.'
      }
    },
    {
      id: 'python-4',
      nivel: 'avanzado',
      titulo: 'Consultar una API y manejar secretos bien',
      minutos: 13,
      contenido: [
        { t: 'p', x: 'Muchos scripts de seguridad consultan una API: un panel propio que devuelve el estado de tus servidores, un servicio interno de alertas. La biblioteca estándar trae `urllib.request`, que alcanza para pedidos simples. La biblioteca `requests` es más cómoda, pero hay que instalarla con `pip install requests`.' },
        { t: 'h', x: 'Un pedido con urllib' },
        { t: 'p', x: 'Para practicar sin depender de nadie, creá un archivo `estado.json` con `{"servicio": "web", "ok": true}` y servilo con `python3 -m http.server 8000 --bind 127.0.0.1` desde esa carpeta.' },
        { t: 'code', lang: 'python', x: 'import json\nimport urllib.request\n\nurl = "http://127.0.0.1:8000/estado.json"\npedido = urllib.request.Request(url, headers={"User-Agent": "curso-zh/1.0"})\n\nwith urllib.request.urlopen(pedido, timeout=5) as resp:\n    datos = json.load(resp)\n\nprint(datos["servicio"], "OK" if datos["ok"] else "CAÍDO")' },
        { t: 'p', x: 'Con `requests` sería `r = requests.get(url, timeout=5)`, después `r.raise_for_status()` para que falle si el servidor respondió con error, y `r.json()` para leer el cuerpo. Poné siempre un `timeout`; sin él, un servidor que no contesta deja tu script esperando para siempre.' },
        { t: 'h', x: 'No guardes contraseñas en el código' },
        { t: 'p', x: 'Un token escrito en el archivo termina en un repositorio, en una captura de pantalla o en la PC de otra persona. Leelo de una variable de entorno y cortá la ejecución si falta. Si usás un archivo `.env`, agregalo al `.gitignore`.' },
        { t: 'code', lang: 'python', x: 'import os\nimport secrets\n\ntoken = os.environ.get("MI_API_TOKEN")\nif not token:\n    raise SystemExit("Falta la variable de entorno MI_API_TOKEN")\n\nheaders = {"Authorization": f"Bearer {token}"}\n\nclave_temporal = secrets.token_urlsafe(16)\ncodigo = "".join(secrets.choice("0123456789") for _ in range(6))\n\nprint(secrets.compare_digest("abc123", "abc123"))' },
        { t: 'h', x: 'secrets en vez de random' },
        { t: 'p', x: 'El módulo `random` usa un generador pensado para simulaciones (Mersenne Twister): si alguien ve suficientes salidas, puede predecir las siguientes. Para tokens, códigos de verificación o claves temporales usá `secrets`, que toma la aleatoriedad del sistema operativo. `secrets.compare_digest` compara dos valores en tiempo constante y evita filtrar información por cuánto tarda la comparación.' },
        { t: 'h', x: 'Si tenés que guardar contraseñas de usuarios' },
        { t: 'p', x: 'Nunca en texto plano ni con un SHA-256 a secas. Usá una función lenta con sal, por ejemplo `hashlib.pbkdf2_hmac("sha256", clave.encode(), sal, 600000)` con `sal = os.urandom(16)`, y guardá la sal junto al resultado. La guía de almacenamiento de contraseñas de OWASP recomienda del orden de 600.000 iteraciones para PBKDF2 con SHA-256, y prefiere Argon2id cuando podés instalar una biblioteca que lo implemente.' },
        { t: 'nota', x: 'Si un token llegó a subirse a un repositorio, borrarlo del archivo no alcanza: queda en el historial. Revocalo en el servicio y generá uno nuevo.' }
      ],
      ejercicio: {
        tipo: 'ordenar',
        consigna: 'Ordená los pasos para que un script use un token de API sin escribirlo en el código.',
        items: [
          'Generar el token en el panel del servicio',
          'Guardarlo en una variable de entorno o en un .env incluido en .gitignore',
          'Leerlo en el script con os.environ.get y cortar si falta',
          'Mandarlo en el encabezado Authorization del pedido, con timeout'
        ],
        explicacion: 'El token nace en el servicio, vive fuera del código, el script lo lee al arrancar y recién ahí lo usa. Si falta, el script se detiene en vez de mandar pedidos sin autenticar.'
      }
    }
  ],
  quiz: [
    {
      p: '¿Por qué conviene abrir archivos con `with open(...)`?',
      o: ['Porque lee el archivo más rápido', 'Porque cierra el archivo solo, aunque el script falle', 'Porque cifra el contenido', 'Porque evita tener que indicar la ruta'],
      c: 1,
      e: 'El bloque `with` garantiza que el archivo se cierre al salir, haya error o no.'
    },
    {
      p: '¿Cuántos caracteres hexadecimales tiene un hash SHA-256?',
      o: ['32', '40', '128', '64'],
      c: 3,
      e: 'SHA-256 produce 256 bits, que son 32 bytes, o sea 64 caracteres hexadecimales. 32 corresponde a MD5 y 40 a SHA-1.'
    },
    {
      p: '¿Qué módulo usás para validar que un texto como 999.1.1.1 no es una IP válida?',
      o: ['ipaddress', 'socket', 'secrets', 'json'],
      c: 0,
      e: '`ipaddress.ip_address()` lanza ValueError si el texto no es una dirección válida, algo que el patrón de regex solo no detecta.'
    },
    {
      p: '¿Qué devuelve `connect_ex` cuando la conexión al puerto se establece?',
      o: ['True', 'El número de puerto', '0', 'La IP del servidor'],
      c: 2,
      e: 'A diferencia de `connect`, que lanza una excepción si falla, `connect_ex` devuelve 0 en caso de éxito y un código de error en caso contrario.'
    },
    {
      p: '¿Qué módulo de Python conviene usar para generar tokens de sesión y códigos de verificación?',
      o: ['random', 'secrets', 'time', 'string'],
      c: 1,
      e: '`secrets` usa la fuente de aleatoriedad criptográfica del sistema. `random` es predecible si alguien observa suficientes salidas.'
    },
    {
      p: 'Subiste por error un token a GitHub y lo borraste en el commit siguiente. ¿Qué tenés que hacer?',
      o: ['Nada, ya no está en el archivo', 'Renombrar el repositorio', 'Hacer el repositorio privado y listo', 'Revocar el token en el servicio y generar uno nuevo'],
      c: 3,
      e: 'El token sigue en el historial de Git y pudo haber sido copiado. Lo único seguro es revocarlo.'
    }
  ]
});

/* ------------------------------------------------------------------ */
/* Curso 7: OSINT y reconocimiento público                             */
/* ------------------------------------------------------------------ */
ZHC_CURSOS.push({
  id: 'osint',
  orden: 7,
  titulo: 'OSINT y reconocimiento público',
  resumen: 'Vas a saber qué información sobre una organización está a la vista en fuentes abiertas, cómo buscarla dentro de la ley y cómo reducir lo que vos mismo exponés.',
  color: 'azul',
  lecciones: [
    {
      id: 'osint-1',
      nivel: 'principiante',
      titulo: 'Qué es OSINT y dónde están los límites',
      minutos: 8,
      contenido: [
        { t: 'p', x: 'OSINT (Open Source Intelligence, inteligencia de fuentes abiertas) es obtener información útil a partir de datos públicos: buscadores, registros de dominios, certificados, documentos publicados, redes sociales, boletines oficiales. No hay que entrar a ningún sistema: se trabaja con lo que cualquiera puede ver.' },
        { t: 'p', x: 'En seguridad se usa para tres cosas principales: saber qué expone tu propia organización antes de que lo vea un atacante, preparar el reconocimiento de una prueba de penetración autorizada y entender cómo se arma una estafa dirigida (los atacantes de ingeniería social hacen OSINT antes de escribirte).' },
        { t: 'h', x: 'Reconocimiento pasivo y activo' },
        { t: 'lista', items: [
          '**Pasivo**: consultás fuentes de terceros sin tocar los sistemas del objetivo. Buscar en Google, leer registros WHOIS o certificados públicos.',
          '**Activo**: interactuás directamente con la infraestructura del objetivo, por ejemplo escaneando puertos. Eso ya requiere autorización por escrito del dueño.'
        ] },
        { t: 'h', x: 'El ciclo de trabajo' },
        { t: 'p', x: 'Un trabajo de OSINT ordenado sigue más o menos estos pasos: definir qué pregunta querés responder y con qué alcance, recolectar datos, depurarlos (sacar duplicados, verificar fechas), analizarlos cruzando fuentes y documentar el resultado con la fuente de cada dato. Lo que no podés citar, no lo pongas en el informe.' },
        { t: 'h', x: 'Ética y legalidad' },
        { t: 'p', x: 'Que algo sea público no significa que puedas hacer cualquier cosa con eso. Juntar el domicilio, el lugar de trabajo y las rutinas de una persona para exponerla (doxing) puede facilitar acoso y es dañino aunque cada dato por separado esté a la vista. En Argentina, la Ley 25.326 de Protección de Datos Personales regula cómo se recolectan y tratan datos de personas, y la Ley 26.388 tipifica delitos informáticos como el acceso indebido a sistemas.' },
        { t: 'ejemplo', titulo: 'Un alcance bien definido', x: 'La empresa ficticia Ejemplo S.A. te contrata para evaluar su exposición. El contrato dice: dominio ejemplo.com y sus subdominios, solo fuentes pasivas, sin contactar empleados. Con ese papel firmado sabés qué podés buscar y qué no. Si en el camino encontrás datos personales de un empleado, los reportás como hallazgo de exposición y no los difundís.' },
        { t: 'nota', x: 'En este curso todos los ejemplos usan nombres y dominios ficticios como ejemplo.com. Practicá sobre tu propio dominio, tus propias cuentas o un objetivo que te haya autorizado por escrito. Nunca investigues a personas reales por curiosidad.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: '¿Cuál de estas acciones es reconocimiento activo y por lo tanto necesita autorización del dueño del sistema?',
        opciones: [
          'Leer el registro WHOIS de ejemplo.com',
          'Buscar en Google documentos PDF publicados en ejemplo.com',
          'Escanear los puertos del servidor de ejemplo.com con nmap',
          'Revisar los certificados de ejemplo.com en registros de transparencia'
        ],
        correcta: 2,
        explicacion: 'Escanear puertos envía tráfico directo a los servidores del objetivo. Las otras tres opciones consultan fuentes de terceros sin tocar su infraestructura.'
      }
    },
    {
      id: 'osint-2',
      nivel: 'principiante',
      titulo: 'Buscadores y operadores avanzados',
      minutos: 9,
      contenido: [
        { t: 'p', x: 'Un buscador indexa muchísimo más de lo que la gente cree: documentos internos subidos por error, listados de directorios, páginas de prueba olvidadas. Los operadores de búsqueda te permiten filtrar ese volumen y encontrar justo lo que buscás.' },
        { t: 'h', x: 'Operadores básicos de Google' },
        { t: 'lista', items: [
          '`site:ejemplo.com` limita los resultados a ese dominio y sus subdominios.',
          '`filetype:pdf` (o `ext:pdf`) muestra solo archivos de ese tipo.',
          '`intitle:"index of"` busca páginas con ese texto en el título, típico de listados de directorios sin protección.',
          '`inurl:admin` busca la palabra en la dirección de la página.',
          '`"frase exacta"` entre comillas obliga a que aparezca tal cual.',
          '`-palabra` excluye resultados que la contengan.'
        ] },
        { t: 'p', x: 'Se combinan entre sí. Bing, DuckDuckGo y otros buscadores tienen operadores parecidos, aunque no idénticos, así que conviene probar en más de uno.' },
        { t: 'code', lang: 'text', x: 'site:ejemplo.com filetype:pdf\nsite:ejemplo.com filetype:xlsx "confidencial"\nsite:ejemplo.com -site:www.ejemplo.com\nsite:ejemplo.com intitle:"index of"' },
        { t: 'p', x: 'La tercera búsqueda muestra subdominios distintos de www, una forma rápida de descubrir sistemas como portales de prueba o paneles que nadie recordaba. La cuarta busca listados de carpetas expuestos.' },
        { t: 'ejemplo', titulo: 'Auditar tu propio dominio', x: 'Sos responsable del sitio de Ejemplo S.A. Buscás `site:ejemplo.com filetype:docx` y aparece una planilla de sueldos subida hace dos años a una carpeta pública. El hallazgo se corrige en tres pasos: sacar el archivo del servidor, pedir al buscador que lo quite del índice con su herramienta para propietarios de sitios, y revisar por qué esa carpeta era accesible.' },
        { t: 'h', x: 'Versiones viejas y cachés' },
        { t: 'p', x: 'Borrar un archivo del servidor no lo borra de todos lados. Los archivos web como la Wayback Machine de Internet Archive guardan copias de páginas a lo largo del tiempo. Para un análisis defensivo te sirve saber qué estuvo publicado; para tu organización, es un motivo más para no subir nada sensible a una carpeta pública, ni siquiera un rato.' },
        { t: 'nota', x: 'Existen colecciones públicas de búsquedas que revelan configuraciones expuestas (la más conocida es la Google Hacking Database). Usalas para revisar tus propios sitios. Abrir y descargar lo que encuentres en sitios ajenos, aunque esté expuesto por error, puede meterte en problemas legales.' }
      ],
      ejercicio: {
        tipo: 'respuesta',
        consigna: 'Escribí la búsqueda que muestra solo archivos PDF dentro del dominio ejemplo.com.',
        respuestas: [
          'site:ejemplo.com filetype:pdf',
          'filetype:pdf site:ejemplo.com',
          'site:ejemplo.com ext:pdf',
          'ext:pdf site:ejemplo.com'
        ],
        pista: 'Combiná el operador que limita el dominio con el que limita el tipo de archivo.',
        explicacion: '`site:` acota el dominio y `filetype:` (o `ext:`) acota el formato. El orden de los operadores no cambia el resultado.'
      }
    },
    {
      id: 'osint-3',
      nivel: 'intermedio',
      titulo: 'WHOIS, DNS y registros de transparencia de certificados',
      minutos: 12,
      contenido: [
        { t: 'p', x: 'Detrás de cada dominio hay registros públicos que cuentan bastante: quién lo registró y cuándo, qué servidores de correo usa, qué proveedor de nube lo aloja y qué subdominios tienen certificado. Todo se consulta sin tocar los servidores del dueño.' },
        { t: 'h', x: 'WHOIS y RDAP' },
        { t: 'p', x: 'WHOIS es el protocolo histórico para consultar datos de registro de un dominio: registrante, registrador, fechas de alta y vencimiento, servidores de nombres. RDAP es su reemplazo moderno y devuelve lo mismo en JSON. Desde la entrada en vigor del RGPD europeo en 2018, muchos registradores ocultan los datos personales del titular, así que lo más útil suele ser el registrador, las fechas y los servidores de nombres. Los dominios .ar se consultan en NIC Argentina.' },
        { t: 'code', lang: 'bash', x: 'whois ejemplo.com\ndig ejemplo.com A +short\ndig ejemplo.com MX +short\ndig ejemplo.com TXT +short\ndig _dmarc.ejemplo.com TXT +short\ndig ejemplo.com NS +short' },
        { t: 'h', x: 'Qué dice cada registro DNS' },
        { t: 'lista', items: [
          '**A** y **AAAA**: la dirección IPv4 e IPv6 del dominio.',
          '**MX**: los servidores de correo. Si apuntan a un proveedor conocido, sabés qué servicio de mail usa la empresa.',
          '**TXT**: texto libre. Ahí aparecen SPF (qué servidores pueden mandar mail en nombre del dominio) y verificaciones de servicios de terceros.',
          '**_dmarc**: la política DMARC, que le dice a quien recibe correo qué hacer con los mensajes que fallan SPF o DKIM.',
          '**NS**: los servidores de nombres que tienen autoridad sobre la zona.',
          '**CNAME**: un alias que apunta a otro nombre, común en subdominios alojados en plataformas externas.'
        ] },
        { t: 'ejemplo', titulo: 'Leer los resultados', x: 'Supongamos que `dig ejemplo.com MX +short` devuelve servidores de un proveedor de correo en la nube y `dig _dmarc.ejemplo.com TXT +short` no devuelve nada. Conclusión defensiva: el dominio no tiene DMARC, así que es más fácil mandar correos que se hagan pasar por ejemplo.com. Es un hallazgo concreto para el informe, con su recomendación: publicar un registro DMARC, primero con `p=none` para monitorear y después con `p=quarantine` o `p=reject`.' },
        { t: 'h', x: 'Certificate Transparency' },
        { t: 'p', x: 'Desde hace años, las autoridades de certificación publican cada certificado TLS que emiten en registros públicos de solo agregado (Certificate Transparency, definido en el RFC 6962). Los navegadores principales exigen esa publicación para confiar en un certificado. Como cada certificado lista los nombres que cubre, buscar un dominio en esos registros revela subdominios, incluidos los de prueba o internos que alguien publicó con certificado propio. Hay buscadores públicos que indexan esos registros (crt.sh es el más conocido) y herramientas de línea de comandos que los consultan.' },
        { t: 'nota', x: 'Para tu propia organización, revisar Certificate Transparency también sirve como alarma: si aparece un certificado para tu dominio que nadie de tu equipo pidió, puede ser un intento de suplantación o un sistema que alguien levantó sin avisar.' }
      ],
      ejercicio: {
        tipo: 'respuesta',
        consigna: 'Escribí el comando `dig` que muestra solo los servidores de correo del dominio ejemplo.com, en forma corta.',
        respuestas: [
          'dig ejemplo.com mx +short',
          'dig mx ejemplo.com +short',
          'dig +short ejemplo.com mx',
          'dig +short mx ejemplo.com'
        ],
        pista: 'El tipo de registro de correo tiene dos letras, y la opción para salida breve empieza con +.',
        explicacion: 'El registro MX indica los servidores de correo. `+short` quita el resto de la respuesta y deja solo los valores.'
      }
    },
    {
      id: 'osint-4',
      nivel: 'avanzado',
      titulo: 'Metadatos, redes sociales y cómo protegerte',
      minutos: 13,
      contenido: [
        { t: 'p', x: 'Los archivos cargan información que no se ve a simple vista. Una foto puede guardar la ubicación GPS y el modelo del celular; un documento de Office, el nombre de usuario de quien lo creó y la empresa configurada en su licencia; un PDF, el programa que lo generó. Juntando los metadatos de muchos documentos públicos de una organización se pueden sacar nombres de usuario internos, versiones de software y formatos de cuentas.' },
        { t: 'h', x: 'Leer y limpiar metadatos con exiftool' },
        { t: 'p', x: 'ExifTool es una herramienta libre que lee y escribe metadatos de cientos de formatos. FOCA hace algo parecido a gran escala para documentos de un dominio.' },
        { t: 'code', lang: 'bash', x: 'exiftool foto.jpg\nexiftool -gps:all foto.jpg\nexiftool -Author -Company informe.docx\nexiftool -all= foto.jpg' },
        { t: 'p', x: 'El último comando borra todos los metadatos que puede y guarda una copia del original con el sufijo `_original`. Revisá el resultado con `exiftool foto.jpg` antes de publicar y borrá la copia si no la necesitás.' },
        { t: 'ejemplo', titulo: 'Un informe que dice de más', x: 'Ejemplo S.A. publica un PDF con su memoria anual. Con exiftool aparece `Author: jperez` y el nombre de una versión vieja de un procesador de texto. Para un atacante, eso sugiere el formato de usuarios internos (inicial más apellido) y una pista para un correo de phishing dirigido. La corrección: limpiar metadatos en el proceso de publicación, no a mano y de vez en cuando.' },
        { t: 'h', x: 'Redes sociales' },
        { t: 'p', x: 'Las redes muestran organigramas sin que nadie los publique: quién trabaja en qué área, quién entró hace poco, qué tecnologías piden los avisos de empleo, fotos de credenciales o de pantallas en la oficina. Un mismo nombre de usuario repetido en varias plataformas permite unir perfiles. Ese cruce es justamente lo que hace un estafador antes de llamarte haciéndose pasar por alguien de tu empresa.' },
        { t: 'h', x: 'Cómo protegerte' },
        { t: 'lista', items: [
          'Desactivá la ubicación en la cámara del celular o borrá metadatos antes de compartir fotos.',
          'Revisá la privacidad de tus perfiles: quién ve tu lista de contactos, tu trabajo y tus fotos.',
          'Usá nombres de usuario distintos en cuentas personales y profesionales si no querés que se crucen.',
          'Buscá tu nombre y tus usuarios entre comillas de vez en cuando para ver qué aparece.',
          'En dominios propios, activá la privacidad de WHOIS si tu registrador la ofrece.',
          'No publiques fotos de credenciales, tarjetas, pasajes ni pantallas con datos.'
        ] },
        { t: 'nota', x: 'Juntar información de personas reales para exponerlas o intimidarlas es dañino y puede ser delito. En una auditoría autorizada, los datos personales que encuentres se informan como exposición y se tratan con el mismo cuidado que cualquier dato sensible.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: '¿Qué hace `exiftool -all= foto.jpg`?',
        opciones: [
          'Muestra todos los metadatos de la foto',
          'Borra los metadatos que puede y guarda una copia del original con el sufijo _original',
          'Agrega la ubicación GPS actual a la foto',
          'Convierte la foto a formato PNG'
        ],
        correcta: 1,
        explicacion: 'Asignar vacío a `-all` elimina los metadatos escribibles. Por defecto, exiftool conserva el archivo original renombrado con `_original`.'
      }
    }
  ],
  quiz: [
    {
      p: '¿Qué diferencia al reconocimiento pasivo del activo?',
      o: ['El pasivo es ilegal y el activo no', 'El activo interactúa con los sistemas del objetivo; el pasivo usa fuentes de terceros', 'El pasivo usa herramientas pagas', 'No hay diferencia'],
      c: 1,
      e: 'En el pasivo no se envía tráfico a la infraestructura del objetivo. El activo sí, y por eso requiere autorización.'
    },
    {
      p: '¿Qué búsqueda muestra subdominios de ejemplo.com distintos de www?',
      o: ['site:www.ejemplo.com', 'inurl:ejemplo.com', 'site:ejemplo.com -site:www.ejemplo.com', 'filetype:ejemplo.com'],
      c: 2,
      e: 'Primero se incluyen todos los resultados del dominio y después se excluyen los de www.'
    },
    {
      p: '¿Qué registro DNS indica los servidores de correo de un dominio?',
      o: ['MX', 'NS', 'CNAME', 'AAAA'],
      c: 0,
      e: 'MX (mail exchanger) lista los servidores que reciben correo para el dominio.'
    },
    {
      p: 'Un dominio no tiene registro en `_dmarc`. ¿Qué implica?',
      o: ['Que no puede recibir correo', 'Que su sitio web no tiene HTTPS', 'Que el dominio está por vencer', 'Que es más fácil enviar correos falsos que se hagan pasar por ese dominio'],
      c: 3,
      e: 'Sin DMARC, los receptores no tienen una política del dueño sobre qué hacer con correos que fallan SPF o DKIM.'
    },
    {
      p: '¿Por qué los registros de Certificate Transparency revelan subdominios?',
      o: ['Porque guardan las contraseñas del servidor', 'Porque cada certificado publicado lista los nombres que cubre', 'Porque copian el contenido de cada sitio', 'Porque escanean los puertos del dominio'],
      c: 1,
      e: 'Las autoridades de certificación publican cada certificado emitido, y cada uno incluye los nombres de dominio para los que vale.'
    },
    {
      p: '¿Qué medida reduce lo que filtran las fotos que publicás?',
      o: ['Subirlas en mayor resolución', 'Ponerles marca de agua', 'Borrar sus metadatos o desactivar la ubicación en la cámara', 'Cambiarles el nombre de archivo'],
      c: 2,
      e: 'La ubicación GPS y el modelo del dispositivo viajan en los metadatos EXIF, no en el nombre ni en la imagen visible.'
    }
  ]
});

/* ------------------------------------------------------------------ */
/* Curso 8: Protección de cuentas                                      */
/* ------------------------------------------------------------------ */
ZHC_CURSOS.push({
  id: 'cuentas',
  orden: 8,
  titulo: 'Protección de cuentas',
  resumen: 'Vas a armar contraseñas que aguantan, elegir el segundo factor adecuado, detectar accesos raros y entender cómo funciona por dentro un código TOTP.',
  color: 'violeta',
  lecciones: [
    {
      id: 'cuentas-1',
      nivel: 'principiante',
      titulo: 'Contraseñas largas, frases y gestores',
      minutos: 8,
      contenido: [
        { t: 'p', x: 'La mayoría de las cuentas robadas no caen por un ataque sofisticado sino porque la contraseña era corta, predecible o se usaba en otros sitios. Lo que más pesa en la resistencia de una contraseña es su longitud y que sea única.' },
        { t: 'h', x: 'Por qué la longitud gana' },
        { t: 'p', x: 'Cada carácter que agregás multiplica la cantidad de combinaciones posibles. Una contraseña de 8 caracteres con símbolos raros como `P@ssw0rd` es débil porque sigue un patrón que las herramientas de cracking (John the Ripper, hashcat) prueban primero: palabra común, mayúscula al principio, letras cambiadas por números. Una frase larga de palabras al azar es más fácil de recordar y mucho más difícil de adivinar.' },
        { t: 'h', x: 'Frases de contraseña' },
        { t: 'p', x: 'El método Diceware elige palabras tirando dados sobre una lista de 7776 palabras (6 elevado a 5). Cada palabra aporta unos 12,9 bits de entropía, así que seis palabras suman unos 77 bits. La clave es que las palabras salgan **al azar**, no de una frase célebre ni de una letra de canción.' },
        { t: 'ejemplo', titulo: 'Una frase razonable', x: 'Algo como `tornillo-mate-piano-nube-dorado-lunes` es largo, fácil de tipear en el celular y no tiene relación con vos. En cambio `RiverCampeon1986!` combina un club, un año y un símbolo al final: justo lo que un atacante prueba al armar listas a partir de tus redes sociales.' },
        { t: 'h', x: 'Gestores de contraseñas' },
        { t: 'p', x: 'Nadie recuerda cien contraseñas únicas. Un gestor (Bitwarden, KeePassXC, 1Password, el que trae tu navegador o tu sistema) las genera al azar, las guarda cifradas y las completa solo en el sitio correcto. Ese último punto también protege contra phishing: si el gestor no ofrece completar la clave, quizá no estás en el sitio que creés.' },
        { t: 'lista', items: [
          'Usá una frase larga y única como contraseña maestra, y activá el segundo factor en el gestor.',
          'Dejá que el gestor genere contraseñas de 16 caracteres o más para cada sitio.',
          'Guardá los códigos de recuperación del gestor en papel, en un lugar seguro.',
          'Empezá por las cuentas que importan: correo, banco, redes y el propio gestor.'
        ] },
        { t: 'nota', x: 'Las guías actuales, como la NIST SP 800-63B, recomiendan permitir contraseñas largas (al menos 64 caracteres), compararlas contra listas de contraseñas filtradas y no obligar a cambiarlas periódicamente sin motivo. Cambiala cuando haya sospecha de filtración.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: '¿Cuál de estas contraseñas es la más resistente?',
        opciones: ['P@ssw0rd2024!', 'Boca1905#', 'tornillo-mate-piano-nube-dorado-lunes', 'Qwerty123456'],
        correcta: 2,
        explicacion: 'Es la más larga y sus palabras no tienen relación entre sí ni con la persona. Las otras siguen patrones que las herramientas de cracking prueban primero: palabras comunes, equipos, años, teclados.'
      }
    },
    {
      id: 'cuentas-2',
      nivel: 'principiante',
      titulo: 'Segundo factor: SMS, TOTP, llaves FIDO2 y passkeys',
      minutos: 10,
      contenido: [
        { t: 'p', x: 'La verificación en dos pasos (2FA) pide algo más que la contraseña. Se habla de factores: algo que sabés (contraseña, PIN), algo que tenés (celular, llave física) y algo que sos (huella, cara). Si te roban la contraseña, sin el segundo factor no entran. No todos los segundos factores protegen igual.' },
        { t: 'h', x: 'Código por SMS' },
        { t: 'p', x: 'Es mejor que nada, pero es el más débil. Un atacante puede convencer a la compañía telefónica de pasar tu número a un chip suyo (SIM swapping) y recibir tus códigos. Además, si te engañan para que dictes el código, lo usan en el momento.' },
        { t: 'h', x: 'Aplicaciones TOTP' },
        { t: 'p', x: 'Apps como Google Authenticator, Microsoft Authenticator o Aegis generan un código de 6 dígitos que cambia cada 30 segundos, calculado en tu celular a partir de un secreto que compartiste una sola vez al escanear un QR. No depende de la red telefónica, así que el SIM swapping no lo afecta. Sigue siendo vulnerable a una página de phishing que te pida el código y lo reenvíe al sitio real en el momento.' },
        { t: 'h', x: 'Llaves FIDO2 y passkeys' },
        { t: 'p', x: 'Las llaves de seguridad físicas (como las YubiKey) y las passkeys usan los estándares FIDO2: WebAuthn, del W3C, y CTAP, de la FIDO Alliance. En lugar de un código, el dispositivo firma un desafío con una clave privada que nunca sale de él, y esa firma queda atada al dominio real del sitio. Una página falsa con otro dominio no puede obtener una firma válida. Por eso se las llama resistentes al phishing. Una passkey es esa misma credencial guardada en tu celular, tu computadora o tu gestor, desbloqueada con huella, cara o PIN.' },
        { t: 'ejemplo', titulo: 'Qué elegir para tu correo', x: 'Para la cuenta de correo, que sirve para recuperar todas las demás, activá una passkey o una llave física si el proveedor lo permite, y una app TOTP como respaldo. Dejá el SMS solo si no hay otra opción y sacalo cuando agregues algo mejor.' },
        { t: 'h', x: 'Recuperación de cuenta' },
        { t: 'p', x: 'El segundo factor protege la puerta principal, pero muchos robos entran por la de servicio: el proceso de recuperación. Revisá qué correo y qué teléfono alternativos tiene cada cuenta y que sigan siendo tuyos.' },
        { t: 'lista', items: [
          'Al activar 2FA, descargá los códigos de respaldo y guardalos fuera del celular.',
          'Registrá dos métodos fuertes (por ejemplo, dos llaves o una passkey y una app TOTP).',
          'Si cambiás de celular, pasá las cuentas TOTP antes de borrar el viejo.'
        ] },
        { t: 'nota', x: 'Ningún banco, red social ni soporte técnico legítimo te va a pedir el código de verificación. Si alguien te lo pide, es una estafa, aunque diga que es para protegerte.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: '¿Qué tipo de segundo factor resiste una página de phishing que copia exactamente el diseño del sitio real?',
        opciones: ['Código por SMS', 'Código de una app TOTP', 'Pregunta de seguridad', 'Llave FIDO2 o passkey'],
        correcta: 3,
        explicacion: 'La firma de una credencial FIDO2 queda atada al dominio real. Un sitio falso con otro dominio no obtiene una firma válida, aunque se vea idéntico. Los códigos SMS y TOTP, en cambio, se pueden tipear en la página falsa y reenviarse.'
      }
    },
    {
      id: 'cuentas-3',
      nivel: 'intermedio',
      titulo: 'Filtraciones, relleno de credenciales y sesiones activas',
      minutos: 11,
      contenido: [
        { t: 'p', x: 'Para entender por qué no hay que reutilizar contraseñas, conviene saber cómo llegan a manos de atacantes. Hay tres caminos principales.' },
        { t: 'lista', items: [
          '**Brechas de bases de datos**: un sitio es vulnerado y se publican sus tablas de usuarios. Si las contraseñas estaban en texto plano o con un hash rápido sin sal, se recuperan en masa con hashcat o John the Ripper.',
          '**Phishing**: la víctima escribe la contraseña en una página falsa.',
          '**Infostealers**: malware que, una vez instalado (por ejemplo con un programa pirata o una extensión falsa), roba contraseñas guardadas, cookies de sesión y datos del navegador.'
        ] },
        { t: 'h', x: 'Relleno de credenciales' },
        { t: 'p', x: 'Con millones de pares usuario y contraseña filtrados, los atacantes los prueban de forma automatizada en otros servicios. Se llama relleno de credenciales (credential stuffing). Si usaste la misma clave en un foro vulnerado y en tu correo, el atacante entra al correo sin adivinar nada. Por eso una contraseña única por sitio corta el ataque de raíz, y el 2FA lo frena aunque la clave coincida.' },
        { t: 'h', x: 'Saber si una contraseña ya se filtró, sin mandarla' },
        { t: 'p', x: 'El servicio Pwned Passwords de Have I Been Pwned usa un modelo llamado k-anonimato. Calculás el SHA-1 de la contraseña en tu máquina y mandás solo los primeros 5 caracteres. El servicio devuelve todos los sufijos filtrados que empiezan así y vos buscás el tuyo localmente. La contraseña nunca sale de tu equipo, ni siquiera su hash completo. Muchos gestores hacen esta comprobación por vos.' },
        { t: 'code', lang: 'python', x: 'import hashlib\n\nclave = "una-clave-de-prueba"\nh = hashlib.sha1(clave.encode("utf-8")).hexdigest().upper()\nprefijo, sufijo = h[:5], h[5:]\n\nprint("Se envía solo:", prefijo)\nprint("Se busca en la respuesta:", sufijo)' },
        { t: 'h', x: 'Revisar sesiones activas' },
        { t: 'p', x: 'Cambiar la contraseña no siempre echa a quien ya entró: si robó una cookie de sesión, puede seguir conectado. Por eso, después de una sospecha, buscá en cada servicio la sección de dispositivos o sesiones y cerrá todo lo que no reconozcas.' },
        { t: 'ejemplo', titulo: 'Una revisión de cinco minutos', x: 'En tu cuenta de Google, la sección de seguridad lista tus dispositivos con sesión iniciada. En WhatsApp, Dispositivos vinculados muestra cada WhatsApp Web o computadora conectada. En Instagram y Facebook, el Centro de cuentas tiene la actividad de inicio de sesión. Si ves un navegador en otra ciudad que no es tuyo, cerrá esa sesión, cambiá la contraseña y revisá el 2FA.' },
        { t: 'h', x: 'Alertas de inicio de sesión' },
        { t: 'p', x: 'Activá los avisos por correo o en la app cuando se entra desde un dispositivo nuevo. Son tu detector temprano. Eso sí: verificá la alerta entrando vos al servicio, nunca desde el enlace del mail, porque los atacantes también mandan alertas falsas.' },
        { t: 'nota', x: 'Si tu equipo pudo tener un infostealer, cambiar las claves desde ese mismo equipo no alcanza. Primero limpialo o usá otro dispositivo de confianza.' }
      ],
      ejercicio: {
        tipo: 'respuesta',
        consigna: 'En el modelo de k-anonimato de Pwned Passwords, ¿cuántos caracteres del hash SHA-1 se envían al servicio? Respondé con el número.',
        respuestas: ['5', 'cinco', '5 caracteres', 'cinco caracteres'],
        pista: 'Mirá cómo se corta la variable `prefijo` en el código.',
        explicacion: 'Se envían solo los primeros 5 caracteres hexadecimales. El servicio responde con todos los sufijos que comparten ese prefijo y la comparación final se hace en tu equipo.'
      }
    },
    {
      id: 'cuentas-4',
      nivel: 'avanzado',
      titulo: 'Cómo funciona TOTP por dentro',
      minutos: 14,
      contenido: [
        { t: 'p', x: 'Un código TOTP parece magia: el celular y el servidor coinciden sin hablarse. En realidad es una cuenta que los dos hacen por separado con los mismos datos de entrada. Está definido en el RFC 6238 y se apoya en HOTP, del RFC 4226.' },
        { t: 'h', x: 'Los ingredientes' },
        { t: 'lista', items: [
          '**Un secreto compartido**: bytes aleatorios que genera el servidor al activar el 2FA. Se te muestra en Base32 dentro del QR, en una dirección que empieza con `otpauth://totp/`.',
          '**El tiempo**: los segundos transcurridos desde el 1 de enero de 1970 (tiempo Unix), divididos por un paso de 30 segundos y redondeados hacia abajo. Ese número es el contador.',
          '**HMAC**: un código de autenticación que mezcla el secreto con el contador. Por defecto se usa HMAC-SHA1.'
        ] },
        { t: 'h', x: 'El cálculo paso a paso' },
        { t: 'p', x: 'Se arma el contador como un entero de 8 bytes, se calcula HMAC-SHA1 con el secreto y da 20 bytes. Después viene el truncado dinámico: los 4 bits más bajos del último byte indican una posición; se toman 4 bytes desde ahí, se descarta el bit más alto y el número resultante se reduce módulo 10 elevado a la cantidad de dígitos.' },
        { t: 'code', lang: 'python', x: 'import base64, hashlib, hmac, struct, time\n\ndef totp(secreto_b32, paso=30, digitos=6, t=None):\n    clave = base64.b32decode(secreto_b32.upper())\n    if t is None:\n        t = time.time()\n    contador = int(t // paso)\n    mensaje = struct.pack(">Q", contador)\n    h = hmac.new(clave, mensaje, hashlib.sha1).digest()\n    offset = h[-1] & 0x0F\n    numero = struct.unpack(">I", h[offset:offset + 4])[0] & 0x7FFFFFFF\n    return str(numero % 10 ** digitos).zfill(digitos)\n\nsecreto = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"\nprint(totp(secreto, digitos=8, t=59))' },
        { t: 'ejemplo', titulo: 'Comprobar con el vector oficial', x: 'El RFC 6238 publica valores de prueba. El secreto es el texto `12345678901234567890`, que en Base32 queda `GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ`. Para el segundo 59 y 8 dígitos, el resultado esperado es `94287082`. Si tu implementación da eso, está bien hecha. Con 6 dígitos, el mismo cálculo da `287082`.' },
        { t: 'h', x: 'Lo que esto explica' },
        { t: 'p', x: 'Como el código depende de la hora, un celular con el reloj desfasado genera códigos que el servidor rechaza; por eso los servidores suelen aceptar también el intervalo anterior y el siguiente. Como depende del secreto, quien vea el QR o el texto Base32 puede generar tus códigos para siempre: tratá esa pantalla como una contraseña. Y como el código vale unos segundos para cualquier sitio, una página de phishing que te lo pida lo puede reenviar enseguida al sitio real. Las credenciales FIDO2 resuelven eso atando la firma al dominio.' },
        { t: 'nota', x: 'Este código es para entender el algoritmo y probar contra los vectores del RFC. Para proteger cuentas reales usá una app de autenticación conocida, y del lado servidor una biblioteca mantenida que además controle reintentos y que cada código se use una sola vez.' }
      ],
      ejercicio: {
        tipo: 'respuesta',
        consigna: 'Con la configuración por defecto de TOTP, ¿cada cuántos segundos cambia el código? Respondé con el número.',
        respuestas: ['30', '30 segundos', 'treinta', 'treinta segundos', '30s'],
        pista: 'Fijate el valor por defecto del parámetro `paso` en la función.',
        explicacion: 'El RFC 6238 recomienda un paso de 30 segundos. El contador es el tiempo Unix dividido por 30 y redondeado hacia abajo, así que el código cambia cada 30 segundos.'
      }
    }
  ],
  quiz: [
    {
      p: '¿Qué aporta más a la resistencia de una contraseña?',
      o: ['Cambiar una letra por un número', 'Que sea larga y única para ese sitio', 'Agregar un signo de exclamación al final', 'Cambiarla todos los meses'],
      c: 1,
      e: 'La longitud multiplica las combinaciones y la unicidad evita el relleno de credenciales. Las sustituciones típicas están en todas las listas de ataque.'
    },
    {
      p: '¿Por qué el código por SMS es el segundo factor más débil?',
      o: ['Porque tiene pocas letras', 'Porque se puede robar con SIM swapping o dictándolo a un estafador', 'Porque solo funciona con WiFi', 'Porque los SMS no están cifrados en el celular'],
      c: 1,
      e: 'Si un atacante logra que la compañía pase tu número a su chip, recibe tus códigos. Y como cualquier código, se puede obtener por engaño.'
    },
    {
      p: '¿Qué es el relleno de credenciales?',
      o: ['Probar automáticamente usuarios y contraseñas filtrados en otros servicios', 'Completar formularios con datos falsos', 'Rellenar la contraseña con espacios', 'Usar el autocompletado del navegador'],
      c: 0,
      e: 'Aprovecha la reutilización: lo que se filtró en un sitio se prueba en muchos otros.'
    },
    {
      p: 'Sospechás que alguien entró a tu cuenta. Además de cambiar la contraseña, ¿qué tenés que hacer?',
      o: ['Borrar el historial del navegador', 'Desinstalar la app y no usarla más', 'Esperar a ver si pasa algo raro', 'Cerrar las sesiones activas que no reconozcas y revisar el 2FA'],
      c: 3,
      e: 'Una cookie de sesión robada puede seguir funcionando después del cambio de contraseña. Cerrar sesiones y revisar el segundo factor corta ese acceso.'
    },
    {
      p: '¿Qué estándares forman FIDO2?',
      o: ['TOTP y HOTP', 'OAuth y OpenID Connect', 'WebAuthn y CTAP', 'SPF y DKIM'],
      c: 2,
      e: 'WebAuthn (W3C) es la API del navegador y CTAP (FIDO Alliance) es el protocolo para hablar con el autenticador.'
    },
    {
      p: 'En TOTP, ¿qué datos usan el celular y el servidor para llegar al mismo código?',
      o: ['El número de teléfono y la fecha', 'La contraseña del usuario y su IP', 'El modelo del celular y el nombre de la app', 'Un secreto compartido y el tiempo actual dividido en intervalos'],
      c: 3,
      e: 'Los dos calculan HMAC del contador de tiempo con el mismo secreto. No necesitan comunicarse en el momento.'
    }
  ]
});

/* ------------------------------------------------------------------ */
/* Curso 9: Ingeniería social y prevención de estafas                  */
/* ------------------------------------------------------------------ */
ZHC_CURSOS.push({
  id: 'ingenieria-social',
  orden: 9,
  titulo: 'Ingeniería social y prevención de estafas',
  resumen: 'Vas a reconocer los trucos de phishing, smishing y vishing, las estafas que más circulan en Argentina, y vas a saber cómo verificar y qué hacer si ya caíste.',
  color: 'azul',
  lecciones: [
    {
      id: 'ingenieria-social-1',
      nivel: 'principiante',
      titulo: 'Phishing, smishing y vishing: cómo te manipulan',
      minutos: 8,
      contenido: [
        { t: 'p', x: 'La ingeniería social ataca a la persona en lugar del sistema. Es más barato convencer a alguien de que entregue su clave que romper el cifrado que la protege. Por eso sigue siendo la puerta de entrada de la mayoría de los fraudes, tanto a particulares como a empresas.' },
        { t: 'h', x: 'Los tres canales más comunes' },
        { t: 'lista', items: [
          '**Phishing**: correos falsos que imitan a un banco, una tienda o un servicio para que hagas clic, descargues algo o ingreses datos.',
          '**Smishing**: lo mismo por SMS o mensajería. Un aviso de paquete retenido, de multa impaga o de premio con un enlace.',
          '**Vishing**: por llamada de voz. Alguien se presenta como empleado del banco, de la obra social o de soporte técnico.'
        ] },
        { t: 'h', x: 'Los botones que aprietan' },
        { t: 'p', x: 'Casi todas las estafas usan alguno de estos mecanismos psicológicos, que el psicólogo Robert Cialdini describió como principios de persuasión:' },
        { t: 'lista', items: [
          '**Autoridad**: parece venir del banco, de la AFIP, de la policía o de tu jefe.',
          '**Urgencia y escasez**: tenés diez minutos o perdés la cuenta, el premio o la oferta.',
          '**Miedo**: una compra que no hiciste, una deuda, un familiar en problemas.',
          '**Reciprocidad y simpatía**: te ayudan primero, son amables, te hacen sentir en confianza.',
          '**Prueba social**: muchos ya lo hicieron, mirá los comentarios.'
        ] },
        { t: 'ejemplo', titulo: 'Desarmar un SMS', x: 'Llega: Su envío no pudo ser entregado. Abone el reenvío de 350 pesos antes de las 18 h en el siguiente enlace. Hay urgencia (antes de las 18 h), un monto chico para que no lo pienses, un remitente que no identifica qué empresa ni qué paquete y un enlace. Si esperás un envío, entrá vos a la app o al sitio oficial del correo y buscá el número de seguimiento.' },
        { t: 'h', x: 'Señales de alerta' },
        { t: 'lista', items: [
          'Te piden códigos, claves, el token o los datos de la tarjeta.',
          'Te apuran o te piden que no le cuentes a nadie.',
          'El remitente o el dominio tienen una letra cambiada o terminan distinto.',
          'Te llevan a otro canal: de Mercado Libre a WhatsApp, del banco a un cajero.',
          'El mensaje no tiene tu nombre o lo tiene mal escrito.'
        ] },
        { t: 'nota', x: 'Que un mensaje tenga tu nombre, tus últimos dígitos de tarjeta o el logo correcto no lo hace legítimo. Esos datos se consiguen en filtraciones o con OSINT.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: 'Te llaman diciendo que son del área de seguridad de tu banco y que hay un consumo sospechoso que tenés que anular ya. ¿Cómo se llama este tipo de ataque?',
        opciones: ['Phishing', 'Smishing', 'Vishing', 'Relleno de credenciales'],
        correcta: 2,
        explicacion: 'Vishing es la ingeniería social por llamada de voz. Usa autoridad (el banco) y urgencia (anularlo ya).'
      }
    },
    {
      id: 'ingenieria-social-2',
      nivel: 'principiante',
      titulo: 'Las estafas que más circulan en Argentina',
      minutos: 11,
      contenido: [
        { t: 'p', x: 'Las técnicas son universales, pero cada país tiene sus versiones. Estas son las que más se repiten acá, con la señal que las delata.' },
        { t: 'h', x: 'Falso soporte bancario' },
        { t: 'p', x: 'Te contactan por teléfono, WhatsApp o redes sociales (muchas veces después de que te quejaste en público con tu banco) con una cuenta que usa el logo y un nombre parecido al oficial. Te dicen que hay un problema y te guían para resolverlo: ir al cajero a generar una clave, aceptar un préstamo preaprobado, dictar el token o transferir a una cuenta segura. **Señal**: ningún banco te pide claves ni te hace operar en el cajero o el homebanking para protegerte. Cortá y llamá vos al número que figura en el dorso de tu tarjeta.' },
        { t: 'h', x: 'El cuento del tío por WhatsApp' },
        { t: 'p', x: 'Llega un mensaje de un número desconocido: Hola ma, cambié de número, agendame este. Al rato aparece una urgencia: tengo que pagar algo y la app no me anda, ¿me transferís y te lo devuelvo mañana? A veces usan la foto de perfil real de tu familiar, sacada de sus redes. **Señal**: número nuevo más pedido de plata. Llamá al número viejo o hacé una pregunta que solo esa persona sepa.' },
        { t: 'h', x: 'Robo de WhatsApp con el código de 6 dígitos' },
        { t: 'p', x: 'El atacante intenta registrar tu número en su teléfono, WhatsApp te manda por SMS un código de 6 dígitos, y él te escribe o te llama con una excusa (un premio, un turno, la confirmación de una venta) para que se lo pases. Con ese código se queda con tu cuenta y le pide plata a todos tus contactos haciéndose pasar por vos. **Señal**: cualquiera que te pida ese código. Activá la verificación en dos pasos de WhatsApp (un PIN de 6 dígitos que elegís vos, desde Ajustes, Cuenta) para que el código solo no alcance.' },
        { t: 'h', x: 'Falso comprador de Mercado Libre' },
        { t: 'ejemplo', titulo: 'Cómo suele venir', x: 'Publicás algo y un comprador te pide seguir por WhatsApp. Te dice que ya pagó y te manda una captura o un correo que imita a Mercado Pago avisando que el dinero se libera cuando envíes el producto o cuando confirmes tus datos en un enlace. O te dice que para cobrar tenés que ir al cajero. Mandás el producto y el pago nunca existió.' },
        { t: 'p', x: '**Señal**: sacarte de la plataforma. Confirmá siempre el pago entrando vos a la app de Mercado Libre o Mercado Pago, nunca por una captura o un mail. Ninguna operación de cobro se completa en un cajero.' },
        { t: 'nota', x: 'El patrón se repite en todas: te piden un código, una clave o una transferencia, con apuro, y fuera del canal oficial. Si ves esas tres cosas juntas, frená.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: 'Alguien que dice ser de una radio te avisa que ganaste un premio y que para acreditarlo tenés que pasarle el código de 6 dígitos que te acaba de llegar por SMS de WhatsApp. ¿Qué pasa si se lo das?',
        opciones: [
          'Nada, el código solo sirve para confirmar el premio',
          'Pueden registrar tu número de WhatsApp en otro teléfono y quedarse con tu cuenta',
          'Te descuentan el valor del SMS',
          'WhatsApp bloquea tu número por un día'
        ],
        correcta: 1,
        explicacion: 'Ese código es el que WhatsApp manda para registrar tu número en un dispositivo. Quien lo tenga puede activar tu cuenta en su teléfono, salvo que tengas la verificación en dos pasos con PIN.'
      }
    },
    {
      id: 'ingenieria-social-3',
      nivel: 'intermedio',
      titulo: 'Pretexting y verificación por otro canal',
      minutos: 11,
      contenido: [
        { t: 'p', x: 'El pretexting es armar una historia creíble (el pretexto) para que la víctima entregue información o haga algo que normalmente no haría. A diferencia de un phishing masivo, suele ser dirigido: el atacante investigó antes con OSINT para saber nombres, cargos, proveedores y forma de hablar.' },
        { t: 'h', x: 'Pretextos típicos en una empresa' },
        { t: 'lista', items: [
          '**Falso técnico**: llama alguien de sistemas para actualizar tu equipo y te pide que instales un programa de acceso remoto o que le dictes tu clave.',
          '**Falso proveedor**: un correo de un proveedor real (o muy parecido) avisa que cambió su cuenta bancaria y pide pagar las facturas al nuevo CBU. En inglés se lo conoce como BEC (Business Email Compromise).',
          '**Falso directivo**: el gerente escribe desde un número nuevo pidiendo una transferencia urgente y confidencial.',
          '**Falso empleado nuevo**: pide a la mesa de ayuda que le reseteen la contraseña o el 2FA porque perdió el celular.'
        ] },
        { t: 'h', x: 'La defensa que funciona: verificar por otro canal' },
        { t: 'p', x: 'El principio es simple: nunca verifiques usando el mismo canal ni los datos de contacto que te dio quien pide. Si el pedido llegó por correo, confirmá por teléfono; si llegó por teléfono, cortá y llamá vos. Y el número o la dirección los sacás de una fuente que ya tenías: la agenda, el contrato, la web oficial que escribís vos en el navegador, el dorso de la tarjeta.' },
        { t: 'ejemplo', titulo: 'Cambio de CBU de un proveedor', x: 'Llega un mail de facturacion@ejemplo-proveedor.com con el logo de siempre, avisando del nuevo CBU. Antes de cargar nada, buscás el teléfono del proveedor en el contrato firmado, llamás y preguntás por tu contacto habitual. Te dicen que nunca cambiaron de cuenta. Revisando el remitente, ves que el dominio real del proveedor es otro y este agrega un guion. Lo reportás y no se paga nada.' },
        { t: 'h', x: 'Controles para una organización' },
        { t: 'lista', items: [
          'Todo cambio de datos bancarios de un proveedor se confirma por teléfono a un número ya registrado, con dos personas que aprueben.',
          'La mesa de ayuda verifica identidad con un procedimiento fijo antes de resetear claves o 2FA.',
          'Una palabra clave acordada en persona para pedidos urgentes de plata, también útil en familia.',
          'Un botón o una dirección para reportar mensajes sospechosos, sin castigo para quien reporta.',
          'Correo con SPF, DKIM y DMARC para que sea más difícil suplantar tu dominio.'
        ] },
        { t: 'nota', x: 'Las simulaciones de phishing dentro de una empresa son legítimas cuando las autoriza la dirección y se usan para enseñar, no para exponer a quien cae. Hacer pretexting contra personas u organizaciones sin autorización es fraude.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: 'Te llega un correo de un proveedor pidiendo que le pagues a un CBU nuevo. El mail trae un teléfono para confirmar. ¿Cuál es la forma correcta de verificar?',
        opciones: [
          'Llamar al teléfono que figura en el mail',
          'Responder el mail preguntando si es real',
          'Llamar al número del proveedor que ya tenías registrado en el contrato o la agenda',
          'Revisar que el logo sea el correcto'
        ],
        correcta: 2,
        explicacion: 'Los datos de contacto del mensaje los controla quien lo envió. Hay que verificar por otro canal y con datos que ya tenías de antes.'
      }
    },
    {
      id: 'ingenieria-social-4',
      nivel: 'avanzado',
      titulo: 'Qué hacer si caíste',
      minutos: 12,
      contenido: [
        { t: 'p', x: 'Le pasa a gente atenta, técnicos incluidos. Lo que define el daño es qué tan rápido reaccionás. Sentir vergüenza y esperar a ver qué pasa es exactamente lo que le conviene al estafador.' },
        { t: 'h', x: 'Primero, cortá el acceso' },
        { t: 'lista', items: [
          'Cortá la comunicación con el estafador. No negocies ni intentes recuperar la plata por ese canal.',
          'Desde un dispositivo de confianza, cambiá la contraseña de tu correo principal, porque desde ahí se recupera todo lo demás.',
          'Cambiá las claves de las cuentas afectadas y de cualquier otra donde usaras la misma.',
          'Cerrá todas las sesiones activas y revisá que el 2FA, el correo y el teléfono de recuperación sigan siendo tuyos.',
          'Si instalaste un programa que te indicaron (por ejemplo de acceso remoto), desconectá el equipo de internet y desinstalalo; si tenés dudas, que lo revise alguien de confianza antes de volver a usarlo para cosas sensibles.'
        ] },
        { t: 'h', x: 'Si hay plata o tarjetas en juego' },
        { t: 'p', x: 'Llamá a tu banco al número oficial (el del dorso de la tarjeta o el de su app) y pedí bloquear tarjetas y accesos, desconocer las operaciones y frenar transferencias si todavía están en curso. Pedí un número de reclamo y anotalo. Si el banco no responde de forma satisfactoria, como usuario de servicios financieros podés presentar un reclamo ante el Banco Central (BCRA). Si diste un préstamo preaprobado por engaño, decilo explícitamente en el reclamo.' },
        { t: 'h', x: 'Si te robaron el WhatsApp' },
        { t: 'p', x: 'Reinstalá WhatsApp, registrá tu número y escribí el código que te llega por SMS: eso desconecta al otro dispositivo. Si el atacante activó la verificación en dos pasos, vas a tener que esperar el plazo que indique la app para volver a entrar. Mientras tanto, avisá a tus contactos por otro medio que no respondan pedidos de plata, y escribí al soporte de WhatsApp desde la app informando el robo.' },
        { t: 'h', x: 'Guardá evidencia y denunciá' },
        { t: 'ejemplo', titulo: 'Qué juntar antes de denunciar', x: 'Capturas de los mensajes con fecha y hora, el número de teléfono o el usuario que te contactó, las direcciones de las páginas falsas, los CBU o CVU a los que transferiste, los comprobantes y el número de reclamo del banco. Ordenalo en una carpeta y no borres las conversaciones.' },
        { t: 'p', x: 'Con eso podés hacer la denuncia penal en una comisaría o en una fiscalía. El Ministerio Público Fiscal de la Nación tiene una unidad especializada en ciberdelincuencia (UFECI), y varias provincias y la Ciudad de Buenos Aires tienen fiscalías o áreas especializadas. La estafa está tipificada en el artículo 172 del Código Penal. Además, reportá el número, la cuenta o la publicación en la plataforma donde ocurrió, para que la den de baja.' },
        { t: 'nota', x: 'Desconfiá de quien te ofrezca recuperar la plata a cambio de un pago adelantado: es una segunda estafa muy común dirigida a víctimas de la primera. La recuperación pasa por tu banco y por la justicia.' }
      ],
      ejercicio: {
        tipo: 'ordenar',
        consigna: 'Te diste cuenta de que le pasaste tu clave del homebanking a un falso soporte. Ordená los pasos de respuesta.',
        items: [
          'Cortar la comunicación con el estafador',
          'Llamar al banco al número oficial y pedir bloqueo de accesos y operaciones',
          'Cambiar claves desde un dispositivo de confianza y cerrar sesiones activas',
          'Juntar evidencia y hacer la denuncia'
        ],
        explicacion: 'Primero se corta el contacto para que no siga guiándote. Después se frena la plata con el banco, que es lo más urgente porque las transferencias se mueven rápido. Luego se recupera el control de las cuentas, y con todo documentado se denuncia.'
      }
    }
  ],
  quiz: [
    {
      p: '¿Qué es el smishing?',
      o: ['Phishing por SMS o mensajería', 'Phishing por llamada de voz', 'Un tipo de malware para celulares', 'Una técnica para adivinar contraseñas'],
      c: 0,
      e: 'Smishing combina SMS y phishing: mensajes de texto con enlaces o pedidos falsos.'
    },
    {
      p: 'Un mensaje te da diez minutos para confirmar tus datos o tu cuenta se bloquea. ¿Qué mecanismo usa?',
      o: ['Prueba social', 'Reciprocidad', 'Urgencia', 'Simpatía'],
      c: 2,
      e: 'La urgencia busca que actúes sin pensar ni consultar a nadie.'
    },
    {
      p: '¿Qué protege tu WhatsApp aunque alguien consiga el código de 6 dígitos que llega por SMS?',
      o: ['Cambiar la foto de perfil', 'La verificación en dos pasos con PIN', 'Archivar los chats', 'Silenciar las notificaciones'],
      c: 1,
      e: 'Con la verificación en dos pasos activada, quien registre tu número en otro teléfono también necesita el PIN que elegiste.'
    },
    {
      p: 'Un comprador de Mercado Libre te manda una captura de que ya pagó y te pide seguir por WhatsApp. ¿Qué hacés?',
      o: ['Enviás el producto porque la captura lo muestra', 'Le pedís que te mande el comprobante por mail', 'Vas al cajero a confirmar el cobro', 'Verificás el pago entrando vos a la app oficial y seguís dentro de la plataforma'],
      c: 3,
      e: 'Las capturas y los correos se falsifican. El único dato confiable es el que ves en la app oficial, y salir de la plataforma es la señal clásica de esta estafa.'
    },
    {
      p: '¿Qué es el pretexting?',
      o: ['Armar una historia creíble para que la víctima entregue información o haga algo', 'Enviar el mismo mensaje a miles de personas', 'Cifrar mensajes antes de enviarlos', 'Revisar el texto de un correo antes de abrirlo'],
      c: 0,
      e: 'El pretexto es la historia (falso técnico, falso proveedor) que justifica el pedido. Suele apoyarse en información recolectada antes.'
    },
    {
      p: 'Alguien te ofrece recuperar la plata que perdiste en una estafa si le pagás una comisión por adelantado. ¿Qué es?',
      o: ['Un servicio legal habitual', 'Un trámite obligatorio del banco', 'Probablemente una segunda estafa', 'Parte del proceso de denuncia'],
      c: 2,
      e: 'Las víctimas de una estafa suelen recibir ofertas de recuperación falsas. La recuperación se gestiona con el banco y la justicia, sin pagos adelantados a terceros.'
    }
  ]
});
