/* Biblioteca de ciberseguridad de ZonaHack: guias, glosario, casos historicos y recursos */
window.ZHC_BIBLIO = {
  guias: [
    {
      id: 'por-donde-empezar',
      seccion: 'principiantes',
      titulo: 'Qué es la ciberseguridad y por dónde empezar',
      resumen: 'Qué abarca el área, qué perfiles existen y un orden razonable para arrancar sin perderte.',
      contenido: [
        { t: 'p', x: 'La ciberseguridad es el conjunto de prácticas para proteger sistemas, redes y datos de accesos no autorizados, robos o daños. No es solo hackear: también es configurar bien un servidor, hacer copias de seguridad, leer registros y explicarle a la gente por qué no tiene que abrir ese adjunto.' },
        { t: 'p', x: 'Se suele resumir con la tríada **CIA**: confidencialidad (que solo lea quien debe), integridad (que nadie cambie los datos sin permiso) y disponibilidad (que el servicio funcione cuando se lo necesita). Casi cualquier incidente rompe alguna de las tres.' },
        { t: 'h', x: 'Los perfiles más comunes' },
        { t: 'lista', items: [
          '**Blue team**: defiende, monitorea alertas y responde incidentes.',
          '**Red team y pentesting**: prueba sistemas con permiso para encontrar fallas antes que otro.',
          '**AppSec**: seguridad dentro del desarrollo de software, desde el diseño hasta el deploy.',
          '**GRC**: gobierno, riesgos y cumplimiento de normas.',
          '**Forense**: reconstruye qué pasó después de un incidente.'
        ] },
        { t: 'h', x: 'Un orden que funciona' },
        { t: 'p', x: 'Antes de las herramientas vistosas conviene tener base. Si te salteás los fundamentos, después no entendés por qué un ataque funciona ni cómo frenarlo.' },
        { t: 'lista', items: [
          'Sistemas operativos: manejate cómodo en la terminal de Linux y entendé cómo funcionan usuarios, procesos y permisos.',
          'Redes: modelo TCP/IP, direcciones IP, puertos, DNS y HTTP.',
          'Programación: Python para automatizar y algo de JavaScript para entender la web.',
          'Seguridad web: OWASP Top 10, sesiones, cookies y cabeceras.',
          'Práctica en entornos legales: wargames, CTF y laboratorios propios.'
        ] },
        { t: 'nota', x: 'Practicá solo en máquinas tuyas o en plataformas que te den permiso explícito. Escanear o probar sistemas ajenos sin autorización es delito en Argentina y en casi todo el mundo, aunque no rompas nada.' },
        { t: 'p', x: 'No hace falta saber todo para empezar. Elegí un tema, practicalo una semana y pasá al siguiente. La constancia rinde más que las maratones de un fin de semana, y cada cosa que aprendas de redes o de Linux te va a servir en cualquier rama que elijas después.' }
      ]
    },
    {
      id: 'rutina-de-estudio',
      seccion: 'principiantes',
      titulo: 'Cómo armar una rutina de estudio',
      resumen: 'Una forma concreta de organizar tus horas para avanzar de verdad y no quedarte mirando tutoriales.',
      contenido: [
        { t: 'p', x: 'El problema más común no es la falta de material, es que sobra. Saltás de un video a otro, sentís que aprendés y a la semana no te acordás de nada. Una rutina simple te saca de ese loop.' },
        { t: 'h', x: 'Bloques cortos y fijos' },
        { t: 'p', x: 'Rinde más una hora por día cinco días que siete horas un domingo. Elegí un horario y tratalo como un turno: el celular en otra habitación y una sola pestaña abierta con el tema del día.' },
        { t: 'h', x: 'Una semana tipo' },
        { t: 'lista', items: [
          'Lunes: teoría nueva, un capítulo o un módulo de curso.',
          'Martes: repetir lo del lunes a mano, en tu máquina virtual.',
          'Miércoles: un nivel de un wargame relacionado con el tema.',
          'Jueves: escribir notas con tus palabras, como si se lo explicaras a otro.',
          'Viernes: un script chico que automatice algo de lo que viste.',
          'Fin de semana: descanso, o un CTF tranquilo si tenés ganas.'
        ] },
        { t: 'h', x: 'Tomá notas que te sirvan después' },
        { t: 'p', x: 'Armá un repositorio de notas en Markdown con una carpeta por tema. Cada vez que resolvés algo, anotá qué probaste, qué falló y qué funcionó. Dentro de seis meses ese archivo vale más que cualquier curso.' },
        { t: 'code', lang: 'bash', x: 'mkdir -p ~/notas/linux ~/notas/redes ~/notas/web ~/notas/python\ncd ~/notas\ngit init\necho "# Linux" > linux/README.md\ngit add . && git commit -m "primeras notas"' },
        { t: 'p', x: 'Si usás Git para las notas, de paso practicás una herramienta que vas a usar en cualquier trabajo del área.' },
        { t: 'h', x: 'Medí el avance' },
        { t: 'p', x: 'Cada fin de mes revisá tus notas y preguntate qué podés hacer hoy que antes no podías. Si la respuesta es nada, cambiá el método, no abandones. A veces alcanza con pasar de mirar videos a hacer ejercicios.' },
        { t: 'nota', x: 'Quemarse es real. Si un tema no entra, dejalo dos días y volvé. Dormir bien también es parte del estudio.' }
      ]
    },
    {
      id: 'maquina-virtual-linux',
      seccion: 'principiantes',
      titulo: 'Cómo instalar una máquina virtual con Linux para practicar',
      resumen: 'Pasos para tener un laboratorio aislado en tu PC con VirtualBox y una distribución Linux.',
      contenido: [
        { t: 'p', x: 'Una máquina virtual (VM) es una computadora simulada que corre dentro de la tuya. Si rompés algo, la borrás y listo. Es el lugar ideal para practicar sin poner en riesgo tu sistema principal ni tus archivos.' },
        { t: 'h', x: 'Qué necesitás' },
        { t: 'lista', items: [
          'Una PC con 8 GB de RAM o más. Con 4 GB anda, pero muy justo.',
          'Unos 30 GB libres de disco.',
          'La virtualización activada en la BIOS o UEFI. Aparece como Intel VT-x o AMD-V.',
          'VirtualBox, que es gratis, o el hipervisor que prefieras.',
          'Una imagen ISO de Ubuntu o Debian. Kali Linux además publica imágenes listas para VirtualBox.'
        ] },
        { t: 'h', x: 'Paso a paso en VirtualBox' },
        { t: 'lista', items: [
          'Descargá la ISO desde el sitio oficial de la distribución y, si publican el hash, verificalo.',
          'En VirtualBox tocá Nueva, poné un nombre y elegí la ISO.',
          'Asigná entre 2 y 4 GB de RAM, 2 núcleos y un disco dinámico de 25 GB.',
          'Arrancá la VM y seguí el instalador como si fuera una PC real.',
          'Al terminar, instalá las Guest Additions para que la pantalla y el portapapeles funcionen bien.'
        ] },
        { t: 'code', lang: 'bash', x: '# en tu PC: comparar el hash con el que publica la distribución\nsha256sum nombre-de-la-imagen.iso\n\n# dentro de la VM: actualizar todo\nsudo apt update && sudo apt upgrade -y' },
        { t: 'h', x: 'La red de la VM' },
        { t: 'p', x: 'Por defecto VirtualBox usa **NAT**: la VM sale a internet pero nadie de afuera la ve. Para un laboratorio con varias VMs que se hablen entre sí, usá **Red interna** o **Solo anfitrión**. Evitá el modo puente con máquinas vulnerables a propósito, porque las deja expuestas a toda tu red de casa.' },
        { t: 'nota', x: 'Antes de experimentar, sacá una **instantánea** (snapshot). Si algo sale mal, volvés a ese punto en segundos.' },
        { t: 'p', x: 'Con una VM limpia de Ubuntu y otra de Kali ya tenés un laboratorio completo. Más adelante podés sumar máquinas vulnerables descargables, como OWASP Juice Shop, siempre dentro de la red interna.' }
      ]
    },
    {
      id: 'chuleta-comandos-linux',
      seccion: 'linux',
      titulo: 'Chuleta de comandos de Linux',
      resumen: 'Los comandos de terminal que vas a usar todos los días, agrupados por tarea.',
      contenido: [
        { t: 'p', x: 'La terminal asusta al principio, pero con una veintena de comandos resolvés casi todo. Tené esta página a mano y usalos hasta que salgan solos.' },
        { t: 'h', x: 'Moverte por el sistema' },
        { t: 'code', lang: 'bash', x: 'pwd            # en qué carpeta estoy\nls -la         # listar todo, incluso ocultos\ncd /var/log    # entrar a una carpeta\ncd ~           # volver a tu home\ncd -           # volver a la carpeta anterior' },
        { t: 'h', x: 'Archivos y carpetas' },
        { t: 'code', lang: 'bash', x: 'mkdir -p proyectos/lab\ntouch notas.md\ncp archivo.txt copia.txt\nmv viejo.txt nuevo.txt\nrm archivo.txt\nrm -r carpeta/   # borra la carpeta entera' },
        { t: 'h', x: 'Leer y buscar' },
        { t: 'code', lang: 'bash', x: 'cat archivo.txt\nless /var/log/syslog        # q para salir\nhead -n 20 archivo.txt\ntail -f /var/log/auth.log   # seguir el archivo en vivo\ngrep -i "error" app.log\nfind / -name "*.conf" 2>/dev/null' },
        { t: 'h', x: 'Procesos y sistema' },
        { t: 'code', lang: 'bash', x: 'ps aux        # todos los procesos\ntop           # monitor en vivo (htop si lo instalás)\nkill 1234     # terminar el proceso 1234\ndf -h         # espacio en disco\nfree -h       # memoria\nuname -a      # versión del kernel\nwhoami        # con qué usuario estás' },
        { t: 'h', x: 'Encadenar comandos' },
        { t: 'p', x: 'El caño `|` pasa la salida de un comando a otro: `ps aux | grep ssh` muestra solo los procesos que mencionan ssh. `>` manda la salida a un archivo y lo pisa, `>>` agrega al final sin borrar lo anterior. `&&` corre el segundo comando solo si el primero salió bien.' },
        { t: 'h', x: 'Pedir ayuda' },
        { t: 'p', x: '`man comando` abre el manual completo. `comando --help` da un resumen corto. Si no sabés qué comando usar, `apropos palabra` busca en todos los manuales. La tecla Tab completa nombres y la flecha hacia arriba repite lo último que escribiste.' },
        { t: 'nota', x: '`rm` no manda nada a la papelera: lo que borrás se va. Antes de un `rm -r`, corré un `ls` sobre la misma ruta para ver exactamente qué vas a borrar.' }
      ]
    },
    {
      id: 'permisos-linux',
      seccion: 'linux',
      titulo: 'Permisos en Linux: rwx, chmod y chown',
      resumen: 'Cómo leer y cambiar permisos de archivos, y por qué importan para la seguridad.',
      contenido: [
        { t: 'p', x: 'En Linux cada archivo tiene un dueño, un grupo y permisos para tres tipos de usuario: el dueño (u), el grupo (g) y el resto (o). Cada uno puede tener lectura (r), escritura (w) y ejecución (x).' },
        { t: 'code', lang: 'bash', x: '$ ls -l script.sh\n-rwxr-x--- 1 ana devs 512 dic 20 10:00 script.sh' },
        { t: 'p', x: 'El primer carácter indica el tipo (`-` archivo, `d` carpeta, `l` enlace). Después vienen tres grupos de tres: `rwx` para ana, `r-x` para el grupo devs y `---` para el resto, que no puede hacer nada.' },
        { t: 'h', x: 'Notación numérica' },
        { t: 'p', x: 'Cada permiso vale un número: r=4, w=2, x=1. Se suman por grupo: 7 es rwx, 6 es rw-, 5 es r-x y 4 es r--. Así, `chmod 750` deja al dueño hacer todo, al grupo leer y ejecutar, y al resto nada.' },
        { t: 'code', lang: 'bash', x: 'chmod 640 config.ini          # dueño lee y escribe, grupo lee\nchmod u+x script.sh           # sumar ejecución al dueño\nchmod -R o-rwx privado/       # sacarle todo al resto, recursivo\nsudo chown ana:devs informe.txt' },
        { t: 'h', x: 'En carpetas cambia el sentido' },
        { t: 'p', x: 'En una carpeta, `r` permite listar su contenido, `w` permite crear o borrar archivos adentro y `x` permite entrar. Una carpeta con r pero sin x se puede listar pero no abrir.' },
        { t: 'h', x: 'Permisos especiales' },
        { t: 'lista', items: [
          '**SUID**: el programa corre con los permisos de su dueño. `passwd` lo usa para poder escribir en /etc/shadow. Un binario SUID mal configurado es una vía clásica de escalada de privilegios.',
          '**SGID**: lo mismo pero con el grupo. En carpetas hace que los archivos nuevos hereden el grupo.',
          '**Sticky bit**: en /tmp hace que cada usuario solo pueda borrar sus propios archivos.'
        ] },
        { t: 'code', lang: 'bash', x: '# auditar los binarios SUID de tu propio sistema\nfind / -perm -4000 -type f 2>/dev/null' },
        { t: 'h', x: 'Reglas prácticas' },
        { t: 'lista', items: [
          'Nunca uses `chmod 777` para salir del paso: le das escritura a cualquier usuario del sistema.',
          'Claves privadas SSH: 600. SSH se niega a usarlas si están más abiertas.',
          'Archivos con contraseñas o variables de entorno: 600 o 640.',
          '`umask` define los permisos con los que nacen los archivos nuevos.'
        ] }
      ]
    },
    {
      id: 'apt-paquetes',
      seccion: 'linux',
      titulo: 'Gestión de paquetes con apt',
      resumen: 'Instalar, actualizar y limpiar software en Debian, Ubuntu y Kali sin romper nada.',
      contenido: [
        { t: 'p', x: 'En Debian, Ubuntu, Kali y derivados, `apt` instala software desde repositorios firmados. Usarlo bien es la forma más simple de tener el sistema al día y de no depender de programas bajados de cualquier lado.' },
        { t: 'h', x: 'Comandos básicos' },
        { t: 'code', lang: 'bash', x: 'sudo apt update        # refresca la lista de paquetes\nsudo apt upgrade       # actualiza lo instalado\nsudo apt install nmap  # instala\nsudo apt remove nmap   # desinstala\nsudo apt purge nmap    # desinstala y borra la configuración\nsudo apt autoremove    # limpia dependencias que ya nadie usa' },
        { t: 'h', x: 'Buscar e informarte' },
        { t: 'code', lang: 'bash', x: 'apt search wireshark\napt show curl\napt list --installed | grep python3\napt list --upgradable' },
        { t: 'h', x: 'update no es upgrade' },
        { t: 'p', x: '`update` no instala nada: solo baja el índice de versiones disponibles. `upgrade` es el que actualiza. `full-upgrade` además puede agregar o quitar paquetes cuando cambian las dependencias, así que en un servidor leé qué va a hacer antes de confirmar.' },
        { t: 'h', x: 'Repositorios' },
        { t: 'p', x: 'Las fuentes están en `/etc/apt/sources.list` y en la carpeta `/etc/apt/sources.list.d/`. Cada repositorio tiene una clave que permite comprobar que los paquetes no fueron alterados. Agregar un repositorio de terceros es darle a ese tercero la posibilidad de instalar lo que quiera en tu máquina con permisos de root, así que hacelo solo con fuentes oficiales del proyecto.' },
        { t: 'h', x: 'Actualizaciones de seguridad automáticas' },
        { t: 'code', lang: 'bash', x: 'sudo apt install unattended-upgrades\nsudo dpkg-reconfigure --priority=low unattended-upgrades' },
        { t: 'p', x: 'Con esto el sistema instala solo los parches de seguridad, sin que tengas que acordarte. En un VPS es de lo primero que conviene activar.' },
        { t: 'h', x: 'Cuando algo se traba' },
        { t: 'p', x: 'Si una instalación quedó a medias, `sudo dpkg --configure -a` suele destrabarla y `sudo apt --fix-broken install` resuelve dependencias rotas. Evitá borrar archivos de bloqueo a mano mientras haya otro apt corriendo.' },
        { t: 'nota', x: 'Si un tutorial te pide instalar un .deb bajado de un foro o pegar un `curl ... | sudo bash`, frená. Leé el script antes y preferí siempre el paquete oficial.' }
      ]
    },
    {
      id: 'puertos-comunes',
      seccion: 'redes',
      titulo: 'Chuleta de puertos comunes',
      resumen: 'Qué servicio suele estar detrás de cada número y cuáles nunca deberían quedar expuestos.',
      contenido: [
        { t: 'p', x: 'Un puerto es un número de 0 a 65535 que indica a qué servicio va el tráfico dentro de una máquina. Los primeros 1024 se llaman puertos bien conocidos y en Linux hace falta ser root para abrirlos.' },
        { t: 'h', x: 'Los que más vas a ver' },
        { t: 'lista', items: [
          '20 y 21 TCP: FTP. Viaja en texto plano.',
          '22 TCP: SSH.',
          '23 TCP: Telnet. Texto plano, no debería estar expuesto nunca.',
          '25 TCP: SMTP, correo entre servidores.',
          '53 TCP y UDP: DNS.',
          '67 y 68 UDP: DHCP.',
          '80 TCP: HTTP.',
          '110 TCP: POP3.',
          '123 UDP: NTP, sincronización de hora.',
          '143 TCP: IMAP.',
          '161 UDP: SNMP, monitoreo de equipos de red.',
          '443 TCP: HTTPS. También 443 UDP para HTTP/3 sobre QUIC.',
          '445 TCP: SMB, carpetas compartidas de Windows.',
          '587 TCP: envío de correo con autenticación.',
          '993 TCP: IMAP sobre TLS.',
          '1433 TCP: Microsoft SQL Server.',
          '3306 TCP: MySQL y MariaDB.',
          '3389 TCP: RDP, escritorio remoto de Windows.',
          '5432 TCP: PostgreSQL.',
          '6379 TCP: Redis.',
          '8080 TCP: HTTP alternativo, muy usado en desarrollo.',
          '27017 TCP: MongoDB.'
        ] },
        { t: 'h', x: 'Ver qué tenés abierto en tu máquina' },
        { t: 'code', lang: 'bash', x: 'sudo ss -tulpn\n# t=TCP  u=UDP  l=escuchando  p=proceso  n=sin resolver nombres' },
        { t: 'p', x: 'Si aparece algo escuchando en `0.0.0.0` o `[::]` que no reconocés, averiguá qué proceso es antes de seguir. Lo que escucha en `127.0.0.1` solo es accesible desde la misma máquina.' },
        { t: 'h', x: 'Lo que no debería estar abierto a internet' },
        { t: 'p', x: 'Bases de datos (3306, 5432, 6379, 27017), SMB (445), RDP (3389) y Telnet (23). Dejalos detrás de una VPN o escuchando solo en localhost, y cerrá el resto con el firewall. Muchos incidentes reales empezaron por un Redis o un MongoDB abierto sin contraseña.' },
        { t: 'nota', x: 'Un número de puerto es solo una convención: nada impide correr SSH en el 2222. Cambiar el puerto baja el ruido de los bots, pero no reemplaza a una buena configuración con claves y sin acceso de root.' }
      ]
    },
    {
      id: 'diagnostico-red',
      seccion: 'redes',
      titulo: 'Comandos de diagnóstico de red',
      resumen: 'ping, traceroute, ip, ss y dig para entender por qué algo no conecta.',
      contenido: [
        { t: 'p', x: 'Cuando algo no anda, la tentación es reiniciar todo. Con cinco comandos podés saber en qué punto se corta la conexión y dejar de adivinar.' },
        { t: 'h', x: 'ping: ¿llego?' },
        { t: 'code', lang: 'bash', x: 'ping -c 4 1.1.1.1\nping -c 4 example.com' },
        { t: 'p', x: 'Si responde la IP pero no el nombre, el problema es DNS. Ojo: muchos equipos bloquean ICMP, así que un ping sin respuesta no siempre significa que el destino esté caído.' },
        { t: 'h', x: 'traceroute: ¿por dónde paso?' },
        { t: 'code', lang: 'bash', x: 'traceroute example.com\n# en Windows: tracert example.com\nmtr example.com   # ping y traceroute combinados, en vivo' },
        { t: 'p', x: 'Muestra cada salto entre vos y el destino. Si se corta siempre en el mismo salto, ya sabés de qué lado está el problema. Los asteriscos sueltos son normales: hay routers que no contestan.' },
        { t: 'h', x: 'ip: ¿cómo está mi equipo?' },
        { t: 'code', lang: 'bash', x: 'ip a        # interfaces y direcciones\nip r        # tabla de ruteo y puerta de enlace\nip neigh    # tabla ARP: equipos vistos en tu red local' },
        { t: 'p', x: 'Reemplaza a los viejos `ifconfig` y `route`. Si no tenés una IP en la interfaz o no hay ruta por defecto, no vas a salir a ningún lado.' },
        { t: 'h', x: 'ss: ¿qué conexiones hay?' },
        { t: 'code', lang: 'bash', x: 'ss -tulpn                  # servicios escuchando\nss -tn state established   # conexiones activas' },
        { t: 'h', x: 'dig: ¿qué responde el DNS?' },
        { t: 'code', lang: 'bash', x: 'dig example.com\ndig example.com MX +short\ndig @1.1.1.1 example.com    # preguntarle a otro servidor\ndig -x 1.1.1.1              # resolución inversa' },
        { t: 'p', x: 'Comparar la respuesta de tu DNS con la de uno público sirve para detectar cachés viejas o configuraciones raras del router.' },
        { t: 'h', x: 'Un orden para diagnosticar' },
        { t: 'lista', items: [
          '`ip a`: ¿tengo dirección IP?',
          '`ip r` y ping a la puerta de enlace: ¿llego al router?',
          'ping a 1.1.1.1: ¿salgo a internet?',
          '`dig` a un dominio: ¿resuelve el DNS?',
          '`curl -I https://sitio`: ¿responde el servicio?'
        ] },
        { t: 'nota', x: 'Estos comandos son de diagnóstico y podés usarlos sin problema en tu red. Escanear puertos de redes ajenas es otra cosa y necesita permiso del dueño.' }
      ]
    },
    {
      id: 'cabeceras-seguridad',
      seccion: 'web',
      titulo: 'Chuleta de cabeceras de seguridad HTTP',
      resumen: 'Las cabeceras de respuesta que conviene configurar en cualquier sitio y cómo revisarlas.',
      contenido: [
        { t: 'p', x: 'Las cabeceras de respuesta le indican al navegador cómo tratar tu sitio. Bien puestas, cortan varios ataques comunes sin tocar una línea de tu aplicación.' },
        { t: 'h', x: 'Las principales' },
        { t: 'lista', items: [
          '**Strict-Transport-Security** (HSTS): obliga al navegador a usar HTTPS durante el tiempo que indiques.',
          '**Content-Security-Policy** (CSP): define de dónde se pueden cargar scripts, estilos, imágenes y frames. Es la mejor capa extra contra XSS.',
          '**X-Content-Type-Options**: con `nosniff` el navegador no intenta adivinar el tipo de archivo.',
          '**X-Frame-Options**: `DENY` o `SAMEORIGIN` evita que otro sitio te meta en un iframe para engañar clics. Hoy se complementa con `frame-ancestors` dentro de la CSP.',
          '**Referrer-Policy**: controla cuánto de tu URL se manda a otros sitios. `strict-origin-when-cross-origin` es un buen punto de partida.',
          '**Permissions-Policy**: apaga funciones del navegador que no usás, como cámara, micrófono o geolocalización.'
        ] },
        { t: 'h', x: 'Un conjunto para arrancar' },
        { t: 'code', lang: 'http', x: 'Strict-Transport-Security: max-age=31536000; includeSubDomains\nContent-Security-Policy: default-src \'self\'; img-src \'self\' data:; frame-ancestors \'none\'\nX-Content-Type-Options: nosniff\nReferrer-Policy: strict-origin-when-cross-origin\nPermissions-Policy: camera=(), microphone=(), geolocation=()' },
        { t: 'h', x: 'Cómo revisarlas' },
        { t: 'code', lang: 'bash', x: 'curl -sI https://example.com | grep -i -E "strict|content-security|x-frame|x-content|referrer|permissions"' },
        { t: 'p', x: 'También las ves en la pestaña Red de las herramientas de desarrollador: hacé clic en el primer pedido del documento y mirá las cabeceras de respuesta.' },
        { t: 'h', x: 'En Vercel' },
        { t: 'p', x: 'Se definen en `vercel.json` con la clave `headers`, por ruta:' },
        { t: 'code', lang: 'json', x: '{\n  "headers": [\n    {\n      "source": "/(.*)",\n      "headers": [\n        { "key": "X-Content-Type-Options", "value": "nosniff" },\n        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }\n      ]\n    }\n  ]\n}' },
        { t: 'nota', x: 'La CSP puede romper scripts de terceros. Probala primero como `Content-Security-Policy-Report-Only`, que avisa en la consola qué bloquearía sin bloquear nada, y recién después aplicala.' }
      ]
    },
    {
      id: 'como-funciona-sesion',
      seccion: 'web',
      titulo: 'Cómo funciona una sesión web',
      resumen: 'Qué pasa entre que escribís tu contraseña y el sitio te reconoce en cada página.',
      contenido: [
        { t: 'p', x: 'HTTP no tiene memoria: cada pedido llega solo, sin saber nada del anterior. La sesión es el truco para que el servidor sepa que el pedido número veinte viene de la misma persona que inició sesión en el primero.' },
        { t: 'h', x: 'El flujo típico' },
        { t: 'lista', items: [
          'Mandás usuario y contraseña por HTTPS.',
          'El servidor calcula el hash de la contraseña y lo compara con el guardado.',
          'Si coincide, genera un identificador de sesión largo y aleatorio y lo asocia a tu usuario.',
          'Te lo devuelve en una cookie con la cabecera `Set-Cookie`.',
          'El navegador manda esa cookie en cada pedido siguiente y el servidor sabe quién sos.'
        ] },
        { t: 'code', lang: 'http', x: 'Set-Cookie: sid=8f3a9c...; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600' },
        { t: 'h', x: 'Los atributos que importan' },
        { t: 'lista', items: [
          '**HttpOnly**: JavaScript no puede leer la cookie, así que un XSS no la roba de forma directa.',
          '**Secure**: solo viaja por HTTPS.',
          '**SameSite**: con `Lax` o `Strict` la cookie no se manda en la mayoría de los pedidos que vienen de otros sitios, lo que frena buena parte del CSRF.',
          '**Max-Age** o **Expires**: cuánto dura antes de vencer.'
        ] },
        { t: 'h', x: 'Sesión en el servidor o token' },
        { t: 'p', x: 'En el modelo clásico el servidor guarda la sesión en memoria o en una base, y cerrarla es tan simple como borrarla. Con tokens como **JWT**, el servidor firma un token con los datos del usuario y no necesita guardar nada. Es cómodo para APIs, pero revocar un JWT antes de que venza cuesta más, por eso conviene que duren poco y renovarlos con un token de refresco.' },
        { t: 'h', x: 'Errores comunes' },
        { t: 'lista', items: [
          'Guardar tokens en localStorage, donde cualquier XSS los puede leer.',
          'No generar un identificador nuevo al iniciar sesión, lo que habilita la fijación de sesión.',
          'Sesiones que no vencen nunca.',
          'Cerrar sesión solo en el navegador y no invalidarla en el servidor.',
          'Identificadores cortos o predecibles.'
        ] },
        { t: 'nota', x: 'No armes tu propio sistema de sesiones si tu framework o tu servicio de autenticación ya trae uno probado. Configuralo bien y dedicá el tiempo al resto de la aplicación.' }
      ]
    },
    {
      id: 'python-scripts-seguridad',
      seccion: 'python',
      titulo: 'Chuleta de Python para scripts de seguridad',
      resumen: 'Módulos de la biblioteca estándar y patrones cortos para automatizar tareas defensivas.',
      contenido: [
        { t: 'p', x: 'Python viene con casi todo lo necesario para scripts de seguridad sin instalar nada. Estos fragmentos cubren lo que más se repite en tareas defensivas.' },
        { t: 'h', x: 'Hash de un archivo' },
        { t: 'code', lang: 'python', x: 'import hashlib\n\ndef sha256_de(ruta):\n    h = hashlib.sha256()\n    with open(ruta, "rb") as f:\n        for bloque in iter(lambda: f.read(8192), b""):\n            h.update(bloque)\n    return h.hexdigest()\n\nprint(sha256_de("descarga.iso"))' },
        { t: 'p', x: 'Leer por bloques evita cargar en memoria un archivo de varios gigas. Comparás el resultado con el hash que publica el proveedor.' },
        { t: 'h', x: 'Contar intentos fallidos en un log' },
        { t: 'code', lang: 'python', x: 'from collections import Counter\n\nintentos = Counter()\nwith open("/var/log/auth.log", encoding="utf-8", errors="ignore") as log:\n    for linea in log:\n        if "Failed password" in linea and " from " in linea:\n            ip = linea.split(" from ")[1].split()[0]\n            intentos[ip] += 1\n\nfor ip, n in intentos.most_common(10):\n    print(ip, n)' },
        { t: 'h', x: 'Ver las cabeceras de tu sitio' },
        { t: 'code', lang: 'python', x: 'from urllib.request import urlopen\n\nwith urlopen("https://example.com", timeout=10) as r:\n    print(r.status)\n    for nombre, valor in r.headers.items():\n        print(nombre, ":", valor)' },
        { t: 'h', x: 'Comprobar un puerto de tu máquina' },
        { t: 'code', lang: 'python', x: 'import socket\n\ndef responde(host, puerto):\n    with socket.socket() as s:\n        s.settimeout(1)\n        return s.connect_ex((host, puerto)) == 0\n\nprint(responde("127.0.0.1", 22))' },
        { t: 'nota', x: 'Usalo para revisar tus propios servicios o tu laboratorio. Recorrer puertos de equipos ajenos sin permiso no es una práctica, es un escaneo no autorizado.' },
        { t: 'h', x: 'Secretos y contraseñas' },
        { t: 'code', lang: 'python', x: 'import secrets\n\nprint(secrets.token_urlsafe(32))   # token para una API o un enlace\nprint(secrets.token_hex(16))       # 32 caracteres hexadecimales' },
        { t: 'p', x: 'Para tokens y claves usá `secrets`, nunca `random`, que está pensado para simulaciones y es predecible. Para guardar contraseñas de usuarios no alcanza con un hash rápido como SHA-256: usá un algoritmo lento con sal, como bcrypt o Argon2, a través de una librería mantenida.' }
      ]
    },
    {
      id: 'entornos-virtuales-pip',
      seccion: 'python',
      titulo: 'Entornos virtuales y pip',
      resumen: 'Cómo aislar las dependencias de cada proyecto y no instalar paquetes a ciegas.',
      contenido: [
        { t: 'p', x: 'Un entorno virtual es una carpeta con su propio intérprete de Python y sus propias librerías. Cada proyecto tiene el suyo, así no se pisan versiones entre proyectos y no ensuciás el Python del sistema.' },
        { t: 'h', x: 'Crear y activar' },
        { t: 'code', lang: 'bash', x: 'python3 -m venv .venv\nsource .venv/bin/activate      # Linux y macOS\n.venv\\Scripts\\activate         # Windows\n\ndeactivate                     # salir del entorno' },
        { t: 'p', x: 'Con el entorno activo, el prompt muestra `(.venv)` y todo lo que instales queda adentro de esa carpeta.' },
        { t: 'h', x: 'Instalar y fijar dependencias' },
        { t: 'code', lang: 'bash', x: 'pip install requests\npip list\npip freeze > requirements.txt     # guardar versiones exactas\npip install -r requirements.txt   # reinstalar en otra máquina' },
        { t: 'h', x: 'Por qué importa para la seguridad' },
        { t: 'lista', items: [
          'Cada paquete que instalás puede ejecutar código en tu máquina. Instalá solo lo que necesitás.',
          'Existe el typosquatting: paquetes con nombres casi iguales a los populares que traen código malicioso. Revisá el nombre exacto en PyPI antes de instalar.',
          'Fijar versiones evita que una actualización inesperada cambie el comportamiento de tu script.',
          'Nunca uses `sudo pip install`: le das permisos de root a código que no revisaste.'
        ] },
        { t: 'h', x: 'Revisar vulnerabilidades conocidas' },
        { t: 'code', lang: 'bash', x: 'pip install pip-audit\npip-audit -r requirements.txt' },
        { t: 'p', x: '`pip-audit` compara tus dependencias con bases públicas de vulnerabilidades y te dice qué versión las corrige.' },
        { t: 'h', x: 'El error externally-managed-environment' },
        { t: 'p', x: 'En Debian 12, Ubuntu 23.04 y versiones posteriores, pip se niega a instalar en el Python del sistema. No es un bug, es una protección. La salida correcta es usar un entorno virtual o, para herramientas de línea de comandos, `pipx`, que crea un entorno aislado por herramienta.' },
        { t: 'code', lang: 'bash', x: 'sudo apt install pipx\npipx install nombre-de-la-herramienta' },
        { t: 'nota', x: 'Sumá `.venv/` a tu `.gitignore`. El entorno se regenera con `requirements.txt` y no tiene sentido subirlo al repositorio.' }
      ]
    },
    {
      id: 'checklist-seguridad-personal',
      seccion: 'buenas-practicas',
      titulo: 'Checklist de seguridad personal',
      resumen: 'Lo mínimo que conviene tener resuelto en tus cuentas, tus equipos y tu red de casa.',
      contenido: [
        { t: 'p', x: 'La mayoría de los problemas que le pasan a una persona común no vienen de un ataque sofisticado sino de una contraseña repetida o un mensaje que parecía del banco. Esta lista cubre lo básico. Hacela de a poco, un punto por día si hace falta.' },
        { t: 'h', x: 'Cuentas' },
        { t: 'lista', items: [
          'Usá un gestor de contraseñas y una contraseña distinta para cada sitio.',
          'Activá la verificación en dos pasos en el correo, el banco, las redes y la cuenta de tu proveedor de nube. Preferí una app de autenticación o una llave física antes que el SMS.',
          'Protegé tu correo principal como lo más importante: desde ahí se recuperan todas las demás cuentas.',
          'Fijate en Have I Been Pwned si tu correo apareció en alguna filtración y cambiá esas contraseñas.',
          'Guardá los códigos de recuperación en un lugar seguro y fuera de la computadora.'
        ] },
        { t: 'h', x: 'Equipos' },
        { t: 'lista', items: [
          'Actualizaciones automáticas activadas en el sistema, el navegador y el celular.',
          'Bloqueo de pantalla con PIN o contraseña.',
          'Disco cifrado: BitLocker en Windows, FileVault en macOS, cifrado de disco en Linux. Los celulares modernos ya vienen cifrados si tienen bloqueo.',
          'Apps instaladas solo desde tiendas oficiales. Revisá los permisos que piden.'
        ] },
        { t: 'h', x: 'Red de casa' },
        { t: 'lista', items: [
          'Cambiá la contraseña de administración del router que viene de fábrica.',
          'WiFi con WPA2 o WPA3 y una clave larga.',
          'Actualizá el firmware del router y apagá WPS si no lo usás.',
          'Una red de invitados para visitas y para aparatos inteligentes.'
        ] },
        { t: 'h', x: 'Hábitos' },
        { t: 'lista', items: [
          'Desconfiá de mensajes con apuro, premios o amenazas. Entrá al sitio escribiendo la dirección vos, no desde el enlace.',
          'Ningún banco ni empresa seria te pide códigos o contraseñas por teléfono o WhatsApp.',
          'Copia de seguridad de lo importante: tres copias, en dos medios distintos, una fuera de casa.'
        ] },
        { t: 'nota', x: 'Si una cuenta ya fue comprometida: cambiá la contraseña desde un equipo limpio, cerrá todas las sesiones abiertas, revisá reglas de reenvío en el correo y avisá a tus contactos si mandaron mensajes en tu nombre.' }
      ]
    },
    {
      id: 'checklist-publicar-sitio',
      seccion: 'buenas-practicas',
      titulo: 'Checklist para publicar un sitio web',
      resumen: 'Lo que tenés que revisar antes de poner un sitio en producción, sea tuyo o de un cliente.',
      contenido: [
        { t: 'p', x: 'Publicar es fácil, lo difícil es publicar sin dejar la puerta abierta. Pasá por esta lista antes de cada lanzamiento y cada vez que cambies algo grande.' },
        { t: 'h', x: 'Secretos y configuración' },
        { t: 'lista', items: [
          'Nada de claves de API, contraseñas ni tokens en el código del frontend. Todo lo que llega al navegador es público.',
          'Archivos `.env` en el `.gitignore` y variables cargadas en el panel del hosting.',
          'Revisá el historial de Git: si alguna vez subiste un secreto, rotalo aunque después lo hayas borrado.',
          'Modo debug y mensajes de error detallados desactivados en producción.'
        ] },
        { t: 'h', x: 'Transporte y cabeceras' },
        { t: 'lista', items: [
          'HTTPS en todo el sitio, con redirección desde HTTP y HSTS.',
          'Cabeceras de seguridad configuradas: CSP, X-Content-Type-Options, Referrer-Policy y protección contra iframes.',
          'Certificado con renovación automática y una alerta si está por vencer.'
        ] },
        { t: 'h', x: 'Aplicación' },
        { t: 'lista', items: [
          'Validación de datos en el servidor, no solo en el formulario.',
          'Consultas a la base con parámetros, nunca armando SQL con texto del usuario.',
          'Si usás Supabase o una base con API pública, Row Level Security activado en cada tabla y políticas probadas con un usuario sin permisos.',
          'Límite de intentos en el login y en formularios para frenar bots.',
          'Cookies de sesión con HttpOnly, Secure y SameSite.'
        ] },
        { t: 'h', x: 'Dependencias e infraestructura' },
        { t: 'lista', items: [
          'Correr `npm audit` o `pip-audit` y actualizar lo que tenga vulnerabilidades conocidas.',
          'Borrar páginas de prueba, paneles de administración sin protección y archivos de respaldo del servidor.',
          'Puertos cerrados salvo 80 y 443. Bases de datos sin acceso público.',
          'Copias de seguridad de la base programadas y una restauración probada al menos una vez.'
        ] },
        { t: 'h', x: 'Después de publicar' },
        { t: 'lista', items: [
          'Revisar el sitio con un analizador de cabeceras y uno de configuración TLS.',
          'Registros y alertas activos para errores y accesos raros.',
          'Una dirección de contacto para que te puedan avisar si encuentran una falla.'
        ] },
        { t: 'nota', x: 'Si el sitio es de un cliente, dejale por escrito quién tiene acceso a qué y cómo se renuevan dominio y certificado. Muchos sitios caen simplemente porque nadie se acordó de pagar el dominio.' }
      ]
    }
  ],

  glosario: [
    { termino: 'ACL', def: 'Lista de control de acceso. Define qué usuarios, equipos o direcciones pueden acceder a un recurso y qué pueden hacer con él. Se usa en sistemas de archivos, routers y firewalls.' },
    { termino: 'AES', def: 'Advanced Encryption Standard. Algoritmo de cifrado simétrico estándar desde 2001, con claves de 128, 192 o 256 bits. Lo usan TLS, el cifrado de discos y la mayoría de las VPN.' },
    { termino: 'API', def: 'Interfaz de programación de aplicaciones. Conjunto de reglas y rutas que permite que un programa le pida datos o acciones a otro. Una API mal protegida expone datos aunque la web se vea segura.' },
    { termino: 'Autenticación', def: 'Proceso de comprobar que alguien es quien dice ser, por ejemplo con una contraseña, una llave física o un dato biométrico.' },
    { termino: 'Autenticación multifactor (MFA)', def: 'Inicio de sesión que pide dos o más pruebas de distinto tipo: algo que sabés, algo que tenés y algo que sos. Frena la mayoría de los accesos con contraseñas robadas.' },
    { termino: 'Autorización', def: 'Decidir qué puede hacer un usuario ya autenticado. Que el sistema sepa quién sos no significa que te deje ver o cambiar cualquier cosa.' },
    { termino: 'Backdoor', def: 'Puerta trasera. Acceso oculto que evita los controles normales de autenticación. Puede dejarla un atacante después de entrar o venir escondida en software malicioso.' },
    { termino: 'Backup', def: 'Copia de seguridad de datos para recuperarlos ante borrados, fallas o ransomware. La regla 3-2-1 propone tres copias, en dos medios distintos, una fuera del lugar.' },
    { termino: 'Blue team', def: 'Equipo que defiende una organización: monitorea, detecta y responde incidentes, y endurece sistemas.' },
    { termino: 'Botnet', def: 'Red de equipos infectados que un atacante controla a distancia. Se usa para ataques de denegación de servicio, envío de spam o minería de criptomonedas.' },
    { termino: 'Buffer overflow', def: 'Desbordamiento de búfer. Ocurre cuando un programa escribe más datos de los que entran en un espacio de memoria y pisa lo que está al lado. Puede causar caídas o permitir ejecutar código.' },
    { termino: 'Cifrado', def: 'Transformar información para que solo pueda leerla quien tiene la clave. Puede ser simétrico, con una misma clave para cifrar y descifrar, o asimétrico, con un par de claves.' },
    { termino: 'Clave pública', def: 'Mitad compartible de un par de claves asimétricas. Sirve para cifrar mensajes que solo la clave privada puede abrir o para verificar firmas hechas con ella.' },
    { termino: 'Cookie', def: 'Pequeño dato que un sitio guarda en el navegador y que este reenvía en cada pedido. Se usa para sesiones, preferencias y seguimiento.' },
    { termino: 'CORS', def: 'Cross-Origin Resource Sharing. Mecanismo con el que un servidor indica qué otros orígenes pueden leer sus respuestas desde el navegador. Configurarlo con un comodín abierto suele ser un error.' },
    { termino: 'CSRF', def: 'Cross-Site Request Forgery. Ataque que hace que el navegador de una víctima con sesión iniciada mande un pedido no deseado a un sitio. Se mitiga con tokens anti-CSRF y cookies SameSite.' },
    { termino: 'CVE', def: 'Common Vulnerabilities and Exposures. Catálogo público que asigna un identificador único a cada vulnerabilidad conocida, como CVE-2021-44228.' },
    { termino: 'CVSS', def: 'Common Vulnerability Scoring System. Escala de 0 a 10 para medir la gravedad técnica de una vulnerabilidad según cómo se explota y qué impacto tiene.' },
    { termino: 'DDoS', def: 'Denegación de servicio distribuida. Saturar un servicio con tráfico desde muchos equipos a la vez para que deje de responder a los usuarios legítimos.' },
    { termino: 'DHCP', def: 'Protocolo que asigna automáticamente dirección IP, máscara, puerta de enlace y DNS a los equipos que se conectan a una red.' },
    { termino: 'DNS', def: 'Sistema de nombres de dominio. Traduce nombres como example.com en direcciones IP. Si el DNS falla o es manipulado, terminás en otro lado aunque escribas bien la dirección.' },
    { termino: 'Escalada de privilegios', def: 'Pasar de un nivel de acceso bajo a uno más alto, por ejemplo de usuario común a administrador, aprovechando una falla o una mala configuración.' },
    { termino: 'Exploit', def: 'Código o técnica que aprovecha una vulnerabilidad concreta para provocar un comportamiento no previsto en un sistema.' },
    { termino: 'Firewall', def: 'Sistema que filtra el tráfico de red según reglas: qué se permite entrar, salir o pasar entre redes. Puede ser un programa en el equipo o un aparato dedicado.' },
    { termino: 'Fuerza bruta', def: 'Probar muchas combinaciones de contraseñas o claves hasta acertar. Se frena con contraseñas largas, límite de intentos y MFA.' },
    { termino: 'Gusano', def: 'Malware que se copia solo de un equipo a otro a través de la red, sin que nadie tenga que abrir un archivo.' },
    { termino: 'Hardening', def: 'Endurecimiento. Reducir la superficie de ataque de un sistema quitando servicios innecesarios, cerrando puertos y aplicando configuraciones seguras.' },
    { termino: 'Hash', def: 'Función que convierte datos de cualquier tamaño en un valor de longitud fija. Un cambio mínimo en la entrada cambia todo el resultado. Se usa para verificar integridad y guardar contraseñas.' },
    { termino: 'Honeypot', def: 'Sistema señuelo que imita un servicio real para atraer atacantes y estudiar su comportamiento sin poner en riesgo equipos productivos.' },
    { termino: 'HTTPS', def: 'HTTP sobre TLS. Cifra la comunicación entre el navegador y el servidor y permite verificar que estás hablando con el sitio correcto.' },
    { termino: 'IDS', def: 'Sistema de detección de intrusiones. Analiza tráfico o registros en busca de patrones sospechosos y genera alertas, pero no bloquea por sí mismo.' },
    { termino: 'Ingeniería social', def: 'Manipular a personas para que entreguen información o hagan algo que las perjudica, aprovechando la confianza, el miedo o el apuro.' },
    { termino: 'Inyección SQL', def: 'Falla que permite meter código SQL en una consulta a través de un dato que el usuario controla. Se previene con consultas parametrizadas.' },
    { termino: 'IP', def: 'Protocolo de Internet. Define cómo se direccionan y enrutan los paquetes entre redes. Una dirección IP identifica a un equipo dentro de una red, en versión IPv4 o IPv6.' },
    { termino: 'IPS', def: 'Sistema de prevención de intrusiones. Funciona como un IDS pero además puede bloquear o cortar el tráfico que considera malicioso.' },
    { termino: 'JWT', def: 'JSON Web Token. Token firmado que lleva datos del usuario en formato JSON. El servidor verifica la firma sin necesidad de guardar la sesión. Su contenido no está cifrado por defecto.' },
    { termino: 'Logs', def: 'Registros que guardan sistemas y aplicaciones sobre lo que pasa: accesos, errores, cambios. Son la principal fuente para detectar e investigar incidentes.' },
    { termino: 'Malware', def: 'Cualquier software creado para dañar, espiar o tomar control de un sistema. Incluye virus, gusanos, troyanos, ransomware y spyware.' },
    { termino: 'MITM', def: 'Man in the middle. Ataque en el que alguien se ubica entre dos partes que se comunican para leer o alterar lo que se mandan. TLS bien configurado lo dificulta mucho.' },
    { termino: 'NAT', def: 'Traducción de direcciones de red. Permite que muchos equipos de una red privada salgan a internet compartiendo una sola dirección IP pública, como pasa con el router de casa.' },
    { termino: 'OSINT', def: 'Inteligencia de fuentes abiertas. Recolectar y analizar información pública, como sitios, redes sociales o registros, para investigar un tema u organización.' },
    { termino: 'Parche', def: 'Actualización que corrige errores o vulnerabilidades de un programa. Aplicarlos a tiempo es una de las defensas más efectivas que existen.' },
    { termino: 'Pentesting', def: 'Prueba de penetración. Evaluación autorizada en la que se intenta vulnerar un sistema para encontrar fallas y reportarlas antes de que alguien las aproveche.' },
    { termino: 'Phishing', def: 'Engaño por correo, SMS o mensajería que se hace pasar por una entidad confiable para robar credenciales, datos o dinero.' },
    { termino: 'Principio de mínimo privilegio', def: 'Dar a cada usuario, programa o servicio solo los permisos que necesita para su tarea, y nada más. Limita el daño cuando algo se compromete.' },
    { termino: 'Proxy', def: 'Intermediario que recibe pedidos de un cliente y los reenvía a otro servidor. Se usa para filtrar, cachear, registrar o anonimizar tráfico.' },
    { termino: 'Puerto', def: 'Número entre 0 y 65535 que identifica a qué servicio va el tráfico dentro de un equipo. Por ejemplo, HTTPS usa normalmente el 443.' },
    { termino: 'Ransomware', def: 'Malware que cifra los archivos de la víctima y pide un rescate para devolverlos. Muchos grupos además roban los datos y amenazan con publicarlos.' },
    { termino: 'Red team', def: 'Equipo que simula ataques reales, con autorización, para medir qué tan bien detecta y responde una organización.' },
    { termino: 'Rootkit', def: 'Malware diseñado para esconderse en lo profundo del sistema operativo y mantener acceso con privilegios altos sin ser detectado.' },
    { termino: 'Router', def: 'Equipo que conecta redes distintas y decide por dónde mandar cada paquete según su dirección de destino.' },
    { termino: 'Salt', def: 'Sal. Valor aleatorio que se agrega a cada contraseña antes de calcular su hash, para que dos contraseñas iguales den resultados distintos y no sirvan las tablas precalculadas.' },
    { termino: 'Sandbox', def: 'Entorno aislado donde se ejecuta código sin que pueda afectar al resto del sistema. Se usa para analizar archivos sospechosos y en los navegadores.' },
    { termino: 'Shell', def: 'Intérprete de comandos que recibe órdenes escritas y las ejecuta en el sistema operativo, como Bash en Linux o PowerShell en Windows.' },
    { termino: 'SIEM', def: 'Sistema que centraliza registros de muchas fuentes, los correlaciona y genera alertas. Es la herramienta central de un centro de operaciones de seguridad.' },
    { termino: 'SOC', def: 'Centro de operaciones de seguridad. Equipo que monitorea de forma continua los sistemas de una organización para detectar y responder incidentes.' },
    { termino: 'Spoofing', def: 'Suplantación. Falsificar el origen de algo, como el remitente de un correo, una dirección IP o un número de teléfono, para parecer otra persona o equipo.' },
    { termino: 'SSH', def: 'Secure Shell. Protocolo para conectarse a otro equipo y administrarlo por una conexión cifrada. Usa el puerto 22 por defecto y conviene configurarlo con claves en lugar de contraseñas.' },
    { termino: 'Superficie de ataque', def: 'Conjunto de puntos por donde alguien podría intentar entrar a un sistema: puertos abiertos, formularios, APIs, usuarios. Cuanto más chica, mejor.' },
    { termino: 'TCP', def: 'Protocolo de transporte orientado a conexión. Garantiza que los datos lleguen completos y en orden, a cambio de algo más de demora. Lo usan HTTP, SSH y el correo.' },
    { termino: 'TLS', def: 'Transport Layer Security. Protocolo que cifra y autentica comunicaciones en red. Es la base de HTTPS y reemplazó al viejo SSL.' },
    { termino: 'Token', def: 'Dato que representa una identidad o un permiso, como un identificador de sesión o una clave de API. Quien lo tiene puede usarlo, así que se protege como una contraseña.' },
    { termino: 'Troyano', def: 'Malware que se presenta como un programa útil o inofensivo para que la víctima lo instale por su cuenta.' },
    { termino: 'UDP', def: 'Protocolo de transporte sin conexión. Manda datos sin confirmar que lleguen, lo que lo hace rápido. Lo usan DNS, juegos en línea y llamadas de voz.' },
    { termino: 'VLAN', def: 'Red local virtual. Divide una misma red física en varias redes lógicas separadas, por ejemplo para aislar invitados o cámaras del resto.' },
    { termino: 'VPN', def: 'Red privada virtual. Crea un túnel cifrado entre tu equipo y otra red, para acceder a ella de forma segura o proteger el tráfico en una red pública.' },
    { termino: 'Vulnerabilidad', def: 'Debilidad en un sistema, programa o proceso que alguien podría aprovechar para causar daño o acceder sin permiso.' },
    { termino: 'WAF', def: 'Firewall de aplicaciones web. Filtra pedidos HTTP para bloquear patrones de ataque conocidos, como inyecciones o XSS, antes de que lleguen a la aplicación.' },
    { termino: 'XSS', def: 'Cross-Site Scripting. Falla que permite inyectar JavaScript en una página que ven otros usuarios. Se previene escapando la salida y con una Content-Security-Policy.' },
    { termino: 'Zero-day', def: 'Vulnerabilidad que se explota antes de que el fabricante la conozca o publique un parche, por lo que los defensores tienen cero días de ventaja.' }
  ],

  casos: [
    { titulo: 'Morris Worm', anio: 1988, resumen: 'En noviembre de 1988 Robert Tappan Morris, estudiante de Cornell, lanzó un gusano que se propagaba por fallas de sendmail y fingerd y por contraseñas débiles en sistemas Unix. Un error en su lógica hacía que reinfectara las mismas máquinas una y otra vez, y miles de equipos conectados a internet quedaron saturados. Morris fue la primera persona condenada bajo la ley de fraude informático de Estados Unidos.', leccion: 'Mostró que una red entera podía caer por un solo programa y llevó a crear el CERT/CC en Carnegie Mellon para coordinar la respuesta a incidentes.' },
    { titulo: 'ILOVEYOU', anio: 2000, resumen: 'En mayo de 2000 se propagó por correo un mensaje con asunto ILOVEYOU y un adjunto llamado LOVE-LETTER-FOR-YOU.TXT.vbs. Al abrirlo, el script sobrescribía archivos y se reenviaba a todos los contactos de Outlook. En pocos días infectó millones de computadoras en todo el mundo.', leccion: 'La curiosidad humana es un vector de ataque. También dejó en evidencia el riesgo de ocultar las extensiones de archivo y de permitir scripts en el correo.' },
    { titulo: 'Stuxnet', anio: 2010, resumen: 'Descubierto en 2010, Stuxnet fue un gusano diseñado para sabotear centrifugadoras de enriquecimiento de uranio en Natanz, Irán. Atacaba controladores industriales Siemens, usaba varias vulnerabilidades zero-day de Windows y se propagaba por memorias USB. Mientras dañaba los equipos, mostraba a los operadores lecturas normales.', leccion: 'Una red aislada de internet no es invulnerable, y el software puede causar daño físico. Cambió la forma de pensar la seguridad de los sistemas industriales.' },
    { titulo: 'Yahoo 2013-2014', anio: 2013, resumen: 'Yahoo sufrió dos brechas enormes que recién reveló en 2016. La de 2014 afectó a unos 500 millones de cuentas y la de 2013, según confirmó en 2017, a sus 3.000 millones de cuentas. Se filtraron nombres, correos, fechas de nacimiento, preguntas de seguridad y contraseñas con hashes débiles. El escándalo redujo en 350 millones de dólares el precio de venta a Verizon.', leccion: 'Detectar tarde y avisar tarde multiplica el daño. Guardar contraseñas con algoritmos rápidos como MD5 equivale a dejarlas casi a la vista.' },
    { titulo: 'Heartbleed', anio: 2014, resumen: 'Heartbleed (CVE-2014-0160) fue una falla en la extensión heartbeat de OpenSSL. Permitía pedirle a un servidor que devolviera hasta 64 KB de su memoria por cada pedido, sin dejar rastros, y en esa memoria podía haber claves privadas, contraseñas o cookies. Afectaba a las versiones 1.0.1 a 1.0.1f, usadas por una gran parte de los servidores HTTPS.', leccion: 'Software crítico para todo internet dependía de muy pocos voluntarios. A partir de ahí se impulsó el financiamiento de proyectos de código abierto esenciales.' },
    { titulo: 'Mirai', anio: 2016, resumen: 'Mirai infectaba cámaras IP, grabadoras y routers que seguían con usuarios y contraseñas de fábrica, accesibles por Telnet. Con esa botnet se lanzaron ataques DDoS récord, entre ellos el de octubre de 2016 contra el proveedor de DNS Dyn, que dejó sin acceso a sitios como Twitter, Netflix y Reddit en buena parte de Estados Unidos. Su código fuente se publicó y dio origen a muchas variantes.', leccion: 'Las contraseñas por defecto en aparatos conectados son un problema de todos, no solo del dueño del aparato.' },
    { titulo: 'WannaCry', anio: 2017, resumen: 'En mayo de 2017 el ransomware WannaCry infectó más de 200.000 equipos en unos 150 países. Se propagaba solo usando EternalBlue, un exploit para SMBv1 filtrado de la NSA, aunque Microsoft había publicado el parche MS17-010 dos meses antes. Afectó gravemente al servicio de salud británico. Se frenó cuando un investigador registró un dominio que el malware usaba como interruptor.', leccion: 'Aplicar parches a tiempo y apagar protocolos viejos como SMBv1 hubiera evitado la mayor parte del daño.' },
    { titulo: 'NotPetya', anio: 2017, resumen: 'En junio de 2017 NotPetya se distribuyó a través de una actualización comprometida de M.E.Doc, un software contable muy usado en Ucrania. Parecía ransomware, pero estaba diseñado para destruir datos sin posibilidad real de recuperarlos. Se propagó por redes internas con EternalBlue y robo de credenciales, y paralizó a empresas como Maersk y Merck. Los daños totales se estimaron en más de 10.000 millones de dólares.', leccion: 'Un proveedor de confianza puede ser la puerta de entrada. Segmentar la red y tener copias de seguridad fuera de línea marca la diferencia entre una semana mala y la quiebra.' },
    { titulo: 'Equifax', anio: 2017, resumen: 'Entre mayo y julio de 2017 atacantes entraron a Equifax, una de las grandes agencias de crédito de Estados Unidos, por una vulnerabilidad de Apache Struts (CVE-2017-5638) que tenía parche desde marzo. Robaron datos personales de unos 147 millones de personas. Parte de la demora en detectarlo se debió a un certificado vencido en un equipo de inspección de tráfico.', leccion: 'Hace falta saber qué software tenés corriendo para poder parchearlo, y revisar que las herramientas de monitoreo realmente estén funcionando.' },
    { titulo: 'SolarWinds', anio: 2020, resumen: 'Atacantes comprometieron el sistema de compilación de SolarWinds e insertaron una puerta trasera en actualizaciones de su software de monitoreo Orion. Unos 18.000 clientes instalaron la versión alterada durante 2020, entre ellos agencias del gobierno de Estados Unidos y grandes empresas. El ataque se descubrió en diciembre de 2020, cuando la empresa de seguridad FireEye investigó una intrusión propia.', leccion: 'Una actualización firmada no garantiza que el código sea legítimo si el proceso de compilación está comprometido. Se volvió central la seguridad de la cadena de suministro de software.' },
    { titulo: 'Colonial Pipeline', anio: 2021, resumen: 'En mayo de 2021 el grupo de ransomware DarkSide atacó a Colonial Pipeline, que opera el mayor oleoducto de combustibles de la costa este de Estados Unidos. La empresa frenó el oleoducto durante varios días y hubo faltante de combustible en varios estados. Pagó un rescate de unos 4,4 millones de dólares, del que el gobierno luego recuperó una parte. El acceso inicial fue una contraseña filtrada de una cuenta de VPN sin uso y sin verificación en dos pasos.', leccion: 'Una cuenta olvidada sin MFA alcanza para llegar a infraestructura crítica. Dar de baja accesos viejos es tan importante como proteger los nuevos.' },
    { titulo: 'Log4Shell', anio: 2021, resumen: 'En diciembre de 2021 se reveló Log4Shell (CVE-2021-44228), una vulnerabilidad en Log4j 2, una librería de registros de Java usada en una cantidad enorme de aplicaciones. Bastaba con que la aplicación registrara un texto controlado por el atacante para que pudiera ejecutar código en el servidor. Recibió la puntuación máxima de 10 en CVSS y se explotó en cuestión de horas.', leccion: 'Muchas organizaciones no sabían si usaban Log4j porque venía dentro de otras dependencias. Mantener un inventario de componentes de software se volvió una práctica básica.' }
  ],

  recursos: [
    { nombre: 'OWASP', url: 'https://owasp.org/', tipo: 'documentación', desc: 'Fundación abierta con proyectos, guías y herramientas para desarrollar software seguro.' },
    { nombre: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/', tipo: 'documentación', desc: 'La lista de referencia de los riesgos más críticos en aplicaciones web.' },
    { nombre: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/', tipo: 'documentación', desc: 'Guías cortas y prácticas sobre temas puntuales como sesiones, contraseñas o validación de entradas.' },
    { nombre: 'OWASP Juice Shop', url: 'https://owasp.org/www-project-juice-shop/', tipo: 'práctica', desc: 'Tienda web vulnerable a propósito para practicar seguridad web en tu propio laboratorio.' },
    { nombre: 'MDN: Seguridad web', url: 'https://developer.mozilla.org/es/docs/Web/Security', tipo: 'documentación', desc: 'Guías de Mozilla en español sobre cómo proteger sitios y aplicaciones web.' },
    { nombre: 'Documentación oficial de Python', url: 'https://docs.python.org/es/3/', tipo: 'documentación', desc: 'Tutorial y referencia completa de Python 3 traducida al español.' },
    { nombre: 'Documentación de Kali Linux', url: 'https://www.kali.org/docs/', tipo: 'documentación', desc: 'Instalación, virtualización y uso de Kali Linux explicados por sus desarrolladores.' },
    { nombre: 'VirtualBox', url: 'https://www.virtualbox.org/', tipo: 'herramienta', desc: 'Software de virtualización gratuito y de código abierto para armar tu laboratorio.' },
    { nombre: 'OverTheWire Wargames', url: 'https://overthewire.org/wargames/', tipo: 'práctica', desc: 'Juegos por niveles para aprender Linux y seguridad desde la terminal. Bandit es el punto de partida.' },
    { nombre: 'TryHackMe', url: 'https://tryhackme.com/', tipo: 'práctica', desc: 'Laboratorios guiados en el navegador, con muchas salas gratuitas para principiantes.' },
    { nombre: 'picoCTF', url: 'https://picoctf.org/', tipo: 'práctica', desc: 'Desafíos tipo CTF gratuitos de Carnegie Mellon, pensados para quienes recién empiezan.' },
    { nombre: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security', tipo: 'curso', desc: 'Curso gratuito de seguridad web con teoría y laboratorios para cada tipo de vulnerabilidad.' },
    { nombre: 'Cisco Networking Academy', url: 'https://www.netacad.com/', tipo: 'curso', desc: 'Cursos de redes, ciberseguridad y programación, varios de ellos gratuitos.' },
    { nombre: 'CISA', url: 'https://www.cisa.gov/', tipo: 'documentación', desc: 'Agencia de ciberseguridad de Estados Unidos, con alertas, guías y el catálogo de vulnerabilidades explotadas.' },
    { nombre: 'Centro Nacional de Ciberseguridad (Argentina)', url: 'https://www.argentina.gob.ar/ciberseguridad', tipo: 'documentación', desc: 'Sitio oficial del gobierno argentino sobre políticas, recomendaciones y programas de ciberseguridad.' },
    { nombre: 'INCIBE', url: 'https://www.incibe.es/', tipo: 'documentación', desc: 'Instituto Nacional de Ciberseguridad de España, con guías en español para ciudadanos y empresas.' },
    { nombre: 'NVD', url: 'https://nvd.nist.gov/', tipo: 'documentación', desc: 'Base de vulnerabilidades del NIST, con puntuaciones CVSS y referencias para cada CVE.' },
    { nombre: 'CVE', url: 'https://www.cve.org/', tipo: 'documentación', desc: 'El catálogo oficial de identificadores de vulnerabilidades públicas.' },
    { nombre: 'MITRE ATT&CK', url: 'https://attack.mitre.org/', tipo: 'documentación', desc: 'Base de conocimiento de tácticas y técnicas de atacantes reales, muy usada para planificar la detección.' },
    { nombre: 'Nmap Network Scanning', url: 'https://nmap.org/book/', tipo: 'documentación', desc: 'El libro oficial de Nmap, con buena parte de su contenido disponible en línea.' },
    { nombre: 'Documentación de Wireshark', url: 'https://www.wireshark.org/docs/', tipo: 'documentación', desc: 'Guía de usuario y referencias del analizador de protocolos de red más usado.' },
    { nombre: 'Let\'s Encrypt: documentación', url: 'https://letsencrypt.org/docs/', tipo: 'documentación', desc: 'Cómo obtener y renovar certificados TLS gratuitos para tus sitios.' },
    { nombre: 'Have I Been Pwned', url: 'https://haveibeenpwned.com/', tipo: 'herramienta', desc: 'Comprobá si tu correo apareció en alguna filtración de datos conocida.' },
    { nombre: 'SSL Labs Server Test', url: 'https://www.ssllabs.com/ssltest/', tipo: 'herramienta', desc: 'Analiza en detalle la configuración TLS de un servidor web público.' },
    { nombre: 'Security Headers', url: 'https://securityheaders.com/', tipo: 'herramienta', desc: 'Revisa las cabeceras de seguridad HTTP de un sitio y le pone una nota.' }
  ]
};
