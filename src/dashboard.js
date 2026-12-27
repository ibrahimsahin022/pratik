import { PDFDocument } from "pdf-lib";
import Papa from "papaparse";
import { $, esc, fmt, val, output, input, sel, fields, action, idx, fail } from "./ui.js";
import { generation, link, run, session } from "./session.js";
import { encode } from "./media.js";
import { bench, sheetInput, wireSheet, parseSheet, artboard, paint, putPage } from "./studio.js";

function dashboard() {
  let example =
    "Ay\tBölge\tSipariş\tTutar\nOcak\tMerkez\t34\t12.450,50\nOcak\tKuzey\t26\t8.100,00\nŞubat\tMerkez\t42\t14.260,00\nŞubat\tKuzey\t35\t12.700,00\nMart\tMerkez\t49\t19.150,00\nMart\tKuzey\t43\t15.620,00\nNisan\tMerkez\t46\t16.050,00\nNisan\tKuzey\t39\t13.700,00";
  bench(
    sheetInput("Tablo verisi") +
      input("caption", "Rapor başlığı", "Aylık özet") +
      '<div id="axes"></div>' +
      fields(
        sel("agg", "İşlem", ["Toplam", "Ortalama", "Satır sayısı"]),
        sel("chart", "Grafik", ["Sütun", "Çizgi"]),
      ) +
      fields(
        sel("decimal", "Sayı biçimi", ["1.234,56", "1,234.56"]),
        sel("order", "Sıra", [
          "Tablodaki sıra",
          "Büyükten küçüğe",
          "Küçükten büyüğe",
        ]),
      ) +
      action("Raporu hazırla"),
    '<small id="note"></small><div class="stats" id="stats"></div><div id="plot"></div><div id="chartRows"></div><small id="previewTip"></small>',
  );
  wireSheet(example);
  let data;
  function draw(rebuild = false) {
    data = null;
    $("stats").innerHTML =
      $("plot").innerHTML =
      $("chartRows").innerHTML =
      $("previewTip").textContent =
        "";
    $("note").textContent =
      val("sheet") === example
        ? "Örnek veri · Kendi tablonu yapıştırabilirsin."
        : "Canlı ön izleme";
    try {
      let { headers, rows } = parseSheet();
      if (rebuild || !$("xcol")) {
        $("axes").innerHTML = fields(
          sel("xcol", "Grupla", headers),
          sel("ycol", "Değer", headers),
        );
        $("ycol").selectedIndex = headers.length - 1;
      }
      let x = idx("xcol"),
        y = idx("ycol"),
        agg = idx("agg"),
        eng = idx("decimal"),
        order = idx("order"),
        map = new Map();
      $("ycol").disabled = agg === 2;
      for (let [i, row] of rows.entries()) {
        let k = row[x] || "(Boş)",
          s = row[y],
          n = 1;
        if (agg !== 2) {
          if (eng) s = s.replace(/[.,]/g, (c) => (c === "," ? "." : ","));
          if (!/^[+-]?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/.test(s))
            fail(
              i +
                2 +
                ". satırda sayısal değer bekleniyor. Değer sütununu ve sayı biçimini kontrol et.",
            );
          n = Number(s.replaceAll(".", "").replace(",", "."));
          if (!isFinite(n) || Math.abs(n) > 1e14) fail("Sayı çok büyük.");
        }
        let t = map.get(k) || { name: k, sum: 0, n: 0 };
        t.sum += n;
        t.n++;
        map.set(k, t);
      }
      if (map.size > 500)
        fail("500’den az farklı değer içeren bir gruplama sütunu seç.");
      let items = Array.from(map.values()).map((t) => ({
        ...t,
        value: agg === 1 ? t.sum / t.n : t.sum,
      }));
      if (order)
        items.sort((a, b) => (a.value - b.value) * (order === 1 ? -1 : 1));
      let total =
          items.reduce((s, t) => s + t.sum, 0) / (agg === 1 ? rows.length : 1),
        caption = val("caption").trim() || "Veri raporu";
      let stats = [
        ["Satır", rows.length],
        ["Grup", items.length],
        [val("agg"), total],
      ];
      $("stats").innerHTML = stats
        .map(
          ([k, v]) =>
            "<div><small>" +
            k +
            "</small><strong>" +
            fmt(v) +
            "</strong></div>",
        )
        .join("");
      let label = agg === 2 ? "Satır sayısı" : headers[y] + " · " + val("agg");
      let [c, ctx] = artboard(1440, 900);
      paint(ctx, caption, 65, 89, 54, "#25253a", "left", 1280);
      paint(
        ctx,
        headers[x] + " / " + label,
        66,
        147,
        32,
        "#6450b5",
        "left",
        1275,
      );
      let shown = items.slice(0, 10),
        max = Math.max(0, ...shown.map((t) => t.value)) || 0,
        min = Math.min(0, ...shown.map((t) => t.value)),
        range = max - min || 1;
      let pos = (v) => 204 + ((max - v) * 488) / range,
        base = pos(0),
        slot = 1300 / shown.length;
      for (let i = 0; i <= 4; i++) {
        ctx.fillStyle = "#eeedf4";
        ctx.fillRect(68, 204 + i * 122, 1300, 2);
      }
      ctx.fillStyle = "#aaa9bc";
      ctx.fillRect(68, base, 1300, 3);
      let line = idx("chart");
      if (line) {
        ctx.strokeStyle = "#6745d6";
        ctx.lineWidth = 8;
        ctx.beginPath();
        shown.forEach((t, i) =>
          ctx.lineTo(68 + slot * (i + 0.5), pos(t.value)),
        );
        ctx.stroke();
      }
      shown.forEach((t, i) => {
        let x = 68 + slot * (i + 0.5),
          y = pos(t.value),
          w = Math.min(168, slot * 0.6);
        ctx.fillStyle = t.value < 0 ? "#cc5364" : "#7852df";
        ctx.beginPath();
        if (line) ctx.arc(x, y, 13, 0, Math.PI * 2);
        else
          ctx.roundRect(
            x - w / 2,
            Math.min(base, y),
            w,
            Math.max(2, Math.abs(y - base)),
            Math.min(14, Math.abs(y - base) / 2),
          );
        ctx.fill();
        paint(
          ctx,
          fmt(t.value),
          x,
          y + (t.value < 0 ? 36 : -21),
          28,
          "#242139",
          "center",
          slot - 6,
        );
        paint(ctx, t.name, x, 779, 29, "#343148", "center", slot - 8);
      });
      paint(
        ctx,
        "Pratik   /   " +
          rows.length +
          " satır   ·   " +
          items.length +
          " grup" +
          (items.length > 10 ? "   ·   İlk 10 grup gösteriliyor" : ""),
        66,
        859,
        26,
        "#6b697e",
      );
      $("plot").append(c);
      $("chartRows").innerHTML =
        "<table><thead><tr><th>" +
        esc(headers[x]) +
        "</th><th>" +
        esc(label) +
        "</th></tr></thead><tbody>" +
        items
          .map(
            (t) =>
              "<tr><td>" +
              esc(t.name) +
              "</td><td>" +
              fmt(t.value) +
              "</td></tr>",
          )
          .join("") +
        "</tbody></table>";
      $("previewTip").textContent =
        "PNG grafiği, PDF grafiği ve tüm grupları, CSV ise özet tabloyu içerir.";
      data = { items, c, caption, label, head: headers[x] };
    } catch (e) {
      $("note").textContent =
        e.cause === "user" ? e.message : "Tablo okunamadı.";
    }
  }
  $("body").oninput = (e) => draw(e.target.id === "sheet");
  $("sheet").value = session.transfer?.s ?? example;
  session.transfer = null;
  draw(true);
  run(async (g) => {
    if (!data) fail($("note").textContent);
    let { items, c, caption, label, head } = data,
      pdf = await PDFDocument.create();
    await putPage(pdf, c, true);
    for (let i = 0; i < items.length; i += 24) {
      if (g !== generation) return;
      let [page, ctx] = artboard(1240, 1754);
      paint(ctx, caption, 80, 120, 53, "#25253a", "left", 1080);
      paint(ctx, head, 80, 213, 33, "#6946c9", "left", 580);
      paint(ctx, label, 1160, 213, 33, "#6946c9", "right", 460);
      items.slice(i, i + 24).forEach((t, j) => {
        let y = 286 + j * 56;
        ctx.fillStyle = "#eeedf4";
        ctx.fillRect(80, y + 14, 1080, 2);
        paint(ctx, t.name, 80, y, 29, "#27283e", "left", 660);
        paint(ctx, fmt(t.value), 1160, y, 29, "#27283e", "right", 410);
      });
      paint(ctx, "Pratik   /   " + (i / 24 + 2), 80, 1680, 26, "#6b697e");
      await putPage(pdf, page);
    }
    let bytes = await pdf.save(),
      png = await encode(c, "png", 1),
      csv = Papa.unparse(
        [
          [head, label],
          ...items.map((t) => [t.name, String(t.value).replace(".", ",")]),
        ],
        { delimiter: ";", escapeFormulae: /^[=+@\t\r]|^-(?!\d)/ },
      );
    if (g === generation)
      output(
        fields(
          link(new Blob([bytes], { type: "application/pdf" }), "rapor.pdf"),
          link(png, "grafik.png"),
          link(new Blob(["\ufeff", csv], { type: "text/csv" }), "ozet.csv"),
        ),
      );
  });
}

export { dashboard };
