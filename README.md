# Roller Group · Web de eventos y alquiler de salas

Las tres versiones de diseño, cada una en su carpeta y completa: con sus páginas, estilos y fotos. Es HTML, CSS y JavaScript, sin nada que instalar: se abre el `index.html` de la carpeta en el navegador.

| Carpeta | Versión |
| --- | --- |
| [`rollerv1`](rollerv1) | Primera portada, con ventana de propuesta de dos fotos |
| [`rollerv2`](rollerv2) | Portada oscura, con la entrada de concierto y la acreditación |
| [`rollerv3`](rollerv3) | Portada roja y clara, con parallax y páginas de artistas y eventos |

Lo que cambia entre versiones es sobre todo la portada. Las páginas de promotoras, empresas, salas y servicios son las mismas en las tres.

## Archivos de la versión 3

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Portada |
| `artista-*.html`, `evento-*.html` | Páginas de artistas y de eventos de gran formato |
| `promotoras.html`, `empresas.html` | Páginas con formulario |
| `gracias-*.html` | Páginas tras enviar el formulario |
| `sala-pandora.html`, `supra.html` | Salas |
| `servicio-*.html` | Servicios |
| `portada-3.css`, `portada-3.js` | Estilo y animaciones de la portada, los artistas y los eventos |
| `estilo.css` | Estilo del resto de páginas |
| `zona.js` | Formularios, ventana de propuesta y medición |
| `assets/` | Fotos y logos |

## Antes de abrirlas al público

- **Formularios:** solo envían si la web está en `rollergroup.es`, a `/api/contacto` (se cambia en `ENDPOINT`, al principio de `zona.js`). En cualquier otra dirección llevan a la página de gracias **sin enviar nada**.
- **Textos pendientes:** `promotoras.html`, `empresas.html`, `gracias-empresas.html`, `sala-pandora.html` y `supra.html` tienen avisos visibles de contenido pendiente. En el código llevan `class="pend"`.
- **Dosieres y fichas en PDF:** los enlaces apuntan a `/descargas/` y esos archivos no están aquí.
- **Tipografía:** se ve con Archivo, de Google Fonts. `estilo.css` busca además Atyp Display en `fonts/`, que no está incluida.
- **Fotos:** falta confirmar el permiso de uso. En la versión 3, las de los cinco eventos son provisionales, recortadas de una captura.
- **Buscadores:** las direcciones `canonical` apuntan a `www.rollergroup.es`; hay que ajustarlas si las rutas finales son otras.
