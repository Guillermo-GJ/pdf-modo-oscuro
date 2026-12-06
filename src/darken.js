// Convierte un PDF a modo oscuro sin rasterizar: añade a cada página capas
// con modos de fusión (Difference, Multiply, Screen). El texto sigue siendo
// seleccionable y el archivo apenas cambia de tamaño.
// Requiere pdf-lib (lib/pdf-lib.min.js) cargado antes como global PDFLib.

/* exported THEMES, darkenPdf, darkFileName */

const THEMES = {
  gris:  { label: "Gris oscuro", text: 0.88, bg: 0.13 }, // fondo #212121, texto #e4e4e4
  negro: { label: "Negro",       text: 1.00, bg: 0.00 }, // fondo #000000, texto #ffffff
  suave: { label: "Gris medio",  text: 0.85, bg: 0.20 }, // fondo #333333, texto #e0e0e0
};

async function darkenPdf(bytes, themeKey = "gris") {
  const { PDFDocument, PDFName, PDFArray } = PDFLib;
  const theme = THEMES[themeKey] || THEMES.gris;
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  const ctx = doc.context;

  const gs = (mode) => ctx.register(ctx.obj({ Type: "ExtGState", BM: mode }));
  const gsDiff = gs("Difference");
  const gsMul = gs("Multiply");
  const gsScr = gs("Screen");

  const n = (v) => (Math.round(v * 1000) / 1000).toString();

  for (const page of doc.getPages()) {
    const leaf = page.node;
    if (!leaf.get(PDFName.of("Contents"))) leaf.set(PDFName.of("Contents"), ctx.obj([]));
    leaf.normalize(); // envuelve el contenido original en q ... Q y copia recursos heredados

    const box = page.getMediaBox();
    const rect = `${n(box.x)} ${n(box.y)} ${n(box.width)} ${n(box.height)} re f`;

    const kDiff = leaf.newExtGState("DarkDiff", gsDiff);
    let post = `\nq /${kDiff} gs 1 1 1 rg ${rect} Q`;
    if (theme.text < 1) {
      const kMul = leaf.newExtGState("DarkMul", gsMul);
      post += ` q /${kMul} gs ${theme.text} ${theme.text} ${theme.text} rg ${rect} Q`;
    }
    if (theme.bg > 0) {
      const kScr = leaf.newExtGState("DarkScr", gsScr);
      post += ` q /${kScr} gs ${theme.bg} ${theme.bg} ${theme.bg} rg ${rect} Q`;
    }

    // Fondo blanco opaco debajo de todo, para que la inversión cubra la página entera
    const pre = ctx.register(ctx.stream(`q 1 1 1 rg ${rect} Q\n`));
    const postRef = ctx.register(ctx.stream(post + "\n"));
    const contents = leaf.Contents();
    if (contents instanceof PDFArray) {
      contents.insert(0, pre);
      contents.push(postRef);
    }
  }
  return doc.save({ useObjectStreams: false });
}

function darkFileName(name) {
  const base = (name || "documento.pdf").replace(/\.pdf$/i, "");
  return `${base} (modo oscuro).pdf`;
}
