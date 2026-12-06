# PDF modo oscuro

Extensión de Firefox que crea copias de tus PDFs en **modo oscuro** (fondo gris oscuro, texto claro) **sin convertirlos en imágenes**: el texto sigue siendo seleccionable y buscable, y el archivo apenas cambia de tamaño.

Firmada por Mozilla a través de addons.mozilla.org.

![Antes y después](docs/antes-despues.png)

## Instalación

1. Descarga `pdf-modo-oscuro-1.0.0.xpi` desde la página de [Releases](../../releases/latest).
2. Ábrelo con Firefox (o arrástralo a una ventana de Firefox) y acepta la instalación.

Requiere Firefox 140 o superior.

## Uso

- **PDF abierto en una web**: pulsa el botón de la extensión en la barra y se descarga directamente la versión oscura (`nombre (modo oscuro).pdf`).
- **PDF de tu ordenador o cualquier otra página**: el botón abre el conversor, donde puedes arrastrar uno o varios PDFs a la vez.
- **Tono**: en el conversor puedes elegir entre *Gris oscuro*, *Negro* o *Gris medio*. La elección se recuerda también para el botón de la barra.

Los originales nunca se modifican: siempre se descarga una copia nueva.

## Cómo funciona

Lo habitual en este tipo de herramientas es renderizar cada página como imagen e invertir los colores, lo que hace que el PDF pese mucho más y que el texto deje de poder seleccionarse.

Esta extensión, en cambio, modifica el propio PDF con [pdf-lib](https://pdf-lib.js.org/). A cada página le añade unas capas rectangulares del tamaño de la página que usan **modos de fusión** del estándar PDF:

1. Un fondo blanco opaco **debajo** del contenido, para que la inversión cubra toda la página.
2. Encima de todo, un rectángulo blanco en modo **`Difference`**, que invierte los colores (blanco → negro, negro → blanco).
3. Un rectángulo gris en modo **`Multiply`**, que baja el texto de blanco puro a gris claro (menos contraste, más cómodo de leer).
4. Un rectángulo gris en modo **`Screen`**, que sube el fondo de negro puro al gris oscuro elegido.

El contenido original (texto, vectores, fuentes) queda intacto debajo, así que todo sigue siendo texto real. Ver [`src/darken.js`](src/darken.js).

> Como se invierten los colores, los colores del documento cambian a su complementario (por ejemplo, el rojo se ve cian).

## Estructura

```
src/
├── manifest.json     # Manifest V3
├── background.js     # Botón de la barra: convierte el PDF de la pestaña o abre el conversor
├── darken.js         # Conversión a modo oscuro (modos de fusión con pdf-lib)
├── converter.html    # Página del conversor (arrastrar y soltar)
├── converter.js
├── icons/icon.svg
└── lib/pdf-lib.min.js  # pdf-lib (MIT)
```

## Desarrollo

1. Clona el repo.
2. En Firefox, abre `about:debugging` → **Este Firefox** → **Cargar complemento temporal…** y elige `src/manifest.json`.
3. Tras cada cambio, pulsa **Recargar** en esa misma página.

Para empaquetarlo:

```bash
cd src && zip -r ../pdf-modo-oscuro.zip . -x '.*'
```

## Licencia

[MIT](LICENSE). Incluye [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT, © Andrew Dillon).
