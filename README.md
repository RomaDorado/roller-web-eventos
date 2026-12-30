# Roller Group · Web de eventos y alquiler de salas

Las tres versiones de diseño, cada una en su carpeta y completa: con sus páginas, estilos y fotos. Es HTML, CSS y JavaScript, sin nada que instalar: se abre el `index.html` de la carpeta en el navegador.

| Carpeta | Versión |
| --- | --- |
| [`rollerv1`](rollerv1) | Primera portada, con ventana de propuesta de dos fotos |
| [`rollerv2`](rollerv2) | Portada oscura, con la entrada de concierto y la acreditación |
| [`rollerv3`](rollerv3) | Portada roja y clara, con parallax, y todas las páginas interiores con el mismo estilo |

En las versiones 1 y 2 las páginas de promotoras, empresas, salas y servicios son las mismas. La versión 3 tiene las suyas, con diseño y textos nuevos.

## Archivos de la versión 3

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Portada |
| `artista-*.html`, `evento-*.html` | Páginas de artistas y de eventos de gran formato |
| `promotoras.html`, `empresas.html` | Páginas con formulario |
| `gracias-*.html` | Páginas tras enviar el formulario |
| `sala-pandora.html`, `supra.html` | Salas |
| `servicio-*.html` | Servicios |
| `portada-3.css`, `portada-3.js` | Estilo y animaciones de la portada, los botones y la ventana de propuesta |
| `interiores.css` | Estilo común de las páginas interiores |
| `servicios.css`, `servicios-claro.css` | Páginas de servicio |
| `resto.css` | Salas, promotoras, empresas, gracias, artistas y eventos |
| `zona.js` | Formularios, ventana de propuesta y medición |
| `assets/` | Fotos y logos |

## Antes de abrirlas al público

- **Formularios:** solo envían si la web está en `rollergroup.es`, a `/api/contacto` (se cambia en `ENDPOINT`, al principio de `zona.js`). En cualquier otra dirección llevan a la página de gracias **sin enviar nada**.
- **Textos pendientes (versión 3):** `promotoras.html`, `empresas.html`, `sala-pandora.html` y `supra.html` tienen partes con texto de relleno en latín («Lorem ipsum», «Ut enim», «Duis aute»).
- **Textos pendientes (versiones 1 y 2):** los avisos visibles de contenido pendiente llevan en el código `class="pend"`.
- **Dosieres y fichas en PDF:** los enlaces apuntan a `/descargas/` y esos archivos no están aquí.
- **Tipografía:** se ve con Archivo, de Google Fonts. `estilo.css`, en las versiones 1 y 2, busca además Atyp Display en `fonts/`, que no está incluida.
- **Fotos:** falta confirmar el permiso de uso. Las tres de la sección de prensa (`assets/prensa/`) son de los medios que publicaron cada noticia.
- **Prensa (versión 3):** las tres noticias están escritas en `index.html`; todavía no se leen de un servidor.
- **Buscadores:** las direcciones `canonical` apuntan a `www.rollergroup.es`; hay que ajustarlas si las rutas finales son otras.
