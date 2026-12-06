const $ = (id) => document.getElementById(id);
const hasBrowser = typeof browser !== "undefined" && browser.storage;

const NOTAS = {
  local: "Los PDFs abiertos desde tu ordenador (file://) no se pueden leer directamente desde la extensión: arrástralo aquí abajo o elígelo con el selector.",
  error: "No se pudo convertir el PDF de esa pestaña. Descárgalo y arrástralo aquí.",
};
const nota = new URLSearchParams(location.search).get("nota");
if (nota && NOTAS[nota]) { $("nota").textContent = NOTAS[nota]; $("nota").hidden = false; }

// Selector de tono (se recuerda también para el botón de la barra)
let tema = "gris";
async function initTema() {
  if (hasBrowser) tema = (await browser.storage.local.get("tema")).tema || "gris";
  for (const [key, t] of Object.entries(THEMES)) {
    const g = Math.round(t.bg * 255);
    const lab = document.createElement("label");
    lab.innerHTML = `<input type="radio" name="tema" value="${key}"><i class="sw" style="background:rgb(${g},${g},${g})"></i>${t.label}`;
    const input = lab.querySelector("input");
    input.checked = key === tema;
    input.addEventListener("change", () => {
      tema = key;
      if (hasBrowser) browser.storage.local.set({ tema });
    });
    $("tema").appendChild(lab);
  }
}
initTema();

async function save(bytes, filename) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  try {
    if (hasBrowser && browser.downloads) {
      await browser.downloads.download({ url, filename: filename.replace(/[\\/:*?"<>|]/g, "_") });
    } else {
      const a = Object.assign(document.createElement("a"), { href: url, download: filename });
      a.click();
    }
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
}

async function handle(files) {
  for (const file of files) {
    const li = document.createElement("li");
    li.innerHTML = `<span class="nombre"></span><span class="estado">Convirtiendo…</span>`;
    li.querySelector(".nombre").textContent = file.name;
    $("lista").prepend(li);
    try {
      if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") throw new Error("No es un PDF");
      const out = await darkenPdf(await file.arrayBuffer(), tema);
      await save(out, darkFileName(file.name));
      li.classList.add("ok");
      li.querySelector(".estado").textContent = "Descargado ✓";
    } catch (e) {
      console.error(e);
      li.classList.add("err");
      li.querySelector(".estado").textContent = "Error: " + (e.message || e);
    }
  }
}

$("files").addEventListener("change", (e) => { handle([...e.target.files]); e.target.value = ""; });
const drop = $("drop");
drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
drop.addEventListener("dragleave", () => drop.classList.remove("over"));
drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); handle([...e.dataTransfer.files]); });
