import Papa from "papaparse";
import { $, val, body, error, input, area, fail } from "./ui.js";
import { encode } from "./media.js";

function bench(controls, preview) {
  body(
    '<div class="workbench"><div class="stack">' +
      controls +
      '</div><div class="stage" id="stage">' +
      preview +
      "</div></div>",
  );
}
function sheetInput(label) {
  return (
    area("sheet", label, "Excel’den başlıklarla kopyala veya CSV yapıştır") +
    '<div class="row"><button class="line" id="sample">Örnek yükle</button><button class="line" id="erase">Temizle</button></div>' +
    input(
      "sheetFile",
      "CSV veya TSV dosyası",
      "",
      "file",
      'accept=".txt,.csv,.tsv"',
    )
  );
}
function wireSheet(example) {
  let target = $("sheet");
  let set = (s) => {
    target.value = s;
    target.dispatchEvent(new Event("input", { bubbles: true }));
  };
  $("sample").onclick = () => set(example);
  $("erase").onclick = () => {
    set("");
    target.focus();
  };
  $("sheetFile").onchange = async (e) => {
    let f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 3000000) return error("En fazla 3 MB dosya seç.");
    let s = await f.text();
    if (target.isConnected) set(s);
  };
}
function parseSheet() {
  let s = val("sheet").replace(/^[\r\n]+|[\r\n]+$/g, "");
  if (!s) fail("Verilerini yapıştır veya örnek yükle.");
  if (s.length > 3000000) fail("Tablo 3 MB’tan küçük olmalı.");
  let p = Papa.parse(s, {
    skipEmptyLines: "greedy",
    delimitersToGuess: ["\t", ";", ","],
  });
  if (p.errors.some((x) => x.type === "Quotes"))
    fail("Tablodaki tırnak işaretlerini kontrol et.");
  let [headers, ...rows] = p.data.map((r) => r.map((x) => x.trim()));
  if (
    !rows.length ||
    headers.length < 2 ||
    headers.some((v) => !v) ||
    new Set(headers).size !== headers.length
  )
    fail("En az iki farklı sütun başlığı ve bir veri satırı gerekli.");
  if (rows.some((r) => r.length !== headers.length))
    fail("Sütun sayısı tüm satırlarda aynı olmalı.");
  if (headers.length > 120 || rows.length > 30000)
    fail("En fazla 120 sütun ve 30.000 satır kullanılabilir.");
  return { headers, rows };
}
function artboard(w, h) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  let ctx = c.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  return [c, ctx];
}
function paint(
  ctx,
  s,
  x,
  y,
  size,
  fill = "#202137",
  align = "left",
  width = Infinity,
  bold = 700,
) {
  ctx.font = bold + " " + size + "px M, Arial, sans-serif";
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  if (isFinite(width) && ctx.measureText(s).width > width) {
    let chars = Array.from(String(s).slice(0, 180));
    while (chars.length && ctx.measureText(chars.join("") + "…").width > width)
      chars.pop();
    s = chars.join("") + "…";
  }
  ctx.fillText(s, x, y);
}
async function putPage(pdf, c, landscape = false) {
  let img = await pdf.embedPng(await (await encode(c, "png", 1)).arrayBuffer());
  let [w, h] = landscape ? [841.89, 595.28] : [595.28, 841.89],
    r = Math.min(w / c.width, h / c.height);
  pdf.addPage([w, h]).drawImage(img, {
    width: c.width * r,
    height: c.height * r,
    x: (w - c.width * r) / 2,
    y: (h - c.height * r) / 2,
  });
}

export { bench, sheetInput, wireSheet, parseSheet, artboard, paint, putPage };
