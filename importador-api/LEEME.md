# ZonaHack Movies Importer

Pegás un enlace de película, el servicio identifica la plataforma, arma la ficha con fuentes abiertas y decide si se puede reproducir. Solo se reproduce lo que queda **VERIFICADO**.

- Panel: `/cine/importar` (solo administradores de ZonaHack).
- Catálogo público: las películas verificadas aparecen en `/cine`, en el carril "Recién agregadas, con derechos comprobados".
- Servicio: este directorio es un proyecto de Vercel aparte (`zonahack-importador`). El sitio principal ya usa las 12 funciones del plan gratis, así que el importador no suma ninguna: `vercel.json` del sitio manda `/api/importador` a `https://zonahack-importador.vercel.app/api/importador`.

## Estados

| Estado | Cuándo | Se publica |
|---|---|---|
| VERIFICADO | Hay una licencia o permiso documentado. Automático solo cuando la propia plataforma lo declara (dominio público o CC en Internet Archive, licencia libre en Wikimedia Commons, CC BY en YouTube con clave de API). Manual cuando un admin carga la base legal, el enlace a la prueba y qué comprobó. | Sí |
| PENDIENTE | La plataforma tiene reproductor oficial (YouTube, Vimeo, Dailymotion) pero falta comprobar los derechos, o el ítem no declara licencia. | No |
| NO AUTORIZADO | Sitios sin permiso (Cuevana y similares, servidores de archivos), inserción desactivada, préstamo controlado, plataformas oficiales sin reproductor insertable, o rechazadas a mano. | No |

Reglas que el servidor hace cumplir (no el panel):

- A Cuevana y a los sitios de la lista fija no se les pide nada: ni la página, ni el DNS. Se identifica el dominio, el título sale del texto del enlace y la ficha de Wikidata/Wikipedia.
- Cuevana nunca puede marcarse como fuente autorizada (también lo impide una restricción en la base).
- El reproductor se arma en el servidor a partir de IDs validados. El panel no puede mandar un enlace de reproducción propio.
- Al importar y al verificar, el servidor vuelve a analizar el enlace: el estado no lo decide el navegador.
- El póster solo puede venir de Wikimedia Commons, Internet Archive o la miniatura oficial de YouTube, Vimeo o Dailymotion. La imagen de un sitio sin licencia no se usa nunca.
- Una licencia con fecha de vencimiento deja de mostrarse ese día.
- Nada se descarga ni se copia: Internet Archive y Commons se reproducen desde sus servidores, YouTube, Vimeo y Dailymotion con su reproductor oficial.

## Seguridad

- **SSRF**: solo http/https, sin usuario:clave, sin IPs sueltas ni nombres internos, puertos 80/443. Se resuelve el DNS y se rechaza si cualquier IP es privada o reservada (IPv4, IPv6, mapeadas, NAT64, 6to4, Teredo). La conexión se hace a la IP ya comprobada (no hay DNS rebinding). Máximo 3 redirecciones, cada una revalidada; 8 s y 1,5 MB por página; solo HTML.
- **Acceso**: el servicio reenvía la cookie de sesión a `/api/auth?accion=me` del sitio y exige `admin: true`. Opcional: `IMPORTADOR_ADMIN_KEY` (24 caracteres o más) en la cabecera `X-Importador-Clave`, para scripts.
- **CSRF**: las acciones de admin exigen la cabecera `X-ZH-Importador: 1`, JSON, y rechazan otros orígenes y `Sec-Fetch-Site: cross-site`.
- **Límites**: 12 análisis por minuto por usuario, 200 por hora (contados en la base), 30 escrituras por minuto, 90 pedidos por minuto por IP y 120 lecturas del catálogo por minuto por IP.
- Sin claves en el frontend. Las tablas tienen RLS sin políticas públicas.

## Puesta en marcha

1. En Supabase > SQL Editor, correr `importador-api/supabase.sql` (crea 3 tablas, no toca nada existente).
2. En Vercel, proyecto `zonahack-importador` > Settings > Environment Variables:
   - `SUPABASE_SERVICE_KEY`: la misma service key que usa `/api/auth`.
   - Opcional: `YOUTUBE_API_KEY` (gratis en Google Cloud, YouTube Data API v3) para leer la licencia de los videos de YouTube y marcar solos los que son CC BY.
   - Opcional: `IMPORTADOR_ADMIN_KEY` y `IMPORTADOR_SAL`.
3. Desplegar el servicio a producción (Root Directory: `importador-api`).
4. Desplegar el sitio como siempre (`git pull` + `vercel --prod` desde la PC, para que no se pierdan los `api/*.py`).

Sin el paso 1 y 2 el análisis funciona igual, pero no se puede guardar nada y el panel lo avisa.

## API

`GET /api/importador?accion=catalogo` (pública) y, para admins, `sesion`, `analizar`, `importar`, `lista`, `obtener`, `actualizar`, `refrescar`, `verificar`, `rechazar`, `pendiente`, `modo`, `eliminar`, `historial`, `borrar_historial`, `fuentes`, `guardar_fuente`, `borrar_fuente`. Ver `lib/servicio.js`.

## Pruebas

```
cd importador-api
npm test                      # 19 pruebas del servicio (sin red: respuestas grabadas)
npm i jsdom && node test/ui.test.js   # 32 pruebas de interfaz de /cine y del panel
```
