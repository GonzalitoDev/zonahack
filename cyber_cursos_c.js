window.ZHC_CURSOS = window.ZHC_CURSOS || [];

/* ============================================================
   Curso 10: Criptografía
   ============================================================ */
ZHC_CURSOS.push({
  id: 'cripto',
  orden: 10,
  titulo: 'Criptografía',
  resumen: 'Vas a distinguir codificar, cifrar y hashear, elegir cómo guardar contraseñas y entender qué pasa por debajo cuando tu navegador muestra el candado de HTTPS.',
  color: 'violeta',
  lecciones: [
    {
      id: 'cripto-1',
      nivel: 'principiante',
      titulo: 'Cifrados clásicos y la diferencia entre codificar, cifrar y hashear',
      minutos: 9,
      contenido: [
        { t: 'p', x: 'La criptografía moderna se apoya en matemática pesada, pero las ideas de base se entienden con lápiz y papel. Arrancamos por dos cifrados viejos que hoy no protegen nada, pero que muestran qué es una clave y por qué un cifrado se rompe.' },
        { t: 'h', x: 'César: correr el alfabeto' },
        { t: 'p', x: 'El cifrado César reemplaza cada letra por la que está N lugares más adelante. Con desplazamiento 3, la A pasa a D, la B a E y la Z vuelve a C. La clave es el número 3. El problema es que solo hay 25 claves posibles en un alfabeto de 26 letras, así que se prueba todo en segundos. Eso se llama **fuerza bruta**.' },
        { t: 'code', lang: 'python', x: 'def cesar(texto, n):\n    salida = ""\n    for c in texto.upper():\n        if "A" <= c <= "Z":\n            salida += chr((ord(c) - 65 + n) % 26 + 65)\n        else:\n            salida += c\n    return salida\n\nprint(cesar("HOLA", 3))   # KROD\nprint(cesar("KROD", -3))  # HOLA' },
        { t: 'h', x: 'Vigenère: una clave que es una palabra' },
        { t: 'p', x: 'Vigenère usa una palabra como clave y aplica un César distinto a cada letra según la letra de la clave que le toca. Con la clave SOL, la primera letra se corre 18 lugares (S), la segunda 14 (O), la tercera 11 (L) y vuelve a empezar. ATACARALAMANECER queda SHLUOCSZLEOYWQPJ. Durante siglos se lo consideró irrompible, hasta que Kasiski y otros mostraron que, si la clave se repite, el texto cifrado deja patrones que delatan su largo. Sabiendo el largo, cada columna es un César común y se rompe por frecuencia de letras.' },
        { t: 'nota', x: 'En estos ejemplos usamos las 26 letras del alfabeto inglés, sin Ñ, como se hace en casi todos los textos sobre el tema.' },
        { t: 'h', x: 'Tres cosas que se confunden' },
        { t: 'lista', items: [
          '**Codificar** es cambiar el formato para transportar datos. No hay clave: cualquiera lo revierte. Ejemplos: Base64, URL encoding, hexadecimal.',
          '**Cifrar** es transformar datos con una clave para que solo quien la tiene pueda leerlos. Es reversible, pero solo con la clave. Ejemplo: AES.',
          '**Hashear** es calcular una huella de tamaño fijo. No se puede volver atrás. Sirve para verificar integridad y para guardar contraseñas. Ejemplo: SHA-256.'
        ] },
        { t: 'ejemplo', titulo: 'Base64 no es cifrado', x: 'Si en un código ves una contraseña guardada como aG9sYQ==, no está protegida: es la palabra hola en Base64. En Linux, `echo aG9sYQ== | base64 -d` te la devuelve al instante. Cuando una auditoría encuentra credenciales en Base64 dentro de un archivo de configuración, se reporta igual que si estuvieran en texto plano.' },
        { t: 'p', x: 'Base64 existe para meter bytes binarios en lugares que solo aceptan texto, como un mail o un JSON. El signo = al final es relleno, y es una pista típica para reconocerlo.' }
      ],
      ejercicio: { tipo: 'respuesta', consigna: 'Cifrá la palabra HOLA con César y desplazamiento 3. Escribí el resultado.', respuestas: ['krod'], pista: 'Corré cada letra tres lugares hacia adelante: H pasa a K.', explicacion: 'H+3 = K, O+3 = R, L+3 = O, A+3 = D. Resultado: KROD.' }
    },
    {
      id: 'cripto-2',
      nivel: 'principiante',
      titulo: 'Hashes y cómo se guardan las contraseñas',
      minutos: 10,
      contenido: [
        { t: 'p', x: 'Una función de hash toma cualquier entrada y devuelve un resumen de tamaño fijo. SHA-256 siempre devuelve 256 bits, que se muestran como 64 caracteres hexadecimales, ya le pases una palabra o un disco entero.' },
        { t: 'code', lang: 'bash', x: 'printf \'hola\' | sha256sum\n# b221d9dbb083a7f33428d7c2a3c3198ae925614d70210e28716ccaa7cd4ddb79\n\nprintf \'Hola\' | sha256sum\n# e633f4fc79badea1dc5db970cf397c8248bac47cc3acf9915ba60b5d76b0e88f' },
        { t: 'p', x: 'Fijate que cambiar una sola mayúscula cambia todo el resultado. Eso se llama **efecto avalancha**. Usamos `printf` y no `echo` porque `echo` agrega un salto de línea y el hash sería otro.' },
        { t: 'h', x: 'Qué le pedimos a un buen hash' },
        { t: 'lista', items: [
          'Que no se pueda volver de la huella al dato original (resistencia a preimagen).',
          'Que no se puedan encontrar dos entradas distintas con la misma huella (resistencia a colisiones).',
          'Que el mismo dato dé siempre la misma huella.'
        ] },
        { t: 'h', x: 'Por qué MD5 y SHA-1 quedaron afuera' },
        { t: 'p', x: 'En 2004 se publicaron colisiones prácticas de MD5, y en 2012 el malware Flame usó una colisión de MD5 para falsificar una firma de Microsoft. En 2017 Google y el CWI de Ámsterdam mostraron la primera colisión real de SHA-1 (el ataque SHAttered): dos PDF distintos con el mismo hash. Hoy MD5 y SHA-1 se pueden usar para detectar archivos dañados por accidente, pero no para firmas, certificados ni nada donde alguien pueda querer engañarte. Para eso, SHA-256 o SHA-3.' },
        { t: 'h', x: 'Contraseñas: sal y funciones lentas' },
        { t: 'p', x: 'Guardar SHA-256(contraseña) parece seguro, pero tiene dos problemas. Primero, dos usuarios con la misma clave tienen el mismo hash, y existen tablas precalculadas con millones de contraseñas comunes. Segundo, SHA-256 es rapidísimo: una placa de video prueba miles de millones por segundo con hashcat.' },
        { t: 'p', x: 'La **sal** es un valor aleatorio distinto para cada usuario que se mezcla con la contraseña antes de hashear. Se guarda junto al hash, no es secreta. Con sal, las tablas precalculadas no sirven y dos claves iguales dan hashes distintos. Para la lentitud se usan funciones hechas a propósito: **bcrypt** (tiene un factor de costo), **scrypt** (además consume memoria) y **Argon2**, que ganó la Password Hashing Competition en 2015. OWASP recomienda Argon2id como primera opción.' },
        { t: 'ejemplo', titulo: 'Cómo se ve un hash de bcrypt', x: 'Un valor como $2b$12$ seguido de 53 caracteres trae todo adentro: $2b$ es la versión, 12 es el costo (2 a la 12 rondas) y después vienen la sal y el hash. Por eso no hace falta una columna aparte para la sal.' },
        { t: 'nota', x: 'Nunca inventes tu propio esquema de hash. Usá la librería de tu lenguaje para Argon2id o bcrypt y dejá que ella maneje la sal.' }
      ],
      ejercicio: { tipo: 'opcion', consigna: 'Tenés que guardar las contraseñas de los usuarios de tu sitio. ¿Qué opción es la correcta?', opciones: ['MD5 de la contraseña', 'SHA-256 de la contraseña, sin sal', 'Argon2id con una sal aleatoria por usuario', 'La contraseña en Base64'], correcta: 2, explicacion: 'Argon2id es lento a propósito y usa sal por usuario. MD5 está roto, SHA-256 solo es demasiado rápido y Base64 ni siquiera es cifrado.' }
    },
    {
      id: 'cripto-3',
      nivel: 'intermedio',
      titulo: 'Cifrado simétrico: AES y sus modos',
      minutos: 10,
      contenido: [
        { t: 'p', x: 'En el cifrado simétrico la misma clave cifra y descifra. Es rápido y es lo que protege casi todos los datos en tránsito y en reposo: tu disco cifrado, la conexión HTTPS una vez establecida, el Wi-Fi con WPA2 o WPA3.' },
        { t: 'h', x: 'AES' },
        { t: 'p', x: 'AES (Advanced Encryption Standard) fue elegido por el NIST en 2001 tras un concurso público. Trabaja en bloques de 128 bits y acepta claves de 128, 192 o 256 bits. No se conoce ningún ataque práctico contra AES bien usado. Cuando algo falla, casi siempre es por cómo se usa: claves mal guardadas, modos inseguros o valores repetidos.' },
        { t: 'h', x: 'Los modos de operación' },
        { t: 'p', x: 'AES cifra un bloque de 16 bytes. Para cifrar un archivo hay que decidir cómo encadenar bloques, y eso es el **modo**.' },
        { t: 'lista', items: [
          '**ECB**: cifra cada bloque por separado. Bloques iguales dan resultados iguales, así que los patrones se ven. La imagen famosa del pingüino de Linux cifrado con ECB se sigue reconociendo. No se usa.',
          '**CBC**: mezcla cada bloque con el cifrado anterior y arranca con un vector de inicialización (IV) aleatorio. Oculta patrones, pero no detecta si alguien modificó el mensaje, y mal implementado dio lugar a ataques de padding oracle.',
          '**CTR**: convierte AES en un generador de flujo con un contador. Es paralelizable, pero tampoco autentica.',
          '**GCM**: es CTR más una etiqueta de autenticación. Cifra y además detecta cualquier modificación. Es el modo que usa TLS 1.3 junto con ChaCha20-Poly1305.'
        ] },
        { t: 'p', x: 'A los modos que cifran y autentican a la vez se los llama **AEAD**. Si tenés que elegir hoy, elegí AES-GCM o ChaCha20-Poly1305 desde una librería probada.' },
        { t: 'ejemplo', titulo: 'El error del nonce repetido', x: 'GCM usa un número llamado nonce (96 bits normalmente) que nunca se tiene que repetir con la misma clave. Si un programa usa siempre el mismo nonce, un atacante que tenga dos mensajes cifrados puede combinarlos, sacar información de ambos y además falsificar etiquetas. La clave puede ser perfecta y el sistema igual queda roto. Por eso las librerías generan el nonce al azar o con un contador, y no conviene fijarlo a mano.' },
        { t: 'h', x: 'El problema que el simétrico no resuelve' },
        { t: 'p', x: 'Si vos y un servidor tienen que compartir la misma clave, ¿cómo se la pasan sin que nadie la vea en el camino? Mandarla por la misma red sería regalarla. Ese problema lo resuelve el cifrado asimétrico y el intercambio de claves, que vemos en la próxima lección.' },
        { t: 'nota', x: 'Una clave de AES tiene que salir de un generador aleatorio criptográfico (por ejemplo, el módulo secrets de Python), no de una palabra que se te ocurra. Si partís de una contraseña, pasala primero por una función de derivación como Argon2 o PBKDF2.' }
      ],
      ejercicio: { tipo: 'opcion', consigna: 'Un sistema cifra imágenes con AES y en el resultado todavía se distinguen las formas de la foto original. ¿Qué modo está usando, casi seguro?', opciones: ['GCM', 'ECB', 'CTR con nonce aleatorio', 'CBC con IV aleatorio'], correcta: 1, explicacion: 'ECB cifra cada bloque por separado, así que bloques iguales dan resultados iguales y los patrones de la imagen se mantienen.' }
    },
    {
      id: 'cripto-4',
      nivel: 'avanzado',
      titulo: 'Asimétrico, firmas, Diffie-Hellman y TLS',
      minutos: 12,
      contenido: [
        { t: 'p', x: 'En la criptografía asimétrica cada parte tiene dos claves: una **pública**, que se reparte sin miedo, y una **privada**, que nunca sale de su dueño. Lo que se cifra con la pública solo se descifra con la privada.' },
        { t: 'h', x: 'RSA con números de juguete' },
        { t: 'p', x: 'RSA se basa en que multiplicar dos primos es fácil y factorizar el producto es muy difícil. Con primos chicos se ve el mecanismo: p = 61 y q = 53 dan n = 3233. Se calcula phi = (p-1)(q-1) = 3120, se elige e = 17 y se busca d = 2753, porque 17 por 2753 da resto 1 al dividir por 3120. La clave pública es (n, e) y la privada es d. Para cifrar el número 65: 65 a la 17, módulo 3233, da 2790. Para descifrar: 2790 a la 2753, módulo 3233, vuelve a dar 65. En la vida real n tiene 2048 bits o más.' },
        { t: 'p', x: 'Las **curvas elípticas** (ECDSA, Ed25519, X25519) logran la misma seguridad con claves mucho más cortas: una clave de 256 bits en curva elíptica equivale más o menos a RSA de 3072 bits.' },
        { t: 'h', x: 'Firmas digitales' },
        { t: 'p', x: 'Una firma funciona al revés: el dueño usa su clave privada sobre el hash del mensaje y cualquiera verifica con la clave pública. Así sabés quién lo firmó y que nadie lo cambió después. Así se firman paquetes de Linux, commits de Git y certificados.' },
        { t: 'h', x: 'Diffie-Hellman: acordar un secreto en público' },
        { t: 'code', lang: 'python', x: 'p, g = 23, 5          # públicos\na, b = 6, 15           # secretos de Ana y Beto\nA = pow(g, a, p)       # Ana manda 8\nB = pow(g, b, p)       # Beto manda 19\nprint(pow(B, a, p))    # Ana calcula 2\nprint(pow(A, b, p))    # Beto calcula 2' },
        { t: 'p', x: 'Por la red solo viajan 23, 5, 8 y 19. Para sacar el 2, un espía tendría que averiguar a o b a partir de 8 o 19, que es el problema del logaritmo discreto. Con números de cientos de dígitos, o con su versión en curvas elípticas, eso no se puede hacer en la práctica.' },
        { t: 'h', x: 'Cómo se juntan las piezas en TLS' },
        { t: 'lista', items: [
          'El navegador y el servidor hacen un intercambio Diffie-Hellman efímero (en TLS 1.3, normalmente X25519) y obtienen un secreto compartido.',
          'El servidor presenta un **certificado X.509**: su clave pública firmada por una autoridad certificante (CA) en la que confía tu sistema.',
          'El servidor firma el intercambio con su clave privada, lo que prueba que es el dueño del certificado.',
          'Del secreto compartido salen claves simétricas, y el resto de la conexión va cifrado con AES-GCM o ChaCha20-Poly1305.'
        ] },
        { t: 'ejemplo', titulo: 'Por qué efímero importa', x: 'Como las claves de Diffie-Hellman se tiran al terminar cada conexión, si mañana alguien roba la clave privada del servidor no puede descifrar el tráfico que grabó ayer. Eso se llama secreto perfecto hacia adelante (forward secrecy) y TLS 1.3 lo hace obligatorio.' },
        { t: 'nota', x: 'Una advertencia de certificado inválido en el navegador significa que no se pudo comprobar con quién estás hablando. No la saltees en sitios donde vas a poner datos.' }
      ],
      ejercicio: { tipo: 'respuesta', consigna: 'Con p = 23 y g = 5, Ana elige el secreto a = 4. ¿Qué número le manda a Beto? (calculá 5 a la 4, módulo 23)', respuestas: ['4'], pista: '5 a la 4 es 625. Dividí 625 por 23 y quedate con el resto.', explicacion: '625 = 23 x 27 + 4, así que A = 4. En Python: pow(5, 4, 23).' }
    }
  ],
  quiz: [
    { p: '¿Qué es Base64?', o: ['Un cifrado simétrico', 'Una codificación que cualquiera puede revertir', 'Un hash de 64 bits', 'Un tipo de firma digital'], c: 1, e: 'Base64 cambia el formato para transportar bytes como texto. No usa clave, así que no protege nada.' },
    { p: '¿Por qué el cifrado César es inseguro?', o: ['Porque usa números primos chicos', 'Porque necesita internet', 'Porque tiene solo 25 claves posibles', 'Porque cambia el largo del mensaje'], c: 2, e: 'Con tan pocas claves, se prueban todas en segundos.' },
    { p: '¿Qué agrega la sal al guardar contraseñas?', o: ['Hace que dos claves iguales den hashes distintos e inutiliza tablas precalculadas', 'Cifra la contraseña para poder recuperarla', 'Reemplaza la necesidad de un hash', 'Hace que el hash sea más corto'], c: 0, e: 'La sal es aleatoria por usuario y se guarda junto al hash. No es secreta, pero rompe las tablas precalculadas.' },
    { p: '¿Qué ventaja tiene AES-GCM sobre AES-CBC?', o: ['Usa claves más largas', 'No necesita clave', 'Es más fácil de romper', 'Además de cifrar, detecta si el mensaje fue modificado'], c: 3, e: 'GCM es un modo AEAD: cifra y autentica con una etiqueta.' },
    { p: 'En una firma digital, ¿con qué clave se firma?', o: ['Con la pública del destinatario', 'Con la privada de quien firma', 'Con una clave simétrica compartida', 'Con la sal del usuario'], c: 1, e: 'Se firma con la privada y cualquiera verifica con la pública del firmante.' },
    { p: '¿Qué viaja por la red en un intercambio Diffie-Hellman?', o: ['Los secretos de cada parte', 'El secreto final acordado', 'Solo valores públicos, como p, g y los resultados A y B', 'La clave privada del certificado'], c: 2, e: 'Los secretos a y b nunca salen de cada máquina. El secreto compartido se calcula de cada lado.' }
  ]
});

