window.ZHC_CURSOS = window.ZHC_CURSOS || [];

ZHC_CURSOS.push({
  id: 'desde-cero',
  orden: 1,
  titulo: 'Ciberseguridad desde cero',
  resumen: 'Vas a poder clasificar un incidente con la tríada CIA, estimar un riesgo, explicar qué es defensa en profundidad y mínimo privilegio, y saber qué hacer en las primeras horas cuando algo sale mal.',
  color: 'azul',
  lecciones: [
    {
      id: 'desde-cero-1',
      nivel: 'principiante',
      titulo: 'Qué protege la seguridad: la tríada CIA',
      minutos: 7,
      contenido: [
        { t: 'p', x: 'La seguridad de la información no trata de computadoras sino de datos y de los servicios que dependen de ellos. Para ordenar la discusión se usa un modelo viejo y muy útil, la **tríada CIA**, por las iniciales en inglés de Confidentiality, Integrity y Availability. En castellano: confidencialidad, integridad y disponibilidad.' },
        { t: 'h', x: 'Confidencialidad' },
        { t: 'p', x: 'Que solo lea la información quien está autorizado. Se rompe cuando se filtra una base de clientes, cuando alguien mira una contraseña por encima del hombro o cuando un archivo con datos personales queda público por una mala configuración. Las herramientas típicas son el control de acceso, el cifrado (de los datos guardados y de los que viajan por la red) y la clasificación de la información según su sensibilidad.' },
        { t: 'h', x: 'Integridad' },
        { t: 'p', x: 'Que los datos no se modifiquen sin autorización, ni por accidente ni a propósito. Un cambio silencioso en el CBU de un proveedor dentro de una planilla de pagos es un problema de integridad, aunque nadie se haya llevado ningún dato. Se protege con permisos, firmas digitales, registros de cambios y funciones hash, que permiten comprobar si un archivo es exactamente el mismo que el original.' },
        { t: 'code', lang: 'bash', x: 'sha256sum instalador.iso\n# compará el resultado con el hash que publica el proveedor\n# si cambia un solo bit del archivo, el hash es completamente distinto' },
        { t: 'h', x: 'Disponibilidad' },
        { t: 'p', x: 'Que el servicio funcione cuando se lo necesita. Un ransomware que cifra el servidor de facturación, un disco que muere sin backup o un ataque de denegación de servicio afectan la disponibilidad. Se cuida con copias de seguridad probadas, redundancia, monitoreo y planes de continuidad.' },
        { t: 'ejemplo', titulo: 'Un kiosco con sistema en la nube', x: 'Si un empleado anota la clave del sistema de ventas en un papel pegado al monitor, está en juego la confidencialidad. Si alguien cambia los precios sin permiso, la integridad. Si se corta internet y no hay forma de cobrar, la disponibilidad. Las tres cosas pueden pasar el mismo día y cada una pide una medida distinta: una política de contraseñas, permisos por rol y un modo de venta sin conexión.' },
        { t: 'nota', x: 'Las tres propiedades a veces tiran para lados opuestos. Cifrar todo y pedir tres factores de autenticación mejora la confidencialidad, pero si nadie puede entrar al sistema en una emergencia perdiste disponibilidad. Diseñar seguridad es buscar el equilibrio que tenga sentido para cada caso.' },
        { t: 'p', x: 'Algunos autores agregan **autenticidad** (saber con certeza quién es quién) y **no repudio** (que alguien no pueda negar haber hecho algo, por ejemplo porque lo firmó digitalmente). Son extensiones útiles, pero si entendés bien las tres primeras ya podés clasificar casi cualquier incidente que te cuenten.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: 'Un atacante modifica el monto de transferencias mientras viajan por la red, sin que nadie lo note. ¿Qué propiedad de la tríada se rompe principalmente?',
        opciones: ['Confidencialidad', 'Disponibilidad', 'Integridad', 'No repudio'],
        correcta: 2,
        explicacion: 'Los datos fueron alterados sin autorización. Puede que además alguien los haya leído, pero lo que define el daño es que el monto ya no es el original: eso es integridad.'
      }
    },
    {
      id: 'desde-cero-2',
      nivel: 'principiante',
      titulo: 'Amenazas, vulnerabilidades, riesgo y quién ataca',
      minutos: 8,
      contenido: [
        { t: 'p', x: 'Hay cuatro palabras que se usan mezcladas y no son lo mismo. Si las separás bien, cualquier análisis de seguridad se vuelve más claro.' },
        { t: 'lista', items: [
          '**Activo**: lo que tiene valor y querés proteger. Datos de clientes, un servidor, la reputación del negocio.',
          '**Amenaza**: algo o alguien que puede causar daño. Un delincuente, un empleado descuidado, una inundación.',
          '**Vulnerabilidad**: una debilidad que la amenaza puede aprovechar. Software sin actualizar, una contraseña repetida, una puerta sin llave.',
          '**Riesgo**: la posibilidad de que una amenaza aproveche una vulnerabilidad y dañe un activo.'
        ] },
        { t: 'p', x: 'Una forma simple de estimar el riesgo es combinar probabilidad e impacto. No hace falta precisión matemática: alcanza con una escala de 1 a 5 para cada uno y multiplicar. Lo que importa es poder comparar riesgos entre sí y decidir por dónde empezar.' },
        { t: 'code', lang: 'text', x: 'Riesgo = Probabilidad x Impacto\n\nRouter con clave de fábrica expuesto:  P 4 x I 4 = 16  (alto)\nNotebook vieja sin datos importantes:  P 3 x I 1 = 3   (bajo)' },
        { t: 'p', x: 'Frente a un riesgo hay cuatro respuestas clásicas: **mitigarlo** (poner controles), **transferirlo** (un seguro o un proveedor que asume parte), **evitarlo** (dejar de hacer la actividad riesgosa) o **aceptarlo**, de forma consciente y por escrito.' },
        { t: 'h', x: 'Quién ataca y por qué' },
        { t: 'lista', items: [
          '**Ciberdelincuentes**: buscan plata. Phishing, ransomware, fraude. Son la mayoría de los casos que vas a ver.',
          '**Hacktivistas**: motivación política o social. Suelen hacer desfiguraciones de sitios o filtraciones.',
          '**Grupos patrocinados por estados** (a veces llamados APT): espionaje o sabotaje, con muchos recursos y paciencia.',
          '**Insiders**: gente de adentro, por bronca o por descuido. El descuido es mucho más común que la mala intención.',
          '**Oportunistas**: usan herramientas automáticas que recorren internet buscando lo que esté expuesto, sin importar de quién sea.'
        ] },
        { t: 'ejemplo', titulo: 'La pyme que se creía invisible', x: 'Una pyme piensa que nadie la va a atacar porque es chica. Pero los escaneos automáticos no eligen víctimas por tamaño: buscan, por ejemplo, un escritorio remoto expuesto a internet con contraseña débil. El activo es el servidor contable, la amenaza es un grupo de ransomware, la vulnerabilidad es RDP abierto sin segundo factor, y el riesgo es alto porque tanto la probabilidad como el impacto lo son.' },
        { t: 'nota', x: 'Las vulnerabilidades conocidas públicamente se catalogan con un identificador CVE, por ejemplo CVE-2021-44228, la falla de Log4j conocida como Log4Shell. Buscar los CVE de los productos que usás es una buena forma de saber si tenés que actualizar algo.' }
      ],
      ejercicio: {
        tipo: 'respuesta',
        consigna: 'En tu matriz, una amenaza tiene probabilidad 3 e impacto 5. ¿Qué valor de riesgo te da la fórmula de la lección? Escribí solo el número.',
        respuestas: ['15'],
        pista: 'La fórmula es probabilidad por impacto.',
        explicacion: 'Riesgo = 3 x 5 = 15. En una escala que llega a 25, es un riesgo alto que conviene tratar antes que los de valor bajo.'
      }
    },
    {
      id: 'desde-cero-3',
      nivel: 'intermedio',
      titulo: 'Defensa en profundidad, mínimo privilegio y parches',
      minutos: 10,
      contenido: [
        { t: 'p', x: 'Ningún control es perfecto. Un antivirus no detecta todo, un firewall se puede configurar mal y una persona capacitada igual puede caer en un buen phishing. Por eso se trabaja en capas, lo que se llama **defensa en profundidad**: si una capa falla, la siguiente frena el ataque o al menos avisa.' },
        { t: 'lista', items: [
          '**Física**: acceso al edificio, al rack, a las notebooks.',
          '**Red**: firewall, segmentación (que la red de invitados no vea los servidores), VPN para el acceso remoto.',
          '**Equipo**: sistema actualizado, antimalware, disco cifrado.',
          '**Aplicación**: autenticación fuerte, validación de entradas.',
          '**Datos**: cifrado y backups fuera de línea.',
          '**Personas y procesos**: capacitación, procedimientos claros, revisión de logs.'
        ] },
        { t: 'h', x: 'Mínimo privilegio' },
        { t: 'p', x: 'Cada usuario, servicio o programa tiene que tener solo los permisos que necesita para su tarea, y nada más. Si la cuenta de la cajera no puede instalar software, un adjunto malicioso abierto desde esa cuenta hace mucho menos daño. Lo mismo vale para los servicios: una base de datos que corre como administrador, o una app web que se conecta a la base con un usuario con todos los permisos, agrandan el daño de cualquier falla.' },
        { t: 'code', lang: 'bash', x: '# Linux: crear un usuario de servicio sin shell interactiva\nsudo useradd --system --no-create-home --shell /usr/sbin/nologin appventas\n\n# Ver qué puede hacer con sudo ese usuario\nsudo -l -U appventas' },
        { t: 'p', x: 'Revisá los permisos de forma periódica. Con el tiempo la gente cambia de puesto y acumula accesos que ya no usa. Eso se llama acumulación de privilegios y es un hallazgo clásico de cualquier auditoría.' },
        { t: 'h', x: 'Gestión de parches' },
        { t: 'p', x: 'Una gran parte de los incidentes aprovecha vulnerabilidades que ya tenían parche disponible. Actualizar no es apretar un botón cuando te acordás: es un proceso con pasos.' },
        { t: 'lista', items: [
          '**Inventario**: saber qué equipos y qué software tenés. Lo que no conocés no lo podés parchear.',
          '**Monitoreo y priorización**: seguir los boletines de seguridad de tus proveedores y atender primero lo expuesto a internet y lo que se sabe que está siendo explotado.',
          '**Prueba**: aplicar en un equipo o entorno de prueba antes de producción.',
          '**Despliegue**: en una ventana acordada, con backup previo.',
          '**Verificación**: confirmar que el parche quedó aplicado y que el servicio sigue andando.'
        ] },
        { t: 'ejemplo', titulo: 'Priorizar en un servidor Debian', x: 'En Debian o Ubuntu, `sudo apt update` refresca la lista de paquetes y `apt list --upgradable` muestra qué hay para actualizar. Si aparece una actualización de seguridad de OpenSSH y el servidor tiene SSH expuesto a internet, esa va primera, antes que la actualización de un visor de PDF que nadie usa en ese equipo.' },
        { t: 'nota', x: 'La agencia CISA de Estados Unidos mantiene un catálogo público llamado Known Exploited Vulnerabilities (KEV), con vulnerabilidades que se sabe que están siendo explotadas. Es una buena referencia para decidir qué parchear primero.' }
      ],
      ejercicio: {
        tipo: 'ordenar',
        consigna: 'Ordená los pasos de la gestión de parches.',
        items: [
          'Hacer el inventario de equipos y software',
          'Revisar boletines y priorizar lo expuesto',
          'Probar el parche en un entorno de prueba',
          'Desplegar en producción con backup previo',
          'Verificar que quedó aplicado y que el servicio anda'
        ],
        explicacion: 'Sin inventario no sabés qué parchear; sin priorizar perdés tiempo en lo que no importa; sin probar podés romper producción; y sin verificar no sabés si el riesgo realmente bajó.'
      }
    },
    {
      id: 'desde-cero-4',
      nivel: 'avanzado',
      titulo: 'Respuesta a incidentes: las primeras horas',
      minutos: 12,
      contenido: [
        { t: 'p', x: 'Tarde o temprano algo va a salir mal. La diferencia entre un susto y un desastre suele estar en si había un plan. La referencia más usada es la guía del NIST, la publicación SP 800-61. Su revisión 2 organiza la respuesta en un ciclo de cuatro fases (la revisión 3, de 2025, las reacomoda alrededor de las funciones del NIST CSF 2.0, pero las ideas de fondo son las mismas).' },
        { t: 'lista', items: [
          '**Preparación**: tener contactos, roles, herramientas, backups y logs antes de necesitarlos.',
          '**Detección y análisis**: darse cuenta de que algo pasa y entender qué es, qué alcance tiene y qué tan grave es.',
          '**Contención, erradicación y recuperación**: frenar el daño, eliminar la causa y volver a operar.',
          '**Actividad posterior al incidente**: la revisión de lecciones aprendidas, para que no se repita.'
        ] },
        { t: 'h', x: 'Contener antes de limpiar' },
        { t: 'p', x: 'Ante un equipo infectado, el reflejo es formatear. Pará. Si lo borrás, perdés la evidencia para entender cómo entró el atacante, y si no sabés cómo entró, va a volver a entrar. Lo habitual es aislar el equipo de la red (desconectar el cable o pasarlo a una red de cuarentena) sin apagarlo, porque la memoria RAM tiene información valiosa, como procesos y conexiones, que se pierde al apagar.' },
        { t: 'h', x: 'Preservar la evidencia' },
        { t: 'p', x: 'Todo lo que juntes tiene que poder demostrarse que no fue alterado. Por eso se calcula el hash de cada archivo de evidencia en el momento de obtenerlo y se lleva una **cadena de custodia**: quién tomó qué, cuándo, con qué herramienta y dónde se guardó.' },
        { t: 'code', lang: 'bash', x: '# Registrar quién está conectado y las conexiones activas (Linux)\nwho > evidencia_who.txt\nss -tunap > evidencia_conexiones.txt\nps aux > evidencia_procesos.txt\n\n# Calcular los hashes de lo recolectado\nsha256sum evidencia_*.txt > hashes.txt' },
        { t: 'ejemplo', titulo: 'Un lunes con ransomware', x: 'Varios usuarios no pueden abrir archivos del servidor compartido y aparecen con una extensión rara. Detección: soporte lo reporta y se confirma que es ransomware. Contención: se aísla el servidor y se cortan los accesos remotos. Erradicación: se descubre que entraron por una cuenta de VPN sin segundo factor con una contraseña filtrada; se deshabilita y se cambian credenciales. Recuperación: se restaura desde un backup fuera de línea ya verificado. Lecciones aprendidas: se exige segundo factor en la VPN y se prueba la restauración de backups todos los meses, no solo su creación.' },
        { t: 'p', x: 'Durante el incidente anotá todo con hora: qué viste, qué decidiste y quién lo hizo. Esa línea de tiempo es la base del informe final y de la revisión posterior, y en el momento parece una pérdida de tiempo hasta que alguien pregunta por qué se tomó una decisión.' },
        { t: 'nota', x: 'Si el incidente involucra datos personales o un posible delito, puede haber obligaciones legales de informar o de denunciar. En Argentina rige la Ley 25.326 de Protección de Datos Personales. Antes de comunicar algo hacia afuera, consultá con el área legal.' }
      ],
      ejercicio: {
        tipo: 'ordenar',
        consigna: 'Ordená las fases del ciclo de respuesta a incidentes de la guía NIST SP 800-61 (revisión 2).',
        items: [
          'Preparación',
          'Detección y análisis',
          'Contención, erradicación y recuperación',
          'Actividad posterior al incidente'
        ],
        explicacion: 'Primero te preparás, después detectás y analizás, luego contenés, eliminás la causa y recuperás, y al final revisás qué aprendiste. Es un ciclo: lo aprendido vuelve a la preparación.'
      }
    }
  ],
  quiz: [
    { p: 'Tener un backup fuera de línea que se prueba todos los meses protege principalmente...', o: ['La confidencialidad', 'La disponibilidad', 'La integridad del canal', 'La autenticidad'], c: 1, e: 'El backup permite volver a operar si se pierden o cifran los datos, que es disponibilidad.' },
    { p: 'Un router con la contraseña de fábrica sin cambiar es...', o: ['Una amenaza', 'Un activo', 'Un riesgo aceptado', 'Una vulnerabilidad'], c: 3, e: 'Es una debilidad que una amenaza puede aprovechar. La amenaza sería quien intente entrar.' },
    { p: '¿Qué dice el principio de mínimo privilegio?', o: ['Cada usuario o servicio tiene solo los permisos que necesita para su tarea', 'Los administradores no deben tener contraseña', 'Hay que usar la menor cantidad posible de usuarios', 'Solo root puede leer los logs'], c: 0, e: 'Limitar permisos reduce el daño que se puede hacer si una cuenta o un servicio se ve comprometido.' },
    { p: '¿Cuál es la idea central de la defensa en profundidad?', o: ['Comprar el mejor firewall del mercado', 'Cifrar todo el disco', 'Poner varias capas de controles para que, si una falla, otra frene o avise', 'Esconder los servidores en un lugar físico seguro'], c: 2, e: 'Ningún control es perfecto, por eso se combinan capas físicas, de red, de equipo, de aplicación, de datos y de personas.' },
    { p: 'Detectás un equipo con malware. ¿Qué conviene hacer primero?', o: ['Aislarlo de la red sin apagarlo', 'Formatearlo de inmediato', 'Apagarlo y guardarlo en un cajón', 'Publicar el incidente en redes'], c: 0, e: 'Aislar frena la propagación y no apagar conserva la información de la memoria para el análisis.' },
    { p: '¿Para qué se calcula el hash de cada archivo de evidencia al recolectarlo?', o: ['Para que ocupe menos espacio', 'Para cifrarlo', 'Para poder demostrar después que no fue alterado', 'Para borrarlo de forma segura'], c: 2, e: 'Si el hash calculado más tarde coincide con el original, el archivo es idéntico. Es parte de la cadena de custodia.' }
  ]
});

ZHC_CURSOS.push({
  id: 'hacking-etico',
  orden: 2,
  titulo: 'Hacking ético',
  resumen: 'Vas a entender qué hace legal una prueba de intrusión, cómo se acuerdan el alcance y las reglas, cuáles son las fases de un pentest y cómo se escribe un informe o se reporta una falla de forma responsable.',
  color: 'violeta',
  lecciones: [
    {
      id: 'hacking-etico-1',
      nivel: 'principiante',
      titulo: 'Qué es el hacking ético y por qué el permiso lo es todo',
      minutos: 8,
      contenido: [
        { t: 'p', x: 'Un pentester y un delincuente pueden usar exactamente las mismas herramientas. Lo que los separa es una sola cosa: el permiso. El hacking ético es buscar fallas en sistemas con la autorización expresa de su dueño, con un objetivo acordado (encontrarlas para que se corrijan) y respetando límites definidos de antemano.' },
        { t: 'h', x: 'El marco legal en Argentina' },
        { t: 'p', x: 'En 2008 se sancionó la **Ley 26.388**, conocida como ley de delitos informáticos. No es un código aparte sino una reforma del Código Penal que incorporó, entre otras, figuras como el acceso sin autorización a un sistema o dato informático de acceso restringido, el daño informático (borrar, alterar o inutilizar datos o sistemas), la violación e interceptación de comunicaciones electrónicas y la defraudación mediante manipulación informática.' },
        { t: 'p', x: 'Lo importante para vos: entrar a un sistema ajeno sin permiso puede ser delito aunque no rompas nada, no te lleves datos y tengas buenas intenciones. Avisar después que encontraste una falla no vuelve legal el acceso que ya hiciste.' },
        { t: 'nota', x: 'Este resumen es educativo y no reemplaza asesoramiento legal. Si vas a trabajar en esto, leé el texto completo de la ley y consultá con un abogado para armar tus contratos.' },
        { t: 'h', x: 'La autorización por escrito' },
        { t: 'p', x: 'Un "dale, probá" por mensaje no alcanza. La autorización tiene que ser un documento firmado por alguien que **tenga potestad** sobre los sistemas a probar. Si el responsable de sistemas de una empresa te autoriza a probar un servidor que está alojado en un proveedor de nube, también hay que revisar qué permite ese proveedor.' },
        { t: 'lista', items: [
          'Quién autoriza y en nombre de qué organización.',
          'Qué sistemas entran (direcciones IP, dominios, aplicaciones) y cuáles no.',
          'Fechas y horarios permitidos.',
          'Qué técnicas están permitidas y cuáles prohibidas.',
          'A quién avisar si algo se rompe.',
          'Cómo se guardan y se destruyen los datos que se obtengan.'
        ] },
        { t: 'ejemplo', titulo: 'La tienda online de un amigo', x: 'Un amigo tiene una tienda online y te pide que pruebes si es segura. La tienda corre sobre una plataforma de comercio electrónico de terceros. Tu amigo puede autorizarte sobre su cuenta y su configuración, pero no sobre los servidores de la plataforma, que no son suyos. Lo correcto es acotar el alcance a lo que él controla, dejarlo por escrito y revisar si la plataforma tiene un programa de seguridad propio.' },
        { t: 'p', x: 'Para practicar sin pedirle permiso a nadie, armá tu propio laboratorio: máquinas virtuales vulnerables a propósito, como Metasploitable o DVWA, en una red aislada dentro de tu computadora. Es tuyo, es legal y podés romperlo todas las veces que quieras.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: '¿Qué es lo que hace legal una prueba de intrusión?',
        opciones: ['Que no se roben datos durante la prueba', 'La autorización por escrito de quien tiene potestad sobre los sistemas', 'Que quien prueba tenga buenas intenciones', 'Avisar al dueño después de encontrar la falla'],
        correcta: 1,
        explicacion: 'Las intenciones o el aviso posterior no cambian que el acceso fue sin permiso. Lo que separa una prueba legítima de un delito es la autorización previa, por escrito y de quien puede darla.'
      }
    },
    {
      id: 'hacking-etico-2',
      nivel: 'principiante',
      titulo: 'Alcance y reglas de compromiso',
      minutos: 8,
      contenido: [
        { t: 'p', x: 'Antes de tocar nada se acuerdan dos cosas que suelen ir en el mismo documento: el **alcance** (qué se prueba) y las **reglas de compromiso** (cómo se prueba). Un buen alcance evita discusiones y unas buenas reglas evitan tirar abajo producción un viernes a la tarde.' },
        { t: 'h', x: 'El alcance' },
        { t: 'lista', items: [
          '**Dentro del alcance**: lista explícita de rangos IP, dominios, aplicaciones y entornos (por ejemplo, solo el entorno de prueba).',
          '**Fuera del alcance**: lo que no se toca aunque esté al lado. El servidor de un tercero, el sistema de pagos, el correo.',
          '**Tipo de prueba**: caja negra (sin información previa), caja gris (con un usuario común) o caja blanca (con código y documentación).',
          '**Objetivos**: qué quiere saber el cliente. Si un usuario común puede ver datos de otro, o si alguien de afuera puede llegar a la red interna.'
        ] },
        { t: 'h', x: 'Las reglas de compromiso' },
        { t: 'lista', items: [
          'Ventanas horarias en las que se puede trabajar.',
          'Técnicas prohibidas, como denegación de servicio, ingeniería social o acceso físico, salvo que se pacten aparte.',
          'Qué hacer ante un hallazgo crítico: frenar y avisar de inmediato, no seguir explotando.',
          'Contactos de emergencia de ambos lados, con teléfono.',
          'Manejo de datos: no descargar datos personales; si se ven, se documenta el hallazgo sin copiar el contenido.',
          'Dirección IP de origen desde la que vas a trabajar, para que el equipo de monitoreo te pueda distinguir de un ataque real.'
        ] },
        { t: 'code', lang: 'text', x: 'ALCANCE\n  Incluido:  app.example.com, 203.0.113.0/28\n  Excluido:  pagos.example.com, servidor de correo\n  Tipo:      caja gris (usuario de prueba provisto por el cliente)\n\nREGLAS DE COMPROMISO\n  Horario:           lunes a viernes, 22:00 a 06:00\n  Prohibido:         DoS, ingeniería social, acceso físico\n  Hallazgo crítico:  frenar y llamar al contacto de emergencia\n  IP de origen:      198.51.100.7' },
        { t: 'ejemplo', titulo: 'El subdominio que no estaba en la lista', x: 'El alcance dice `app.example.com` y el rango `203.0.113.0/28`. Durante el reconocimiento aparece `admin.example.com`, que apunta a una IP fuera de ese rango. No lo probás. Lo anotás en el informe como dato del reconocimiento y le preguntás al cliente si quiere ampliar el alcance, por escrito, antes de hacer cualquier cosa con ese sistema.' },
        { t: 'nota', x: 'Si en medio de la prueba aparece algo que no está claro si entra en el alcance, la respuesta por defecto es no. Primero se pregunta, después se prueba, y solo con la ampliación firmada.' },
        { t: 'p', x: 'Las direcciones de los ejemplos (203.0.113.0/24 y 198.51.100.0/24) son rangos reservados para documentación, así que no corresponden a ningún equipo real.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: 'Durante una prueba encontrás un subdominio que no figura en el alcance firmado. ¿Qué hacés?',
        opciones: ['Lo probás rápido, total es del mismo cliente', 'Solo lo escaneás, sin explotar nada', 'Lo ignorás y no lo mencionás en el informe', 'Lo documentás y le consultás al cliente si quiere ampliar el alcance por escrito'],
        correcta: 3,
        explicacion: 'Lo que no está en el alcance no está autorizado, ni siquiera para escanearlo. Pero es información útil para el cliente, así que se informa y se pide una ampliación formal.'
      }
    },
    {
      id: 'hacking-etico-3',
      nivel: 'intermedio',
      titulo: 'Las fases de una prueba de intrusión',
      minutos: 11,
      contenido: [
        { t: 'p', x: 'Las metodologías conocidas (PTES, la guía de pruebas de OWASP, la NIST SP 800-115) usan nombres distintos, pero el recorrido es parecido. Conocer las fases te ayuda a no saltearte pasos y a explicar qué hiciste.' },
        { t: 'h', x: '1. Reconocimiento' },
        { t: 'p', x: 'Juntar información sobre el objetivo. Es **pasivo** cuando no tocás sus sistemas: registros DNS públicos, certificados emitidos, información que la propia empresa publica. Es **activo** cuando interactuás directamente con ellos. El reconocimiento pasivo a veces revela cosas que no deberían estar públicas, y eso ya es un hallazgo.' },
        { t: 'h', x: '2. Escaneo y enumeración' },
        { t: 'p', x: 'Descubrir qué equipos están encendidos, qué puertos tienen abiertos y qué servicios y versiones corren. La herramienta clásica es nmap. En tu laboratorio, con una red solo-anfitrión de VirtualBox (que por defecto usa 192.168.56.0/24), se vería así:' },
        { t: 'code', lang: 'bash', x: '# Descubrir qué equipos responden en la red del laboratorio\nnmap -sn 192.168.56.0/24\n\n# Todos los puertos TCP y la versión de cada servicio de una VM del laboratorio\nnmap -sV -p- 192.168.56.101' },
        { t: 'nota', x: 'Estos comandos son para tu laboratorio o para objetivos dentro de un alcance firmado. Escanear sistemas ajenos sin permiso puede violar contratos y, según lo que hagas después, la ley.' },
        { t: 'h', x: '3. Explotación (en laboratorio)' },
        { t: 'p', x: 'Comprobar si una vulnerabilidad es real y qué permite. En un trabajo profesional se hace con cuidado, buscando demostrar el impacto con el menor riesgo posible: muchas veces alcanza con probar que se puede leer un archivo de prueba, sin tocar datos reales. Para aprender, usá máquinas vulnerables a propósito como Metasploitable 2. Herramientas como Metasploit Framework o Burp Suite Community sirven para esto en contextos autorizados.' },
        { t: 'h', x: '4. Post-explotación' },
        { t: 'p', x: 'Una vez dentro, se evalúa qué más se podría alcanzar: si se pueden escalar privilegios, si desde ese equipo se ve otra parte de la red, qué datos quedarían expuestos. El objetivo es medir el impacto real para el informe, no quedarse. Todo lo que se cree durante la prueba (usuarios, archivos) se anota y se elimina al terminar.' },
        { t: 'h', x: '5. Informe' },
        { t: 'p', x: 'Es lo que recibe el cliente. Sin un informe claro, la prueba no sirve para nada. Lo vemos a fondo en la próxima lección.' },
        { t: 'ejemplo', titulo: 'De un puerto a una recomendación', x: 'En tu laboratorio, el escaneo muestra el puerto 21 con una versión vieja de vsftpd. Buscás esa versión y encontrás un CVE conocido. Lo comprobás contra tu máquina virtual, guardás la evidencia (versión, captura y hora) y en el informe recomendás actualizar o desactivar el servicio. Ese recorrido, de dato a recomendación, es la prueba entera en miniatura.' }
      ],
      ejercicio: {
        tipo: 'ordenar',
        consigna: 'Ordená las fases de una prueba de intrusión.',
        items: ['Reconocimiento', 'Escaneo y enumeración', 'Explotación', 'Post-explotación', 'Informe'],
        explicacion: 'Primero juntás información, después identificás servicios, comprobás las fallas, medís hasta dónde llega el impacto y finalmente lo documentás para el cliente.'
      }
    },
    {
      id: 'hacking-etico-4',
      nivel: 'avanzado',
      titulo: 'Informe, divulgación responsable y bug bounty',
      minutos: 12,
      contenido: [
        { t: 'p', x: 'El informe se escribe para dos públicos: la dirección, que necesita entender el riesgo en una página, y el equipo técnico, que necesita reproducir la falla y corregirla.' },
        { t: 'lista', items: [
          '**Resumen ejecutivo**: qué se probó, qué se encontró y qué tan grave es, sin jerga.',
          '**Alcance y metodología**: fechas, sistemas, tipo de prueba y limitaciones.',
          '**Hallazgos**: uno por sección, con descripción, evidencia, impacto, severidad y recomendación.',
          '**Anexos**: salidas de herramientas, listados de puertos y detalles técnicos.'
        ] },
        { t: 'h', x: 'Medir la severidad' },
        { t: 'p', x: 'Para que la severidad no dependa del humor de quien escribe se usa **CVSS** (Common Vulnerability Scoring System), que da un puntaje de 0 a 10 según cómo se explota la falla y qué impacto tiene. Las bandas son: Ninguna 0.0, Baja 0.1 a 3.9, Media 4.0 a 6.9, Alta 7.0 a 8.9 y Crítica 9.0 a 10.0.' },
        { t: 'code', lang: 'text', x: 'H-03  Listado de directorios en /backup/\nSeveridad: Alta (CVSS 3.1: 7.5)\nDescripción: el servidor web permite listar /backup/ y muestra un\n  archivo clientes.sql de 40 MB descargable sin autenticación.\nEvidencia: captura del listado, 14/11 03:12. No se descargó el archivo.\nRecomendación: deshabilitar el listado de directorios, sacar los\n  backups de la raíz web y cambiar las credenciales que contengan.' },
        { t: 'h', x: 'Divulgación responsable' },
        { t: 'p', x: 'Si notás una falla fuera de un contrato (por ejemplo, usando normalmente un sitio), la práctica aceptada es la **divulgación coordinada**: avisarle al responsable en privado, darle un plazo razonable para corregir y recién después hablar en público. Un plazo muy usado es de 90 días, el que popularizó el equipo Project Zero de Google. Muchos sitios publican cómo reportar en un archivo `/.well-known/security.txt`, definido en el RFC 9116.' },
        { t: 'nota', x: 'Notar una falla mientras usás un sitio no te autoriza a seguir investigándola. No intentes confirmar hasta dónde llega accediendo a datos ajenos: reportá lo que viste y frená ahí.' },
        { t: 'h', x: 'Bug bounty' },
        { t: 'p', x: 'Los programas de bug bounty son invitaciones públicas de una organización a buscar fallas en sistemas puntuales, con reglas y recompensas. Funcionan a través de plataformas como HackerOne, Bugcrowd o Intigriti, o como programas propios. La regla de oro es leer la política completa: qué dominios entran, qué tipos de falla no se pagan, qué está prohibido (casi siempre DoS, ingeniería social y spam) y cómo hay que reportar. Fuera de esas reglas no tenés ninguna cobertura.' },
        { t: 'ejemplo', titulo: 'Un reporte que se paga rápido', x: 'Reportás en un programa que una API devuelve datos de otro usuario si cambiás un número en la ruta. Tu reporte incluye pasos reproducibles usando dos cuentas de prueba tuyas (nunca datos de terceros), el impacto concreto y una sugerencia de corrección. Eso es lo que separa un reporte que se resuelve en días de uno que se cierra como no reproducible.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: 'Según CVSS, ¿qué rango de puntaje corresponde a una severidad Alta?',
        opciones: ['4.0 a 6.9', '7.0 a 8.9', '9.0 a 10.0', '0.1 a 3.9'],
        correcta: 1,
        explicacion: 'Alta va de 7.0 a 8.9. De 9.0 a 10.0 es Crítica, de 4.0 a 6.9 es Media y de 0.1 a 3.9 es Baja.'
      }
    }
  ],
  quiz: [
    { p: '¿Qué hizo la Ley 26.388 de Argentina?', o: ['Creó una agencia nacional de ciberseguridad', 'Reguló el uso de criptomonedas', 'Reformó el Código Penal para incorporar delitos informáticos', 'Obligó a las empresas a hacer pentests anuales'], c: 2, e: 'Es la ley de delitos informáticos de 2008: incorporó al Código Penal figuras como el acceso indebido a sistemas y el daño informático.' },
    { p: '¿Qué contienen las reglas de compromiso?', o: ['Horarios, técnicas prohibidas, contactos de emergencia y manejo de datos', 'La lista de vulnerabilidades encontradas', 'El precio del trabajo', 'Las contraseñas de los sistemas'], c: 0, e: 'Las reglas de compromiso definen cómo se trabaja; el alcance define qué se prueba; los hallazgos van en el informe.' },
    { p: '¿Cuál es un ejemplo de reconocimiento pasivo?', o: ['Escanear los puertos del objetivo con nmap', 'Intentar iniciar sesión con usuarios comunes', 'Enviar pedidos a la aplicación con Burp Suite', 'Consultar registros DNS públicos y certificados emitidos'], c: 3, e: 'Es pasivo porque no interactuás con los sistemas del objetivo; usás información pública.' },
    { p: 'En plena prueba encontrás una falla crítica que expone datos de clientes. ¿Qué hacés?', o: ['Seguís explotando para ver hasta dónde llega', 'Frenás y avisás al contacto de emergencia según las reglas acordadas', 'Descargás una muestra de los datos como prueba', 'Lo dejás para el informe final, dentro de unas semanas'], c: 1, e: 'Un hallazgo crítico se comunica en el momento. Descargar datos personales no hace falta para demostrar el impacto.' },
    { p: '¿Qué define el RFC 9116?', o: ['El formato del informe de pentest', 'El puntaje CVSS', 'El archivo security.txt para publicar cómo reportar vulnerabilidades', 'Las reglas de los programas de bug bounty'], c: 2, e: 'security.txt se publica en /.well-known/ y dice a quién y cómo reportar una falla de seguridad.' },
    { p: 'En un programa de bug bounty, ¿qué pasa si probás algo que la política prohíbe?', o: ['Quedás fuera de la cobertura del programa', 'Te pagan menos', 'No pasa nada si encontraste algo grave', 'La plataforma asume la responsabilidad'], c: 0, e: 'La política del programa es tu autorización. Fuera de ella, estás probando sin permiso.' }
  ]
});

ZHC_CURSOS.push({
  id: 'linux',
  orden: 3,
  titulo: 'Linux y terminal',
  resumen: 'Vas a moverte por la terminal con soltura, manejar permisos y usuarios, encadenar comandos con pipes, buscar en archivos y logs, y escribir un script bash que te ayude a detectar intentos de acceso.',
  color: 'verde',
  lecciones: [
    {
      id: 'linux-1',
      nivel: 'principiante',
      titulo: 'Moverte por el sistema de archivos',
      minutos: 8,
      contenido: [
        { t: 'p', x: 'En Linux todo cuelga de un único árbol que empieza en `/`, la raíz. No hay letras de unidad como C: o D:. Un pendrive o un segundo disco se montan en alguna carpeta de ese árbol, por ejemplo dentro de `/media` o `/mnt`.' },
        { t: 'lista', items: [
          '`/home`: carpetas personales. La tuya es `/home/tuusuario`, que se abrevia `~`.',
          '`/etc`: configuración del sistema y de los servicios.',
          '`/var`: datos que cambian, como los logs en `/var/log`.',
          '`/tmp`: archivos temporales; en muchas distribuciones se vacía al reiniciar.',
          '`/usr`: programas y bibliotecas instalados.',
          '`/bin` y `/sbin`: comandos esenciales (en varias distribuciones modernas son enlaces a `/usr/bin` y `/usr/sbin`).',
          '`/root`: carpeta personal del superusuario.'
        ] },
        { t: 'h', x: 'Dónde estoy y qué hay' },
        { t: 'code', lang: 'bash', x: 'pwd        # muestra la carpeta actual\nls         # lista el contenido\nls -l      # formato largo: permisos, dueño, tamaño, fecha\nls -a      # incluye los ocultos (los que empiezan con punto)\ncd /etc    # ruta absoluta: empieza en /\ncd ..      # sube un nivel\ncd         # vuelve a tu carpeta personal\ncd -       # vuelve a la carpeta anterior' },
        { t: 'p', x: 'Una **ruta absoluta** empieza en `/` y funciona desde cualquier lugar. Una **ruta relativa** parte de donde estás: si estás en `/home/ana`, `cd proyectos` te lleva a `/home/ana/proyectos`. El punto `.` es la carpeta actual y `..` la de arriba. Las opciones de un comando se pueden juntar: `ls -l -a` es lo mismo que `ls -la`.' },
        { t: 'h', x: 'Crear, copiar, mover y borrar' },
        { t: 'code', lang: 'bash', x: 'mkdir -p practica/notas      # crea carpetas, incluidas las intermedias\ntouch practica/notas/a.txt   # crea un archivo vacío\ncp a.txt b.txt               # copia un archivo\ncp -r practica respaldo      # copia una carpeta entera\nmv b.txt c.txt               # mueve o renombra\nrm c.txt                     # borra un archivo\nrm -r respaldo               # borra una carpeta y todo su contenido\ncat a.txt                    # muestra el contenido\nless /etc/os-release         # lo muestra paginado (q para salir)' },
        { t: 'nota', x: '`rm` no manda nada a una papelera: lo que borrás desaparece. Antes de un `rm -r`, hacé un `ls` de lo mismo para ver qué vas a borrar. Y nunca corras comandos copiados de internet sin entender qué hacen.' },
        { t: 'ejemplo', titulo: 'Leer la configuración de SSH', x: 'Querés revisar cómo está configurado el servidor SSH. Hacés `cd /etc/ssh`, después `ls -l` para ver los archivos y `less sshd_config` para leerlo con calma. Dentro de less, la tecla `/` te deja buscar una palabra, por ejemplo `PermitRootLogin`, y `n` salta a la siguiente coincidencia.' },
        { t: 'p', x: 'Usá la tecla Tab para autocompletar nombres de archivos y comandos, y las flechas para recorrer los comandos anteriores. Ahorra tiempo y evita errores de tipeo.' }
      ],
      ejercicio: {
        tipo: 'respuesta',
        consigna: '¿Qué comando lista el contenido de la carpeta actual en formato largo e incluyendo los archivos ocultos?',
        respuestas: ['ls -la', 'ls -al', 'ls -l -a', 'ls -a -l'],
        pista: 'Combiná la opción de formato largo con la que muestra los ocultos.',
        explicacion: '`-l` da el formato largo y `-a` incluye los archivos que empiezan con punto. Se pueden escribir juntas (`ls -la`) o separadas.'
      }
    },
    {
      id: 'linux-2',
      nivel: 'principiante',
      titulo: 'Permisos, dueños, usuarios y sudo',
      minutos: 10,
      contenido: [
        { t: 'p', x: 'Cada archivo tiene un dueño, un grupo y tres juegos de permisos: para el dueño (u), para el grupo (g) y para el resto (o). Cada juego dice si se puede leer (r), escribir (w) y ejecutar (x).' },
        { t: 'code', lang: 'text', x: '$ ls -l informe.txt\n-rw-r----- 1 ana contable 2048 nov 14 10:30 informe.txt' },
        { t: 'p', x: 'Leelo así: el primer carácter es el tipo (`-` archivo, `d` carpeta, `l` enlace). Después vienen `rw-` para ana (lee y escribe), `r--` para el grupo contable (solo lee) y `---` para el resto (nada). En una carpeta, la `x` significa poder entrar en ella.' },
        { t: 'h', x: 'chmod con números' },
        { t: 'p', x: 'Cada permiso vale un número: r = 4, w = 2, x = 1. Se suman por juego. `rw-` es 4 + 2 = 6, `r--` es 4 y `---` es 0. Así, `rw-r-----` se escribe 640.' },
        { t: 'code', lang: 'bash', x: 'chmod 640 informe.txt          # rw- r-- ---\nchmod 755 script.sh            # rwx r-x r-x\nchmod 600 ~/.ssh/id_ed25519    # solo el dueño lee y escribe\nchmod u+x script.sh            # forma simbólica: suma ejecución al dueño\nchmod o-r datos.csv            # le quita la lectura al resto' },
        { t: 'h', x: 'chown: cambiar dueño y grupo' },
        { t: 'code', lang: 'bash', x: 'sudo chown ana informe.txt                     # nuevo dueño\nsudo chown ana:contable informe.txt            # dueño y grupo\nsudo chown -R www-data:www-data /var/www/sitio # recursivo' },
        { t: 'h', x: 'Usuarios, root y sudo' },
        { t: 'p', x: '`root` es el superusuario: puede hacer cualquier cosa, incluso romper el sistema. Por eso no se trabaja logueado como root. Se usa `sudo` para ejecutar un comando puntual con privilegios, y cada uso queda registrado en los logs.' },
        { t: 'code', lang: 'bash', x: 'whoami                       # qué usuario sos\nid                           # tu UID y tus grupos\nsudo apt update              # un comando puntual como root\nsudo adduser pedro           # crear un usuario (Debian y Ubuntu)\nsudo usermod -aG sudo pedro  # sumarlo al grupo sudo (en RHEL el grupo es wheel)' },
        { t: 'nota', x: 'Las claves privadas de SSH tienen que tener permisos 600. Si quedan legibles para otros, el cliente de OpenSSH se niega a usarlas y avisa que los permisos están demasiado abiertos. Es mínimo privilegio aplicado.' },
        { t: 'ejemplo', titulo: 'El chmod 777 que parecía una solución', x: 'La carpeta de un sitio web pertenece a `www-data`, el usuario con el que corren Apache o Nginx en Debian. Algo no andaba y alguien le dio `chmod -R 777` para salir del paso. Ahora cualquier usuario del sistema, o cualquier proceso comprometido, puede modificar los archivos del sitio. Lo correcto es arreglar el dueño con chown y dar solo lo necesario, típicamente 644 para archivos y 755 para carpetas.' }
      ],
      ejercicio: {
        tipo: 'respuesta',
        consigna: 'Escribí el comando para que informe.txt quede con lectura y escritura para el dueño, solo lectura para el grupo y nada para el resto.',
        respuestas: ['chmod 640 informe.txt', 'chmod 0640 informe.txt', 'chmod u=rw,g=r,o= informe.txt'],
        pista: 'r = 4, w = 2, x = 1. Sumá por cada juego: dueño, grupo, resto.',
        explicacion: 'Dueño rw = 6, grupo r = 4, resto nada = 0. Por eso es `chmod 640 informe.txt`. También vale la forma simbólica `chmod u=rw,g=r,o= informe.txt`.'
      }
    },
    {
      id: 'linux-3',
      nivel: 'intermedio',
      titulo: 'Procesos, redirecciones, pipes, grep y find',
      minutos: 12,
      contenido: [
        { t: 'h', x: 'Procesos' },
        { t: 'p', x: 'Cada programa en ejecución es un proceso con un número que lo identifica, el PID. Saber listarlos y frenarlos es lo primero que vas a necesitar cuando algo se cuelga o consume de más.' },
        { t: 'code', lang: 'bash', x: 'ps aux                 # todos los procesos\nps aux | grep nginx    # filtrar por nombre\ntop                    # vista en vivo (q para salir)\nkill 1234              # le pide al proceso 1234 que termine (SIGTERM)\nkill -9 1234           # lo mata a la fuerza (SIGKILL), último recurso\nsystemctl status ssh   # estado de un servicio' },
        { t: 'h', x: 'Redirecciones' },
        { t: 'p', x: 'Todo proceso tiene tres canales: entrada estándar (0), salida estándar (1) y salida de errores (2). Podés mandarlos a archivos en lugar de a la pantalla:' },
        { t: 'code', lang: 'bash', x: 'ls /etc > lista.txt                # salida a un archivo (lo pisa)\nls /var >> lista.txt               # agrega al final\nfind / -name "*.conf" 2> /dev/null # descarta los errores\ncomando > todo.log 2>&1            # salida y errores al mismo archivo\nsort < nombres.txt                 # toma la entrada desde un archivo' },
        { t: 'h', x: 'Pipes' },
        { t: 'p', x: 'El carácter `|` conecta la salida de un comando con la entrada del siguiente. Así armás herramientas chicas que juntas hacen mucho.' },
        { t: 'code', lang: 'bash', x: 'cut -d: -f1 /etc/passwd | sort   # usuarios del sistema, ordenados\nps aux | wc -l                    # cuántas líneas tiene la lista de procesos\nhistory | tail -20                # tus últimos 20 comandos' },
        { t: 'p', x: 'Leé el primer ejemplo de derecha a izquierda para entenderlo: `cut` corta cada línea de /etc/passwd por los dos puntos y se queda con el primer campo (el nombre de usuario), y `sort` ordena el resultado. Ninguno de los dos comandos sabe nada del otro; el pipe es lo que los une.' },
        { t: 'h', x: 'grep: buscar dentro de archivos' },
        { t: 'p', x: 'grep muestra las líneas que contienen un texto o un patrón. Es la herramienta que más vas a usar para revisar logs y configuraciones, sola o al final de un pipe.' },
        { t: 'code', lang: 'bash', x: 'grep root /etc/passwd                # líneas que contienen root\ngrep -i error app.log                # sin distinguir mayúsculas\ngrep -n "Failed" /var/log/auth.log   # con número de línea\ngrep -r "password" /etc/miapp/       # recursivo en una carpeta\ngrep -v "^#" /etc/ssh/sshd_config    # todo menos las líneas de comentario' },
        { t: 'h', x: 'find: buscar archivos' },
        { t: 'p', x: 'find recorre carpetas y filtra por nombre, tipo, tamaño, fecha o permisos. Buscar desde `/` genera muchos errores de permiso denegado; por eso se los manda a `/dev/null`.' },
        { t: 'code', lang: 'bash', x: 'find /home -name "*.pdf"                 # por nombre\nfind /var/log -mtime -1                  # modificados en el último día\nfind / -type f -size +100M 2>/dev/null   # archivos de más de 100 MB\nfind / -perm -4000 -type f 2>/dev/null   # archivos con el bit SUID' },
        { t: 'ejemplo', titulo: 'Auditar binarios SUID', x: 'Un programa con el bit SUID se ejecuta con los permisos de su dueño, que muchas veces es root. Listarlos con el último find y compararlos con la lista del mismo sistema recién instalado te permite detectar un SUID que alguien agregó. Una copia de bash en `/tmp` con SUID de root, por ejemplo, es una señal clarísima de compromiso.' },
        { t: 'nota', x: '`kill -9` no le da al proceso la oportunidad de cerrar archivos ni de guardar nada. Probá siempre primero con `kill` a secas.' }
      ],
      ejercicio: {
        tipo: 'respuesta',
        consigna: 'Escribí el comando que busca la palabra error dentro de app.log sin distinguir mayúsculas de minúsculas.',
        respuestas: ['grep -i error app.log', 'grep -i "error" app.log', "grep -i 'error' app.log", 'grep error -i app.log', 'cat app.log | grep -i error'],
        pista: 'Es grep con la opción que ignora mayúsculas.',
        explicacion: '`grep -i error app.log` encuentra error, Error y ERROR. Sin `-i`, grep distingue mayúsculas de minúsculas.'
      }
    },
    {
      id: 'linux-4',
      nivel: 'avanzado',
      titulo: 'Logs, journalctl y un script bash defensivo',
      minutos: 13,
      contenido: [
        { t: 'p', x: 'Cuando algo pasa en un servidor, los logs son el primer lugar donde mirar. En Linux conviven dos sistemas: los archivos de texto clásicos en `/var/log`, que escribe un servicio como rsyslog, y el journal de systemd, que se consulta con `journalctl`. En algunas instalaciones recientes, como Debian 12, rsyslog no viene por defecto y todo queda solo en el journal.' },
        { t: 'lista', items: [
          '`/var/log/auth.log` (Debian y Ubuntu) o `/var/log/secure` (RHEL, Rocky, Fedora): inicios de sesión, sudo y SSH.',
          '`/var/log/syslog` (Debian y Ubuntu) o `/var/log/messages` (RHEL): mensajes generales del sistema.',
          '`/var/log/nginx/` o `/var/log/apache2/`: accesos y errores del servidor web.',
          '`/var/log/dpkg.log` (Debian y Ubuntu): qué paquetes se instalaron y cuándo.'
        ] },
        { t: 'h', x: 'journalctl' },
        { t: 'code', lang: 'bash', x: 'journalctl -u ssh                        # logs del servicio ssh (sshd en RHEL)\njournalctl -u ssh --since "1 hour ago"   # solo la última hora\njournalctl -p err -b                     # errores desde el último arranque\njournalctl -f                            # seguir en vivo\ntail -f /var/log/auth.log                # lo mismo con un archivo de texto' },
        { t: 'h', x: 'Un script para detectar fuerza bruta en SSH' },
        { t: 'p', x: 'Cada intento fallido de contraseña en SSH deja una línea como esta:' },
        { t: 'code', lang: 'text', x: 'Nov 14 03:12:45 srv sshd[2210]: Failed password for root from 203.0.113.45 port 51122 ssh2' },
        { t: 'p', x: 'La IP está cuatro campos antes del final, tanto si el usuario existe como si aparece como invalid user. Con awk la sacás usando `$(NF-3)`, donde NF es la cantidad de campos de la línea. Después la contás y ordenás:' },
        { t: 'code', lang: 'bash', x: '#!/bin/bash\n# intentos_ssh.sh: cuenta intentos fallidos de SSH por IP\nLOG="${1:-/var/log/auth.log}"\n\nif [ ! -r "$LOG" ]; then\n  echo "No puedo leer $LOG (probá con sudo)"\n  exit 1\nfi\n\necho "Intentos fallidos por IP en $LOG:"\ngrep "Failed password" "$LOG" \\\n  | awk \'{print $(NF-3)}\' \\\n  | sort | uniq -c | sort -nr | head -10' },
        { t: 'code', lang: 'bash', x: 'chmod +x intentos_ssh.sh\nsudo ./intentos_ssh.sh\nsudo ./intentos_ssh.sh /var/log/auth.log.1' },
        { t: 'p', x: '`"${1:-/var/log/auth.log}"` usa el primer argumento y, si no hay, un valor por defecto. `[ ! -r "$LOG" ]` comprueba que el archivo se pueda leer. `uniq -c` cuenta líneas repetidas que están una al lado de la otra, por eso antes hay que ordenar con sort. Al final, `sort -nr` ordena por número de mayor a menor y `head -10` deja las diez primeras.' },
        { t: 'ejemplo', titulo: 'Una IP con miles de intentos', x: 'Corrés el script y una IP aparece con 4300 intentos en una noche. No es alguien que se olvidó la clave: es un ataque automático de diccionario. Las medidas: desactivar el login por contraseña y usar solo claves (`PasswordAuthentication no` en sshd_config), prohibir el acceso directo de root (`PermitRootLogin no`) y sumar una herramienta como fail2ban, que bloquea IPs leyendo estas mismas líneas del log.' },
        { t: 'nota', x: 'Si tu servidor solo usa el journal, cambiá la fuente del grep: `journalctl -u ssh --no-pager | grep "Failed password"` produce las mismas líneas. Y antes de tocar sshd_config, dejá una segunda sesión abierta para no quedarte afuera si algo sale mal.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: 'En el pipe `sort | uniq -c`, ¿por qué hace falta el sort antes de uniq?',
        opciones: ['Porque uniq solo funciona con números', 'Porque uniq solo agrupa líneas repetidas que están una al lado de la otra', 'Porque sort elimina las líneas vacías', 'No hace falta, es solo para que se vea prolijo'],
        correcta: 1,
        explicacion: 'uniq compara cada línea con la anterior. Si la misma IP aparece en líneas separadas, sin ordenar la contaría varias veces por separado.'
      }
    }
  ],
  quiz: [
    { p: '¿En qué carpeta se guarda la configuración del sistema y de los servicios?', o: ['/home', '/var', '/etc', '/tmp'], c: 2, e: 'En /etc están, por ejemplo, /etc/ssh/sshd_config y /etc/passwd.' },
    { p: '¿Qué permisos deja `chmod 600 archivo`?', o: ['Lectura y escritura para todos', 'Lectura y escritura solo para el dueño', 'Lectura para el dueño y el grupo', 'Ejecución para el dueño'], c: 1, e: '6 = r + w para el dueño, 0 para el grupo y 0 para el resto. Es lo que necesita una clave privada de SSH.' },
    { p: '¿Para qué sirve `sudo`?', o: ['Para ejecutar un comando puntual con privilegios de otro usuario, normalmente root', 'Para cambiar el dueño de un archivo', 'Para iniciar sesión directamente como root', 'Para borrar usuarios'], c: 0, e: 'sudo eleva privilegios para un comando concreto y lo registra, en lugar de trabajar todo el tiempo como root.' },
    { p: '¿Qué hace `comando > salida.txt 2>&1`?', o: ['Manda solo los errores a salida.txt', 'Agrega la salida al final del archivo', 'Lee la entrada desde salida.txt', 'Manda la salida estándar y los errores al mismo archivo'], c: 3, e: '`>` redirige la salida estándar y `2>&1` manda los errores (canal 2) al mismo lugar que la salida (canal 1).' },
    { p: '¿Qué busca `find / -perm -4000 -type f`?', o: ['Archivos de más de 4000 bytes', 'Archivos modificados hace 4000 minutos', 'Archivos con el bit SUID', 'Archivos con permisos 4000 exactos para el resto'], c: 2, e: '4000 es el bit SUID. Revisar esos binarios es una tarea clásica de auditoría.' },
    { p: 'En Debian o Ubuntu con rsyslog, ¿dónde mirás los intentos de inicio de sesión por SSH?', o: ['/var/log/auth.log', '/var/log/dpkg.log', '/etc/ssh/sshd_config', '/var/log/nginx/access.log'], c: 0, e: 'auth.log registra autenticaciones, sudo y SSH. En RHEL el equivalente es /var/log/secure, y con journal podés usar journalctl -u ssh.' }
  ]
});

ZHC_CURSOS.push({
  id: 'redes',
  orden: 4,
  titulo: 'Redes informáticas',
  resumen: 'Vas a entender cómo viaja un paquete de punta a punta, calcular subredes a mano, reconocer los puertos y servicios más comunes y leer una captura de Wireshark para distinguir tráfico normal de uno sospechoso.',
  color: 'azul',
  lecciones: [
    {
      id: 'redes-1',
      nivel: 'principiante',
      titulo: 'Modelos OSI y TCP/IP, TCP y UDP',
      minutos: 10,
      contenido: [
        { t: 'p', x: 'Para que dos equipos se comuniquen tienen que ponerse de acuerdo en muchas cosas a la vez: cómo se mandan los bits por el cable, cómo se encuentra al destinatario, cómo se ordenan los datos. Los modelos en capas separan esos problemas para que cada uno se resuelva por su lado.' },
        { t: 'h', x: 'El modelo OSI' },
        { t: 'lista', items: [
          '**1 Física**: bits, cables, señales, la parte de radio del Wi-Fi.',
          '**2 Enlace de datos**: tramas dentro de una red local, direcciones MAC, switches.',
          '**3 Red**: direcciones IP y enrutamiento entre redes, routers.',
          '**4 Transporte**: TCP y UDP, puertos.',
          '**5 Sesión**: establecer y mantener diálogos entre aplicaciones.',
          '**6 Presentación**: formato y codificación de los datos.',
          '**7 Aplicación**: HTTP, DNS, SMTP, lo que usa el programa.'
        ] },
        { t: 'p', x: 'TCP/IP, el modelo que se usa en la práctica, resume todo en cuatro capas: Acceso a la red (1 y 2 de OSI), Internet (3), Transporte (4) y Aplicación (5, 6 y 7). OSI sigue siendo el vocabulario común: cuando alguien dice que hay un problema de capa 2, está hablando de switches y direcciones MAC.' },
        { t: 'p', x: 'Cada capa le agrega su encabezado a lo que recibe de la capa de arriba, lo que se llama **encapsulamiento**. Un pedido HTTP va dentro de un segmento TCP, que va dentro de un paquete IP, que va dentro de una trama Ethernet. El receptor lo desarma en el orden inverso.' },
        { t: 'h', x: 'TCP y UDP' },
        { t: 'p', x: '**TCP** es orientado a conexión: numera los datos, confirma lo recibido, retransmite lo perdido y entrega todo en orden. Lo usan la web, el correo y SSH. **UDP** manda datagramas sin conexión ni confirmación: es más liviano y sirve cuando un dato perdido importa menos que la demora, como en llamadas de voz, juegos en línea o la mayoría de las consultas DNS.' },
        { t: 'h', x: 'El handshake de tres pasos' },
        { t: 'code', lang: 'text', x: 'Cliente                               Servidor\n   | ---- SYN (seq=x) ------------------> |\n   | <--- SYN-ACK (seq=y, ack=x+1) ------ |\n   | ---- ACK (ack=y+1) ----------------> |\n            conexión establecida' },
        { t: 'p', x: 'El cliente pide la conexión con SYN, el servidor acepta con SYN-ACK y el cliente confirma con ACK. Para cerrar se usa FIN, y RST corta de golpe. Si a un SYN le contestan con RST, el puerto está cerrado; si no contesta nada, probablemente un firewall está descartando el paquete.' },
        { t: 'ejemplo', titulo: 'Un solo clic, cuatro protocolos', x: 'Abrís una página con HTTPS. Primero tu equipo hace una consulta DNS, normalmente por UDP al puerto 53, para saber la IP del servidor. Después hace el handshake TCP con el puerto 443, negocia TLS para cifrar el canal y recién ahí viaja el pedido HTTP. Protocolos de capas distintas trabajando juntos para algo que parece instantáneo.' }
      ],
      ejercicio: {
        tipo: 'ordenar',
        consigna: 'Ordená las capas del modelo OSI desde la 1 hasta la 7.',
        items: ['Física', 'Enlace de datos', 'Red', 'Transporte', 'Sesión', 'Presentación', 'Aplicación'],
        explicacion: 'De abajo hacia arriba: Física, Enlace de datos, Red, Transporte, Sesión, Presentación y Aplicación.'
      }
    },
    {
      id: 'redes-2',
      nivel: 'principiante',
      titulo: 'Direcciones IP, puertos, DHCP y DNS',
      minutos: 10,
      contenido: [
        { t: 'p', x: 'Una dirección IPv4 tiene 32 bits, escritos como cuatro números de 0 a 255 separados por puntos. Una parte identifica la red y otra el equipo dentro de esa red. La **máscara** dice dónde está el corte: los bits en 1 son la red, los bits en 0 son el equipo.' },
        { t: 'code', lang: 'text', x: 'IP:       192.168.1.20    11000000.10101000.00000001.00010100\nMáscara:  255.255.255.0   11111111.11111111.11111111.00000000\nRed:      192.168.1.0' },
        { t: 'p', x: 'Si dos equipos tienen la misma parte de red, se hablan directamente. Si no, el paquete va a la **puerta de enlace**, que es el router.' },
        { t: 'h', x: 'Direcciones especiales' },
        { t: 'p', x: 'El RFC 1918 reserva tres rangos para redes internas, que no se enrutan en internet: `10.0.0.0/8`, `172.16.0.0/12` (de 172.16.0.0 a 172.31.255.255) y `192.168.0.0/16`. Además, `127.0.0.1` es la propia máquina (loopback) y una dirección `169.254.x.x` suele indicar que el equipo no consiguió IP por DHCP.' },
        { t: 'h', x: 'Puertos comunes' },
        { t: 'p', x: 'La IP te lleva al equipo; el puerto, al servicio dentro del equipo. Estos son los que más vas a ver:' },
        { t: 'lista', items: [
          '20 y 21 FTP, 22 SSH, 23 Telnet (sin cifrar, evitalo)',
          '25 SMTP, 110 POP3, 143 IMAP',
          '53 DNS, 67 y 68 DHCP',
          '80 HTTP, 443 HTTPS',
          '445 SMB, 3306 MySQL, 3389 RDP'
        ] },
        { t: 'h', x: 'DHCP' },
        { t: 'p', x: 'Cuando conectás un equipo, no le escribís la IP a mano: se la pide a un servidor DHCP en cuatro mensajes, conocidos como DORA. **Discover** (el cliente pregunta quién reparte direcciones), **Offer** (el servidor ofrece una), **Request** (el cliente la pide) y **Acknowledge** (el servidor confirma). Junto con la IP entrega la máscara, la puerta de enlace y los servidores DNS.' },
        { t: 'h', x: 'DNS' },
        { t: 'p', x: 'DNS traduce nombres a direcciones IP. Los tipos de registro que conviene conocer son `A` (IPv4), `AAAA` (IPv6), `CNAME` (alias de otro nombre), `MX` (servidores de correo), `TXT` (texto libre, usado por ejemplo para SPF) y `NS` (servidores responsables de la zona).' },
        { t: 'code', lang: 'bash', x: 'ip a                    # tus interfaces y direcciones (Linux)\nip route                # tu puerta de enlace\nnslookup example.com    # consulta DNS (Linux, Windows y macOS)\ndig example.com MX      # registros MX (Linux y macOS)\nipconfig /all           # interfaces, DHCP y DNS en Windows' },
        { t: 'ejemplo', titulo: 'La notebook que no navega', x: 'Una notebook muestra la IP 169.254.37.10 y no puede abrir ninguna página. Esa dirección indica que no recibió respuesta del servidor DHCP y se asignó una por su cuenta. El problema no es el navegador ni el DNS: hay que revisar el cable, la conexión Wi-Fi o el servicio DHCP del router.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: '¿Cuál de estas direcciones pertenece a un rango privado del RFC 1918?',
        opciones: ['172.32.0.5', '192.169.1.1', '10.20.30.40', '11.0.0.1'],
        correcta: 2,
        explicacion: '10.20.30.40 está dentro de 10.0.0.0/8. 172.32.0.5 queda fuera de 172.16.0.0/12, que termina en 172.31.255.255, y 192.169 no es 192.168.'
      }
    },
    {
      id: 'redes-3',
      nivel: 'intermedio',
      titulo: 'CIDR, subredes y NAT',
      minutos: 12,
      contenido: [
        { t: 'p', x: 'La notación **CIDR** escribe la máscara como la cantidad de bits en 1: `/24` es 255.255.255.0 y `/16` es 255.255.0.0. Los bits que quedan para los equipos definen el tamaño de la red. Con h bits de host hay 2 elevado a la h direcciones, y se pueden usar todas menos dos: la primera es la dirección de red y la última es el broadcast.' },
        { t: 'code', lang: 'text', x: 'CIDR  Máscara           Direcciones  Hosts usables\n/24   255.255.255.0     256          254\n/25   255.255.255.128   128          126\n/26   255.255.255.192    64           62\n/27   255.255.255.224    32           30\n/28   255.255.255.240    16           14\n/30   255.255.255.252     4            2' },
        { t: 'h', x: 'Cálculo resuelto: 192.168.10.77/26' },
        { t: 'code', lang: 'text', x: 'Paso 1. Bits de host: 32 - 26 = 6  ->  bloques de 2^6 = 64 direcciones\n        Máscara: 256 - 64 = 192    ->  255.255.255.192\n\nPaso 2. Bloques del último octeto: 0, 64, 128, 192\n        El 77 cae en el bloque que va de 64 a 127\n\nPaso 3. Red:           192.168.10.64\n        Broadcast:     192.168.10.127\n        Hosts usables: 192.168.10.65 a 192.168.10.126 (62 equipos)' },
        { t: 'p', x: 'El truco de restar la máscara a 256 te da el tamaño del bloque cuando el corte está en el último octeto. Una vez que tenés el tamaño, la red es el múltiplo de ese tamaño que queda justo por debajo de la IP, y el broadcast es el número anterior al bloque siguiente.' },
        { t: 'ejemplo', titulo: 'Dividir la red de una oficina', x: 'Una oficina tiene 192.168.10.0/24 y quiere separar cuatro redes: administración, ventas, cámaras e invitados, con hasta 50 equipos cada una. Para cuatro subredes hacen falta 2 bits prestados (2 elevado a la 2 es 4), así que se pasa a /26, con 62 hosts usables en cada una: .0/26, .64/26, .128/26 y .192/26. Separar las cámaras y los invitados del resto no es solo prolijidad: con reglas de firewall entre subredes, una cámara comprometida no llega a la PC de administración.' },
        { t: 'h', x: 'NAT' },
        { t: 'p', x: 'En tu casa hay muchos equipos con IP privadas y normalmente una sola IP pública. El router hace **NAT**, en su variante con traducción de puertos (también llamada PAT o NAT con sobrecarga): cuando un equipo sale a internet, reemplaza la IP y el puerto de origen por los suyos y anota la traducción en una tabla para saber a quién devolverle la respuesta.' },
        { t: 'code', lang: 'text', x: 'Adentro                 Lo que ve internet\n192.168.1.20:51000  ->  203.0.113.9:40001  ->  servidor:443\n192.168.1.21:51000  ->  203.0.113.9:40002  ->  servidor:443' },
        { t: 'p', x: 'Una consecuencia: desde internet no se puede iniciar una conexión hacia un equipo interno salvo que configures un **reenvío de puertos**. Eso protege bastante, pero NAT no es un firewall: cada puerto que reenviás es una puerta abierta hacia adentro. Además, muchos proveedores usan CGNAT, una capa extra de NAT de su lado, y por eso a veces un reenvío de puertos bien configurado igual no funciona.' }
      ],
      ejercicio: {
        tipo: 'respuesta',
        consigna: '¿Cuál es la dirección de broadcast de la red a la que pertenece 10.0.0.50/27?',
        respuestas: ['10.0.0.63'],
        pista: 'Un /27 deja 5 bits de host, o sea bloques de 32. ¿Entre qué múltiplos de 32 cae el 50?',
        explicacion: 'Los bloques de /27 en el último octeto son 0, 32, 64, 96... El 50 cae entre 32 y 63, así que la red es 10.0.0.32 y el broadcast 10.0.0.63.'
      }
    },
    {
      id: 'redes-4',
      nivel: 'avanzado',
      titulo: 'Firewalls y lectura de capturas con Wireshark',
      minutos: 14,
      contenido: [
        { t: 'p', x: 'Un firewall decide qué tráfico pasa según reglas: origen, destino, puerto, protocolo y, en los firewalls con estado, si el paquete pertenece a una conexión ya establecida. La política sana es **denegar por defecto** y abrir solo lo necesario.' },
        { t: 'code', lang: 'bash', x: 'sudo ufw default deny incoming\nsudo ufw default allow outgoing\nsudo ufw allow from 192.168.1.0/24 to any port 22 proto tcp\nsudo ufw allow 443/tcp\nsudo ufw enable\nsudo ufw status verbose' },
        { t: 'p', x: 'ufw es una interfaz sencilla que, por debajo, carga reglas en el firewall del kernel (nftables o iptables). Acá se rechaza todo lo entrante, se permite SSH solo desde la red local y HTTPS desde cualquier lado. Si estás conectado por SSH y activás el firewall sin permitir el puerto 22 desde tu IP, te quedás afuera.' },
        { t: 'h', x: 'Wireshark: qué estás mirando' },
        { t: 'p', x: 'Wireshark captura los paquetes de una interfaz y los muestra decodificados capa por capa. La ventana tiene tres partes: la lista de paquetes (uno por línea, con número, tiempo, origen, destino, protocolo y un resumen), el detalle del paquete elegido desplegado por capas (Frame, Ethernet, IP, TCP y la aplicación) y los bytes en hexadecimal.' },
        { t: 'nota', x: 'Capturá solo en redes propias o con autorización. El tráfico ajeno puede tener datos personales y su interceptación sin permiso está penada por la ley.' },
        { t: 'h', x: 'Filtros de visualización útiles' },
        { t: 'code', lang: 'text', x: 'ip.addr == 192.168.1.20                    tráfico desde o hacia esa IP\ntcp.port == 443                            todo lo que use el puerto 443\ndns                                        consultas y respuestas DNS\ntcp.flags.syn == 1 && tcp.flags.ack == 0   inicios de conexión\ntcp.flags.reset == 1                       conexiones rechazadas o cortadas\nhttp.request                               pedidos HTTP sin cifrar\ntcp.analysis.retransmission                retransmisiones (red con problemas)' },
        { t: 'p', x: 'Con un paquete TCP seleccionado, el clic derecho y la opción Follow, TCP Stream (Seguir, flujo TCP) muestra la conversación completa entre los dos extremos, ideal para entender un protocolo de texto como HTTP sin cifrar.' },
        { t: 'ejemplo', titulo: 'Reconocer un escaneo de puertos', x: 'Abrís una captura de tu laboratorio y aplicás el filtro de inicios de conexión. Aparecen cientos de SYN desde 192.168.56.10 hacia la misma máquina, cada uno a un puerto distinto, en pocos segundos. Cambiás al filtro de reset y ves que la mayoría fue respondida con RST, salvo unos pocos que recibieron SYN-ACK. Ese patrón es un escaneo de puertos: los RST marcan puertos cerrados y los SYN-ACK los abiertos. Si lo ves en tu red desde un equipo que no debería escanear, es un indicio para investigar.' },
        { t: 'nota', x: 'Cuando el tráfico va por HTTPS, Wireshark ve las IP, los puertos, el handshake TLS y normalmente el nombre del sitio en el campo SNI, pero no el contenido. Eso es exactamente lo que tiene que pasar.' }
      ],
      ejercicio: {
        tipo: 'respuesta',
        consigna: '¿Qué filtro de visualización escribís en Wireshark para ver solo el tráfico DNS?',
        respuestas: ['dns'],
        pista: 'Wireshark tiene filtros con el nombre del protocolo.',
        explicacion: 'El filtro `dns` muestra consultas y respuestas DNS, viajen por UDP o por TCP. Filtrar por el puerto 53 también funciona, pero el filtro por protocolo es más preciso.'
      }
    }
  ],
  quiz: [
    { p: '¿En qué capa del modelo OSI trabajan las direcciones IP y los routers?', o: ['Capa 2, enlace de datos', 'Capa 4, transporte', 'Capa 3, red', 'Capa 7, aplicación'], c: 2, e: 'La capa de red se encarga del direccionamiento IP y del enrutamiento entre redes.' },
    { p: '¿Cuál es el orden del handshake TCP?', o: ['SYN, SYN-ACK, ACK', 'ACK, SYN, FIN', 'SYN, ACK, SYN-ACK', 'FIN, ACK, RST'], c: 0, e: 'El cliente manda SYN, el servidor responde SYN-ACK y el cliente confirma con ACK.' },
    { p: '¿Qué puerto usa SSH por defecto?', o: ['21', '23', '3389', '22'], c: 3, e: 'SSH usa el 22. El 21 es FTP, el 23 Telnet y el 3389 RDP.' },
    { p: '¿Cuántos hosts usables tiene una red /26?', o: ['64', '62', '30', '126'], c: 1, e: 'Un /26 deja 6 bits de host: 64 direcciones menos la de red y la de broadcast, o sea 62.' },
    { p: 'Una PC tiene la IP 169.254.12.4. ¿Qué es lo más probable?', o: ['Tiene una IP pública', 'Está usando NAT', 'No obtuvo dirección del servidor DHCP', 'Es la dirección de loopback'], c: 2, e: 'Las direcciones 169.254.x.x se autoasignan cuando el equipo no recibe respuesta de DHCP.' },
    { p: 'En una captura ves muchos SYN desde una IP hacia puertos distintos de un mismo equipo, casi todos respondidos con RST. ¿Qué indica?', o: ['Un escaneo de puertos', 'Una descarga grande', 'Una consulta DNS normal', 'Un problema de cableado'], c: 0, e: 'Un SYN por puerto, con RST en los cerrados y SYN-ACK en los abiertos, es el patrón típico de un escaneo.' }
  ]
});

ZHC_CURSOS.push({
  id: 'web',
  orden: 5,
  titulo: 'Seguridad web',
  resumen: 'Vas a leer pedidos y respuestas HTTP, entender cómo funcionan las sesiones, reconocer las fallas más comunes de una aplicación web (inyección SQL, XSS, CSRF, IDOR) y saber cómo se corrigen en el código y con cabeceras de seguridad.',
  color: 'violeta',
  lecciones: [
    {
      id: 'web-1',
      nivel: 'principiante',
      titulo: 'Cómo funciona HTTP',
      minutos: 9,
      contenido: [
        { t: 'p', x: 'Cada vez que abrís una página, tu navegador manda un **pedido** (request) y el servidor contesta con una **respuesta** (response). HTTP es texto con una estructura fija, y entenderla es la base de todo lo demás en seguridad web.' },
        { t: 'code', lang: 'http', x: 'GET /productos?id=12 HTTP/1.1\nHost: tienda.example.com\nUser-Agent: Mozilla/5.0\nAccept: text/html\nCookie: sesion=8f3a1c9e' },
        { t: 'p', x: 'La primera línea tiene el **método**, la **ruta** (con los parámetros después del `?`) y la versión del protocolo. Después vienen las **cabeceras**, una por línea, y opcionalmente un cuerpo separado por una línea en blanco. La respuesta tiene la misma forma:' },
        { t: 'code', lang: 'http', x: 'HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nSet-Cookie: sesion=8f3a1c9e; HttpOnly; Secure\nContent-Length: 5123\n\n(acá viene el cuerpo: el HTML de la página)' },
        { t: 'h', x: 'Métodos' },
        { t: 'lista', items: [
          '**GET** obtiene un recurso. No debería cambiar nada en el servidor.',
          '**POST** envía datos para crear o procesar algo, como un formulario o un login.',
          '**PUT** y **PATCH** reemplazan o modifican un recurso; **DELETE** lo borra.',
          '**HEAD** es como GET pero sin cuerpo; **OPTIONS** pregunta qué métodos se permiten.'
        ] },
        { t: 'h', x: 'Códigos de estado' },
        { t: 'lista', items: [
          '**2xx** éxito: 200 OK, 201 Created, 204 No Content.',
          '**3xx** redirección: 301 permanente, 302 temporal, 304 no modificado.',
          '**4xx** error del cliente: 400 pedido mal formado, 401 falta autenticarse, 403 autenticado pero sin permiso, 404 no existe, 429 demasiados pedidos.',
          '**5xx** error del servidor: 500 error interno, 502 bad gateway, 503 servicio no disponible.'
        ] },
        { t: 'p', x: 'HTTP no tiene estado: cada pedido es independiente y el servidor no recuerda el anterior. Para saber que sos vos el que ya inició sesión hacen falta cookies o tokens, que es el tema de la próxima lección. Además, HTTP viaja en texto plano. HTTPS es el mismo HTTP dentro de un canal TLS, que cifra los datos y permite verificar que el servidor es quien dice ser.' },
        { t: 'code', lang: 'bash', x: '# Ver solo las cabeceras de la respuesta\ncurl -sI https://TU-DOMINIO' },
        { t: 'ejemplo', titulo: 'Mirar el tráfico de tu propia app', x: 'Con las herramientas de desarrollador del navegador (F12, pestaña Red) ves cada pedido que hace una página, con sus cabeceras y su respuesta. En un entorno de prueba, un proxy como Burp Suite Community u OWASP ZAP se pone en el medio y te deja inspeccionar y modificar pedidos antes de que lleguen al servidor. Es la forma de trabajo diaria de quien analiza la seguridad de una aplicación web.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: 'Un usuario que ya inició sesión pide una página de administración para la que no tiene permiso. ¿Qué código de estado corresponde?',
        opciones: ['401', '403', '404', '500'],
        correcta: 1,
        explicacion: '403 significa que el servidor sabe quién sos pero no te deja pasar. 401 es para cuando falta autenticarse. Algunas aplicaciones devuelven 404 para no revelar que el recurso existe, pero el código que describe la situación es 403.'
      }
    },
    {
      id: 'web-2',
      nivel: 'principiante',
      titulo: 'Cookies, sesiones y el OWASP Top 10',
      minutos: 10,
      contenido: [
        { t: 'p', x: 'Como HTTP no recuerda nada, después del login el servidor crea una **sesión**: guarda de su lado quién sos y te entrega un identificador largo y aleatorio en una cookie. Tu navegador la manda en cada pedido siguiente y así el servidor te reconoce. Para el sistema, quien tenga ese identificador sos vos, por eso protegerlo es tan importante como proteger la contraseña.' },
        { t: 'code', lang: 'http', x: 'Set-Cookie: sesion=Yp3kQ9vL2xR7; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600' },
        { t: 'lista', items: [
          '`HttpOnly`: JavaScript no puede leer la cookie, así que una falla de XSS no puede robarla con `document.cookie`.',
          '`Secure`: la cookie solo viaja por HTTPS.',
          '`SameSite`: controla si se envía en pedidos que vienen de otros sitios. `Strict` nunca, `Lax` solo al navegar hacia el sitio con métodos seguros como GET, `None` siempre (y exige `Secure`). Es una defensa importante contra CSRF.',
          '`Max-Age` o `Expires`: cuánto dura. Sin ellos es una cookie de sesión que se borra al cerrar el navegador.'
        ] },
        { t: 'h', x: 'Buenas prácticas de sesión' },
        { t: 'lista', items: [
          'Generar el identificador con un generador criptográficamente seguro y con suficiente longitud.',
          'Cambiarlo al iniciar sesión, para evitar la fijación de sesión.',
          'Invalidarlo en el servidor al cerrar sesión, no solo borrar la cookie.',
          'Hacer expirar las sesiones inactivas.'
        ] },
        { t: 'code', lang: 'python', x: 'import secrets\n\n# 32 bytes aleatorios en formato apto para URL: un buen ID de sesión\nprint(secrets.token_urlsafe(32))' },
        { t: 'h', x: 'El OWASP Top 10' },
        { t: 'p', x: 'OWASP es una fundación abierta que publica, entre otras cosas, una lista de las diez categorías de riesgo más importantes en aplicaciones web. La edición 2021, muy usada como referencia, es esta:' },
        { t: 'lista', items: [
          'A01 Pérdida de control de acceso (Broken Access Control)',
          'A02 Fallas criptográficas',
          'A03 Inyección (incluye inyección SQL y XSS)',
          'A04 Diseño inseguro',
          'A05 Configuración de seguridad incorrecta',
          'A06 Componentes vulnerables y desactualizados',
          'A07 Fallas de identificación y autenticación',
          'A08 Fallas en la integridad de software y datos',
          'A09 Fallas en el registro y monitoreo de seguridad',
          'A10 Falsificación de solicitudes del lado del servidor (SSRF)'
        ] },
        { t: 'nota', x: 'OWASP revisa la lista cada algunos años y la numeración cambia entre ediciones. Antes de citarla en un informe, fijate cuál es la edición vigente.' },
        { t: 'ejemplo', titulo: 'Por qué el control de acceso va primero', x: 'La pérdida de control de acceso encabeza la edición 2021 porque es muy común y muy fácil de introducir: alcanza con que un endpoint verifique que estás logueado pero no que el recurso que pedís sea tuyo. En las próximas lecciones vas a ver varias de estas categorías en detalle: inyección, XSS, CSRF e IDOR.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: '¿Qué atributo de una cookie impide que JavaScript la pueda leer?',
        opciones: ['Secure', 'SameSite=Strict', 'Path=/', 'HttpOnly'],
        correcta: 3,
        explicacion: 'HttpOnly bloquea el acceso desde JavaScript. Secure limita la cookie a HTTPS y SameSite controla los envíos desde otros sitios, pero ninguno de los dos impide leerla con document.cookie.'
      }
    },
    {
      id: 'web-3',
      nivel: 'intermedio',
      titulo: 'Inyección SQL y XSS: por qué pasan y cómo se corrigen',
      minutos: 14,
      contenido: [
        { t: 'p', x: 'Las dos fallas tienen la misma raíz: el programa mezcla **datos** que manda el usuario con **código** que interpreta otro sistema, la base de datos o el navegador. Si el dato puede cambiar la estructura de ese código, el usuario pasa a escribir parte del programa.' },
        { t: 'h', x: 'Inyección SQL' },
        { t: 'p', x: 'Pasa cuando una consulta se arma pegando texto:' },
        { t: 'code', lang: 'python', x: '# MAL: el texto del usuario se vuelve parte del SQL\nconsulta = "SELECT * FROM usuarios WHERE nombre = \'" + nombre + "\'"' },
        { t: 'p', x: 'Si `nombre` trae una comilla simple, cierra el texto antes de tiempo y lo que sigue se interpreta como SQL. El ejemplo de manual es un valor que agrega una condición siempre verdadera, como `OR 1=1`, y hace que la consulta devuelva todas las filas. Filtrar palabras sueltas no sirve: hay que separar el dato del código.' },
        { t: 'p', x: 'La corrección es usar **consultas parametrizadas**: la consulta y los datos viajan por separado y la base nunca interpreta el dato como SQL, traiga lo que traiga.' },
        { t: 'code', lang: 'python', x: 'import sqlite3\n\ncon = sqlite3.connect(":memory:")\ncon.execute("CREATE TABLE usuarios (nombre TEXT, rol TEXT)")\ncon.execute("INSERT INTO usuarios VALUES (?, ?)", ("ana", "admin"))\n\nnombre = input("Usuario a buscar: ")\n# BIEN: el ? es un parámetro; el dato nunca se mezcla con el SQL\nfilas = con.execute("SELECT nombre, rol FROM usuarios WHERE nombre = ?", (nombre,)).fetchall()\nprint(filas)' },
        { t: 'p', x: 'Sumá además un usuario de base con mínimo privilegio, no muestres los errores de SQL al visitante y registralos del lado del servidor para detectar intentos. Los ORM parametrizan por defecto, salvo que armes SQL crudo a mano.' },
        { t: 'h', x: 'XSS' },
        { t: 'p', x: 'En el Cross-Site Scripting, la aplicación muestra datos del usuario en una página sin escaparlos y el navegador los interpreta como HTML o JavaScript. Hay tres variantes: **reflejado** (el dato viene en el pedido y vuelve en la respuesta), **almacenado** (se guarda, por ejemplo en un comentario, y le aparece a todos los que lo vean) y **basado en DOM** (el propio JavaScript de la página mete el dato en el documento). El impacto es que un script ajeno corre en ese sitio con la sesión de la víctima.' },
        { t: 'code', lang: 'python', x: 'import html\n\ncomentario = "<b>Hola</b>"\nprint(html.escape(comentario))\n# &lt;b&gt;Hola&lt;/b&gt;\n# el navegador lo muestra como texto y no lo interpreta' },
        { t: 'p', x: 'La corrección es **escapar la salida según el contexto** (HTML, atributo, JavaScript, URL). React y las plantillas de Django o de Flask escapan por defecto; los problemas aparecen cuando eso se saltea, como con `innerHTML` en el navegador o `dangerouslySetInnerHTML` en React. En el frontend, preferí `textContent` para insertar texto. Como capa extra, una Content Security Policy limita qué scripts puede ejecutar la página.' },
        { t: 'nota', x: 'Practicá estas fallas solo en laboratorios hechos para eso, como DVWA u OWASP Juice Shop, o en sistemas con autorización escrita. Para encontrarlas en tu propio código sirven las revisiones de código, los analizadores estáticos y un escáner como OWASP ZAP apuntado a tu entorno de prueba.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: '¿Cuál es la corrección de fondo para la inyección SQL?',
        opciones: ['Filtrar las palabras OR y SELECT en los formularios', 'Ocultar los mensajes de error de la base', 'Usar consultas parametrizadas', 'Mandar los datos por POST en lugar de GET'],
        correcta: 2,
        explicacion: 'Las consultas parametrizadas separan el dato del código, así que ningún valor puede cambiar la estructura de la consulta. Filtrar palabras se esquiva fácil, ocultar errores solo dificulta la detección y POST no cambia nada de fondo.'
      }
    },
    {
      id: 'web-4',
      nivel: 'avanzado',
      titulo: 'CSRF, IDOR y cabeceras de seguridad',
      minutos: 15,
      contenido: [
        { t: 'h', x: 'CSRF' },
        { t: 'p', x: 'En el Cross-Site Request Forgery, un sitio malicioso hace que tu navegador mande un pedido a otro sitio donde estás logueado. El navegador adjunta tus cookies solo, así que el servidor ve un pedido aparentemente legítimo tuyo. Si una aplicación cambia el correo de la cuenta con un POST que depende únicamente de la cookie, una página ajena puede disparar ese POST con un formulario oculto.' },
        { t: 'p', x: 'Las defensas son: **tokens anti-CSRF** (un valor aleatorio ligado a la sesión que va en cada formulario y que el servidor verifica; el sitio atacante no lo puede leer), cookies con `SameSite=Lax` o `Strict`, revisar las cabeceras `Origin` o `Referer` en las acciones sensibles y no cambiar nunca nada con GET.' },
        { t: 'code', lang: 'python', x: 'import secrets, hmac\n\ndef nuevo_token(sesion):\n    sesion["csrf"] = secrets.token_urlsafe(32)\n    return sesion["csrf"]\n\ndef token_valido(sesion, recibido):\n    esperado = sesion.get("csrf", "")\n    # compare_digest compara en tiempo constante\n    return bool(esperado) and hmac.compare_digest(esperado, recibido or "")' },
        { t: 'h', x: 'IDOR' },
        { t: 'p', x: 'En una Insecure Direct Object Reference, la aplicación usa un identificador que manda el cliente, como `/api/facturas/1043`, y devuelve el objeto sin chequear que sea de quien lo pide. Cambiar 1043 por 1044 muestra la factura de otra persona. Es un caso típico de pérdida de control de acceso.' },
        { t: 'p', x: 'Usar identificadores difíciles de adivinar ayuda, pero no corrige nada. La corrección es **verificar la autorización en el servidor en cada pedido**:' },
        { t: 'code', lang: 'python', x: 'def ver_factura(usuario_actual, factura_id, db):\n    factura = db.buscar_factura(factura_id)\n    if factura is None or factura["usuario_id"] != usuario_actual["id"]:\n        return 404, "No encontrada"   # no confirma si existe o no\n    return 200, factura' },
        { t: 'h', x: 'Cabeceras de seguridad' },
        { t: 'code', lang: 'http', x: 'Content-Security-Policy: default-src \'self\'; script-src \'self\'; object-src \'none\'; frame-ancestors \'none\'\nStrict-Transport-Security: max-age=31536000; includeSubDomains\nX-Frame-Options: DENY\nX-Content-Type-Options: nosniff\nReferrer-Policy: strict-origin-when-cross-origin' },
        { t: 'lista', items: [
          '**CSP**: le dice al navegador de dónde puede cargar scripts, estilos, imágenes y más. Bien configurada frena gran parte de los XSS aunque se escape algo sin querer. `frame-ancestors` controla quién puede meter tu página en un iframe.',
          '**HSTS** (Strict-Transport-Security): obliga al navegador a usar siempre HTTPS con ese dominio durante `max-age` segundos (31536000 es un año), lo que evita que te bajen a HTTP.',
          '**X-Frame-Options**: `DENY` o `SAMEORIGIN` impide que otro sitio cargue tu página en un iframe, la defensa clásica contra el clickjacking. `frame-ancestors` es su reemplazo moderno y se suelen mandar las dos por compatibilidad.',
          '**X-Content-Type-Options: nosniff**: el navegador respeta el Content-Type declarado y no adivina, así un archivo subido como imagen no se interpreta como script.'
        ] },
        { t: 'ejemplo', titulo: 'Revisar tu propio sitio', x: 'Mirá las cabeceras de tu sitio con `curl -sI` seguido de su dirección, o en la pestaña Red del navegador. Si no aparece Strict-Transport-Security y el sitio funciona solo con HTTPS, agregarla es una mejora barata. Para CSP, empezá con la cabecera Content-Security-Policy-Report-Only: el navegador te informa qué bloquearía sin bloquear nada, y ajustás la política antes de aplicarla de verdad.' },
        { t: 'nota', x: 'HSTS con un max-age largo es difícil de deshacer: los navegadores que ya la recibieron no te van a dejar volver a HTTP en ese dominio hasta que venza. Probá primero con un valor chico.' }
      ],
      ejercicio: {
        tipo: 'opcion',
        consigna: '¿Qué medida corrige un IDOR?',
        opciones: ['Usar identificadores aleatorios largos', 'Agregar la cabecera HSTS', 'Mandar el identificador en un campo oculto del formulario', 'Verificar en el servidor que el recurso pertenece al usuario que lo pide'],
        correcta: 3,
        explicacion: 'El problema es la falta de autorización por objeto. Los identificadores aleatorios dificultan adivinar, pero si alguien obtiene uno ajeno sigue funcionando. Solo el control en el servidor lo corrige.'
      }
    }
  ],
  quiz: [
    { p: '¿Qué significa que HTTP no tiene estado?', o: ['Que no usa cabeceras', 'Que cada pedido es independiente y el servidor no recuerda el anterior por sí solo', 'Que no puede devolver códigos de error', 'Que siempre viaja cifrado'], c: 1, e: 'Por eso hacen falta cookies o tokens para mantener una sesión.' },
    { p: '¿Qué hace el atributo SameSite=Strict en una cookie?', o: ['Evita que la cookie se envíe en pedidos que se originan en otros sitios', 'Cifra el contenido de la cookie', 'Hace que la cookie dure para siempre', 'Permite que JavaScript la lea'], c: 0, e: 'Con Strict la cookie nunca acompaña pedidos iniciados desde otro sitio, lo que corta la base del CSRF.' },
    { p: 'En el OWASP Top 10 2021, ¿qué categoría ocupa el primer lugar?', o: ['Inyección', 'Fallas criptográficas', 'SSRF', 'Pérdida de control de acceso'], c: 3, e: 'A01:2021 es Broken Access Control, donde entran fallas como el IDOR.' },
    { p: '¿Por qué una consulta parametrizada evita la inyección SQL?', o: ['Porque cifra la base de datos', 'Porque bloquea las comillas', 'Porque la consulta y los datos viajan separados y el dato nunca se interpreta como SQL', 'Porque usa POST'], c: 2, e: 'El motor recibe la estructura de la consulta por un lado y los valores por otro, así que ningún valor cambia la estructura.' },
    { p: '¿Cuál es la defensa principal contra XSS?', o: ['Escapar la salida según el contexto donde se muestra el dato', 'Usar HTTPS', 'Poner la cookie con Secure', 'Validar que el usuario esté logueado'], c: 0, e: 'Si el dato se escapa, el navegador lo muestra como texto. CSP y HttpOnly son capas extra que reducen el impacto.' },
    { p: '¿Qué cabecera obliga al navegador a usar siempre HTTPS con un dominio?', o: ['X-Frame-Options', 'Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy'], c: 1, e: 'HSTS (Strict-Transport-Security) le indica al navegador que solo use HTTPS durante el tiempo de max-age.' }
  ]
});
