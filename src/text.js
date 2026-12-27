import { diffWordsWithSpace, diffLines } from "diff";
import { $, icon, esc, fmt, val, checked, body, output, input, sel, area, check, fields, panel, action, idx, fail, num } from "./ui.js";
import { clear, link, result, run, live } from "./session.js";

function textTool(id) {
  const options = {
    case: sel("mode", "Dönüşüm", [
      "BÜYÜK HARF",
      "küçük harf",
      "Baş Harfleri Büyük",
      "Cümle düzeni",
      "Fazla boşlukları sil",
    ]),
    lines:
      sel("mode", "Sıralama", [
        "Sırayı koru",
        "A’dan Z’ye",
        "Z’den A’ya",
        "Tersine çevir",
      ]) +
      check("unique", "Yinelenen satırları kaldır") +
      check("trim", "Satır kenarlarını ve boş satırları temizle") +
      check("number", "Numaralandır", false),
    replace:
      fields(input("find", "Bul"), input("repl", "Yerine yaz")) +
      check("match", "Büyük ve küçük harfleri ayırt et"),
    json: sel("mode", "Çıktı", ["2 boşluk", "4 boşluk", "Sıkıştır"]),
    random:
      fields(
        sel("mode", "İşlem", ["Kişi seç", "Takımlara böl"]),
        input("n", "Kişi veya takım sayısı", 1, "number"),
      ) + check("unique", "Aynı isimleri tek katılım say"),
  };
  body(
    area(
      "text",
      id === "json"
        ? "JSON"
        : id === "random"
          ? "Her satıra bir isim"
          : "Metin",
      id === "random" ? "Ayşe\nCan\nSeda" : "Buraya yaz veya yapıştır…",
    ) +
      (options[id] || "") +
      (id === "count" ? "" : action(id === "random" ? "Kura çek" : "Uygula")),
  );
  if (id === "count")
    return live(() => {
      let s = val("text"),
        words = s.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)?.length || 0;
      let stats = [
        ["Kelime", words],
        ["Karakter", [...s].length],
        ["Boşluksuz", [...s.replace(/\s/g, "")].length],
        ["Satır", s ? s.split("\n").length : 0],
        ["Paragraf", s.trim() ? s.trim().split(/\n\s*\n/).length : 0],
        ["Okuma", Math.ceil(words / 200) + " dk"],
      ];
      output(
        fields(
          ...stats.map(
            ([k, v]) =>
              `<div class="panel"><small>${k}</small><h2>${fmt(v)}</h2></div>`,
          ),
        ) +
          "<small>Okuma süresi dakikada 200 kelime üzerinden tahmin edilir.</small>",
      );
    });
  run(() => {
    let s = val("text"),
      mode = $("mode") ? idx("mode") : 0;
    if (!s.trim()) fail("Önce içerik gir.");
    if (id === "case") {
      let lo = s.toLocaleLowerCase("tr"),
        up = (s) => s.toLocaleUpperCase("tr");
      return result(
        [
          () => up(s),
          () => lo,
          () => lo.replace(/(^|[^\p{L}\p{N}’'])(\p{L})/gu, up),
          () => lo.replace(/(^|[.!?\n]\s*)(\p{L})/gu, up),
          () =>
            s
              .trim()
              .replace(/[^\S\n]+/g, " ")
              .replace(/ *\n */g, "\n"),
        ][mode](),
      );
    }
    if (id === "replace") {
      let q = val("find"),
        r = val("repl");
      if (!q) fail("Aranacak ifadeyi gir.");
      let source = checked("match") ? s : s.toLocaleLowerCase("tr"),
        key = checked("match") ? q : q.toLocaleLowerCase("tr"),
        parts = [],
        pos = 0,
        i;
      while ((i = source.indexOf(key, pos)) !== -1) {
        if ((parts.length / 2 + 1) * r.length > 10000000)
          fail("Çıktı çok uzun.");
        parts.push(s.slice(pos, i), r);
        pos = i + key.length;
      }
      if (!parts.length) fail("Eşleşme bulunamadı.");
      let count = parts.length / 2;
      parts.push(s.slice(pos));
      result(parts.join(""));
      $("out").insertAdjacentHTML(
        "afterbegin",
        panel(count + " eşleşme değiştirildi."),
      );
      return;
    }
    if (id === "json") {
      let obj;
      try {
        obj = JSON.parse(s);
      } catch (e) {
        fail("Geçersiz JSON. " + e.message);
      }
      return result(JSON.stringify(obj, null, [2, 4, 0][mode]), "duzenli.json");
    }
    let a = s.split("\n");
    if (id === "random" || checked("trim"))
      a = a.map((v) => v.trim()).filter(Boolean);
    if (checked("unique")) a = [...new Set(a)];
    if (id === "lines") {
      let cmp = new Intl.Collator("tr", { numeric: true }).compare;
      if (mode === 1 || mode === 2) a.sort(cmp);
      if (mode > 1) a.reverse();
      if (checked("number")) a = a.map((x, i) => i + 1 + ". " + x);
      return result(a.join("\n"));
    }
    let n = num("n", 1, a.length, true);
    let random = new Uint32Array(a.length);
    for (let i = 0; i < a.length; i += 16384)
      crypto.getRandomValues(random.subarray(i, i + 16384));
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor((random[i] / 4294967296) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (!mode) return result(a.slice(0, n).join("\n"));
    let teams = Array.from({ length: n }, () => []);
    a.forEach((x, i) => teams[i % n].push(x));
    result(
      teams
        .map((t, i) => "Takım " + (i + 1) + "\n" + t.join("\n"))
        .join("\n\n"),
    );
  });
}
function compare() {
  body(
    fields(area("old", "İlk metin"), area("new", "Yeni metin")) +
      sel("level", "Karşılaştırma", ["Kelime", "Satır"]) +
      action("Farkları göster"),
  );
  run(() => {
    let a = val("old"),
      b = val("new");
    if (!a && !b) fail("En az bir metin gir.");
    if (a.length + b.length > 200000)
      fail("İki metnin toplamı 200.000 karakteri aşmamalı.");
    let diffs = (idx("level") ? diffLines : diffWordsWithSpace)(a, b, {
      timeout: 1200,
      maxEditLength: 5000,
    });
    if (!diffs)
      fail("Çok fazla fark var. Metinleri küçük bölümler halinde karşılaştır.");
    let html = "",
      plain = "",
      adds = 0,
      subs = 0;
    for (let d of diffs) {
      let safe = esc(d.value);
      if (d.added) {
        html += "<ins>" + safe + "</ins>";
        plain += "[+ " + d.value + " +]";
        adds += [...d.value].length;
      } else if (d.removed) {
        html += "<del>" + safe + "</del>";
        plain += "[- " + d.value + " -]";
        subs += [...d.value].length;
      } else {
        html += safe;
        plain += d.value;
      }
    }
    output(
      (adds || subs
        ? `<div class="row"><ins>+ ${fmt(adds)} karakter</ins><del>− ${fmt(subs)} karakter</del></div>`
        : panel("Metinler aynı.")) +
        '<div class="diff">' +
        html +
        "</div>" +
        link(new Blob([plain]), "farklar.txt"),
    );
  });
}
function share() {
  body(
    '<small>Her kişi için yaptığı toplam ödemeyi yaz. Ödeme yapmayanları sıfırla ekle. Masraf eşit bölünür, kalan kuruşlar liste sırasıyla dağıtılır.</small><div id="people" class="stack"></div><button id="more" class="line">+ Kişi ekle</button>' +
      sel("currency", "Para birimi", ["₺", "€", "$", "£"]) +
      action("Hesapla"),
  );
  function add() {
    clear();
    let row = document.createElement("div");
    row.className = "spend";
    row.innerHTML =
      '<input aria-label="Kişi adı" placeholder="Ad" maxlength="70"><input aria-label="Ödenen" placeholder="Tutar" inputmode="decimal"><button aria-label="Kişiyi kaldır">' +
      icon("x") +
      "</button>";
    row.querySelector("button").onclick = () => {
      row.remove();
      clear();
    };
    $("people").append(row);
  }
  $("more").onclick = add;
  add();
  add();
  add();
  run(() => {
    let rows = Array.from($("people").children)
      .filter((r) => r.children[0].value.trim() || r.children[1].value.trim())
      .map((r, i) => {
        let name = r.children[0].value.trim() || "Kişi " + (i + 1),
          s = r.children[1].value.trim() || "0";
        if (!/^\d{1,9}([.,]\d{1,2})?$/.test(s))
          fail("Tutarı binlik ayırıcı olmadan gir. Örnek 1250,50");
        return { name, paid: Math.round(Number(s.replace(",", ".")) * 100) };
      });
    if (rows.length < 2) fail("En az iki kişi gir.");
    if (new Set(rows.map((r) => r.name)).size < rows.length)
      fail("Her kişi için farklı bir ad kullan.");
    let n = rows.length,
      total = rows.reduce((s, r) => s + r.paid, 0),
      per = Math.floor(total / n),
      remainder = total % n;
    rows.forEach(
      (r, i) => (r.balance = r.paid - per - (i < remainder ? 1 : 0)),
    );
    let plus = rows
        .filter((r) => r.balance > 0)
        .sort((a, b) => b.balance - a.balance),
      minus = rows
        .filter((r) => r.balance < 0)
        .sort((a, b) => a.balance - b.balance);
    let money = (v) =>
      (v / 100).toLocaleString("tr", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) +
      " " +
      val("currency");
    let list = [],
      j = 0;
    for (let r of minus) {
      while (r.balance < 0) {
        let pay = Math.min(-r.balance, plus[j].balance);
        list.push(r.name + " → " + plus[j].name + "   " + money(pay));
        r.balance += pay;
        plus[j].balance -= pay;
        if (!plus[j].balance) j++;
      }
    }
    result(
      "Toplam   " +
        money(total) +
        "\nKişi başı   " +
        money(per) +
        (remainder
          ? " (ilk " + remainder + " kişi için " + money(per + 1) + ")"
          : "") +
        "\n\n" +
        (list.join("\n") || "Hesaplar dengede."),
      "paylasim.txt",
    );
  });
}

export { textTool, compare, share };