/* ============================================================
   Curso 11: Análisis de malware en entornos simulados
   ============================================================ */
ZHC_CURSOS.push({
  id: 'malware',
  orden: 11,
  titulo: 'Análisis de malware en entornos simulados',
  resumen: 'Vas a reconocer los tipos de malware, armar un entorno de análisis aislado y sacar indicadores de compromiso de una muestra sin poner en riesgo tu equipo ni tu red.',
  color: 'verde',
  lecciones: [
    {
      id: 'malware-1',
      nivel: 'principiante',
      titulo: 'Qué es el malware y qué tipos existen',
      minutos: 8,
      contenido: [
        { t: 'p', x: 'Malware es cualquier programa hecho para hacer algo que el dueño del equipo no autorizó: robar datos, secuestrar archivos, usar la máquina para atacar a otros. Clasificarlo bien ayuda a saber qué buscar cuando aparece uno.' },
        { t: 'h', x: 'Los tipos principales' },
        { t: 'lista', items: [
          '**Virus**: se pega a otro archivo o programa y se ejecuta cuando ese archivo se abre. Necesita que alguien lo active.',
          '**Gusano**: se propaga solo por la red aprovechando una vulnerabilidad, sin que nadie haga clic. WannaCry, en 2017, se movió así usando una falla de SMB en Windows.',
          '**Troyano**: se hace pasar por algo útil (un crack, un instalador, un adjunto) para que lo ejecutes vos. Muchos instalan una puerta trasera.',
          '**Ransomware**: cifra tus archivos y pide un rescate. Las variantes actuales también roban datos antes de cifrar y amenazan con publicarlos.',
          '**Spyware**: espía en silencio. Incluye keyloggers y los infostealers que roban contraseñas y cookies del navegador.',
          '**Botnet**: red de equipos infectados que reciben órdenes de un servidor de comando y control (C2). Se usan para ataques de denegación de servicio, spam o minería.'
        ] },
        { t: 'p', x: 'En la práctica estas categorías se mezclan. Un troyano puede instalar un infostealer y sumar la máquina a una botnet. Por eso los analistas describen lo que la muestra **hace**, no solo la etiqueta.' },
        { t: 'ejemplo', titulo: 'Un caso típico', x: 'Alguien baja un juego crackeado de un foro. El instalador funciona y el juego abre, pero en segundo plano se ejecuta un infostealer que junta las contraseñas guardadas en el navegador y las manda a un servidor. Días después, le roban la cuenta de mail y desde ahí todo lo demás. Es un troyano que entrega spyware.' },
        { t: 'h', x: 'Cómo se previene' },
        { t: 'lista', items: [
          'Actualizar sistema y programas: los gusanos viven de fallas ya corregidas.',
          'No ejecutar instaladores de fuentes dudosas ni cracks.',
          'Usar una cuenta sin permisos de administrador para el día a día.',
          'Activar la verificación en dos pasos, así una contraseña robada no alcanza.',
          'Tener backups desconectados, que es lo único que te salva de un ransomware sin pagar.',
          'Desactivar las macros en documentos de Office que llegan por mail.'
        ] },
        { t: 'nota', x: 'En este curso no se escribe ni se distribuye malware. Se aprende a analizar muestras de forma segura para detectarlas y defenderse. Crear o difundir malware es delito en Argentina (Ley 26.388) y en casi todo el mundo.' }
      ],
      ejercicio: { tipo: 'opcion', consigna: 'Un programa se copia solo de una computadora a otra por la red, aprovechando una falla, sin que nadie abra ningún archivo. ¿Qué tipo de malware es?', opciones: ['Virus', 'Troyano', 'Gusano', 'Spyware'], correcta: 2, explicacion: 'El gusano se propaga por su cuenta. El virus necesita que alguien ejecute el archivo infectado y el troyano necesita que lo instales engañado.' }
    },
    {
      id: 'malware-2',
      nivel: 'principiante',
      titulo: 'El laboratorio de análisis: aislado y descartable',
      minutos: 9,
      contenido: [
        { t: 'p', x: 'La primera regla del análisis de malware es que la muestra nunca toca tu equipo real ni tu red. Todo pasa dentro de una máquina virtual que podés romper y restaurar las veces que haga falta.' },
        { t: 'h', x: 'Qué necesitás' },
        { t: 'lista', items: [
          'Un hipervisor: VirtualBox, VMware Workstation o KVM.',
          'Una VM con el sistema que ataca la muestra, casi siempre Windows. Existe FLARE VM, un conjunto de herramientas de Mandiant que se instala sobre un Windows de prueba.',
          'Opcionalmente, una segunda VM Linux con REMnux, una distribución pensada para análisis de malware.',
          'Un **snapshot** limpio de cada VM, tomado antes de traer cualquier muestra.'
        ] },
        { t: 'h', x: 'Aislar la red' },
        { t: 'p', x: 'Lo más seguro es dejar la VM sin adaptador de red. Si querés ver qué intenta hacer la muestra en la red, usá una **red interna** del hipervisor que conecte solo la VM de análisis con la de REMnux. En REMnux, herramientas como INetSim simulan servicios (DNS, HTTP, SMTP) para que la muestra crea que tiene internet y deje ver a dónde quiere conectarse, sin llegar a ningún lado real.' },
        { t: 'lista', items: [
          'Nada de modo puente (bridge) ni NAT con una muestra activa.',
          'Carpetas compartidas con el host apagadas.',
          'Portapapeles compartido y arrastrar y soltar desactivados.',
          'Sin cuentas personales iniciadas dentro de la VM.'
        ] },
        { t: 'ejemplo', titulo: 'El ciclo de trabajo', x: 'Restaurás el snapshot limpio, copiás la muestra adentro (por ejemplo, desde un ISO o con la red interna), hacés el análisis, guardás tus notas y capturas fuera de la VM por un medio controlado y al terminar volvés al snapshot. La VM vuelve a estar limpia en segundos y la muestra desaparece con ella.' },
        { t: 'h', x: 'Cómo se mueven las muestras' },
        { t: 'p', x: 'Por convención, las muestras se guardan dentro de un ZIP con contraseña, casi siempre infected. Así ningún antivirus la borra en el camino y nadie la ejecuta con un doble clic por error. También se les cambia la extensión, por ejemplo de .exe a .exe_, para que el sistema no la reconozca como ejecutable.' },
        { t: 'nota', x: 'Para practicar podés usar el archivo de prueba EICAR, un texto inofensivo que todos los antivirus detectan a propósito, o muestras de repositorios de investigación. Si trabajás en una empresa, seguí su política: algunas prohíben traer muestras reales fuera de un entorno aprobado.' }
      ],
      ejercicio: { tipo: 'ordenar', consigna: 'Ordená el ciclo de trabajo seguro con una muestra.', items: ['Restaurar el snapshot limpio de la VM', 'Verificar que la VM no tenga red hacia afuera ni carpetas compartidas', 'Copiar la muestra y analizarla', 'Sacar las notas por un medio controlado', 'Volver al snapshot limpio'], explicacion: 'Primero se parte de un estado limpio y aislado, después se analiza, se rescatan solo las notas y se descarta todo volviendo al snapshot.' }
    },
    {
      id: 'malware-3',
      nivel: 'intermedio',
      titulo: 'Análisis estático: mirar sin ejecutar',
      minutos: 11,
      contenido: [
        { t: 'p', x: 'El análisis estático estudia el archivo sin ejecutarlo. Es lo primero que se hace porque no tiene riesgo y muchas veces ya alcanza para saber qué es y si alguien lo vio antes.' },
        { t: 'h', x: 'Huella e identificación' },
        { t: 'code', lang: 'bash', x: 'sha256sum muestra.exe_\nfile muestra.exe_\nstrings -n 8 muestra.exe_ | less' },
        { t: 'p', x: 'El SHA-256 identifica la muestra de forma única y es lo que vas a anotar en tu informe. `file` te dice qué tipo de archivo es mirando su contenido, no su extensión. `strings` muestra las cadenas de texto legibles de al menos 8 caracteres: ahí suelen aparecer URLs, direcciones IP, rutas del registro, mensajes de error o nombres de funciones.' },
        { t: 'h', x: 'Consultar VirusTotal por hash' },
        { t: 'p', x: 'VirusTotal permite buscar un hash y ver si la muestra ya fue analizada por decenas de motores antivirus. Buscá por hash antes de subir nada: los archivos que se suben quedan disponibles para la comunidad de investigadores y, si es un documento interno de una empresa, lo estarías filtrando. Que un hash no aparezca no significa que el archivo sea seguro.' },
        { t: 'h', x: 'La cabecera PE, a grandes rasgos' },
        { t: 'p', x: 'Los ejecutables de Windows (.exe, .dll) usan el formato PE (Portable Executable). Empiezan con los bytes 4D 5A, las letras MZ. En la posición 0x3C hay un número que indica dónde arranca la firma PE. Después vienen datos útiles para el analista:' },
        { t: 'lista', items: [
          '**Fecha de compilación**: se puede falsificar, pero a veces da pistas.',
          '**Secciones**: .text (código), .data, .rdata, .rsrc (recursos). Nombres raros o una sección con mucho tamaño en disco y alta entropía sugieren que el contenido está empaquetado o cifrado.',
          '**Tabla de importaciones**: las funciones de Windows que usa. Funciones de red, de cifrado o de manejo de procesos te orientan sobre lo que hace.'
        ] },
        { t: 'p', x: 'Herramientas como PE-bear, pestudio o la librería pefile de Python muestran todo esto sin ejecutar el archivo.' },
        { t: 'ejemplo', titulo: 'Lo que sale de un primer vistazo', x: 'Una muestra dice ser un instalador de una impresora. strings muestra una URL con una IP en lugar de un dominio, la palabra password varias veces y rutas de las carpetas de perfil de Chrome. La tabla de importaciones incluye funciones de red. Antes de ejecutar nada ya tenés una hipótesis: es un infostealer, y la IP es un candidato a servidor de comando y control.' },
        { t: 'nota', x: 'Muchas muestras vienen empaquetadas y casi no muestran strings útiles. Eso también es un dato: un instalador legítimo rara vez oculta todo su contenido.' }
      ],
      ejercicio: { tipo: 'respuesta', consigna: '¿Qué comando de Linux usás para calcular el SHA-256 de un archivo llamado muestra.exe_?', respuestas: ['sha256sum muestra.exe_', 'sha256sum ./muestra.exe_', 'shasum -a 256 muestra.exe_'], pista: 'El nombre del comando es el del algoritmo seguido de sum.', explicacion: 'sha256sum muestra.exe_ imprime el hash y el nombre del archivo. En macOS el equivalente es shasum -a 256.' }
    },
    {
      id: 'malware-4',
      nivel: 'avanzado',
      titulo: 'Análisis dinámico, IOC y reglas YARA',
      minutos: 12,
      contenido: [
        { t: 'p', x: 'El análisis dinámico ejecuta la muestra dentro del laboratorio aislado y observa qué hace. Se hace después del estático y siempre con un snapshot listo para volver atrás.' },
        { t: 'h', x: 'Qué se observa' },
        { t: 'lista', items: [
          '**Procesos**: qué procesos crea, si se inyecta en otros, si se copia a otra carpeta. Process Monitor y Process Explorer, de Sysinternals, lo muestran en vivo.',
          '**Archivos y registro**: qué crea, modifica o borra. Las claves de inicio automático (Run) son clásicas para persistir.',
          '**Red**: a qué dominios o IP intenta conectarse. Con Wireshark en la red interna y los servicios simulados de INetSim ves los pedidos DNS y HTTP sin que salgan a internet.'
        ] },
        { t: 'p', x: 'También existen sandboxes automáticos como CAPE, que ejecutan la muestra y generan un informe. Son útiles, pero algunas muestras detectan que están en una VM y no hacen nada, por eso el análisis manual sigue siendo necesario.' },
        { t: 'h', x: 'Indicadores de compromiso' },
        { t: 'p', x: 'Un IOC es un dato observable que indica que un equipo pudo haber sido infectado: hashes de archivos, IP y dominios de comando y control, URLs, nombres de archivo y rutas, claves de registro, nombres de mutex. Se comparten entre equipos de seguridad, por ejemplo en formato STIX. La pirámide del dolor, de David Bianco, recuerda que un hash es trivial de cambiar para el atacante, mientras que detectar su comportamiento le cuesta mucho más esquivar.' },
        { t: 'h', x: 'YARA: describir lo que buscás' },
        { t: 'p', x: 'YARA es una herramienta para escribir reglas que identifican archivos por su contenido. Una regla tiene un nombre, metadatos opcionales, cadenas a buscar y una condición. Esta regla de práctica busca un texto inofensivo:' },
        { t: 'code', lang: 'yara', x: 'rule Practica_ZonaHack\n{\n    meta:\n        descripcion = "Archivo de practica con un texto marcador"\n    strings:\n        $marca = "ZONAHACK-PRUEBA-YARA" ascii\n        $nombre = "zonahack" nocase\n    condition:\n        $marca or #nombre >= 3\n}' },
        { t: 'p', x: 'La condición se cumple si aparece el texto marcador, o si la palabra zonahack aparece al menos tres veces sin importar mayúsculas (`#nombre` cuenta apariciones). Para probarla, creás un archivo de texto con ese marcador y corrés `yara practica.yar archivo.txt`, o `yara -r practica.yar carpeta/` para recorrer una carpeta. Las reglas reales combinan strings sacadas del análisis estático con condiciones como `uint16(0) == 0x5A4D`, que exige que el archivo empiece con MZ.' },
        { t: 'ejemplo', titulo: 'De la muestra a la defensa', x: 'Del análisis sacaste el hash, una IP de comando y control y una cadena única que aparece en el binario. Con el hash y la IP armás una lista de IOC para el firewall y el antivirus. Con la cadena escribís una regla YARA que va a detectar también variantes con otro hash. Todo queda documentado en el informe.' },
        { t: 'nota', x: 'Antes de ejecutar una muestra, confirmá de nuevo que la VM no tiene salida a internet. Un error de configuración convierte tu laboratorio en un equipo infectado más.' }
      ],
      ejercicio: { tipo: 'opcion', consigna: 'En una regla YARA, ¿qué significa la condición #nombre >= 3?', opciones: ['Que la regla tiene prioridad 3', 'Que la cadena $nombre aparece al menos tres veces en el archivo', 'Que el archivo pesa al menos 3 KB', 'Que la cadena empieza en la posición 3'], correcta: 1, explicacion: 'El prefijo # cuenta cuántas veces aparece una cadena. $ indica si aparece y @ su posición.' }
    }
  ],
  quiz: [
    { p: '¿Qué caracteriza a un troyano?', o: ['Se propaga solo por la red', 'Se hace pasar por un programa útil para que lo ejecutes', 'Solo cifra archivos', 'Vive únicamente en la memoria de la placa de video'], c: 1, e: 'El troyano depende de engañarte para que lo instales.' },
    { p: '¿Qué configuración de red es correcta para analizar una muestra?', o: ['Modo puente con la red de tu casa', 'NAT con internet para ver a dónde se conecta', 'Sin red o con una red interna aislada y servicios simulados', 'Wi-Fi público'], c: 2, e: 'La muestra no tiene que alcanzar ninguna red real. Para observar la red se simulan servicios en una red interna.' },
    { p: '¿Por qué conviene buscar en VirusTotal por hash antes de subir el archivo?', o: ['Porque lo que subís queda disponible para otros investigadores', 'Porque subir es más lento', 'Porque el hash detecta más malware', 'Porque no se puede subir archivos'], c: 0, e: 'Si el archivo contiene datos internos, subirlo los expone. El hash no revela el contenido.' },
    { p: 'Un ejecutable de Windows empieza con los bytes 4D 5A. ¿Qué letras son?', o: ['PE', 'EX', 'ZM', 'MZ'], c: 3, e: '4D es M y 5A es Z en ASCII. Es la marca de inicio de los ejecutables DOS y PE.' },
    { p: '¿Cuál de estos es un indicador de compromiso?', o: ['La versión de tu navegador', 'Un dominio al que la muestra intenta conectarse', 'El nombre del hipervisor', 'La cantidad de RAM de la VM'], c: 1, e: 'Dominios, IP, hashes, rutas y claves de registro asociados a la muestra son IOC.' },
    { p: 'Según la pirámide del dolor, ¿qué indicador le cuesta menos cambiar al atacante?', o: ['Su comportamiento y técnicas', 'Las herramientas que usa', 'El hash del archivo', 'Su infraestructura completa'], c: 2, e: 'Cambiar un byte cambia el hash. Detectar comportamiento obliga al atacante a cambiar cómo trabaja.' }
  ]
});

