import { PDFDocument } from "pdf-lib";
import { zipSync } from "fflate";
import { fail } from "./ui.js";

function safe(s) {
  return s.replace(/[\\/:*?"<>|\x00-\x1f]/g, "_");
}
function zip(data) {
  return new Blob([zipSync(data, { level: 3 })], { type: "application/zip" });
}
async function canvasFor(file, W = Infinity, H = Infinity, white = false) {
  let img;
  try {
    img = await createImageBitmap(file);
  } catch {
    fail("Görsel okunamadı. Geçerli bir PNG, JPEG veya WebP seç.");
  }
  try {
    let s = Math.min(1, W / img.width, H / img.height),
      c = document.createElement("canvas"),
      w = Math.max(1, Math.round(img.width * s)),
      h = Math.max(1, Math.round(img.height * s));
    if (w * h > 32000000 || Math.max(w, h) > 16384)
      fail("Görsel çok büyük. Önce boyutlandırma aracıyla küçült.");
    c.width = w;
    c.height = h;
    let ctx = c.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    if (white) {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(img, 0, 0, w, h);
    return c;
  } finally {
    img.close();
  }
}
async function encode(c, ext, q) {
  let type = "image/" + ext,
    b = await new Promise((resolve) => c.toBlob(resolve, type, q));
  if (!b || b.type !== type)
    fail("Tarayıcı bu biçimi desteklemiyor. Başka bir biçim dene.");
  return b;
}
async function loadPdf(f) {
  try {
    return await PDFDocument.load(await f.arrayBuffer());
  } catch {
    fail(f.name + " okunamadı. Şifresiz, geçerli bir PDF seç.");
  }
}

export { safe, zip, canvasFor, encode, loadPdf };
