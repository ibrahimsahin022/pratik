import { $, icon, esc, size, output, error, area } from "./ui.js";

const session = { transfer: null, stopOCR: null };

let urls = [], generation = 0;

function revokeUrls() {
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls = [];
}

function clear() {
  session.stopOCR?.();
  session.stopOCR = null;
  generation++;
  revokeUrls();
  output("");
  error("");
}
function url(blob) {
  let u = URL.createObjectURL(blob);
  urls.push(u);
  return u;
}
function link(blob, name) {
  return `<a download="${esc(name)}" href="${url(blob)}" class="primary dl">${icon("download")}${esc(name)} indir · ${size(blob.size)}</a>`;
}
function result(s, name = "sonuc.txt") {
  output(
    area("answer", "Sonuç") +
      `<div class="row"><button class="line" id="copy">${icon("copy")}Kopyala</button>${link(new Blob([s], { type: "text/plain;charset=utf-8" }), name)}</div>`,
  );
  $("answer").value = s;
  $("answer").readOnly = true;
  if (/\.(csv|tsv)$/.test(name)) {
    $("out").insertAdjacentHTML(
      "beforeend",
      '<div class="row"><button class="line" id="handoffReport">' +
        icon("table-2") +
        'Veri panosunda aç</button><button class="line" id="handoffCard">' +
        icon("contact") +
        "Yaka kartlarına aktar</button></div>",
    );
    let to = (id) => {
      session.transfer = { id, s };
      location.hash = id;
    };
    $("handoffReport").onclick = () => to("dashboard");
    $("handoffCard").onclick = () => to("cards");
  }
  $("copy").onclick = async (e) => {
    let b = e.currentTarget;
    try {
      await navigator.clipboard.writeText(s);
      b.textContent = "Kopyalandı";
    } catch {
      $("answer").select();
      b.textContent = document.execCommand("copy")
        ? "Kopyalandı"
        : "Seçildi, elle kopyala";
    }
  };
}
function report(e) {
  error(
    e.cause === "user"
      ? e.message
      : "İşlem tamamlanamadı. Dosya biçimini, boyutunu ve girdi değerlerini kontrol et.",
  );
}
function run(fn) {
  let b = $("go");
  b.onclick = async () => {
    clear();
    let g = generation,
      old = b.textContent;
    b.disabled = true;
    b.textContent = "İşleniyor…";
    try {
      await fn(g);
      let img = $("out").querySelector("img");
      if (img) await img.decode().catch(() => {});
      if (g === generation && $("out").textContent)
        $("out").scrollIntoView({ block: "nearest" });
    } catch (e) {
      if (g === generation) report(e);
    } finally {
      b.disabled = false;
      b.textContent = old;
    }
  };
}
function live(fn) {
  let update = () => {
    clear();
    try {
      fn();
    } catch (e) {
      report(e);
    }
  };
  $("body").oninput = update;
  update();
}

export { generation, clear, url, link, result, run, report, session, revokeUrls, live };
