import { $, fmt, val, checked, body, output, input, sel, area, check, fields, panel, idx, fail, num } from "./ui.js";
import { live } from "./session.js";

function math(id) {
  let answer = (s) => output(panel(s));
  if (id === "percent") {
    body(
      sel("mode", "İşlem", [
        "Bir sayının yüzdesi",
        "İndirim uygula",
        "Zam ekle",
        "Yüzde değişim",
        "İlk sayı ikincinin yüzde kaçı?",
        "Dahil olan vergiyi ayır",
      ]) + fields(input("a", "Tutar", 1000), input("b", "Oran (%)", 20)),
    );
    return live(() => {
      let m = idx("mode");
      $("a").parentElement.firstChild.nodeValue = [
        "Tutar",
        "Tutar",
        "Tutar",
        "Eski değer",
        "İlk sayı",
        "Vergi dahil tutar",
      ][m];
      $("b").parentElement.firstChild.nodeValue = [
        "Oran (%)",
        "İndirim (%)",
        "Zam (%)",
        "Yeni değer",
        "İkinci sayı",
        "Vergi oranı (%)",
      ][m];
      let a = num("a"),
        b = num("b"),
        d = (a * b) / 100;
      if ((m === 3 && !a) || (m === 4 && !b) || (m === 5 && b === -100))
        fail("Sıfıra bölme yapılamaz.");
      answer(
        [
          "Sonuç   " + fmt(d),
          "İndirim   " + fmt(d) + "\nÖdenecek   " + fmt(a - d),
          "Artış   " + fmt(d) + "\nYeni tutar   " + fmt(a + d),
          "Değişim   %" + fmt(((b - a) / Math.abs(a)) * 100),
          "Oran   %" + fmt((a / b) * 100),
          "Vergisiz tutar   " +
            fmt(a / (1 + b / 100)) +
            "\nVergi   " +
            fmt(a - a / (1 + b / 100)),
        ][m],
      );
    });
  }
  if (id === "dates") {
    let now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    let iso = (d) => new Date(d).toISOString().slice(0, 10);
    body(
      fields(
        input("a", "Başlangıç", iso(now), "date"),
        input("b", "Bitiş", iso(+now + 7 * 86400000), "date"),
      ) +
        check("end", "Bitiş gününü de say", false) +
        "<small>Hafta içi hesabında resmî tatiller çıkarılmaz.</small>",
    );
    return live(() => {
      let a = $("a").valueAsNumber,
        b = $("b").valueAsNumber;
      if (!Number.isFinite(a + b) || b < a)
        fail(
          "Bitiş tarihi başlangıçtan önce olamaz. İki tarihi de kontrol et.",
        );
      let n = Math.round((b - a) / 86400000) + Number(checked("end")),
        work = Math.floor(n / 7) * 5,
        day = new Date(a).getUTCDay();
      for (let i = 0; i < n % 7; i++)
        if ((day + i) % 7 > 0 && (day + i) % 7 < 6) work++;
      answer(
        `${fmt(n)} gün  •  ${Math.floor(n / 7)} hafta ${n % 7} gün\nHafta içi   ${fmt(work)} gün\nHafta sonu   ${fmt(n - work)} gün`,
      );
    });
  }
  if (id === "time") {
    body(
      fields(
        input("a", "Giriş", "09:00", "time"),
        input("b", "Çıkış", "18:00", "time"),
        input("pause", "Mola (dk)", 60, "number"),
      ) + "<small>Çıkış daha erkense ertesi gün kabul edilir.</small>",
    );
    return live(() => {
      let a = $("a").valueAsNumber,
        b = $("b").valueAsNumber,
        n = (b - a) / 60000 + (b < a ? 1440 : 0) - num("pause", 0, 1440, true);
      if (!Number.isFinite(n) || n < 0)
        fail("Saatleri ve mola süresini kontrol et.");
      answer(
        `${Math.floor(n / 60)} saat ${n % 60} dakika\nToplam   ${fmt(n)} dakika  •  ${fmt(n / 60)} saat`,
      );
    });
  }
  if (id === "unit") {
    const units = {
      Uzunluk: {
        Metre: 1,
        Santimetre: 0.01,
        Milimetre: 0.001,
        Kilometre: 1000,
        İnç: 0.0254,
        Ayak: 0.3048,
        Mil: 1609.344,
      },
      Alan: {
        Metrekare: 1,
        Dönüm: 1000,
        Hektar: 10000,
        Kilometrekare: 1e6,
        Santimetrekare: 0.0001,
      },
      Ağırlık: {
        Kilogram: 1,
        Gram: 0.001,
        Miligram: 0.000001,
        Ton: 1000,
        Libre: 0.45359237,
      },
      Hacim: {
        Litre: 1,
        Mililitre: 0.001,
        Metreküp: 1000,
        "Galon (ABD)": 3.785411784,
      },
      Sıcaklık: { "°C": 1, "°F": 1, Kelvin: 1 },
    };
    body(
      sel("mode", "Ölçü", Object.keys(units)) +
        input("a", "Değer", 1) +
        '<div id="units"></div><button id="swap" class="line">Birimleri değiştir</button>',
    );
    let last = "";
    function calc() {
      let key = val("mode"),
        u = units[key];
      if (key !== last) {
        last = key;
        $("units").innerHTML = fields(
          sel("from", "Kaynak", Object.keys(u)),
          sel("to", "Hedef", Object.keys(u)),
        );
        $("to").selectedIndex = 1;
      }
      let a = num("a"),
        b = (a * u[val("from")]) / u[val("to")];
      if (key === "Sıcaklık") {
        let c = [a, ((a - 32) * 5) / 9, a - 273.15][idx("from")];
        b = [c, (c * 9) / 5 + 32, c + 273.15][idx("to")];
      }
      answer(
        (Math.abs(b) < 1e-6 && b !== 0 ? b.toExponential(5) : fmt(b)) +
          " " +
          val("to"),
      );
    }
    $("swap").onclick = () => {
      let a = val("from");
      $("from").value = val("to");
      $("to").value = a;
      $("to").dispatchEvent(new Event("input", { bubbles: true }));
    };
    return live(calc);
  }
  body(
    area("text", "Her satıra bir sayı", "12,5\n27\n36,8") +
      sel("mode", "Sayı biçimi", ["Türkçe • 1.234,56", "İngilizce • 1,234.56"]),
  );
  live(() => {
    if (!val("text").trim()) return;
    let a = val("text")
      .split(/\s+/)
      .filter(Boolean)
      .map((s) => {
        if (idx("mode")) s = s.replace(/[.,]/g, (c) => (c === "," ? "." : ","));
        if (!/^[+-]?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/.test(s))
          fail("Geçersiz sayı • " + s);
        const value = Number(s.replaceAll(".", "").replace(",", "."));
        if (!Number.isFinite(value)) fail("Sayı çok büyük.");
        return value;
      })
      .sort((a, b) => a - b);
    let n = a.length,
      sum = a.reduce((a, b) => a + b, 0),
      med = (a[(n - 1) >> 1] + a[n >> 1]) / 2;
    answer(
      `Adet   ${fmt(n)}\nToplam   ${fmt(sum)}\nOrtalama   ${fmt(sum / n)}\nMedyan   ${fmt(med)}\nEn küçük   ${fmt(a[0])}\nEn büyük   ${fmt(a[n - 1])}`,
    );
  });
}

export { math };
