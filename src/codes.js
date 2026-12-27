import JsBarcode from "jsbarcode";
import QR from "qrcode";
import { $, esc, val, body, output, input, sel, area, fields, panel, action, idx, fail } from "./ui.js";
import { generation, url, link, run } from "./session.js";
import { encode } from "./media.js";

function qr() {
  body(
    sel("mode", "İçerik türü", ["Bağlantı veya metin", "Wi-Fi"]) +
      '<div id="plain">' +
      area("text", "İçerik", "https://…") +
      '</div><div id="wifi" class="stack" hidden>' +
      input("ssid", "Ağ adı") +
      sel("auth", "Güvenlik", ["WPA/WPA2", "WEP", "Açık ağ"]) +
      input("pw", "Parola", "", "password", 'autocomplete="off"') +
      "<small>QR kodu gören herkes ağ bilgilerini okuyabilir.</small></div>" +
      fields(
        sel("pixels", "Kenar (px)", ["512", "1024", "2048"]),
        sel("level", "Hata düzeltme", ["M", "L", "Q", "H"]),
      ) +
      action("QR kod oluştur"),
  );
  $("mode").onchange = () => {
    $("plain").hidden = idx("mode") === 1;
    $("wifi").hidden = !idx("mode");
  };
  $("auth").onchange = () => ($("pw").parentElement.hidden = idx("auth") === 2);
  run(async (g) => {
    let s = val("text"),
      escape = (v) => v.replace(/([\\;,":])/g, "\\$1");
    if (idx("mode")) {
      if (!val("ssid") || (idx("auth") < 2 && !val("pw")))
        fail("Ağ bilgilerini gir.");
      s = `WIFI:T:${["WPA", "WEP", "nopass"][idx("auth")]};S:${escape(val("ssid"))};P:${idx("auth") < 2 ? escape(val("pw")) : ""};;`;
    }
    if (!s.trim()) fail("Önce içerik gir.");
    if (s.length > 3000) fail("İçerik çok uzun.");
    let opts = {
        width: +val("pixels"),
        margin: 4,
        errorCorrectionLevel: val("level"),
      },
      c,
      svg;
    try {
      c = await QR.toCanvas(s, opts);
      svg = await QR.toString(s, { ...opts, type: "svg" });
    } catch {
      fail("İçerik sığmadı. Daha kısa bir metin dene.");
    }
    let png = await encode(c, "png", 1);
    if (g === generation)
      output(
        `<img src="${url(png)}" alt="Oluşturulan QR kod">` +
          fields(
            link(png, "pratik-qr.png"),
            link(new Blob([svg], { type: "image/svg+xml" }), "pratik-qr.svg"),
          ),
      );
  });
}

function generate(id) {
  if (id === "barcode") {
    body(
      sel("standard", "Barkod türü", ["CODE128", "EAN13", "EAN8"]) +
        input("code", "Kod", "", "text", 'placeholder="PRATIK-123"') +
        "<small>CODE128 için İngilizce harf, sayı ve simgeler kullan. EAN için son kontrol basamağını boş bırakabilirsin.</small>" +
        action("Barkod oluştur"),
    );
    run(async (g) => {
      let v = val("code").trim(),
        type = val("standard");
      if (!/^[ -~]{1,64}$/.test(v))
        fail("1–64 yazdırılabilir ASCII karakteri gir.");
      let svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
        c = document.createElement("canvas");
      try {
        for (let target of [svg, c])
          JsBarcode(target, v, {
            format: type,
            width: 3,
            height: 130,
            margin: 40,
            fontSize: 27,
          });
      } catch {
        fail(
          type === "EAN13"
            ? "12 rakam veya geçerli kontrol basamaklı 13 rakam gir."
            : "7 rakam veya geçerli kontrol basamaklı 8 rakam gir.",
        );
      }
      let png = await encode(c, "png", 1),
        xml = new XMLSerializer().serializeToString(svg);
      if (g === generation)
        output(
          '<img src="' +
            url(png) +
            '" alt="Barkod">' +
            fields(
              link(png, "barkod.png"),
              link(new Blob([xml], { type: "image/svg+xml" }), "barkod.svg"),
            ),
        );
    });
    return;
  }
  let escape = (s) =>
    s
      .trim()
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/[;,]/g, "\\$&");
  if (id === "contact") {
    body(
      fields(input("who", "Ad"), input("surname", "Soyad")) +
        input("org", "Kurum") +
        fields(
          input("tel", "Telefon", "", "tel"),
          input("mail", "E-posta", "", "email"),
        ) +
        input("site", "Web adresi", "", "url", 'placeholder="https://…"') +
        action("Kartvizit oluştur"),
    );
    run(async (g) => {
      let name = escape(val("who")),
        surname = escape(val("surname")),
        full = [name, surname].filter(Boolean).join(" ");
      if (!full) fail("Ad veya soyad gir.");
      if (
        !$("mail").checkValidity() ||
        (val("site") && !/^https?:\/\/\S+$/i.test(val("site")))
      )
        fail("E-posta ve web adresini kontrol et.");
      let card = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        "N:" + surname + ";" + name + ";;;",
        "FN:" + full,
        ...[
          ["org", "ORG"],
          ["tel", "TEL;TYPE=CELL"],
          ["mail", "EMAIL"],
          ["site", "URL"],
        ]
          .filter(([k]) => val(k).trim())
          .map(([k, t]) => t + ":" + escape(val(k))),
        "END:VCARD",
        "",
      ].join("\r\n");
      if (card.length > 1000) fail("Kart bilgilerini kısalt.");
      let png = await encode(
        await QR.toCanvas(card, { width: 1024, margin: 4 }),
        "png",
        1,
      );
      if (g === generation)
        output(
          '<img alt="Kartvizit QR kodu" src="' +
            url(png) +
            '">' +
            fields(
              link(
                new Blob([card], { type: "text/vcard;charset=utf-8" }),
                "kartvizit.vcf",
              ),
              link(png, "kartvizit.png"),
            ),
        );
    });
    return;
  }
  let local = (d) =>
      new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16),
    now = Date.now();
  body(
    input("eventName", "Etkinlik adı") +
      fields(
        input(
          "from",
          "Başlangıç",
          local(new Date(now + 3600000)),
          "datetime-local",
        ),
        input(
          "until",
          "Bitiş",
          local(new Date(now + 7200000)),
          "datetime-local",
        ),
      ) +
      "<small>Cihazın saat dilimi · " +
      esc(Intl.DateTimeFormat().resolvedOptions().timeZone) +
      "</small>" +
      input("where", "Yer veya toplantı bağlantısı") +
      area("details", "Notlar") +
      sel("alarm", "Hatırlatma", [
        "15 dakika önce",
        "1 saat önce",
        "1 gün önce",
        "Yok",
      ]) +
      action("Takvim dosyası oluştur"),
  );
  run(() => {
    let a = new Date(val("from")),
      b = new Date(val("until")),
      name = escape(val("eventName"));
    if (!name || !(b > a))
      fail("Adı yaz ve bitişi başlangıçtan sonraya ayarla.");
    let stamp = (d) =>
        d
          .toISOString()
          .replace(/[-:]/g, "")
          .replace(/\.\d+Z/, "Z"),
      reminder = ["PT15M", "PT1H", "P1D", null][idx("alarm")];
    let rows = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Pratik//Etkinlik//TR",
      "BEGIN:VEVENT",
      "UID:" +
        (crypto.randomUUID?.() ||
          Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-")) +
        "@pratik.local",
      "DTSTAMP:" + stamp(new Date()),
      "DTSTART:" + stamp(a),
      "DTEND:" + stamp(b),
      "SUMMARY:" + name,
      "LOCATION:" + escape(val("where")),
      "DESCRIPTION:" + escape(val("details")),
      ...(reminder
        ? [
            "BEGIN:VALARM",
            "ACTION:DISPLAY",
            "DESCRIPTION:" + name,
            "TRIGGER:-" + reminder,
            "END:VALARM",
          ]
        : []),
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ];
    let enc = new TextEncoder(),
      s = rows
        .map((row) => {
          let len = 0,
            r = "";
          for (let ch of row) {
            let n = enc.encode(ch).length;
            if (len + n > 75) {
              r += "\r\n ";
              len = 1;
            }
            r += ch;
            len += n;
          }
          return r;
        })
        .join("\r\n");
    output(
      panel(
        val("eventName") +
          "\n" +
          a.toLocaleString("tr") +
          " – " +
          b.toLocaleString("tr"),
      ) +
        link(new Blob([s], { type: "text/calendar" }), "etkinlik.ics") +
        "<small>İndirilen dosyayı takvim uygulamanda açıp kaydet. Davet gönderilmez.</small>",
    );
  });
}

export { qr, generate };
