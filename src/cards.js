import { PDFDocument } from "pdf-lib";
import QR from "qrcode";
import { $, icon, val, output, input, sel, fields, action, idx, fail } from "./ui.js";
import { generation, link, run, session } from "./session.js";
import { encode } from "./media.js";
import { bench, sheetInput, wireSheet, parseSheet, artboard, paint } from "./studio.js";

function cards() {
  let sample =
    "Ad Soyad\tKurum\tKod\nEce Yılmaz\tTasarım Ekibi\tETK-101\nMert Kaya\tOperasyon\tETK-102\nİpek Öz\tBasın\tETK-103";
  bench(
    sheetInput("Her satır için bir kart") +
      input("eventTitle", "Etkinlik adı", "Buluşma 2026") +
      '<div id="columns"></div>' +
      fields(
        sel("tone", "Kart rengi", ["Mor", "Petrol", "Lacivert", "Bordo"]),
        sel("layout", "A4 yerleşimi", ["8 kart", "6 kart"]),
      ) +
      action("Baskı PDF’si oluştur"),
    '<div class="row"><strong id="cardCount"></strong><div><button id="prev" aria-label="Önceki kart">' +
      icon("chevron-up") +
      '</button><button id="next" aria-label="Sonraki kart">' +
      icon("chevron-down") +
      '</button></div></div><div id="stampView"></div><small id="previewTip"></small><small>Kodu okutan kişi seçilen sütundaki değeri görür. Özel bilgileri eklemeden önce kontrol et.</small>',
  );
  wireSheet(sample);
  let ix = 0,
    state = null,
    serial = 0;
  async function make(t, k) {
    let r = t.rows[k],
      [c, x] = artboard(1000, 660),
      q = r[t.code];
    x.fillStyle = t.color;
    x.fillRect(0, 0, 1000, 144);
    paint(x, t.name, 46, 92, 52, "white", "left", 886);
    paint(x, r[t.who], 44, 300, 66, "#212137", "left", 902, 800);
    paint(x, t.org < 0 ? "" : r[t.org], 46, 382, 44, "#595971", "left", 620);
    x.fillStyle = t.color;
    x.fillRect(46, 455, 100, 9);
    paint(x, q, 46, 552, 36, t.color, "left", 600);
    let qr = await QR.toCanvas(q, {
      width: 520,
      margin: 4,
      errorCorrectionLevel: "M",
    });
    x.imageSmoothingEnabled = false;
    x.drawImage(qr, 688, 353, 280, 280);
    x.strokeStyle = "#b5b4be";
    x.lineWidth = 4;
    x.setLineDash([15, 12]);
    x.strokeRect(1, 1, 998, 658);
    return c;
  }
  async function refresh(rebuild = false) {
    let ticket = ++serial;
    state = null;
    let b = $("stampView");
    b.innerHTML = "";
    $("cardCount").textContent = "";
    $("previewTip").textContent = "";
    try {
      let { headers, rows } = parseSheet();
      if (rebuild || !$("whoCol")) {
        ix = 0;
        $("columns").innerHTML =
          '<div class="stack">' +
          sel("whoCol", "İsim sütunu", headers) +
          fields(
            sel("orgCol", "İkinci satır", ["Gösterme", ...headers]),
            sel("codeCol", "QR içeriği", headers),
          ) +
          "</div>";
        $("orgCol").selectedIndex = headers.length > 2 ? 2 : 0;
        $("codeCol").selectedIndex = headers.length - 1;
      }
      if (rows.length > 200) fail("En fazla 200 kart oluşturabilirsin.");
      let t = {
        rows,
        who: idx("whoCol"),
        org: idx("orgCol") - 1,
        code: idx("codeCol"),
        color: ["#6743ca", "#006961", "#223455", "#94324f"][idx("tone")],
        name: val("eventTitle"),
        n: idx("layout") ? 6 : 8,
      };
      if (rows.some((r) => !r[t.who] || !r[t.code] || r[t.code].length > 200))
        fail(
          "Her satırda isim ve en fazla 200 karakterlik QR içeriği gerekli.",
        );
      ix = (ix + rows.length) % rows.length;
      let c = await make(t, ix);
      if (ticket !== serial || !b.isConnected) return;
      state = t;
      b.append(c);
      $("cardCount").textContent = "Kart " + (ix + 1) + " / " + rows.length;
      $("previewTip").textContent =
        (val("sheet") === sample ? "Örnek liste · " : "") +
        Math.ceil(rows.length / t.n) +
        " A4 sayfa · " +
        t.n +
        " kart / sayfa" +
        (new Set(rows.map((r) => r[t.code])).size < rows.length
          ? " · Bazı QR içerikleri aynı."
          : "");
    } catch (e) {
      if (b.isConnected)
        b.textContent =
          e.cause === "user" ? e.message : "Ön izleme oluşturulamadı.";
    }
  }
  $("prev").onclick = () => {
    ix--;
    refresh();
  };
  $("next").onclick = () => {
    ix++;
    refresh();
  };
  $("body").oninput = (e) => refresh(e.target.id === "sheet");
  $("sheet").value = session.transfer?.s ?? sample;
  session.transfer = null;
  refresh(true);
  run(async (g) => {
    let t = state;
    if (!t) fail("Ön izlemeyi ve sütunları kontrol et.");
    let pdf = await PDFDocument.create();
    for (let i = 0; i < t.rows.length; i++) {
      if (g !== generation) return;
      $("go").textContent = i + 1 + " / " + t.rows.length + " hazırlanıyor…";
      if (i % t.n === 0) pdf.addPage([595.28, 841.89]);
      let c = await make(t, i),
        image = await pdf.embedPng(
          await (await encode(c, "png", 1)).arrayBuffer(),
        ),
        width = 269,
        height = width * 0.66,
        j = i % t.n,
        step = (841.89 - 46) / (t.n / 2);
      pdf.getPage(pdf.getPageCount() - 1).drawImage(image, {
        x: 22 + (j % 2) * 282,
        y: 841.89 - 23 - step * (Math.floor(j / 2) + 0.5) - height / 2,
        width,
        height,
      });
    }
    let bytes = await pdf.save();
    if (g === generation)
      output(
        link(
          new Blob([bytes], { type: "application/pdf" }),
          "yaka-kartlari.pdf",
        ),
      );
  });
}

export { cards };
