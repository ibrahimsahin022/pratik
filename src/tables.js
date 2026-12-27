import Papa from "papaparse";
import { $, val, checked, body, error, input, sel, area, check, fields, panel, action, idx, fail, num } from "./ui.js";
import { clear, url, result, run } from "./session.js";

function table(id) {
  let clean = id === "csv";
  body(
    '<label>Dosyadan al (UTF-8, en fazla 5 MB)<input type="file" id="source" accept=".csv,.tsv,.txt,.json"></label>' +
      area("text", "Veya tablo yapıştır", "Ad;Şehir\nEce;İzmir\nCan;Bursa") +
      fields(
        sel("sep", "Girdi", [
          "Otomatik",
          "Noktalı virgül",
          "Virgül",
          "Sekme",
          "JSON",
        ]),
        sel("format", "Çıktı", [
          "CSV (;)",
          "CSV (,)",
          "TSV",
          "JSON",
          "Markdown",
        ]),
      ) +
      (clean
        ? check("trim", "Hücre kenarlarını temizle") +
          check("blank", "Boş satırları kaldır") +
          check("unique", "Aynı satırları tekilleştir") +
          check("head", "İlk satırı başlık olarak koru")
        : "") +
      "<small>JSON ve Markdown çıktısında ilk satır başlık olarak kullanılır. CSV ve TSV çıktısında olası formüller metne çevrilir.</small>" +
      action(clean ? "Tabloyu temizle" : "Dönüştür"),
  );
  $("source").onchange = async (e) => {
    let f = e.target.files[0],
      target = $("text");
    if (!f) return;
    if (f.size > 5242880) return error("Dosya 5 MB sınırını aşıyor.");
    let data = await f.text();
    if (target.isConnected) {
      target.value = data;
      $("sep").selectedIndex = 0;
      clear();
    }
  };
  run(() => {
    let s = val("text").replace(/\r?\n$/, ""),
      mode = idx("sep"),
      format = idx("format"),
      a;
    if (!s.trim() || s.length > 5242880)
      fail("Boş olmayan, 5 MB’tan küçük bir tablo gir.");
    if (mode === 4 || (!mode && s.trimStart().startsWith("["))) {
      let rows;
      try {
        rows = JSON.parse(s);
      } catch {
        fail("Geçersiz JSON.");
      }
      if (
        !Array.isArray(rows) ||
        !rows.length ||
        rows.some((r) => !r || typeof r !== "object" || Array.isArray(r))
      )
        fail("JSON, nesnelerden oluşan bir dizi olmalı.");
      let keys = [...new Set(rows.flatMap(Object.keys))];
      if (!keys.length || keys.length * rows.length > 500000)
        fail("Tablo boş veya çok büyük.");
      a = [
        keys,
        ...rows.map((r) =>
          keys.map((k) =>
            Object.hasOwn(r, k)
              ? typeof r[k] === "object"
                ? JSON.stringify(r[k])
                : String(r[k])
              : "",
          ),
        ),
      ];
    } else {
      let p = Papa.parse(s, {
        delimiter: ["", ";", ",", "\t"][mode],
        delimitersToGuess: ["\t", ";", ","],
      });
      if (p.errors.some((e) => e.type === "Quotes"))
        fail("Tırnak işaretlerini kontrol et.");
      a = p.data;
    }
    let before = a.length;
    if (clean) {
      if (checked("trim")) a = a.map((r) => r.map((s) => s.trim()));
      if (checked("blank")) a = a.filter((r) => r.some((s) => s.trim()));
      if (checked("unique")) {
        let seen = new Set();
        a = a.filter((r, i) => {
          if (!i && checked("head")) return true;
          let k = JSON.stringify(r);
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
      }
    }
    if (!a.length) fail("Tablo boş.");
    let out,
      head = a[0];
    if (format < 3) {
      out = Papa.unparse(a, {
        delimiter: [";", ",", "\t"][format],
        escapeFormulae: /^(?:[=+@\t\r]|-(?!\d+(?:[.,]\d+)?$))/,
      });
    } else {
      if (a.some((r) => r.length !== head.length))
        fail("Her satırda aynı sayıda sütun olmalı. Ayırıcıyı kontrol et.");
      if (format === 3) {
        if (new Set(head).size < head.length || head.some((s) => !s.trim()))
          fail("JSON için tüm başlıklar dolu ve benzersiz olmalı.");
        out = JSON.stringify(
          a
            .slice(1)
            .map((r) => Object.fromEntries(head.map((k, i) => [k, r[i]]))),
          null,
          2,
        );
      } else
        out = [head, head.map(() => "---"), ...a.slice(1)]
          .map(
            (r) =>
              "| " +
              r
                .map((v) => v.replaceAll("|", "\\|").replace(/\r?\n/g, "<br>"))
                .join(" | ") +
              " |",
          )
          .join("\n");
    }
    result(out, "tablo." + ["csv", "csv", "tsv", "json", "md"][format]);
    if (format < 3) {
      let a = $("out").querySelector("a");
      a.href = url(
        new Blob(["\ufeff", out], { type: "text/csv;charset=utf-8" }),
      );
    }
    $("out").insertAdjacentHTML(
      "afterbegin",
      panel(
        before +
          " satır işlendi. " +
          (before - a.length) +
          " satır kaldırıldı.",
      ),
    );
  });
}

function matchTables() {
  body(
    "<small>Excel’den iki tabloyu başlıklarıyla yapıştır. Eşleştirme sütunlarını numarayla seç. İlk sütun 1’dir. İkinci tablodaki anahtarların benzersiz olması gerekir.</small>" +
      fields(
        area("left", "Ana tablo", "Kod\tÜrün\nA1\tKalem"),
        area("right", "Eklenecek tablo", "Kod\tStok\nA1\t12"),
      ) +
      fields(
        input("k1", "Ana tablo sütunu", 1, "number"),
        input("k2", "İkinci tablo sütunu", 1, "number"),
      ) +
      check("ignore", "Büyük ve küçük harfleri aynı say", false) +
      check("unmatched", "Yalnız eşleşmeyenleri göster", false) +
      action("Tabloları eşleştir"),
  );
  run(() => {
    function parse(id) {
      let s = val(id).replace(/[\r\n]+$/, "");
      if (!s || s.length > 2000000)
        fail("Her iki tabloyu da gir. Tablo başına sınır 2 milyon karakter.");
      let p = Papa.parse(s, {
          delimitersToGuess: ["\t", ";", ","],
          skipEmptyLines: "greedy",
        }),
        a = p.data;
      if (
        a.length < 2 ||
        a.some((r) => r.length !== a[0].length) ||
        p.errors.some((e) => e.type === "Quotes")
      )
        fail("Tablo başlıklarını ve sütun sayısını kontrol et.");
      return a;
    }
    let [ha, ...a] = parse("left"),
      [hb, ...b] = parse("right"),
      i = num("k1", 1, ha.length, true) - 1,
      j = num("k2", 1, hb.length, true) - 1,
      map = new Map(),
      ignore = checked("ignore"),
      only = checked("unmatched");
    const key = (s) => (ignore ? s.trim().toLocaleLowerCase("tr") : s.trim()),
      drop = (r) => r.filter((_, k) => k !== j);
    for (let r of b) {
      let k = key(r[j]);
      if (!k) continue;
      if (map.has(k)) fail("İkinci tabloda tekrarlanan anahtar • " + k);
      map.set(k, drop(r));
    }
    let data = [only ? ha : [...ha, ...drop(hb)]],
      count = 0,
      len = 0;
    for (let r of a) {
      let extra = map.get(key(r[i]));
      if (extra) count++;
      if (only && extra) continue;
      let row = only ? r : [...r, ...(extra || Array(hb.length - 1).fill(""))];
      len += row.reduce((n, s) => n + s.length + 1, 0);
      if (len > 10000000) fail("Çıktı çok büyük. Daha az satırla dene.");
      data.push(row);
    }
    let out = Papa.unparse(data, { delimiter: "\t", escapeFormulae: true });
    result(out, "eslesme.tsv");
    $("out").insertAdjacentHTML(
      "afterbegin",
      panel(
        count + " satır eşleşti. " + (a.length - count) + " satır eşleşmedi.",
      ),
    );
  });
}

export { table, matchTables };