/* ============================================================
   Curso 12: Seguridad de servidores
   ============================================================ */
ZHC_CURSOS.push({
  id: 'servidores',
  orden: 12,
  titulo: 'Seguridad de servidores',
  resumen: 'Vas a poder tomar un servidor Linux recién creado y dejarlo con SSH por llaves, firewall, actualizaciones automáticas, backups y HTTPS bien configurado.',
  color: 'azul',
  lecciones: [
    {
      id: 'servidores-1',
      nivel: 'principiante',
      titulo: 'Hardening básico: actualizar y no ser root',
      minutos: 9,
      contenido: [
        { t: 'p', x: 'Un VPS nuevo con IP pública empieza a recibir intentos de acceso en minutos. Hay bots que recorren internet probando usuarios y contraseñas en el puerto 22 todo el día. Hardening es el conjunto de ajustes que reducen lo que un atacante puede aprovechar. Los ejemplos son para Ubuntu o Debian.' },
        { t: 'h', x: 'Primero, actualizar' },
        { t: 'code', lang: 'bash', x: 'sudo apt update && sudo apt upgrade -y\nsudo apt install unattended-upgrades\nsudo dpkg-reconfigure --priority=low unattended-upgrades' },
        { t: 'p', x: 'La mayoría de las intrusiones aprovechan fallas que ya tienen parche. `unattended-upgrades` instala solo las actualizaciones de seguridad todos los días. Su configuración está en `/etc/apt/apt.conf.d/50unattended-upgrades`, y ahí podés decidir si reinicia solo cuando hace falta.' },
        { t: 'h', x: 'Un usuario propio con sudo' },
        { t: 'code', lang: 'bash', x: 'sudo adduser gonza\nsudo usermod -aG sudo gonza' },
        { t: 'p', x: 'Trabajar siempre como root significa que cualquier error o cualquier programa comprometido tiene control total. Con un usuario normal que usa `sudo` solo cuando hace falta, cada acción privilegiada queda registrada en los logs y pedís permiso a conciencia.' },
        { t: 'h', x: 'Principio de mínimo privilegio' },
        { t: 'p', x: 'Cada usuario, programa y servicio tiene que tener solo los permisos que necesita para su trabajo, y nada más.' },
        { t: 'lista', items: [
          'Tu aplicación corre con un usuario propio sin shell ni sudo, no como root.',
          'Los archivos de configuración con secretos tienen permisos 600 y pertenecen al usuario de la app.',
          'La base de datos escucha en 127.0.0.1, no en todas las interfaces, si solo la usa el mismo servidor.',
          'El usuario de la base de datos que usa la app no tiene permisos para borrar tablas si no los necesita.'
        ] },
        { t: 'ejemplo', titulo: 'Un servicio con su propio usuario', x: 'Para una API en Python creás un usuario de sistema con `sudo adduser --system --group api`, ponés el código en /opt/api con dueño api y en el archivo de systemd del servicio agregás `User=api`. Si alguien explota una falla en la API, queda encerrado en lo que ese usuario puede hacer, que es muy poco.' },
        { t: 'h', x: 'Menos servicios, menos superficie' },
        { t: 'p', x: 'Con `sudo ss -tulpn` ves qué programas están escuchando en qué puertos. Todo lo que no uses, apagalo con `sudo systemctl disable --now nombre`. Un servicio que no corre no se puede atacar.' },
        { t: 'nota', x: 'Antes de cambiar la configuración de acceso de un servidor remoto, asegurate de tener otra forma de entrar, como la consola web de tu proveedor. Un error te puede dejar afuera.' }
      ],
      ejercicio: { tipo: 'respuesta', consigna: '¿Qué comando muestra los puertos TCP y UDP en escucha junto con el proceso que los abrió?', respuestas: ['sudo ss -tulpn', 'ss -tulpn', 'sudo ss -tlnp', 'sudo ss -tunlp', 'ss -tunlp', 'sudo ss -ltnp'], pista: 'Es ss con las opciones t, u, l, p y n.', explicacion: 'ss -tulpn lista sockets TCP (t) y UDP (u) en escucha (l), con el proceso (p) y sin resolver nombres (n). Con sudo ves los procesos de todos los usuarios.' }
    },
    {
      id: 'servidores-2',
      nivel: 'principiante',
      titulo: 'SSH con llaves y firewall con ufw',
      minutos: 10,
      contenido: [
        { t: 'p', x: 'SSH es la puerta principal de tu servidor. Dos cambios bloquean casi todos los ataques automáticos: entrar con llaves en lugar de contraseñas y no permitir el login directo de root.' },
        { t: 'h', x: 'Crear y copiar tu llave' },
        { t: 'code', lang: 'bash', x: '# En tu computadora\nssh-keygen -t ed25519 -C "notebook-gonza"\nssh-copy-id gonza@IP_DEL_SERVIDOR\nssh gonza@IP_DEL_SERVIDOR' },
        { t: 'p', x: '`ssh-keygen` crea dos archivos en `~/.ssh/`: `id_ed25519` (privada, nunca sale de tu máquina) e `id_ed25519.pub` (pública). `ssh-copy-id` agrega la pública al archivo `~/.ssh/authorized_keys` del servidor. Ponele una frase de paso a la llave privada: si te roban la notebook, no alcanza con copiar el archivo.' },
        { t: 'h', x: 'Cerrar contraseñas y root' },
        { t: 'p', x: 'Cuando confirmes que entrás con la llave, editá `/etc/ssh/sshd_config` y dejá estas líneas:' },
        { t: 'code', lang: 'bash', x: 'PermitRootLogin no\nPasswordAuthentication no\nPubkeyAuthentication yes\nKbdInteractiveAuthentication no' },
        { t: 'code', lang: 'bash', x: 'sudo sshd -t                                   # revisa la sintaxis\nsudo sshd -T | grep -i passwordauthentication  # muestra el valor efectivo\nsudo systemctl reload ssh' },
        { t: 'p', x: 'Ojo con los archivos dentro de `/etc/ssh/sshd_config.d/`: algunos proveedores dejan ahí uno que vuelve a activar las contraseñas. Por eso conviene revisar el valor efectivo con `sshd -T`. En Ubuntu el servicio se llama ssh; en otras distribuciones, sshd.' },
        { t: 'ejemplo', titulo: 'No te cierres la puerta', x: 'Dejá abierta la sesión SSH en la que estás trabajando y probá la nueva configuración desde otra terminal. Si la segunda conexión falla, todavía tenés la primera para corregir el error.' },
        { t: 'h', x: 'Firewall con ufw' },
        { t: 'code', lang: 'bash', x: 'sudo ufw default deny incoming\nsudo ufw default allow outgoing\nsudo ufw allow OpenSSH\nsudo ufw allow 80/tcp\nsudo ufw allow 443/tcp\nsudo ufw enable\nsudo ufw status verbose' },
        { t: 'p', x: 'La idea es negar todo lo que entra y abrir solo lo necesario. El orden importa: permití SSH antes de `ufw enable` o te quedás afuera. Si tu proveedor tiene un firewall propio en el panel, podés usar los dos.' },
        { t: 'nota', x: 'Cambiar SSH del puerto 22 a otro reduce el ruido en los logs, pero no es una medida de seguridad en sí. Las llaves y la ausencia de contraseñas son lo que realmente protege.' }
      ],
      ejercicio: { tipo: 'ordenar', consigna: 'Ordená los pasos para pasar de contraseña a llaves sin quedarte afuera.', items: ['Generar la llave con ssh-keygen en tu computadora', 'Copiar la llave pública al servidor con ssh-copy-id', 'Probar que entrás con la llave', 'Poner PasswordAuthentication no en sshd_config', 'Revisar con sshd -t y recargar el servicio', 'Probar el acceso desde otra terminal sin cerrar la actual'], explicacion: 'Primero tiene que funcionar la llave. Solo después se apagan las contraseñas, se valida la configuración y se prueba con la sesión anterior abierta.' }
    },
    {
      id: 'servidores-3',
      nivel: 'intermedio',
      titulo: 'fail2ban, logs y backups 3-2-1',
      minutos: 11,
      contenido: [
        { t: 'p', x: 'Un servidor bien configurado igual necesita que alguien mire lo que pasa y que exista un plan para cuando algo sale mal. Esta lección cubre tres cosas: bloquear intentos repetidos, leer logs y tener copias que sirvan.' },
        { t: 'h', x: 'fail2ban' },
        { t: 'p', x: 'fail2ban lee los logs y, cuando una IP falla muchas veces seguidas, la bloquea en el firewall por un tiempo. Se instala con `sudo apt install fail2ban` y se configura en un archivo propio, nunca editando `jail.conf`, que se pisa en las actualizaciones.' },
        { t: 'code', lang: 'ini', x: '# /etc/fail2ban/jail.local\n[sshd]\nenabled  = true\nmaxretry = 5\nfindtime = 10m\nbantime  = 1h' },
        { t: 'code', lang: 'bash', x: 'sudo systemctl restart fail2ban\nsudo fail2ban-client status sshd' },
        { t: 'p', x: 'Con esa configuración, cinco fallos en diez minutos bloquean la IP una hora. El segundo comando muestra cuántas IP están bloqueadas ahora.' },
        { t: 'h', x: 'Dónde mirar' },
        { t: 'lista', items: [
          '`/var/log/auth.log`: accesos, usos de sudo y fallos de SSH en Debian y Ubuntu.',
          '`journalctl -u ssh --since "1 hour ago"`: logs de un servicio en un rango de tiempo.',
          '`journalctl -p err -b`: solo errores desde el último arranque.',
          '`last` y `sudo lastb`: últimos inicios de sesión correctos y fallidos.',
          '`/var/log/nginx/access.log` y `error.log`: pedidos al servidor web.'
        ] },
        { t: 'p', x: 'Leer logs a mano no escala. Lo habitual es mandarlos a otro lugar (un servidor central, un servicio de monitoreo) y configurar alertas: un usuario nuevo con sudo, un pico de errores 500, el disco casi lleno. Si alguien entra a tu servidor, lo primero que intenta es borrar los logs locales, y una copia fuera del servidor sobrevive.' },
        { t: 'h', x: 'Backups con la regla 3-2-1' },
        { t: 'lista', items: [
          '**3** copias de los datos: el original más dos backups.',
          'En **2** soportes distintos, por ejemplo el disco del servidor y un almacenamiento de objetos.',
          '**1** copia fuera del lugar, en otro proveedor o en otra región.'
        ] },
        { t: 'p', x: 'Hoy se suma una condición: que al menos una copia sea inmutable o esté desconectada, porque un ransomware que entra con permisos de administrador borra también los backups que puede alcanzar. Herramientas como restic o borg hacen copias cifradas e incrementales.' },
        { t: 'ejemplo', titulo: 'Un backup que nadie probó', x: 'Una pyme hacía un dump diario de su base de datos a otro disco. El día que se rompió el servidor descubrieron que el script fallaba hacía tres meses porque había cambiado la contraseña de la base. Un backup que no restauraste nunca es una suposición. Programá una prueba de restauración al menos una vez por mes.' },
        { t: 'nota', x: 'Si tus backups tienen datos de clientes, cifralos y protegé la clave por separado. Un backup sin cifrar en un lugar público es una filtración esperando pasar.' }
      ],
      ejercicio: { tipo: 'opcion', consigna: '¿Qué describe la regla 3-2-1 de backups?', opciones: ['3 backups por día, 2 por semana y 1 por mes', '3 copias de los datos, en 2 soportes distintos, con 1 fuera del lugar', '3 servidores, 2 firewalls y 1 antivirus', 'Guardar los backups 3 días, 2 semanas y 1 año'], correcta: 1, explicacion: 'Tres copias, dos tipos de soporte y una copia en otro lugar físico o proveedor, para sobrevivir a fallas, robos o incendios.' }
    },
    {
      id: 'servidores-4',
      nivel: 'avanzado',
      titulo: 'HTTPS, cabeceras en Nginx y secretos fuera del código',
      minutos: 12,
      contenido: [
        { t: 'p', x: 'Con el sistema protegido, falta cuidar lo que el servidor expone al mundo: la conexión con los usuarios, las instrucciones de seguridad que le das al navegador y las credenciales que usa tu aplicación.' },
        { t: 'h', x: 'HTTPS con Let\'s Encrypt' },
        { t: 'code', lang: 'bash', x: 'sudo apt install certbot python3-certbot-nginx\nsudo certbot --nginx -d ejemplo.com -d www.ejemplo.com\nsudo certbot renew --dry-run' },
        { t: 'p', x: 'Certbot pide el certificado, valida que controlás el dominio (en la validación HTTP-01 tiene que poder llegar por el puerto 80), ajusta la configuración de Nginx y deja programada la renovación. Los certificados de Let\'s Encrypt son gratuitos y duran poco, hoy 90 días, justamente para que la renovación sea automática. `--dry-run` simula una renovación para comprobar que va a funcionar.' },
        { t: 'h', x: 'Cabeceras de seguridad' },
        { t: 'code', lang: 'nginx', x: 'server_tokens off;\n\nadd_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;\nadd_header X-Content-Type-Options "nosniff" always;\nadd_header X-Frame-Options "DENY" always;\nadd_header Referrer-Policy "strict-origin-when-cross-origin" always;\nadd_header Content-Security-Policy "default-src \'self\'" always;' },
        { t: 'lista', items: [
          '`server_tokens off` deja de mostrar la versión de Nginx en errores y cabeceras.',
          '**HSTS** obliga al navegador a usar HTTPS con tu dominio durante un año.',
          '**nosniff** evita que el navegador interprete un archivo como un tipo distinto del declarado.',
          '**X-Frame-Options DENY** impide que otro sitio te meta en un iframe para engañar clics.',
          '**CSP** define de dónde se puede cargar código. Es la defensa más fuerte contra XSS, pero hay que ajustarla a lo que tu sitio realmente usa.'
        ] },
        { t: 'p', x: 'Probá con `sudo nginx -t` y aplicá con `sudo systemctl reload nginx`. Un detalle que confunde: si un bloque `location` tiene su propio `add_header`, deja de heredar los del bloque `server`, y las cabeceras de seguridad desaparecen de esa ruta.' },
        { t: 'h', x: 'Secretos fuera del código' },
        { t: 'p', x: 'Claves de API, contraseñas de base de datos y tokens no van en el código ni en el repositorio. Van en variables de entorno, cargadas desde un archivo con permisos 600 o desde el gestor de secretos de tu plataforma.' },
        { t: 'code', lang: 'python', x: 'import os\n\nclave = os.environ.get("API_KEY")\nif not clave:\n    raise SystemExit("Falta la variable API_KEY")' },
        { t: 'ejemplo', titulo: 'El commit que no se borra', x: 'Alguien sube un archivo .env con la clave de la base de datos, se da cuenta y lo borra en el commit siguiente. La clave sigue en el historial de Git y cualquiera que clone el repo la puede ver. Lo único que sirve es rotar la clave: generar una nueva y anular la vieja. Para prevenirlo, agregá .env al .gitignore y usá un escáner como gitleaks antes de cada push.' },
        { t: 'nota', x: 'Cuando actives HSTS con includeSubDomains, todos tus subdominios tienen que funcionar con HTTPS. Si alguno no lo tiene, va a dejar de abrir en los navegadores que ya vieron la cabecera.' }
      ],
      ejercicio: { tipo: 'respuesta', consigna: '¿Qué comando usás para comprobar que la configuración de Nginx no tiene errores antes de recargarla?', respuestas: ['sudo nginx -t', 'nginx -t'], pista: 'Es el propio binario de nginx con una opción de una letra.', explicacion: 'nginx -t valida la sintaxis y los archivos incluidos. Si da ok, recién ahí recargás con systemctl reload nginx.' }
    }
  ],
  quiz: [
    { p: '¿Qué hace unattended-upgrades?', o: ['Instala automáticamente las actualizaciones de seguridad', 'Bloquea IP que fallan el login', 'Hace backups diarios', 'Renueva certificados'], c: 0, e: 'Aplica parches de seguridad sin intervención, que es lo que cierra la mayoría de las fallas conocidas.' },
    { p: '¿Qué línea de sshd_config impide el login directo como root?', o: ['PasswordAuthentication no', 'PubkeyAuthentication yes', 'Port 2222', 'PermitRootLogin no'], c: 3, e: 'PermitRootLogin no bloquea a root. PasswordAuthentication no apaga las contraseñas para todos.' },
    { p: 'Activás ufw con default deny incoming. ¿Qué tenés que hacer antes de ufw enable en un servidor remoto?', o: ['Abrir el puerto 3306', 'Permitir SSH', 'Desinstalar fail2ban', 'Reiniciar Nginx'], c: 1, e: 'Si no permitís SSH antes de activar el firewall, cortás tu propia conexión.' },
    { p: '¿Qué hace fail2ban?', o: ['Cifra los logs', 'Actualiza paquetes', 'Bloquea temporalmente IP con muchos intentos fallidos', 'Genera llaves SSH'], c: 2, e: 'Lee los logs y agrega reglas al firewall para las IP que superan el límite de fallos.' },
    { p: 'Subiste una clave de API a un repo público y la borraste en el commit siguiente. ¿Qué tenés que hacer?', o: ['Nada, ya se borró', 'Hacer el repo privado y listo', 'Rotar la clave: generar una nueva y anular la vieja', 'Cambiar el nombre del archivo'], c: 2, e: 'La clave sigue en el historial y pudo haber sido copiada. Solo rotarla la deja inservible.' },
    { p: '¿Qué hace la cabecera Strict-Transport-Security?', o: ['Obliga al navegador a usar HTTPS con tu dominio por el tiempo indicado', 'Bloquea scripts externos', 'Oculta la versión de Nginx', 'Impide que te metan en un iframe'], c: 0, e: 'HSTS hace que el navegador no vuelva a intentar HTTP con ese dominio mientras dure max-age.' }
  ]
});

