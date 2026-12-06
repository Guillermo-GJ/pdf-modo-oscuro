// Al pulsar el botón:
//  - si la pestaña es un PDF web (http/https), lo descarga ya convertido;
//  - en cualquier otro caso (PDF local, otra página), abre el conversor.

function openConverter(note) {
  const url = browser.runtime.getURL("converter.html") + (note ? `?nota=${encodeURIComponent(note)}` : "");
  return browser.tabs.create({ url });
}

function looksLikePdf(url) {
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) && /\.pdf$/i.test(u.pathname);
  } catch { return false; }
}

browser.action.onClicked.addListener(async (tab) => {
  const url = tab.url || "";
  if (url.startsWith("file:")) return openConverter("local");
  if (!/^https?:/.test(url)) return openConverter();

  try {
    const res = await fetch(url, { credentials: "include" });
    const type = res.headers.get("content-type") || "";
    if (!res.ok || !(type.includes("pdf") || looksLikePdf(url))) return openConverter();

    const { tema = "gris" } = await browser.storage.local.get("tema");
    const out = await darkenPdf(await res.arrayBuffer(), tema);
    const name = decodeURIComponent(new URL(url).pathname.split("/").pop() || "documento.pdf");
    const blobUrl = URL.createObjectURL(new Blob([out], { type: "application/pdf" }));
    await browser.downloads.download({ url: blobUrl, filename: darkFileName(name).replace(/[\\/:*?"<>|]/g, "_") });
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  } catch (e) {
    console.error(e);
    openConverter("error");
  }
});
