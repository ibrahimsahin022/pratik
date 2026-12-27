import { PDFDocument, degrees } from "pdf-lib";
import { $, val, output, panel, idx, fail } from "./ui.js";
import { generation, link } from "./session.js";
import { zip, canvasFor, encode, loadPdf } from "./media.js";

function pageList(s, n) {
  if (!s.trim()) {
    if (n > 3000) fail("En fazla 3000 sayfa seçebilirsin.");
    return Array.from({ length: n }, (_, i) => i);
  }
  let r = [];
  for (let p of s.split(",")) {
    let m = p.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) fail("Sayfa numaralarını 1, 3-5 şeklinde gir.");
    let a = +m[1],
      b = +(m[2] || a);
    if (a < 1 || b < a || b > n)
      fail("Sayfa aralığını kontrol et. Belgede " + n + " sayfa var.");
    if (b - a + r.length >= 3000) fail("En fazla 3000 sayfa seçebilirsin.");
    for (let k = a; k <= b; k++) r.push(k - 1);
  }
  return r;
}
async function processPdf(id, selected, g) {
  let doc = await PDFDocument.create(),
    name = {
      merge: "birlesik",
      split: "sayfalar",
      rotate: "dondurulmus",
      imgpdf: "gorseller",
    }[id];
  let spec = $("pages")?.value,
    sep = $("separate")?.checked,
    angle = $("angle") ? parseInt(val("angle")) : 0,
    a4 = $("paper") && idx("paper") === 0;
  for (let f of selected) {
    if (g !== generation) return;
    if (id === "imgpdf") {
      let c = await canvasFor(f, 4200, 4200, true),
        img = await doc.embedJpg(
          await (await encode(c, "jpeg", 0.94)).arrayBuffer(),
        ),
        w = img.width,
        h = img.height;
      c.width = 0;
      let [pw, ph] = a4
          ? w > h
            ? [841.89, 595.28]
            : [595.28, 841.89]
          : [w * 0.75, h * 0.75],
        scale = Math.min(pw / w, ph / h);
      doc.addPage([pw, ph]).drawImage(img, {
        x: (pw - w * scale) / 2,
        y: (ph - h * scale) / 2,
        width: w * scale,
        height: h * scale,
      });
      continue;
    }
    let src = await loadPdf(f),
      pages = pageList(spec || "", src.getPageCount());
    if (id === "rotate") {
      doc = src;
      for (let i of new Set(pages)) {
        let p = doc.getPage(i);
        p.setRotation(degrees((p.getRotation().angle + angle) % 360));
      }
      continue;
    }
    if (sep) {
      if (pages.length > 300)
        fail("Ayrı dosyalar için en fazla 300 sayfa seç.");
      let data = {},
        total = 0;
      for (let [i, p] of pages.entries()) {
        if (g !== generation) return;
        let part = await PDFDocument.create();
        part.addPage((await part.copyPages(src, [p]))[0]);
        let bytes = await part.save();
        total += bytes.length;
        if (total > 200 * 1024 ** 2)
          fail("Çıktı 200 MB sınırını aştı. Daha az sayfa seç.");
        data[String(i + 1).padStart(3, "0") + "-sayfa-" + (p + 1) + ".pdf"] =
          bytes;
      }
      if (g === generation) output(link(zip(data), "sayfalar.zip"));
      return;
    }
    for (let p of await doc.copyPages(src, pages)) doc.addPage(p);
  }
  if (!doc.getPageCount()) fail("PDF’de sayfa bulunamadı.");
  let bytes = await doc.save();
  if (g === generation)
    output(
      panel(doc.getPageCount() + " sayfalık PDF hazır.") +
        link(new Blob([bytes], { type: "application/pdf" }), name + ".pdf"),
    );
}

export { processPdf };