/* ============================================================
   Curso 13: Pentesting en laboratorios controlados
   ============================================================ */
ZHC_CURSOS.push({
  id: 'pentesting',
  orden: 13,
  titulo: 'Pentesting en laboratorios controlados',
  resumen: 'Vas a armar tu propio laboratorio aislado, enumerar máquinas vulnerables a propósito con método y escribir un informe con hallazgos, severidad y recomendaciones.',
  color: 'violeta',
  lecciones: [
    {
      id: 'pentesting-1',
      nivel: 'principiante',
      titulo: 'Las reglas y tu propio laboratorio',
      minutos: 9,
      contenido: [
        { t: 'p', x: 'Una prueba de penetración es una evaluación de seguridad donde alguien autorizado intenta encontrar y demostrar fallas para que se corrijan. La diferencia entre un pentester y un delincuente no es la técnica, es el permiso.' },
        { t: 'nota', x: 'Todo lo de este curso se practica contra máquinas tuyas en una red aislada, o contra sistemas de terceros solo con autorización por escrito que diga qué, cuándo y cómo. Acceder sin permiso a un sistema ajeno es delito en Argentina (artículo 153 bis del Código Penal, incorporado por la Ley 26.388) aunque no rompas nada.' },
        { t: 'h', x: 'Qué dice una autorización' },
        { t: 'lista', items: [
          '**Alcance**: qué IP, dominios o aplicaciones se pueden probar, y cuáles quedan afuera.',
          '**Ventana**: fechas y horarios.',
          '**Reglas de enfrentamiento**: qué está permitido (por ejemplo, nada de denegación de servicio ni ingeniería social).',
          '**Contactos**: a quién avisar si algo se cae o si encontrás algo grave.',
          'Firma de alguien que tenga autoridad real sobre esos sistemas.'
        ] },
        { t: 'h', x: 'Armar el laboratorio' },
        { t: 'p', x: 'Necesitás un hipervisor (VirtualBox, VMware o Proxmox), una VM desde la que vas a trabajar (Kali Linux o Parrot traen las herramientas instaladas) y una o más VM vulnerables a propósito como objetivo.' },
        { t: 'p', x: 'La parte importante es la red. En VirtualBox, el modo **solo anfitrión** (host-only) crea una red entre tus VM y tu computadora, sin salida a internet. Por defecto usa el rango 192.168.56.0/24. El modo **red interna** es todavía más cerrado: solo se ven las VM entre sí. Nunca pongas una máquina vulnerable en modo puente, porque quedaría expuesta a toda tu red de casa.' },
        { t: 'ejemplo', titulo: 'Un laboratorio mínimo', x: 'En una notebook con 16 GB de RAM alcanza con dos VM: Kali con 4 GB y Metasploitable 2 con 512 MB, ambas en una red solo anfitrión. Kali queda en 192.168.56.10 y Metasploitable en 192.168.56.101. Antes de empezar, sacás un snapshot de cada una para volver a cero cuando quieras.' },
        { t: 'h', x: 'Comprobar el aislamiento' },
        { t: 'code', lang: 'bash', x: '# Desde la VM objetivo: no debería tener salida\nping -c 2 1.1.1.1\n\n# Desde Kali: debería ver al objetivo\nping -c 2 192.168.56.101' },
        { t: 'p', x: 'Si la VM vulnerable responde a internet, revisá los adaptadores antes de seguir. Un laboratorio que filtra hacia afuera deja de ser un laboratorio.' }
      ],
      ejercicio: { tipo: 'opcion', consigna: '¿Qué modo de red de VirtualBox NO deberías usar para una máquina vulnerable a propósito?', opciones: ['Red interna', 'Solo anfitrión', 'Puente (bridge)', 'Sin adaptador de red'], correcta: 2, explicacion: 'En modo puente la VM queda en la misma red que tus otros equipos y cualquiera en esa red podría atacarla y usarla para entrar.' }
    },
    {
      id: 'pentesting-2',
      nivel: 'principiante',
      titulo: 'Objetivos para practicar y la metodología',
      minutos: 9,
      contenido: [
        { t: 'p', x: 'No hace falta buscar víctimas: hay máquinas y aplicaciones hechas a propósito para ser vulneradas, y plataformas legales donde practicar con permiso.' },
        { t: 'h', x: 'Objetivos vulnerables a propósito' },
        { t: 'lista', items: [
          '**Metasploitable 2**: una VM Linux de Rapid7 llena de servicios viejos y mal configurados. Ideal para aprender enumeración.',
          '**DVWA** (Damn Vulnerable Web Application): aplicación web en PHP con inyección SQL, XSS, CSRF y más, con niveles de dificultad que muestran el código vulnerable y el corregido.',
          '**OWASP Juice Shop**: tienda web moderna con decenas de desafíos que cubren el OWASP Top 10.',
          '**VulnHub**: VM descargables para tu laboratorio.',
          '**Hack The Box** y **TryHackMe**: plataformas con máquinas en la nube que podés atacar dentro de sus reglas, conectándote por VPN.'
        ] },
        { t: 'nota', x: 'Metasploitable y DVWA son peligrosas fuera del laboratorio. No las expongas a internet ni a tu red local.' },
        { t: 'h', x: 'Una metodología' },
        { t: 'p', x: 'Probar cosas al azar no es pentesting. Las metodologías conocidas (PTES, la guía de pruebas web de OWASP, NIST SP 800-115) coinciden en fases parecidas:' },
        { t: 'lista', items: [
          '**Preacuerdo**: alcance, reglas y autorización por escrito.',
          '**Reconocimiento**: juntar información sobre el objetivo.',
          '**Enumeración**: identificar hosts, puertos, servicios y versiones.',
          '**Análisis de vulnerabilidades**: cruzar versiones y configuraciones con fallas conocidas.',
          '**Explotación**: demostrar que la falla es real, solo dentro del alcance.',
          '**Post-explotación**: evaluar qué impacto tiene ese acceso.',
          '**Informe**: documentar hallazgos y cómo corregirlos.'
        ] },
        { t: 'p', x: 'Cada fase alimenta a la siguiente. Si la enumeración es floja, todo lo demás también. Y el informe no es un trámite del final: es el producto que recibe el cliente.' },
        { t: 'ejemplo', titulo: 'DVWA como clase de defensa', x: 'En DVWA, el módulo de inyección SQL en nivel low arma la consulta pegando lo que escribe el usuario. En nivel impossible usa consultas preparadas con parámetros. Ver los dos códigos lado a lado enseña más sobre cómo corregir la falla que cualquier receta de ataque: el hallazgo en el informe va a recomendar justamente eso.' },
        { t: 'h', x: 'CVE y bases de datos' },
        { t: 'p', x: 'Cada vulnerabilidad pública recibe un identificador CVE, como CVE-2014-0160 (Heartbleed en OpenSSL). En el análisis de vulnerabilidades buscás la versión de un servicio en bases como la NVD para saber qué CVE le afectan.' }
      ],
      ejercicio: { tipo: 'ordenar', consigna: 'Ordená las fases de una prueba de penetración.', items: ['Preacuerdo y autorización', 'Reconocimiento', 'Enumeración', 'Análisis de vulnerabilidades', 'Explotación', 'Informe'], explicacion: 'Sin autorización no empieza nada. Después se junta información, se enumera, se analiza, se demuestra la falla y se documenta.' }
    },
    {
      id: 'pentesting-3',
      nivel: 'intermedio',
      titulo: 'Enumeración con nmap y gestión de evidencias',
      minutos: 12,
      contenido: [
        { t: 'p', x: 'nmap es el escáner de red más usado. Te dice qué equipos están vivos, qué puertos tienen abiertos y qué servicio y versión corre en cada uno. Los ejemplos apuntan a tu red solo anfitrión, 192.168.56.0/24.' },
        { t: 'code', lang: 'bash', x: '# 1. Qué hosts están vivos (sin escanear puertos)\nnmap -sn 192.168.56.0/24\n\n# 2. Escaneo completo del objetivo, guardando la salida\nsudo nmap -sS -sV -sC -p- -oA evidencias/nmap_msf 192.168.56.101' },
        { t: 'h', x: 'Qué hace cada opción' },
        { t: 'lista', items: [
          '`-sn`: descubrimiento de hosts, sin escaneo de puertos.',
          '`-sS`: escaneo SYN. Manda el primer paquete del saludo TCP y no completa la conexión. Necesita root. Sin root, nmap usa `-sT`, que completa la conexión.',
          '`-sV`: pregunta a cada puerto abierto qué servicio y versión corre.',
          '`-sC`: ejecuta los scripts por defecto de NSE, que sacan información extra como títulos de páginas o métodos permitidos.',
          '`-p-`: todos los puertos TCP, del 1 al 65535. Sin esto nmap prueba solo los 1000 más comunes.',
          '`-oA nombre`: guarda la salida en los tres formatos (normal, XML y grepable).',
          '`-O`: intenta identificar el sistema operativo. `-Pn` salta el descubrimiento y trata al host como vivo.'
        ] },
        { t: 'p', x: 'Los estados que vas a ver son **open** (hay un servicio respondiendo), **closed** (el host responde pero no hay nada en ese puerto) y **filtered** (algo, casi siempre un firewall, no deja saber).' },
        { t: 'ejemplo', titulo: 'Leer el resultado', x: 'Contra Metasploitable 2 vas a ver muchos puertos abiertos: FTP, SSH, Telnet, HTTP, MySQL, PostgreSQL y otros. Con -sV cada uno aparece con su versión. Telnet abierto ya es un hallazgo: manda usuario y contraseña sin cifrar. Cada versión vieja es una pista para buscar CVE en la fase siguiente.' },
        { t: 'h', x: 'Evidencias: si no está anotado, no pasó' },
        { t: 'p', x: 'Lo que encontrás vale lo que podés demostrar. Desde el primer comando guardá todo de forma ordenada.' },
        { t: 'code', lang: 'bash', x: 'mkdir -p evidencias/{nmap,capturas,notas}\nscript -a evidencias/notas/sesion_$(date +%F).log\n# ... trabajás ...\nexit\nsha256sum evidencias/nmap/* > evidencias/hashes.txt' },
        { t: 'lista', items: [
          '`script` graba todo lo que pasa en la terminal en un archivo de texto.',
          'Anotá fecha y hora de cada acción importante. Si algo se cae en el sistema del cliente, vas a poder decir qué estabas haciendo.',
          'Capturas de pantalla con nombre descriptivo y referencia al hallazgo.',
          'Los hashes de los archivos de evidencia permiten demostrar después que no se modificaron.',
          'En trabajos reales, las evidencias van cifradas y se borran cuando termina el plazo acordado.'
        ] },
        { t: 'nota', x: 'Escanear una red ajena sin permiso puede violar la ley y los términos de tu proveedor de internet. nmap solo contra tu laboratorio o contra un alcance firmado.' }
      ],
      ejercicio: { tipo: 'respuesta', consigna: '¿Qué opción de nmap usás para escanear todos los puertos TCP, del 1 al 65535?', respuestas: ['-p-', 'p-', '-p 1-65535', '-p1-65535'], pista: 'Es la opción de puertos seguida de un guion solo.', explicacion: '-p- es la forma corta de -p 1-65535. Sin ella, nmap revisa solo los 1000 puertos más comunes.' }
    },
    {
      id: 'pentesting-4',
      nivel: 'avanzado',
      titulo: 'El informe: hallazgos, CVSS y recomendaciones',
      minutos: 12,
      contenido: [
        { t: 'p', x: 'El cliente no paga por ver una terminal con letras verdes, paga por un documento que le diga qué está mal, qué tan grave es y cómo arreglarlo. Un buen pentest con un mal informe es un mal pentest.' },
        { t: 'h', x: 'Estructura' },
        { t: 'lista', items: [
          '**Resumen ejecutivo**: una página para gerencia, sin jerga. Qué se probó, el riesgo general y las tres o cuatro cosas más urgentes.',
          '**Alcance y metodología**: qué estaba incluido, qué no, fechas y enfoque.',
          '**Hallazgos**: uno por sección, ordenados por severidad.',
          '**Anexos**: salidas de herramientas, listas de hosts, detalles técnicos largos.'
        ] },
        { t: 'h', x: 'Cómo se escribe un hallazgo' },
        { t: 'lista', items: [
          'Título claro: qué falla y dónde.',
          'Severidad con su puntaje.',
          'Activos afectados.',
          'Descripción: qué es la falla y por qué existe.',
          'Evidencia: capturas o salidas que permitan reproducirla.',
          'Impacto: qué podría hacer un atacante, en términos del negocio.',
          'Recomendación concreta y referencias (CVE, guías de OWASP o del fabricante).'
        ] },
        { t: 'h', x: 'CVSS, a nivel conceptual' },
        { t: 'p', x: 'CVSS (Common Vulnerability Scoring System), mantenido por FIRST, asigna un puntaje de 0 a 10. La versión 3.1 sigue siendo la más usada y la 4.0 se publicó en 2023. En 3.1 las métricas base son: vector de ataque (AV), complejidad (AC), privilegios requeridos (PR), interacción del usuario (UI), alcance (S) e impacto en confidencialidad, integridad y disponibilidad (C, I, A).' },
        { t: 'code', lang: 'text', x: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H  =  9.8 (Crítica)\n\nNinguna  0.0\nBaja     0.1 - 3.9\nMedia    4.0 - 6.9\nAlta     7.0 - 8.9\nCrítica  9.0 - 10.0' },
        { t: 'p', x: 'Ese vector se lee así: atacable por red, sin complejidad, sin privilegios, sin que nadie haga nada, y con impacto alto en las tres áreas. El puntaje base no lo es todo: un 9.8 en un servidor de pruebas aislado puede ser menos urgente para el cliente que un 6.5 en el sistema de cobros. Explicá ese contexto en el informe.' },
        { t: 'ejemplo', titulo: 'Un hallazgo del laboratorio', x: 'Título: Servicio Telnet expuesto con credenciales en texto plano (192.168.56.101, puerto 23). Evidencia: salida de nmap y una captura de Wireshark donde se lee el usuario y la contraseña. Impacto: cualquiera en la misma red puede capturar credenciales válidas. Recomendación: deshabilitar Telnet, usar SSH con llaves y bloquear el puerto 23 en el firewall.' },
        { t: 'h', x: 'Recomendaciones que se puedan hacer' },
        { t: 'p', x: 'Una recomendación como "actualizar el software" no ayuda. Actualizar vsftpd a la versión que corrige tal CVE, o reemplazarlo por SFTP, sí. Priorizá: primero lo crítico y fácil de corregir, después lo que requiere proyectos más largos. Y ofrecé un retest para verificar las correcciones.' },
        { t: 'nota', x: 'El informe tiene datos sensibles del cliente: mandalo cifrado y solo a los contactos acordados en la autorización.' }
      ],
      ejercicio: { tipo: 'opcion', consigna: 'Un hallazgo tiene un puntaje CVSS base de 7.5. ¿Qué severidad le corresponde?', opciones: ['Baja', 'Media', 'Alta', 'Crítica'], correcta: 2, explicacion: 'En CVSS 3.1, de 7.0 a 8.9 es Alta. Crítica empieza en 9.0.' }
    }
  ],
  quiz: [
    { p: '¿Qué diferencia legalmente a un pentest de un ataque?', o: ['Las herramientas que se usan', 'La autorización por escrito con alcance definido', 'Que se haga de día', 'Que no se rompa nada'], c: 1, e: 'La técnica puede ser la misma. Lo que lo vuelve legal es el permiso del dueño, con alcance y reglas.' },
    { p: '¿Para qué sirve DVWA?', o: ['Para practicar fallas web en un entorno vulnerable a propósito', 'Para proteger servidores en producción', 'Para escanear redes', 'Para cifrar informes'], c: 0, e: 'Es una aplicación vulnerable a propósito para aprender, con versiones del código seguras y no seguras.' },
    { p: '¿Qué hace nmap -sn 192.168.56.0/24?', o: ['Escanea todos los puertos de la red', 'Detecta el sistema operativo', 'Bloquea la red', 'Descubre qué hosts están vivos sin escanear puertos'], c: 3, e: '-sn hace solo descubrimiento de hosts.' },
    { p: '¿Qué hace la opción -sV de nmap?', o: ['Guarda la salida en XML', 'Identifica el servicio y la versión de cada puerto abierto', 'Escanea solo UDP', 'Oculta tu IP'], c: 1, e: 'Con -sV nmap interroga los puertos abiertos para saber qué software corre y en qué versión.' },
    { p: '¿Por qué conviene calcular hashes de los archivos de evidencia?', o: ['Para comprimirlos', 'Para cifrarlos', 'Para poder demostrar después que no se modificaron', 'Para que nmap los lea más rápido'], c: 2, e: 'Si el hash coincide con el que anotaste, el archivo es el mismo que generaste.' },
    { p: 'En el vector CVSS:3.1/AV:N/..., ¿qué significa AV:N?', o: ['Que no tiene vector de ataque', 'Que el impacto es nulo', 'Que no requiere privilegios', 'Que se puede atacar por red'], c: 3, e: 'AV es vector de ataque y N es Network: la falla se explota a través de la red.' }
  ]
});
