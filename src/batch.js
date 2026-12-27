import { PDFDocument } from "pdf-lib";
import { $, icon, esc, val, output, error, input, sel, fields, action, idx, fail, num } from "./ui.js";
import { generation, clear, link, report, run } from "./session.js";
import { safe, zip, canvasFor, encode } from "./media.js";
import { bench, artboard } from "./studio.js";

function batch() {
  bench(
    '<label class="drop" id="zone">' +
      icon("cloud-upload") +
      'Fotoğraf seç, bırak veya yapıştır<small>PNG, JPEG veya WebP · En fazla 100 MB</small><input id="photos" type="file" accept="image/png,image/jpeg,image/webp" multiple></label>' +
      sel("preset", "Hazır ayar", [
        "Web için küçült",
        "Kare ürün fotoğrafı",
        "PDF portfolyo",
        "Özel",
      ]) +
      fields(
        input("side", "Uzun kenar (px)", 1600, "number"),
        sel("shape", "Kadraj", [
          "Oranı koru",
          "Kareye kırp",
          "Beyaz kareye sığdır",
        ]),
      ) +
      fields(
        input("water", "Filigran (isteğe bağlı)"),
        input("alpha", "Opaklık (%)", 70, "number"),
      ) +
      fields(
        input("prefix", "Yeni ad", "Fotoğraf"),
        sel("format", "Çıktı", [
          "JPEG • ZIP",
          "WebP • ZIP",
          "PNG • ZIP",
          "PDF • A4",
        ]),
      ) +
      input("quality", "Kalite (%)", 82, "number") +
      action("Toplu işlemi çalıştır"),
    '<div id="photoViewBox"></div><div id="entries"></div><small id="progress"></small>',
  );
  let photos = [],
    serial = 0;
  function settings() {
    let side = num("side", 64, 4096, true),
      shape = idx("shape"),
      water = val("water").trim(),
      prefix = safe(val("prefix").trim()).slice(0, 80),
      fmt = idx("format"),
      alpha = num("alpha", 1, 100) / 100;
    if (!prefix || water.length > 90)
      fail("Dosya adını doldur ve filigranı 90 karakterle sınırla.");
    return {
      side,
      shape,
      water,
      prefix,
      fmt,
      alpha,
      q: fmt === 2 ? 1 : num("quality", 1, 100) / 100,
    };
  }
  async function process(file, p) {
    let img = await canvasFor(file, 4096, 4096, true),
      w = img.width,
      h = img.height,
      r = Math.min(
        p.shape ? Infinity : 1,
        p.side / (p.shape === 1 ? Math.min(w, h) : Math.max(w, h)),
      );
    let [c, ctx] = artboard(
      p.shape ? p.side : Math.max(1, Math.round(w * r)),
      p.shape ? p.side : Math.max(1, Math.round(h * r)),
    );
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      img,
      (c.width - w * r) / 2,
      (c.height - h * r) / 2,
      w * r,
      h * r,
    );
    img.width = 0;
    if (p.water) {
      ctx.globalAlpha = p.alpha;
      ctx.shadowColor = "#000";
      ctx.shadowBlur = c.width * 0.005;
      ctx.shadowOffsetY = 1;
      let sz = Math.min(c.height * 0.075, c.width * 0.044);
      ctx.font = "bold " + sz + "px M";
      ctx.textAlign = "right";
      ctx.fillStyle = "#fff";
      ctx.fillText(p.water, c.width * 0.96, c.height * 0.94, c.width * 0.9);
    }
    return c;
  }
  async function preview() {
    let curr = ++serial,
      box = $("photoViewBox");
    $("progress").textContent = "";
    $("quality").parentElement.hidden = idx("format") === 2;
    $("entries").innerHTML = photos
      .map(
        (f, i) =>
          `<div class="entry"><span>${i + 1}. ${esc(f.name)}</span>${i ? '<button data-move="' + i + '" aria-label="Yukarı taşı">' + icon("chevron-up") + "</button>" : ""}<button aria-label="Çıkar" data-remove="${i}">${icon("x")}</button></div>`,
      )
      .join("");
    if (!photos.length) {
      box.innerHTML =
        '<div class="emptyStage">' +
        icon("images") +
        "Ön izleme için fotoğraf ekle.</div>";
      return;
    }
    try {
      let p = settings(),
        c = await process(photos[0], p);
      if (curr !== serial || !box.isConnected) return;
      box.innerHTML =
        "<small>İlk fotoğraf · " +
        c.width +
        " × " +
        c.height +
        " px · " +
        photos.length +
        " dosya</small>";
      c.id = "photoView";
      box.append(c);
    } catch (e) {
      if (curr === serial && box.isConnected) {
        box.innerHTML = "";
        report(e);
      }
    }
  }
  function add(list) {
    clear();
    let a = photos.concat(Array.from(list));
    if (
      a.length > 80 ||
      a.reduce((sum, f) => sum + f.size, 0) > 100 * 1024 ** 2
    )
      return error("En çok 80 fotoğraf ve toplam 100 MB seçebilirsin.");
    if (a.some((f) => !/^image\/(jpeg|png|webp)$/.test(f.type)))
      return error("Yalnızca JPEG, PNG veya WebP seç.");
    photos = a;
    preview();
  }
  $("photos").onchange = (e) => {
    add(e.target.files);
    e.target.value = "";
  };
  $("zone").ondrop = (e) => {
    e.preventDefault();
    add(e.dataTransfer.files);
  };
  $("entries").onclick = (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    clear();
    if (b.hasAttribute("data-remove")) photos.splice(+b.dataset.remove, 1);
    else {
      let i = +b.dataset.move;
      [photos[i], photos[i - 1]] = [photos[i - 1], photos[i]];
    }
    preview();
  };
  $("body").oninput = (e) => {
    let key = e.target.id;
    if (key === "preset" && idx("preset") < 3) {
      let i = idx("preset");
      $("side").value = [1600, 1080, 2000][i];
      $("shape").selectedIndex = [0, 2, 0][i];
      $("format").selectedIndex = [0, 0, 3][i];
      $("quality").value = [82, 90, 90][i];
    } else if (["side", "shape", "format", "quality"].includes(key))
      $("preset").selectedIndex = 3;
    if (key !== "photos") preview();
  };
  preview();
  run(async (g) => {
    if (!photos.length) fail("Önce fotoğraf ekle.");
    let p = settings(),
      ext = ["jpeg", "webp", "png", "jpeg"][p.fmt],
      pdf = p.fmt === 3 ? await PDFDocument.create() : null,
      entries = {},
      total = 0,
      selected = photos.slice();
    for (let [i, f] of selected.entries()) {
      if (g !== generation) return;
      $("progress").textContent =
        i + 1 + " / " + selected.length + " işleniyor…";
      let c = await process(f, p),
        blob = await encode(c, ext, p.q),
        data = new Uint8Array(await blob.arrayBuffer());
      total += data.length;
      if (total > 180 * 1024 ** 2)
        fail("Çıktı 180 MB sınırını aştı. Daha az görsel seç.");
      if (pdf) {
        let img = await pdf.embedJpg(data),
          [w, h] = img.width > img.height ? [842, 595] : [595, 842],
          r = Math.min((w - 48) / img.width, (h - 48) / img.height);
        pdf.addPage([w, h]).drawImage(img, {
          x: (w - img.width * r) / 2,
          y: (h - img.height * r) / 2,
          width: img.width * r,
          height: img.height * r,
        });
      } else
        entries[
          p.prefix +
            "-" +
            String(i + 1).padStart(3, "0") +
            "." +
            (ext === "jpeg" ? "jpg" : ext)
        ] = data;
      c.width = 0;
    }
    let out = pdf
      ? new Blob([await pdf.save()], { type: "application/pdf" })
      : zip(entries);
    if (g === generation) {
      $("progress").textContent = selected.length + " fotoğraf hazır.";
      output(link(out, p.prefix + (pdf ? ".pdf" : ".zip")));
    }
  });
}

export { batch };
