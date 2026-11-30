# Ingeniería inversa · Moovit

## 1. Estructura (pestaña Elements)
- Usa `<html lang="es" dir="ltr" data-ab-hide="false">` y clases de entorno en `<body>` (`desktop landscape ...`), además de bloques `<script>` y `<script type="application/ld+json">`.
- En escritorio divide la pantalla en navegación superior (`CONEXIONES`, `LÍNEAS`, `ALERTAS`), panel lateral de búsqueda/sugerencias y mapa a la derecha, junto con bloques de anuncios y promociones.
![Estructura y DOM de Moovit](capturas/01-moovit-ruta-dom.png)

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| Color de fondo | `#fff` (blanco) en la base |
| Tipografía de títulos | `Roboto, Helvetica Neue, sans-serif` |
| Tipografía de texto | `Roboto, Helvetica Neue, sans-serif` |
| Tamaño base del texto | `106.25%` en `body, html` |
| Espaciado típico | `margin` / `padding` medidos en `Computed` (ej. `0` o valores de bloque) |
| Radio de bordes | Según control/botón inspeccionado en `Computed` |
![Estilos y modelo de caja](capturas/01-moovit-ruta-dom.png)

## 3. Red (pestaña Network -> Fetch/XHR)
- Al cargar y buscar rutas (como de La Yaguara a La Paz), la URL incluye parámetros de origen, destino, idioma y referencia (`customerId`, `sub8`, `sub9`), y se cargan scripts/recursos y datos estructurados (`application/ld+json`).
- Al filtrar o cambiar de ruta, se actualizan los resultados y la vista del mapa según las respuestas recibidas.
![Peticiones de red en Moovit](capturas/04-moovit-network.png)

## 4. Estado (pestaña Application)
- La URL conserva parámetros del trayecto y de navegación/campaña.
- En `Application` (`Local Storage`, `Session Storage` y `Cookies`) se almacenan datos de sesión, preferencias o estado del navegador según la interacción.
(capturas/05-moovit-application.png)

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original | Mi versión |
| --- | --- | --- |
| Rendimiento | 63 | 94 |
| Accesibilidad | 95 | 100 |
| Buenas prácticas | 77 | 96 |
| SEO | 61 | 90 |

![Reporte inicial de Lighthouse en Moovit](capturas/06-moovit-lighthouse-inicial.png)

## 6. Hallazgos

| # | Hallazgo | Captura |
| --- | --- | --- |
| 1 | Estructura de escritorio con barra superior (`CONEXIONES`, `LÍNEAS`, `ALERTAS`), panel lateral de ruta y mapa interactivo. | `01-moovit-ruta-dom.png` |
| 2 | Atributos de idioma/dirección en `<html lang="es" dir="ltr">` y clases dinámicas de entorno en `<body>` (`desktop landscape`). | `01-moovit-ruta-dom.png` |
| 3 | Tipografía base `Roboto, Helvetica Neue, sans-serif` y escala `106.25%` sobre fondo blanco (`#fff`). | `01-moovit-ruta-dom.png` |
| 4 | Presencia de bloques de anuncios (`gpt-ad`) y capas superpuestas (`interstitial`) intercaladas con la información de ruta. | `02-moovit-anuncios-iframes.png` |
| 5 | Uso de múltiples `<iframe>` incrustados y estilos inyectados con `!important` para ocultar o posicionar elementos. | `02-moovit-anuncios-iframes.png` |
| 6 | Reglas CSS de caja (`position`, `width`, `height`, `visibility`) aplicadas a contenedores y marcos externos en `Styles`. | `03-moovit-iframes-estilos.png` |
| 7 | Alto volumen de peticiones y recursos al cargar/buscar rutas (`636 requests`, `1.9 MB transferred`, `12.5 MB resources`). | `04-moovit-network.png` |
| 8 | Mezcla de peticiones `fetch`, `document`, `png` y `gif` con códigos `200`, `302`, `304` y `307` (redirecciones/seguimiento). | `04-moovit-network.png` |
| 9 | Parámetros de origen, destino, idioma y referencia (`customerId`, `sub8`, `sub9`) reflejados en la URL de búsqueda. | `05-moovit-application.png` |
| 10 | Almacenamiento en `Local Storage`, `Session Storage` y `Cookies` tanto del dominio principal como de terceros. | `05-moovit-application.png` |
| 11 | Puntajes iniciales de rendimiento, accesibilidad y buenas prácticas medidos con Lighthouse en la vista de referencia. | `06-moovit-lighthouse-inicial.png` |

## 7. Tres mejoras que hice en mi versión (H1.3)
1. Eliminación de anuncios, ventanas emergentes e iframes pesados: Se reemplazó la carga de bloques publicitarios y elementos externos pesados por una interfaz limpia enfocada en el trayecto, logrando un rendimiento de 94 en Lighthouse y una consulta más directa de origen, destino y recorrido.
2. Diseño adaptable sin desbordamientos en 375 px y 1280 px: Se estructuraron las tres vistas (Planificador, Rutas y Detalle) en clon/index.html con estilos responsivos en clon/styles.css y lógica en clon/main.js para evitar cortes horizontales o encimamientos tanto en pantallas móviles de 375 px como en vistas de escritorio de 1280 px.
3. Mejora de accesibilidad, contraste y flujo de navegación: Se cuidó el contraste de colores, la estructura semántica y la navegación directa entre pantallas mediante botones claros, alcanzando 100 en accesibilidad y 96 en buenas prácticas en Lighthouse.
