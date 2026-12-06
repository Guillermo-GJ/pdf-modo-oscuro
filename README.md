# PDF Dark Mode (PDF modo oscuro)

A Firefox extension that creates **dark mode** copies of your PDFs (dark grey background, light text) **without turning pages into images**: text stays selectable and searchable, and the file size barely changes.

Signed by Mozilla through addons.mozilla.org.

![Before and after](docs/before-after.png)

## Installation

1. Download `pdf-modo-oscuro-1.0.0.xpi` from the [Releases](../../releases/latest) page.
2. Open it with Firefox (or drag it onto a Firefox window) and accept the installation.

Requires Firefox 140 or later. The user interface is in Spanish.

## Usage

- **PDF opened from a website**: click the extension button in the toolbar and the dark version is downloaded right away (`name (modo oscuro).pdf`).
- **PDF from your computer, or any other page**: the button opens the converter page, where you can drag and drop one or several PDFs at once.
- **Tone**: in the converter you can choose *Dark grey*, *Black* or *Medium grey*. The choice is also remembered for the toolbar button.

Original files are never modified: a new copy is always downloaded.

## How it works

Most tools of this kind render each page as an image and invert its colours. The result is a much heavier PDF whose text can no longer be selected.

This extension edits the PDF itself using [pdf-lib](https://pdf-lib.js.org/). It adds page-sized rectangles to every page that use the PDF standard's **blend modes**:

1. An opaque white background **under** the content, so the inversion covers the whole page.
2. On top of everything, a white rectangle in **`Difference`** mode, which inverts colours (white → black, black → white).
3. A grey rectangle in **`Multiply`** mode, which brings text down from pure white to light grey (less glare, easier to read).
4. A grey rectangle in **`Screen`** mode, which lifts the background from pure black to the chosen dark grey.

The original content (text, vector graphics, fonts) stays untouched underneath, so everything is still real text. See [`src/darken.js`](src/darken.js).

> Because colours are inverted, coloured elements turn into their complement (red becomes cyan, for example).

## Project structure

```
src/
├── manifest.json       # Manifest V3
├── background.js       # Toolbar button: converts the tab's PDF or opens the converter
├── darken.js           # Dark mode conversion (blend modes with pdf-lib)
├── converter.html      # Converter page (drag and drop)
├── converter.js
├── icons/icon.svg
└── lib/pdf-lib.min.js  # pdf-lib (MIT)
```

## Development

1. Clone the repo.
2. In Firefox, open `about:debugging` → **This Firefox** → **Load Temporary Add-on…** and select `src/manifest.json`.
3. After each change, click **Reload** on that same page.

To package it:

```bash
cd src && zip -r ../pdf-modo-oscuro.zip . -x '.*'
```

## License

[MIT](LICENSE). Bundles [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT, © Andrew Dillon).
