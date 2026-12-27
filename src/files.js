import { degrees } from "pdf-lib";
import jsQR from "jsqr";
import { additions } from "./catalog.js";
import { $, icon, esc, size, val, checked, body, output, error, input, sel, check, fields, panel, action, idx, fail, num } from "./ui.js";
import { generation, clear, url, link, result, run } from "./session.js";
import { safe, zip, canvasFor, encode, loadPdf } from "./media.js";
import { processPdf } from "./pdf.js";
import { redact, recognize, scanner } from "./images.js";

function fileTool(id) {
  let files = [];
  const pdf = ["pages", "merge", "split", "rotate"].includes(id),
    multi = ![
      "ocr",
      "scanner",
      "pages",
      "redact",
      "rotate",
      "split",
      "read",
      "color",
    ].includes(id),
    archive = id === "zip" || id === "rename",
    accept = pdf
      ? "application/pdf,.pdf"
      : archive
        ? ""
        : "image/jpeg,image/png,image/webp",
    desc = pdf ? "PDF" : archive ? "Her dosya türü" : "PNG, JPEG, WebP";
  let options = extraOptions(id);
  if (id === "split" || id === "rotate")
    options =
      input(
        "pages",
        "Sayfalar (boş bırakırsan tümü)",
        "",
        "text",
        'placeholder="Örn. 1, 3-5, 8"',
      ) +
      (id === "split"
        ? check("separate", "Her sayfa için ayrı PDF oluştur", false)
        : sel("angle", "Saat yönünde döndür", ["90°", "180°", "270°"]));
  if (id === "imgpdf")
    options = sel("paper", "Sayfa boyutu", [
      "A4 • otomatik yön",
      "Görsele göre",
    ]);
  if (["compress", "convert", "resize"].includes(id)) {
    options =
      (id === "resize"
        ? fields(
            input("w", "En fazla genişlik (px)", 1280, "number"),
            input("h", "En fazla yükseklik (px)", 1280, "number"),
          ) + "<small>Oran korunur. Küçük görseller büyütülmez.</small>"
        : "") +
      sel(
        "format",
        "Çıktı biçimi",
        id === "compress" ? ["WebP", "JPEG"] : ["PNG", "JPEG", "WebP"],
      ) +
      '<div id="quality">' +
      input(
        "qualityval",
        "Kalite (%)",
        id === "compress" ? 75 : 90,
        "number",
        'min="1" max="100"',
      ) +
      "</div><small>JPEG’de şeffaf alanlar beyaz olur. Animasyonlarda tek kare işlenir.</small>";
  }
  body(
    `<label class="drop" id="zone">${icon("cloud-upload")}Dosya seç veya buraya bırak<small>${!pdf && !archive ? "Panodan da yapıştırabilirsin · " : ""}${desc} · En fazla 100 MB</small><input type="file" id="file" accept="${accept}" ${multi ? "multiple" : ""}></label><div id="entries" hidden></div>` +
      options +
      action(
        {
          ocr: "Metni çıkar",
          scanner: "Köşeleri seç",
          rename: "Dosyaları hazırla",
          mark: "Filigran ekle",
          pages: "Numaraları ekle",
          redact: "Karartma alanını aç",
          merge: "PDF’leri birleştir",
          split: "Sayfaları çıkar",
          rotate: "Döndür",
          imgpdf: "PDF oluştur",
          read: "QR kodu oku",
          color: "Görseli aç",
          zip: "Arşiv oluştur",
          resize: "Boyutlandır",
          compress: "Sıkıştır",
          convert: "Dönüştür",
        }[id],
      ),
  );
  if ($("format")) {
    let toggle = () => ($("quality").hidden = val("format") === "PNG");
    $("format").onchange = toggle;
    toggle();
  }
  function list() {
    let box = $("entries");
    box.hidden = !files.length;
    box.innerHTML = files
      .map(
        (f, i) =>
          `<div class="entry"><span>${esc(f.name)}<small id="info${i}">${size(f.size)}</small></span>${i ? `<button data-i="${i}" data-d="-1" aria-label="Yukarı taşı">${icon("chevron-up")}</button>` : ""}${i + 1 < files.length ? `<button data-i="${i}" data-d="1" aria-label="Aşağı taşı">${icon("chevron-down")}</button>` : ""}<button data-i="${i}" data-d="0" aria-label="Kaldır">${icon("x")}</button></div>`,
      )
      .join("");
    if (pdf && files.length <= 10)
      files.forEach(async (f, i) => {
        const target = $("info" + i);
        try {
          let doc = await loadPdf(f);
          target.textContent += " · " + doc.getPageCount() + " sayfa";
        } catch {
          target.textContent += " · PDF okunamadı";
        }
      });
  }
  $("entries").onclick = (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    clear();
    let i = +b.dataset.i,
      d = +b.dataset.d;
    if (!d) files.splice(i, 1);
    else [files[i], files[i + d]] = [files[i + d], files[i]];
    list();
  };
  function add(a) {
    clear();
    let next = multi ? [...files, ...a] : [...a];
    if (!multi && next.length > 1) return error("Tek dosya seç.");
    if (
      next.length > 200 ||
      next.reduce((n, f) => n + f.size, 0) > 100 * 1024 ** 2
    )
      return error("En çok 200 dosya ve toplam 100 MB seçebilirsin.");
    if (
      !archive &&
      next.some((f) => !(pdf ? /\.pdf$/i : /\.(jpe?g|png|webp)$/i).test(f.name))
    )
      return error("Desteklenen dosyalar • " + desc);
    files = next;
    list();
  }
  $("file").onchange = (e) => {
    add(e.target.files);
    e.target.value = "";
  };
  let zone = $("zone");
  zone.ondragover = (e) => {
    e.preventDefault();
    zone.classList.add("over");
  };
  zone.ondragleave = () => zone.classList.remove("over");
  zone.ondrop = (e) => {
    e.preventDefault();
    zone.classList.remove("over");
    add(e.dataTransfer.files);
  };
  run(async (g) => {
    let selected = files.slice();
    if (!selected.length) fail("Önce bir dosya seç.");
    if (id === "merge" && selected.length < 2)
      fail("Birleştirmek için en az iki PDF seç.");
    if (additions.some((t) => t[0] === id)) return extraFile(id, selected, g);
    if (archive) {
      let data = {};
      for (let [i, f] of selected.entries()) {
        if (g !== generation) return;
        data[i + 1 + "-" + safe(f.name)] = new Uint8Array(
          await f.arrayBuffer(),
        );
      }
      if (g === generation) output(link(zip(data), "arsiv.zip"));
      return;
    }
    if (pdf || id === "imgpdf") return processPdf(id, selected, g);
    if (id === "redact") return redact(selected[0], g);
    if (id === "read" || id === "color") {
      let c = await canvasFor(selected[0], 2200, 2200);
      if (g !== generation) return;
      let ctx = c.getContext("2d", { willReadFrequently: true }),
        w = c.width,
        h = c.height;
      if (id === "read") {
        let q = jsQR(ctx.getImageData(0, 0, w, h).data, w, h);
        if (!q) fail("QR kod bulunamadı. Daha net veya yakın bir görsel dene.");
        result(q.data);
        return;
      }
      output(
        '<small>Renk almak için görsele dokun.</small><div id="picker"></div><div id="sample" class="panel"></div>',
      );
      c.style =
        "display:block;max-width:100%;max-height:45vh;cursor:crosshair;margin:auto";
      $("picker").append(c);
      function sample(x, y) {
        let rgb = Array.from(ctx.getImageData(x, y, 1, 1).data),
          a = rgb.pop(),
          hex =
            "#" +
            [...rgb, ...(a === 255 ? [] : [a])]
              .map((v) => v.toString(16).padStart(2, "0"))
              .join("")
              .toUpperCase();
        $("sample").innerHTML =
          `<div class="row"><span class="badge" style="background:${hex}"></span><b>${hex}</b> rgb(${rgb.join(", ")}) · Opaklık %${Math.round((a * 100) / 255)}</div>`;
      }
      sample(w >> 1, h >> 1);
      c.onclick = (e) =>
        sample(
          Math.floor((e.offsetX * w) / c.clientWidth),
          Math.floor((e.offsetY * h) / c.clientHeight),
        );
      return;
    }
    let W = id === "resize" ? num("w", 1, 12000, true) : Infinity,
      H = id === "resize" ? num("h", 1, 12000, true) : Infinity,
      ext = val("format").toLowerCase(),
      quality = ext === "png" ? 1 : num("qualityval", 1, 100) / 100;
    let data = {},
      sum = 0,
      before = 0,
      details = [],
      first;
    for (let [i, f] of selected.entries()) {
      let c = await canvasFor(f, W, H, ext === "jpeg");
      if (g !== generation) return;
      let blob = await encode(c, ext, quality);
      if (!first) first = blob;
      let name =
        (selected.length > 1 ? i + 1 + "-" : "") +
        safe(f.name.replace(/\.[^.]*$/, "")) +
        "-pratik." +
        (ext === "jpeg" ? "jpg" : ext);
      sum += blob.size;
      before += f.size;
      if (sum > 200 * 1024 ** 2)
        fail("Çıktı 200 MB sınırını aştı. Daha az dosya seç.");
      data[name] = new Uint8Array(await blob.arrayBuffer());
      details.push(
        name + " · " + c.width + " × " + c.height + " · " + size(blob.size),
      );
      c.width = 0;
    }
    if (g !== generation) return;
    output(
      `<img alt="İlk görselin ön izlemesi" src="${url(first)}">` +
        panel(
          size(before) +
            " → " +
            size(sum) +
            (sum < before
              ? "  •  %" +
                Math.round(100 - (100 * sum) / before) +
                " daha küçük"
              : sum > before
                ? "  •  Boyut arttı"
                : ""),
        ) +
        (selected.length > 1
          ? link(zip(data), "gorseller.zip")
          : link(first, Object.keys(data)[0])) +
        "<small>" +
        details.map(esc).join("<br>") +
        "</small>",
    );
  });
}
function extraOptions(id) {
  if (id === "pages")
    return (
      fields(
        input("startNo", "İlk numara", 1, "number"),
        sel("corner", "Konum", ["Alt orta", "Alt sağ", "Üst sağ"]),
      ) +
      check("skip", "Kapağı atla", false) +
      check("total", "Toplam sayıyı göster")
    );
  if (id === "mark")
    return (
      input("label", "Filigran metni") +
      fields(
        sel("loc", "Konum", ["Sağ alt", "Orta", "Çapraz tekrar"]),
        input("alpha", "Opaklık (%)", 65, "number"),
        input("ink", "Renk", "#ffffff", "color", 'style="height:48px"'),
      )
    );
  if (id === "rename")
    return (
      fields(
        input("prefix", "Dosya adı", "Belge"),
        input("first", "Başlangıç", 1, "number"),
        input("digits", "Basamak", 3, "number"),
      ) +
      check("keep", "Eski adı da ekle", false) +
      "<small>Uzantılar korunur. Orijinaller değişmez.</small>"
    );
  if (id === "ocr")
    return "<small>Net, düz ve basılı metinlerde en iyi sonucu alırsın. Türkçe tanıma cihazında çalışır. Sonucu kontrol et.</small>";
  if (id === "scanner")
    return "<small>Düz bir zeminde çekilmiş, dört köşesi görünen bir fotoğraf seç.</small>";
  return "";
}
async function extraFile(id, list, g) {
  if (id === "pages") {
    let start = num("startNo", 0, 999999, true),
      skip = +checked("skip"),
      total = checked("total"),
      loc = idx("corner");
    let pdf = await loadPdf(list[0]),
      pages = pdf.getPages().slice(skip);
    if (!pages.length) fail("Numaralandırılacak sayfa kalmadı.");
    let font = await pdf.embedFont("Helvetica");
    for (let [i, p] of pages.entries()) {
      let { x, y, width: w, height: h } = p.getCropBox(),
        rot = ((p.getRotation().angle % 360) + 360) % 360,
        W = rot % 180 ? h : w,
        H = rot % 180 ? w : h;
      let s =
          String(start + i) + (total ? " / " + (start + pages.length - 1) : ""),
        sz = Math.min(11, W / 10, H / 10),
        t = font.widthOfTextAtSize(s, sz),
        u = loc ? W - t - sz : (W - t) / 2,
        v = loc === 2 ? H - 2 * sz : sz;
      let [a, b] = {
        0: [u, v],
        90: [w - v, u],
        180: [w - u, h - v],
        270: [v, h - u],
      }[rot];
      p.drawText(s, {
        x: x + a,
        y: y + b,
        size: sz,
        font,
        rotate: degrees(rot),
      });
    }
    let data = await pdf.save();
    if (g === generation)
      output(
        panel(pages.length + " sayfa numaralandırıldı.") +
          link(new Blob([data], { type: "application/pdf" }), "numarali.pdf"),
      );
    return;
  }
  if (id === "rename") {
    let prefix = safe(val("prefix").trim()).slice(0, 90),
      first = num("first", 0, 999999, true),
      n = num("digits", 1, 9, true),
      keep = checked("keep"),
      data = {},
      rows = [];
    if (!prefix) fail("Yeni bir ad gir.");
    for (let [i, f] of list.entries()) {
      let dot = f.name.lastIndexOf("."),
        base = dot > 0 ? f.name.slice(0, dot) : f.name,
        ext = dot > 0 ? f.name.slice(dot) : "";
      let name =
        prefix +
        "-" +
        String(first + i).padStart(n, "0") +
        (keep ? "-" + safe(base.slice(0, 85)) : "") +
        safe(ext);
      data[name] = new Uint8Array(await f.arrayBuffer());
      if (g !== generation) return;
      rows.push(esc(f.name) + " → <b>" + esc(name) + "</b>");
    }
    output(
      '<div class="renameList">' +
        rows.join("<br>") +
        "</div>" +
        link(zip(data), "dosyalar.zip"),
    );
    return;
  }
  if (id === "scanner") return scanner(list[0], g);
  if (id === "ocr") return recognize(list[0], g);
  let msg = val("label").trim(),
    opacity = num("alpha", 1, 100) / 100,
    loc = idx("loc"),
    ink = val("ink"),
    entries = {},
    preview,
    sum = 0;
  if (!msg || msg.length > 100)
    fail("1 ile 100 karakter arasında bir metin yaz.");
  for (let [i, f] of list.entries()) {
    let c = await canvasFor(f),
      w = c.width,
      h = c.height,
      ctx = c.getContext("2d");
    if (g !== generation) return;
    ctx.fillStyle = ink;
    ctx.globalAlpha = opacity;
    ctx.font = "bold 100px Arial";
    let sz = Math.min(
      ((w * 0.75) / ctx.measureText(msg).width) * 100,
      w * 0.055,
      h * 0.1,
    );
    ctx.font = "bold " + sz + "px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = ink === "#000000" ? "white" : "#000a";
    ctx.shadowBlur = Math.max(1, sz * 0.09);
    if (loc === 2) {
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 2; k++) {
          ctx.save();
          ctx.translate(w * (0.25 + k * 0.5), (h * (j + 0.5)) / 4);
          ctx.rotate(-0.32);
          ctx.fillText(msg, 0, 0, w * 0.4);
          ctx.restore();
        }
    } else
      ctx.fillText(
        msg,
        loc ? w / 2 : w * 0.96 - ctx.measureText(msg).width / 2,
        loc ? h / 2 : h * 0.93,
      );
    let b = await encode(c, "png", 1);
    preview ??= b;
    c.width = 0;
    sum += b.size;
    if (sum > 200 * 1024 ** 2)
      fail("Çıktı 200 MB sınırını aştı. Daha az dosya seç.");
    entries[i + 1 + "-" + safe(f.name.replace(/\.[^.]+$/, "")) + ".png"] =
      new Uint8Array(await b.arrayBuffer());
  }
  if (g === generation)
    output(
      '<img alt="Filigran ön izlemesi" src="' +
        url(preview) +
        '">' +
        (list.length > 1
          ? link(zip(entries), "filigran.zip")
          : link(preview, "filigran.png")),
    );
}

export { fileTool };
