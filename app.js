import JsBarcode from "jsbarcode";
import { PDFDocument, degrees } from "pdf-lib";
import { diffWordsWithSpace, diffLines } from "diff";
import QR from "qrcode";
import Papa from "papaparse";
import { zipSync } from "fflate";
import jsQR from "jsqr";
const $ = (id) => document.getElementById(id),
  el = document.querySelector("dialog"),
  icon = (i) => $("icons").content.getElementById(i).innerHTML,
  esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  fmt = (n) => n.toLocaleString("tr-TR", { maximumFractionDigits: 6 }),
  size = (n) =>
    n < 1024
      ? n + " B"
      : n < 1048576
        ? fmt(Math.round(n / 1024)) + " KB"
        : fmt(Math.round(n / 10485.76) / 100) + " MB";
const groups = [
    "Tümü",
    "PDF",
    "Görsel",
    "Metin",
    "Tablo",
    "Hesaplama",
    "Diğer",
    "Sektörler",
  ],
  gi = [
    "layout-grid",
    "file-text",
    "image",
    "type",
    "table-2",
    "calculator",
    "shapes",
    "briefcase-business",
  ];
const colors = [
  "#eee9ff #6e46dc",
  "#ffe6e6 #d74148",
  "#e1f4ed #078262",
  "#e6eeff #396bd1",
  "#dcf4f6 #097685",
  "#fff0d4 #b96b06",
  "#f7e5ff #9e3cbe",
];
const additions = [
  [
    "ocr",
    3,
    "scan-text",
    "Görselden metin",
    "Basılı Türkçe metinleri fotoğraftan çıkar, düzenle ve kopyala.",
    "ocr yazı oku tarama",
  ],
  [
    "scanner",
    1,
    "scan",
    "Belge tara",
    "Fotoğraftaki belgeyi dört köşesinden düzelt ve PDF olarak kaydet.",
    "kamera tarayıcı perspektif",
  ],
  [
    "barcode",
    6,
    "barcode",
    "Barkod oluştur",
    "Ürün veya stok kodundan PNG ve SVG barkod üret.",
    "etiket ean13 code128",
  ],
  [
    "rename",
    6,
    "files",
    "Toplu adlandır",
    "Dosya adlarını sırayla değiştir ve kopyalarını ZIP olarak indir.",
    "yeniden isimlendir dosyalar",
  ],
  [
    "pages",
    1,
    "list-ordered",
    "PDF numaralandır",
    "Sayfalara numara ekle, konum ve başlangıç değerini seç.",
    "sayfa numarası",
  ],
  [
    "mark",
    2,
    "stamp",
    "Filigran ekle",
    "Fotoğraflarına adını veya marka metnini topluca yerleştir.",
    "watermark logo telif",
  ],
  [
    "contact",
    6,
    "contact",
    "Dijital kartvizit",
    "İletişim bilgilerini QR kod ve rehber dosyası olarak paylaş.",
    "vcard vcf kişi telefon",
  ],
  [
    "event",
    6,
    "calendar-plus",
    "Takvim etkinliği",
    "Toplantı bilgilerini hatırlatıcıyla birlikte takvime aktar.",
    "ics randevu davet",
  ],
];
const studio = [
  [
    "dashboard",
    4,
    "table-2",
    "Veri panosu",
    "Excel veya CSV verilerini grupla, grafik ve PDF rapor hazırla.",
    "analiz excel csv tablo rapor grafik özet satış",
  ],
  [
    "batch",
    2,
    "images",
    "Fotoğraf otomasyonu",
    "Görselleri tek seferde boyutlandır, filigran ekle ve PDF ya da ZIP olarak indir.",
    "iş akışı toplu işlem resim fotoğraf yeniden adlandır",
  ],
  [
    "cards",
    6,
    "contact",
    "Yaka kartı atölyesi",
    "Katılımcı listesinden QR kodlu, kesime hazır A4 yaka kartları üret.",
    "etkinlik isimlik katılımcı konferans liste qr baskı",
  ],
];
const catalog = [
  [
    "merge",
    1,
    "file-plus-2",
    "PDF birleştir",
    "Birden fazla PDF’yi istediğin sırayla tek dosyada birleştir.",
    "ekle topla",
  ],
  [
    "compress",
    2,
    "images",
    "Görsel sıkıştır",
    "Fotoğraflarının dosya boyutunu kaliteyi ayarlayarak küçült.",
    "resim fotoğraf jpeg webp jpg",
  ],
  [
    "qr",
    6,
    "qr-code",
    "QR kod oluştur",
    "Bağlantı, metin veya Wi-Fi bilgileri için QR kod üret.",
    "karekod link wifi",
  ],
  [
    "count",
    3,
    "text-search",
    "Kelime sayacı",
    "Kelime, karakter ve paragraf sayısını anında gör.",
    "okuma süresi harf",
  ],
  [
    "split",
    1,
    "scissors",
    "PDF ayır",
    "Seçtiğin sayfaları çıkar, sırala veya ayrı dosyalara böl.",
    "böl sil düzenle parçala",
  ],
  [
    "resize",
    2,
    "scaling",
    "Görsel boyutlandır",
    "Genişlik ve yükseklik sınırı belirle, oranı koru.",
    "resim piksel fotoğraf",
  ],
  [
    "percent",
    5,
    "percent",
    "Yüzde hesapla",
    "Yüzde, indirim, zam ve değişim oranlarını hesapla.",
    "kdv artış fark",
  ],
  [
    "csv",
    4,
    "table-2",
    "Tablo temizle",
    "CSV veya Excel verilerindeki tekrarları ve boşlukları kaldır.",
    "sütun satır yinelenen",
  ],
  [
    "imgpdf",
    1,
    "file-image",
    "Görselden PDF",
    "Fotoğrafları sırala ve çok sayfalı bir PDF’ye dönüştür.",
    "resim png jpg jpeg",
  ],
  [
    "convert",
    2,
    "arrow-left-right",
    "Görsel dönüştür",
    "PNG, JPEG ve WebP arasında toplu dönüşüm yap.",
    "resim jpg format",
  ],
  [
    "case",
    3,
    "case-sensitive",
    "Harf dönüştür",
    "Türkçe metinleri büyük, küçük veya baş harfleri büyük yaz.",
    "yazı",
  ],
  [
    "dates",
    5,
    "calendar-days",
    "Tarih farkı",
    "İki tarih arasındaki günleri ve hafta içlerini say.",
    "süre hafta iş günü",
  ],
  [
    "rotate",
    1,
    "rotate-cw",
    "PDF döndür",
    "Tüm sayfaları veya seçtiğin sayfaları çevir.",
    "yön",
  ],
  [
    "read",
    6,
    "scan-line",
    "QR kod oku",
    "Bir görseldeki QR kodun içeriğini bağlantıyı açmadan gör.",
    "karekod tara",
  ],
  [
    "lines",
    3,
    "list-ordered",
    "Liste düzenle",
    "Satırları sırala, numaralandır veya tekrarları kaldır.",
    "alfabetik tekilleştir",
  ],
  [
    "unit",
    5,
    "scaling",
    "Birim dönüştür",
    "Uzunluk, alan, ağırlık, hacim ve sıcaklık birimlerini çevir.",
    "metre kg litre",
  ],
  [
    "table",
    4,
    "file-spreadsheet",
    "Tablo dönüştür",
    "CSV, TSV veya JSON verisini farklı biçimlere dönüştür.",
    "excel markdown",
  ],
  [
    "replace",
    3,
    "replace",
    "Bul ve değiştir",
    "Metindeki tüm eşleşmeleri tek işlemle değiştir.",
    "düzelt",
  ],
  [
    "zip",
    6,
    "archive",
    "ZIP oluştur",
    "Farklı türlerdeki dosyaları tek arşivde topla.",
    "sıkıştır paket",
  ],
  [
    "color",
    2,
    "palette",
    "Renk seçici",
    "Görselde bir noktaya dokun, HEX ve RGB değerlerini al.",
    "damlalık renk kodu",
  ],
  [
    "json",
    6,
    "braces",
    "JSON düzenle",
    "JSON verisini doğrula, biçimlendir veya sıkıştır.",
    "kod",
  ],
  [
    "time",
    5,
    "clock",
    "Süre hesapla",
    "Giriş, çıkış ve mola saatlerinden çalışma süresini bul.",
    "mesai dakika",
  ],
  [
    "sum",
    4,
    "calculator",
    "Sütun özeti",
    "Sayı listesinin toplamını, ortalamasını ve medyanını gör.",
    "istatistik excel",
  ],
  [
    "redact",
    2,
    "eye-off",
    "Görsel karart",
    "Paylaşmadan önce fotoğraftaki özel bilgileri siyah kutularla kapat.",
    "gizle sansür resim maskele",
  ],
  [
    "compare",
    3,
    "git-compare",
    "Metin karşılaştır",
    "İki sürümde eklenen ve silinen kısımları renklerle incele.",
    "fark değişiklik",
  ],
  [
    "share",
    5,
    "users",
    "Masraf paylaş",
    "Ortak harcamaları bölüştür, kim kime ne kadar ödeyecek gör.",
    "hesap böl borç kişi",
  ],
  [
    "match",
    4,
    "table-properties",
    "Tablo eşleştir",
    "Ortak bir sütunu kullanarak iki tabloyu birleştir.",
    "düşeyara excel karşılaştır",
  ],
  [
    "random",
    6,
    "shuffle",
    "Kura çek",
    "Bir listeden rastgele isimler seç veya ekipler kur.",
    "çekiliş grup takım",
  ],
];
catalog.splice(4, 0, ...additions.slice(0, 4));
catalog.splice(12, 0, ...additions.slice(4));
const newest = [
  [
    "salon",
    "calendar-clock",
    "Randevu çizelgesi",
    "Hizmet sürelerinden bitiş saatlerini hesapla, çakışmaları gör.",
    "Güzellik salonu",
    "kuaför berber rezervasyon spa tırnak bakım",
  ],
  [
    "press",
    "printer",
    "Baskı yerleşimi",
    "Etiketleri döndürerek karşılaştır, tabaka ihtiyacını gör.",
    "Matbaa",
    "baskı kağıt etiket kartvizit kesim",
  ],
  [
    "workshop",
    "wrench",
    "Servis iş emirleri",
    "Teslim tarihi yaklaşan ve geciken işleri önceliklendir.",
    "Teknik servis",
    "tamir arıza takip bakım cihaz onarım",
  ],
  [
    "fabric",
    "shirt",
    "Kumaş ihtiyacı",
    "Model ve beden adetlerini fire payıyla metraja çevir.",
    "Tekstil",
    "terzi konfeksiyon dikim atölye moda",
  ],
  [
    "quality",
    "factory",
    "Parti kontrolü",
    "Kontrol edilen ürünlerde hata oranını ve hedef aşımını izle.",
    "Üretim",
    "kalite imalat fabrika defo",
  ],
  [
    "fleet",
    "car",
    "Filo tüketimi",
    "Araçların yakıt tüketimini ve kilometre maliyetini karşılaştır.",
    "Filo yönetimi",
    "araç benzin mazot motorin seyahat otomotiv",
  ],
  [
    "ads",
    "megaphone",
    "Kampanya ölçümü",
    "Reklamların tıklama oranını ve sonuç başına maliyetini karşılaştır.",
    "Pazarlama",
    "reklam sosyal medya dönüşüm ctr performans",
  ],
  [
    "show",
    "film",
    "Yayın akışı",
    "Programın bölümlerini sırala, başlangıç ve bitiş saatlerini çıkar.",
    "Medya",
    "sahne prodüksiyon konferans etkinlik süre zaman radyo televizyon çekim",
  ],
];
const industry = [
  ...[
    [
      "printqueue",
      "box",
      "3B baskı kuyruğu",
      "Baskıları yazıcılara dağıt, bitiş süresini ve filament ihtiyacını gör.",
      "3B baskı",
      "3d yazıcı filament model pla printer atölye",
    ],
    [
      "marina",
      "sailboat",
      "İskele yerleşimi",
      "Tekne enleri ve aralıklarla iskelede kalan yeri ölç.",
      "Marina",
      "yat liman deniz tekne bağlama rıhtım",
    ],
    [
      "apiary",
      "hexagon",
      "Bal hasadı",
      "Dara düşerek net balı, kovan verimini ve dolacak kavanozları bul.",
      "Arıcılık",
      "arı bal sağım hasat kovan kavanoz",
    ],
    [
      "petstay",
      "paw-print",
      "Mama hazırlığı",
      "Konaklama süresine göre mama ihtiyacını tür bazında birleştir.",
      "Hayvan pansiyonu",
      "evcil hayvan kedi köpek otel mama bakım",
    ],
    [
      "surveyquota",
      "list-checks",
      "Anket kotası",
      "Katılımcı gruplarında eksik görüşmeleri ve yeni davet sayısını bul.",
      "Pazar araştırması",
      "anket saha kota araştırma katılımcı görüşme",
    ],
    [
      "vending",
      "cup-soda",
      "Otomat ikmali",
      "Dolum rotasına çıkmadan önce ürünleri makinelere göre topla.",
      "Otomat işletmeciliği",
      "otomat vending dolum ürün stok makine ikmal",
    ],
    [
      "beads",
      "gem",
      "Boncuk dizimi",
      "Kapama payına göre boncuk sayısını ve bitmiş takı boyunu hesapla.",
      "Takı tasarımı",
      "kolye bileklik boncuk bijuteri takı aksesuar",
    ],
    [
      "pcm",
      "audio-lines",
      "Stüdyo kayıt alanı",
      "Kanal, süre ve örnekleme hızından ham ses boyutunu hesapla.",
      "Ses kayıt stüdyosu",
      "ses müzik kayıt podcast wav pcm kanal stüdyo",
    ],
  ],
  ...[
    [
      "gallery",
      "gallery-horizontal",
      "Sergi duvarı",
      "Eserleri sırala, aralıkları ve duvardaki merkez noktalarını gör.",
      "Sanat galerisi",
      "sergi tablo çerçeve müze duvar dekorasyon",
    ],
    [
      "routeplan",
      "bus",
      "Durak doluluğu",
      "Binen ve inen yolculardan durak bazında yoğunluğu çıkar.",
      "Toplu taşıma",
      "otobüs minibüs ulaşım servis hat sefer yolcu",
    ],
    [
      "photospace",
      "camera",
      "Çekim depolaması",
      "Fotoğraf ve video dosyaları için kart ve yedek alanını hesapla.",
      "Fotoğrafçılık",
      "foto kamera arşiv raw jpeg hafıza depolama disk gb",
    ],
    [
      "edition",
      "book-text",
      "Kitap forma hesabı",
      "Sayfa sayısını formaya tamamla, ek sayfa ihtiyacını gör.",
      "Yayıncılık",
      "kitap editör yayınevi cilt sayfa dizgi tiraj",
    ],
    [
      "network",
      "radio-tower",
      "Aktarım süresi",
      "Dosya boyutu ve hat hızından tahmini aktarım süresini bul.",
      "Telekomünikasyon",
      "internet hız bağlantı ağ GB Mbps veri yükleme indirme",
    ],
    [
      "garage",
      "square-parking",
      "Otopark süresi",
      "Giriş ve çıkış saatlerinden süreyi ve tarife tutarını çıkar.",
      "Otopark",
      "park araç garaj saat ücret tarife",
    ],
    [
      "volunteer",
      "hand-heart",
      "Gönüllü katkıları",
      "Etkinliklerdeki gönüllü saatlerini ve hedefe kalan süreyi gör.",
      "Sivil toplum",
      "dernek vakıf gönüllü yardım proje sosyal sorumluluk",
    ],
    [
      "theatre",
      "drama",
      "Salon bilet planı",
      "Bloklara göre satılan, davetli ve boş koltukları karşılaştır.",
      "Sahne sanatları",
      "tiyatro konser sahne oyun bilet salon gişe koltuk doluluk",
    ],
  ],
  ...[
    [
      "seating",
      "party-popper",
      "Masa yerleşimi",
      "Davetli gruplarını bölmeden masalara dağıt, boş yerleri gör.",
      "Organizasyon",
      "düğün etkinlik oturma düzeni davetli grup",
    ],
    [
      "hire",
      "package-open",
      "Kiralama takvimi",
      "Eş zamanlı talepleri karşılaştır, stok açığı olan günleri bul.",
      "Ekipman kiralama",
      "kamera makine cihaz envanter müsaitlik tarih",
    ],
    [
      "bouquet",
      "flower-2",
      "Buket hazırlığı",
      "Stoktan kaç buket çıkacağını ve sipariş için eksik dalları hesapla.",
      "Çiçekçilik",
      "çiçek gül aranjman çelenk stok dal",
    ],
    [
      "laundry",
      "washing-machine",
      "Yıkama sırası",
      "Yükleri makinelere paylaştır ve her yıkamanın bitişini gör.",
      "Çamaşırhane",
      "çamaşır yıkama kuru temizleme makine tur",
    ],
    [
      "calls",
      "headset",
      "Çağrı yoğunluğu",
      "Dönemlere göre yanıt oranını ve toplam iş yükünü karşılaştır.",
      "Çağrı merkezi",
      "müşteri hizmetleri destek çağrı telefon operatör",
    ],
    [
      "sprint",
      "code-xml",
      "Sprint kapasitesi",
      "Kalan görevleri ekip üyelerine göre topla, fazla yükü gör.",
      "Yazılım",
      "proje yazılımcı kapasite görev ekip iş yükü yazılım ajans",
    ],
    [
      "meter",
      "droplets",
      "Sayaç karşılaştırma",
      "Su sayaçlarındaki farkı ve günlük tüketimdeki değişimi izle.",
      "Su yönetimi",
      "su sayaç okuma tüketim litre değişim",
    ],
    [
      "clay",
      "amphora",
      "Küçülme hesabı",
      "Pişmiş ölçüye ulaşmak için gereken ilk boyutları hesapla.",
      "Seramik",
      "kil çömlek porselen çamur küçülme büzülme atölye",
    ],
  ],
  ...[
    [
      "league",
      "trophy",
      "Lig puan tablosu",
      "Skorları gir, puanları ve averaja göre sıralamayı gör.",
      "Spor",
      "futbol takım kulüp turnuva lig maç skor",
    ],
    [
      "timber",
      "ruler",
      "Çıta kesim planı",
      "Parçaları standart boylara dağıt, kesimleri ve artıkları gör.",
      "Marangozluk",
      "mobilya ahşap profil kereste atölye testere",
    ],
    [
      "books",
      "book-open",
      "Ödünç kitap takibi",
      "İade günlerini ve geciken kitapları takip et.",
      "Kütüphane",
      "kitap ödünç arşiv okur üye",
    ],
    [
      "estate",
      "house",
      "İlan karşılaştırma",
      "İlanları net alan, fiyat ve bütçe ölçütlerine göre ele.",
      "Gayrimenkul",
      "emlak konut daire ev portföy metrekare",
    ],
    [
      "translate",
      "languages",
      "Çeviri iş yükü",
      "Kalan kelimeleri teslim gününe ve kapasiteye göre planla.",
      "Çeviri",
      "tercüme editör dil çevirmen redaksiyon ajans",
    ],
    [
      "energy",
      "plug",
      "Elektrik tüketimi",
      "Cihazların çalışma sürelerinden tüketim ve maliyet tahmini çıkar.",
      "Enerji",
      "elektrik cihaz kwh watt tüketim",
    ],
    [
      "clean",
      "brush-cleaning",
      "Temizlik iş planı",
      "Alan ve sıklığa göre haftalık iş yükünü ve ekip ihtiyacını bul.",
      "Temizlik",
      "tesis ofis bina hijyen yönetimi personel",
    ],
    [
      "waste",
      "recycle",
      "Atık ayrıştırma",
      "Toplanan ve ayrılan miktarları karşılaştır, kalan atığı gör.",
      "Geri dönüşüm",
      "çevre plastik cam kağıt metal atık ambalaj",
    ],
  ],
  ...newest,
  [
    "stock",
    "package",
    "Stok ve sipariş",
    "Kritik ürünleri gör, hedef stoğa göre sipariş listesi çıkar.",
    "Perakende",
    "depo mağaza envanter alışveriş",
  ],
  [
    "shift",
    "calendar-range",
    "Vardiya planı",
    "Haftalık görevleri dağıt, kişi başına çalışma süresini gör.",
    "İnsan kaynakları",
    "ekip personel çalışan çizelge",
  ],
  [
    "floor",
    "brick-wall",
    "Kaplama hesabı",
    "Alanı, fire payını ve satın alınacak paket sayısını hesapla.",
    "İnşaat",
    "tadilat parke fayans seramik metraj",
  ],
  [
    "classroom",
    "graduation-cap",
    "Sınıf yoklaması",
    "Öğrenci listesinden günlük katılım ve devamsızlık raporu çıkar.",
    "Eğitim",
    "okul öğretmen öğrenci ders kurs",
  ],
  [
    "recipe",
    "utensils",
    "Porsiyon planı",
    "Tarifi kişi sayısına uyarla, gerekli malzeme miktarlarını bul.",
    "Yeme içme",
    "restoran kafe catering mutfak aşçı",
  ],
  [
    "cargo",
    "truck",
    "Kargo ve desi",
    "Koli ölçülerinden hacim ve karşılaştırmalı gönderi ağırlığı hesapla.",
    "Lojistik",
    "e-ticaret taşıma nakliye paket",
  ],
  [
    "garden",
    "sprout",
    "Dikim planı",
    "Parsel ölçülerine ve dikim aralıklarına göre fide sayısını bul.",
    "Tarım",
    "bahçe arazi bitki sera çiftçi",
  ],
  [
    "stay",
    "bed-double",
    "Oda rezervasyonu",
    "Çakışan tarihleri kontrol et, gecelik konaklama listesini hazırla.",
    "Turizm",
    "otel pansiyon misafir takvim",
  ],
];
const sectorTools = industry.map(([id, icon, n, d, a, k]) => [
  id,
  7,
  icon,
  n,
  d,
  a + " " + k,
  a,
]);
colors.push("#e4eee9 #14634d");
catalog.unshift(...sectorTools);
catalog.push(...studio);
const read = (k) => {
  try {
    let a = JSON.parse(localStorage.getItem("pratik." + k));
    if (Array.isArray(a)) return a;
  } catch {}
  return [];
};
function save(k, a) {
  try {
    localStorage.setItem("pratik." + k, JSON.stringify(a));
  } catch {}
}
let fav = read("fav"),
  recent = read("recent"),
  group = 0,
  only = false,
  dark = read("dark")[0] ?? matchMedia("(prefers-color-scheme: dark)").matches;
$("siteLink").hidden = location.protocol === "file:";
let toastTimer;
$("siteLink").onclick = async () => {
  let address = location.origin + location.pathname;
  try {
    await navigator.clipboard.writeText(address);
    $("toast").textContent = "Site bağlantısı kopyalandı.";
  } catch {
    prompt("Site bağlantısını kopyala", address);
    return;
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").textContent = ""), 2400);
};
function theme() {
  document.body.classList.toggle("dark", dark);
  $("theme").innerHTML = icon(dark ? "sun" : "moon");
}
theme();
$("theme").onclick = () => {
  dark = !dark;
  theme();
  save("dark", [dark]);
};
function badge(t) {
  let [bg, c] =
    colors[
      t[1] === 7
        ? [2, 0, 5, 3, 1, 4, 7, 6][sectorTools.indexOf(t) % 8]
        : t[0] === "qr"
          ? 0
          : t[1]
    ].split(" ");
  return `<span class="badge" style="background:${bg};color:${c}">${icon(t[2])}</span>`;
}
const norm = (s) =>
  s
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
const picker = $("sectorPick");
picker.innerHTML =
  '<option value="">Tüm sektörler</option>' +
  [...industry]
    .sort((a, b) => a[4].localeCompare(b[4], "tr"))
    .map((t) => '<option value="' + t[0] + '">' + esc(t[4]) + "</option>")
    .join("");
picker.onchange = () => {
  group = picker.value ? 7 : 0;
  only = false;
  $("q").value = "";
  render();
  $("tabs").children[7].scrollIntoView({ block: "nearest", inline: "nearest" });
};
function render() {
  if (group !== 7) picker.value = "";
  $("favorites").classList.toggle("active", only);
  $("favorites").setAttribute("aria-pressed", only);
  $("tabs").innerHTML = groups
    .map(
      (g, i) =>
        `<button data-g="${i}" aria-pressed="${i === group}" class="${i === group ? "active" : ""}">${icon(gi[i])}${g}</button>`,
    )
    .join("");
  let terms = norm($("q").value.trim()).split(/\s+/);
  let list = catalog.filter(
    ([id, g, i, n, d, k]) =>
      (!group || g === group) &&
      (!picker.value || id === picker.value) &&
      (!only || fav.includes(id)) &&
      terms.every((t) => norm([groups[g], n, d, k].join(" ")).includes(t)),
  );
  let front =
    !only && !group && !$("q").value.trim() && $("sort").selectedIndex === 0;
  $("studio").hidden = !front;
  if ($("sort").selectedIndex === 3)
    list.sort(
      (a, b) =>
        (sectorTools.includes(b)
          ? 3
          : studio.includes(b)
            ? 2
            : Number(additions.includes(b))) -
        (sectorTools.includes(a)
          ? 3
          : studio.includes(a)
            ? 2
            : Number(additions.includes(a))),
    );
  if ($("sort").selectedIndex === 1)
    list.sort((a, b) => a[3].localeCompare(b[3], "tr"));
  if ($("sort").selectedIndex === 2) {
    let rank = (t) => (recent.includes(t[0]) ? recent.indexOf(t[0]) : 999);
    list.sort((a, b) => rank(a) - rank(b));
  }
  $("heading").innerHTML =
    ($("q").value
      ? "Arama sonuçları"
      : only
        ? "Favorilerim"
        : group
          ? group === 7
            ? "Sektör araçları"
            : groups[group] + " araçları"
          : "Tüm araçlar") + ` <span class="count">${list.length}</span>`;
  $("grid").innerHTML = list
    .filter((t) => !front || !studio.includes(t))
    .map(
      (t) =>
        `<article><button class="card" data-id="${t[0]}">${badge(t)}${t[1] === 7 ? '<span class="sectorTag">' + t[6] + "</span>" : additions.includes(t) || studio.includes(t) ? '<span class="new">Yeni</span>' : ""}<strong>${t[3]}</strong><span class="desc">${t[4]}</span></button><button class="round fav ${fav.includes(t[0]) ? "saved" : ""}" aria-label="${t[3]} • ${fav.includes(t[0]) ? "Favorilerden çıkar" : "Favorilere ekle"}" aria-pressed="${fav.includes(t[0])}" data-fav="${t[0]}">${icon("star")}</button></article>`,
    )
    .join("");
  $("empty").hidden = list.length > 0;
  $("empty").innerHTML =
    (only && !fav.length
      ? "Henüz favorin yok. Araçların üzerindeki yıldızla seçim yapabilirsin."
      : "Eşleşen araç bulunamadı.") +
    ' <button class="line" id="reset">Tüm araçları göster</button>';
  $("reset").onclick = reset;
}
function reset() {
  only = false;
  group = 0;
  $("q").value = "";
  $("sort").selectedIndex = 0;
  render();
  scrollTo(0, 0);
}
$("home").onclick = reset;
$("favorites").onclick = () => {
  only = !only;
  group = 0;
  $("q").value = "";
  render();
};
$("tabs").onclick = (e) => {
  let b = e.target.closest("button");
  if (b) {
    picker.value = "";
    group = +b.dataset.g;
    render();
    $("tabs").children[group].scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }
};
$("q").oninput = $("sort").onchange = render;
document.onkeydown = (e) => {
  if (
    !el.open &&
    e.key === "/" &&
    !e.ctrlKey &&
    document.activeElement !== $("q")
  ) {
    e.preventDefault();
    $("q").focus();
  }
};
$("studio").onclick = $("grid").onclick = (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  let f = b.dataset.fav;
  if (f) {
    fav = fav.includes(f) ? fav.filter((x) => x !== f) : [...fav, f];
    save("fav", fav);
    render();
    return;
  }
  location.hash = b.dataset.id;
};
$("about").onclick = $("help").onclick = () => (location.hash = "yardim");
let urls = [],
  files = [],
  generation = 0;
const val = (id) => $(id).value,
  checked = (id) => $(id).checked,
  body = (html) => ($("body").innerHTML = html),
  output = (html) => {
    $("out").innerHTML = html;
    $("out").style.marginTop = html ? "18px" : "0";
  },
  error = (s) => {
    $("error").textContent = s;
    $("error").style.marginTop = s ? "14px" : "0";
  };
var stopOCR;
function clear() {
  stopOCR?.();
  stopOCR = null;
  generation++;
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls = [];
  output("");
  error("");
}
document.addEventListener("dragover", (e) => e.preventDefault());
document.addEventListener("drop", (e) => e.preventDefault());
var transfer;
document.addEventListener("paste", (e) => {
  if (!el.open) return;
  let field = $("photos") || $("file");
  if (!field || !field.accept.includes("image/")) return;
  let images = [...e.clipboardData.files].filter((f) =>
    /^image\/(jpeg|png|webp)$/.test(f.type),
  );
  if (!images.length) return;
  e.preventDefault();
  let drop = new DataTransfer();
  for (let f of images) drop.items.add(f);
  field.files = drop.files;
  field.dispatchEvent(new Event("change", { bubbles: true }));
});
function route() {
  clear();
  files = [];
  body("");
  $("body").oninput = null;
  let id = location.hash.slice(1),
    t = catalog.find((x) => x[0] === id);
  el.classList.toggle("studio", studio.includes(t) || sectorTools.includes(t));
  if (transfer?.id !== id) transfer = null;
  if (!t && id !== "yardim") {
    el.close();
    render();
    return;
  }
  $("symbol").innerHTML = t ? badge(t) : icon("shield-check");
  $("title").textContent = t ? t[3] : "Pratik hakkında";
  $("intro").textContent = t
    ? t[4]
    : "87 ücretsiz araç, tek dosya. Hesap açmana gerek yok.";
  if (!t) {
    body(
      `<b>Dosyalar nerede işleniyor?</b><p>İşlemler bu sekmenin belleğinde yapılır. Araçlar dosya veya metin göndermez. Bir aracı kapattığında girdiler ve sonuçlar ekrandan temizlenir. İndirdiğin kopyalar cihazında kalır.</p><b>Ne saklanıyor?</b><p>Görselleri ilgili araca panodan yapıştırabilirsin. Tabloları temizledikten sonra sonuç bölümünden doğrudan veri panosuna veya yaka kartlarına geçebilirsin.</p><p>Bu tarayıcıda yalnızca tema, favoriler ve son açılan araçların adları saklanır.</p><button class="line" id="forget">Tercihleri temizle</button><b>Nasıl kullanırım?</b><p>Sektör araçlarındaki çalışmalarını proje dosyası olarak kaydedip daha sonra yeniden açabilirsin. Otomatik kayıt yapılmaz. Aramak için / tuşuna bas. Bir aracın bağlantısını paylaşmak için adres çubuğundaki adresi kopyala. Çevrimdışı kullanım için Pratik.html dosyasını tarayıcıda aç.</p><small>Dosya sınırı işlem başına toplam 100 MB. Büyük işlemler için masaüstü tarayıcı önerilir. Korumalı PDF’ler desteklenmez. Düzenlenen PDF’lerde belge imzaları ve etkileşimli formlar korunmayabilir.</small><details><summary>Açık kaynak lisansları</summary><pre id="legal"></pre></details>`,
    );
    $("legal").textContent = $("licenses").content.textContent;
    $("forget").onclick = () => {
      fav = [];
      recent = [];
      save("fav", []);
      save("recent", []);
      save("dark", []);
      dark = false;
      theme();
      reset();
      $("forget").textContent = "Temizlendi";
    };
  } else {
    recent = [id, ...recent.filter((x) => x !== id)];
    save("recent", recent);
    start(id);
  }
  $("shareLink").hidden = !t || location.protocol === "file:";
  $("shareLink").innerHTML = icon("link");
  $("shareLink").onclick = async () => {
    try {
      await navigator.clipboard.writeText(
        location.origin + location.pathname + "#" + id,
      );
      $("shareLink").textContent = "✓";
    } catch {
      error("Bağlantıyı adres çubuğundan kopyalayabilirsin.");
    }
  };
  if (!t && location.protocol !== "file:")
    $("body").insertAdjacentHTML(
      "afterbegin",
      '<a class="dl primary" href="./Pratik.html" download="Pratik.html">Çevrimdışı sürümü indir</a>',
    );
  if (!el.open) el.showModal();
  el.scrollTop = 0;
}
function close() {
  history.replaceState(null, "", location.href.split("#")[0]);
  route();
}
$("close").onclick = close;
el.oncancel = (e) => {
  e.preventDefault();
  close();
};
window.onhashchange = route;
const input = (id, label, v = "", type = "text", attr = "") =>
    `<label>${label}<input id="${id}" type="${type}" value="${esc(v)}" ${attr}></label>`,
  sel = (id, label, opts) =>
    `<label>${label}<select id="${id}">${opts.map((o) => `<option>${esc(o)}</option>`).join("")}</select></label>`,
  area = (id, label, ph = "") =>
    `<label>${label}<textarea id="${id}" placeholder="${esc(ph)}" spellcheck="false"></textarea></label>`,
  check = (id, label, on = true) =>
    `<label class="check"><input type="checkbox" id="${id}" ${on ? "checked" : ""}>${label}</label>`,
  fields = (...a) => '<div class="fields">' + a.join("") + "</div>",
  panel = (s) => '<div class="panel">' + esc(s) + "</div>",
  action = (s) => `<button class="primary" id="go">${s}</button>`,
  idx = (id) => $(id).selectedIndex,
  fail = (s) => {
    throw new Error(s, { cause: "user" });
  },
  num = (id, min = -Infinity, max = Infinity, int = false) => {
    let s = val(id).trim().replace(",", "."),
      v = Number(s);
    if (
      !s ||
      !Number.isFinite(v) ||
      v < min ||
      v > max ||
      (int && !Number.isInteger(v))
    )
      fail(
        "Geçerli bir sayı gir. " +
          (min !== -Infinity ? "En az " + min + ". " : "") +
          (max !== Infinity ? "En fazla " + max + "." : ""),
      );
    return v;
  };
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
      transfer = { id, s };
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
$("body").addEventListener("input", () => clear());
render();
route();

function start(id) {
  if (sectorTools.some((t) => t[0] === id)) return ledger(id);
  if (id === "dashboard") return dashboard();
  if (id === "batch") return batch();
  if (id === "cards") return cards();
  if (["contact", "barcode", "event"].includes(id)) return generate(id);
  if (additions.some((t) => t[0] === id)) return fileTool(id);
  if (id === "share") return share();
  if (id === "compare") return compare();
  if (id === "match") return matchTables();
  if (
    [
      "redact",
      "merge",
      "split",
      "rotate",
      "imgpdf",
      "resize",
      "convert",
      "compress",
      "color",
      "read",
      "zip",
    ].includes(id)
  )
    return fileTool(id);
  if (id === "qr") return qr();
  if (["percent", "unit", "time", "dates", "sum"].includes(id)) return math(id);
  if (id === "csv" || id === "table") return table(id);
  return textTool(id);
}
function fileTool(id) {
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
function safe(s) {
  return s.replace(/[\\/:*?"<>|\x00-\x1f]/g, "_");
}
function zip(data) {
  return new Blob([zipSync(data, { level: 3 })], { type: "application/zip" });
}
async function canvasFor(file, W = Infinity, H = Infinity, white = false) {
  let img;
  try {
    img = await createImageBitmap(file);
  } catch {
    fail("Görsel okunamadı. Geçerli bir PNG, JPEG veya WebP seç.");
  }
  try {
    let s = Math.min(1, W / img.width, H / img.height),
      c = document.createElement("canvas"),
      w = Math.max(1, Math.round(img.width * s)),
      h = Math.max(1, Math.round(img.height * s));
    if (w * h > 32000000 || Math.max(w, h) > 16384)
      fail("Görsel çok büyük. Önce boyutlandırma aracıyla küçült.");
    c.width = w;
    c.height = h;
    let ctx = c.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    if (white) {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(img, 0, 0, w, h);
    return c;
  } finally {
    img.close();
  }
}
async function encode(c, ext, q) {
  let type = "image/" + ext,
    b = await new Promise((resolve) => c.toBlob(resolve, type, q));
  if (!b || b.type !== type)
    fail("Tarayıcı bu biçimi desteklemiyor. Başka bir biçim dene.");
  return b;
}
async function loadPdf(f) {
  try {
    return await PDFDocument.load(await f.arrayBuffer());
  } catch {
    fail(f.name + " okunamadı. Şifresiz, geçerli bir PDF seç.");
  }
}
function pageList(s, n) {
  if (!s.trim()) return Array.from({ length: n }, (_, i) => i);
  let r = [];
  for (let p of s.split(",")) {
    let m = p.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) fail("Sayfa numaralarını 1, 3-5 şeklinde gir.");
    let a = +m[1],
      b = +(m[2] || a);
    if (a < 1 || b < a || b > n)
      fail("Sayfa aralığını kontrol et. Belgede " + n + " sayfa var.");
    if (b - a + r.length >= 3000) fail("En fazla 3000 sayfa seçebilirsin.");
    for (let k = a; k <= b; k++) r.push(k - 1);
  }
  return r;
}
async function processPdf(id, selected, g) {
  let doc = await PDFDocument.create(),
    name = {
      merge: "birlesik",
      split: "sayfalar",
      rotate: "dondurulmus",
      imgpdf: "gorseller",
    }[id];
  let spec = $("pages")?.value,
    sep = $("separate")?.checked,
    angle = $("angle") ? parseInt(val("angle")) : 0,
    a4 = $("paper") && idx("paper") === 0;
  for (let f of selected) {
    if (g !== generation) return;
    if (id === "imgpdf") {
      let c = await canvasFor(f, 4200, 4200, true),
        img = await doc.embedJpg(
          await (await encode(c, "jpeg", 0.94)).arrayBuffer(),
        ),
        w = img.width,
        h = img.height;
      c.width = 0;
      let [pw, ph] = a4
          ? w > h
            ? [841.89, 595.28]
            : [595.28, 841.89]
          : [w * 0.75, h * 0.75],
        scale = Math.min(pw / w, ph / h);
      doc.addPage([pw, ph]).drawImage(img, {
        x: (pw - w * scale) / 2,
        y: (ph - h * scale) / 2,
        width: w * scale,
        height: h * scale,
      });
      continue;
    }
    let src = await loadPdf(f),
      pages = pageList(spec || "", src.getPageCount());
    if (id === "rotate") {
      doc = src;
      for (let i of new Set(pages)) {
        let p = doc.getPage(i);
        p.setRotation(degrees((p.getRotation().angle + angle) % 360));
      }
      continue;
    }
    if (sep) {
      if (pages.length > 300)
        fail("Ayrı dosyalar için en fazla 300 sayfa seç.");
      let data = {},
        total = 0;
      for (let [i, p] of pages.entries()) {
        if (g !== generation) return;
        let part = await PDFDocument.create();
        part.addPage((await part.copyPages(src, [p]))[0]);
        let bytes = await part.save();
        total += bytes.length;
        if (total > 200 * 1024 ** 2)
          fail("Çıktı 200 MB sınırını aştı. Daha az sayfa seç.");
        data[String(i + 1).padStart(3, "0") + "-sayfa-" + (p + 1) + ".pdf"] =
          bytes;
      }
      if (g === generation) output(link(zip(data), "sayfalar.zip"));
      return;
    }
    for (let p of await doc.copyPages(src, pages)) doc.addPage(p);
  }
  if (!doc.getPageCount()) fail("PDF’de sayfa bulunamadı.");
  let bytes = await doc.save();
  if (g === generation)
    output(
      panel(doc.getPageCount() + " sayfalık PDF hazır.") +
        link(new Blob([bytes], { type: "application/pdf" }), name + ".pdf"),
    );
}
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
        return +s.replaceAll(".", "").replace(",", ".");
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

async function redact(file, g) {
  let source = await canvasFor(file);
  if (g !== generation) return;
  output(
    '<small>Gizlemek istediğin alanların üzerinde sürükle. Kutular indirilen PNG’ye kalıcı olarak işlenir. İndirmeden önce kenarları kontrol et.</small><canvas id="redact" aria-label="Görsel üzerinde sürükleyerek alan seç"></canvas><div class="row"><button class="line" id="undo">Geri al</button><button class="line" id="resetBoxes">Tümünü kaldır</button><button class="primary" id="finish">PNG hazırla</button></div><div id="ready"></div>',
  );
  let c = $("redact"),
    ctx = c.getContext("2d"),
    W = (c.width = source.width),
    H = (c.height = source.height),
    boxes = [],
    origin = null,
    point = null,
    pointer = null,
    version = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(source, 0, 0);
    ctx.fillStyle = "#000";
    for (let box of boxes) ctx.fillRect(...box);
    if (origin && point) ctx.fillRect(...rect(origin, point));
  }
  function pos(e) {
    let b = c.getBoundingClientRect();
    return [
      Math.max(0, Math.min(W, ((e.clientX - b.left) * W) / b.width)),
      Math.max(0, Math.min(H, ((e.clientY - b.top) * H) / b.height)),
    ];
  }
  function rect(a, b) {
    let x = Math.floor(Math.min(a[0], b[0])),
      y = Math.floor(Math.min(a[1], b[1]));
    return [
      x,
      y,
      Math.ceil(Math.max(a[0], b[0])) - x,
      Math.ceil(Math.max(a[1], b[1])) - y,
    ];
  }
  function invalidate() {
    version++;
    error("");
    $("ready").innerHTML = "";
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls = [];
  }
  c.onpointerdown = (e) => {
    if (pointer !== null) return;
    invalidate();
    pointer = e.pointerId;
    c.setPointerCapture(pointer);
    origin = pos(e);
  };
  c.onpointermove = (e) => {
    if (e.pointerId !== pointer) return;
    point = pos(e);
    draw();
  };
  c.onpointerup = (e) => {
    if (e.pointerId !== pointer) return;
    let box = rect(origin, pos(e));
    if (box[2] > 1 && box[3] > 1) boxes.push(box);
    origin = point = pointer = null;
    draw();
  };
  c.onpointercancel = () => {
    origin = point = pointer = null;
    draw();
  };
  $("undo").onclick = () => {
    invalidate();
    boxes.pop();
    draw();
  };
  $("resetBoxes").onclick = () => {
    invalidate();
    boxes = [];
    draw();
  };
  $("finish").onclick = async () => {
    invalidate();
    if (!boxes.length) return error("En az bir alanı kapat.");
    let id = version;
    try {
      let png = await encode(c, "png", 1);
      if (g === generation && id === version)
        $("ready").innerHTML = link(png, "karartilmis.png");
    } catch (e) {
      if (g === generation) report(e);
    }
  };
  draw();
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

import { createWorker } from "tesseract.js";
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
async function recognize(f, g) {
  let c = await canvasFor(f, 2600, 2600, true);
  if (g !== generation) return;
  let worker,
    canceled = false;
  let cancel;
  const stopped = new Promise((resolve) => (cancel = () => resolve(null)));
  stopOCR = () => {
    canceled = true;
    worker?.terminate();
    cancel();
  };
  // Tesseract.js 7 uses the data bytes as a name on initialization. Keep the bytes only for the preceding language load.
  let workerPath = url(
    new Blob(
      [
        "self.addEventListener('message',({data})=>{if(data.action==='initialize')data.payload.langs=['tur']});",
        $("engine").textContent,
      ],
      { type: "text/javascript" },
    ),
  );
  let data = Uint8Array.from(atob($("language").textContent), (x) =>
    x.charCodeAt(0),
  );
  let go = $("go");
  go.textContent = "Türkçe dil modeli açılıyor…";
  try {
    worker = await createWorker([{ code: "tur", data }], 1, {
      workerPath,
      workerBlobURL: false,
      cacheMethod: "none",
      logger: (m) => {
        if (!canceled && m.status === "recognizing text")
          go.textContent = "Okunuyor · %" + Math.round(100 * m.progress);
      },
    });
    if (canceled) return;
    let response = await Promise.race([worker.recognize(c), stopped]);
    if (!response) return;
    let {
      data: { text },
    } = response;
    if (g !== generation) return;
    if (!text.trim()) fail("Yazı algılanamadı. Daha net bir fotoğraf seç.");
    result(text.trim(), "metin.txt");
    let t = $("answer");
    t.readOnly = false;
    t.style.minHeight = "190px";
    t.oninput = () => {
      let a = $("out").querySelector("a");
      URL.revokeObjectURL(a.href);
      a.outerHTML = link(new Blob([t.value]), "metin.txt");
      $("copy").textContent = "Kopyala";
    };
    $("copy").onclick = async (e) => {
      let b = e.currentTarget;
      try {
        await navigator.clipboard.writeText(t.value);
        b.textContent = "Kopyalandı";
      } catch {
        t.select();
        document.execCommand("copy");
      }
    };
    $("out").insertAdjacentHTML(
      "afterbegin",
      "<small>Okunan metni buradan düzenleyebilirsin.</small>",
    );
  } finally {
    worker?.terminate();
    if (g === generation) stopOCR = null;
    c.width = 0;
  }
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

async function scanner(f, g) {
  let src = await canvasFor(f, 2600, 2600, true);
  if (g !== generation) return;
  output(
    '<small>Mor noktaları belgenin köşelerine sürükle. Sol üstten başlayarak saat yönünde ilerle.</small><canvas id="persp" aria-label="Belge köşeleri"></canvas>' +
      fields(
        sel("filter", "Görünüm", ["Renkli", "Gri", "Siyah beyaz"]),
        sel("turn", "Döndür", ["0°", "90°", "180°", "270°"]),
      ) +
      '<div class="row"><button id="full" class="line">Tam kare</button><button id="make" class="primary">Belgeyi hazırla</button></div><div id="scanout" class="stack"></div>',
  );
  let canvas = $("persp"),
    ctx = canvas.getContext("2d"),
    w = (canvas.width = src.width),
    h = (canvas.height = src.height),
    points = [],
    drag = -1,
    seq = 0;
  canvas.style.width = "min(100%, " + (42 * w) / h + "vh)";
  canvas.style.height = "auto";
  function reset(m = 0) {
    points = [
      [m * w, m * h],
      [(1 - m) * w, m * h],
      [(1 - m) * w, (1 - m) * h],
      [m * w, (1 - m) * h],
    ];
    draw();
  }
  function invalidate() {
    seq++;
    error("");
    $("scanout").innerHTML = "";
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls = [];
  }
  function draw() {
    invalidate();
    ctx.drawImage(src, 0, 0);
    let r = w / (canvas.clientWidth || 300);
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.lineWidth = 2 * r;
    ctx.strokeStyle = "#7449ee";
    ctx.stroke();
    ctx.rect(0, 0, w, h);
    ctx.fillStyle = "#1b124280";
    ctx.fill("evenodd");
    for (let [x, y] of points) {
      ctx.beginPath();
      ctx.arc(x, y, 8 * r, 0, Math.PI * 2);
      ctx.fillStyle = "#7044e8";
      ctx.fill();
      ctx.strokeStyle = "white";
      ctx.stroke();
    }
  }
  let pos = (e) => {
    let b = canvas.getBoundingClientRect();
    return [
      Math.min(w, Math.max(0, ((e.clientX - b.left) * w) / b.width)),
      Math.min(h, Math.max(0, ((e.clientY - b.top) * h) / b.height)),
    ];
  };
  let dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  canvas.onpointerdown = (e) => {
    let a = pos(e),
      ds = points.map((p) => dist(a, p));
    drag = ds.indexOf(Math.min(...ds));
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag < 0) return;
    points[drag] = pos(e);
    draw();
  };
  canvas.onpointerup = canvas.onpointercancel = () => (drag = -1);
  $("filter").onchange = $("turn").onchange = invalidate;
  $("full").onclick = () => reset();
  reset(0.04);
  $("make").onclick = async () => {
    invalidate();
    let v = seq;
    try {
      for (let i = 0; i < 4; i++) {
        let [x, y] = points[i],
          [u, t] = points[(i + 1) % 4],
          [a, b] = points[(i + 2) % 4];
        if ((u - x) * (b - y) - (t - y) * (a - x) <= 1)
          fail("Köşelerin sırasını kontrol et.");
      }
      let [A, B, C, D] = points,
        W = Math.round(Math.max(dist(A, B), dist(D, C))),
        H = Math.round(Math.max(dist(A, D), dist(B, C)));
      if (Math.min(W, H) < 10) fail("Daha geniş bir alan seç.");
      let [a, b] = A,
        [c, d] = B,
        [e, f] = C,
        [k, l] = D,
        dx = c - e,
        dy = d - f,
        ex = k - e,
        ey = l - f,
        tx = a - c + e - k,
        ty = b - d + f - l,
        det = dx * ey - ex * dy,
        p = (tx * ey - ex * ty) / det,
        q = (dx * ty - tx * dy) / det;
      let data = src.getContext("2d").getImageData(0, 0, w, h).data,
        rect = document.createElement("canvas");
      rect.width = W;
      rect.height = H;
      let cr = rect.getContext("2d"),
        o = cr.createImageData(W, H),
        pix = o.data,
        mode = idx("filter"),
        turn = idx("turn");
      for (let j = 0, i = 0; j < H; j++)
        for (let x = 0; x < W; x++, i += 4) {
          let u = (x + 0.5) / W,
            t = (j + 0.5) / H,
            z = 1 + p * u + q * t,
            X = (a + (c - a + p * c) * u + (k - a + q * k) * t) / z,
            Y = (b + (d - b + p * d) * u + (l - b + q * l) * t) / z;
          let m =
            4 *
            (Math.min(h - 1, Math.max(0, Math.floor(Y))) * w +
              Math.min(w - 1, Math.max(0, Math.floor(X))));
          if (mode) {
            let gray =
              data[m] * 0.299 + data[m + 1] * 0.587 + data[m + 2] * 0.114;
            pix[i] =
              pix[i + 1] =
              pix[i + 2] =
                mode === 1 ? gray : gray > 155 ? 255 : 0;
          } else {
            pix[i] = data[m];
            pix[i + 1] = data[m + 1];
            pix[i + 2] = data[m + 2];
          }
          pix[i + 3] = 255;
        }
      cr.putImageData(o, 0, 0);
      let out = document.createElement("canvas");
      out.width = turn % 2 ? H : W;
      out.height = turn % 2 ? W : H;
      let r = out.getContext("2d");
      r.translate(out.width / 2, out.height / 2);
      r.rotate((turn * Math.PI) / 2);
      r.drawImage(rect, -W / 2, -H / 2);
      let jpg = await encode(out, "jpeg", 0.95),
        pdf = await PDFDocument.create(),
        img = await pdf.embedJpg(await jpg.arrayBuffer()),
        scale = 842 / Math.max(out.width, out.height),
        width = out.width * scale,
        height = out.height * scale;
      pdf.addPage([width, height]).drawImage(img, { width, height });
      let bytes = await pdf.save();
      if (g !== generation || seq !== v) return;
      $("scanout").innerHTML =
        '<img id="previewDoc" alt="Düzeltilmiş belge" src="' +
        url(jpg) +
        '">' +
        fields(
          link(new Blob([bytes], { type: "application/pdf" }), "belge.pdf"),
          link(jpg, "belge.jpg"),
        );
      $("scanout").scrollIntoView({ block: "end" });
    } catch (e) {
      if (g === generation) report(e);
    }
  };
}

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
  $("sheet").value = transfer?.s ?? example;
  transfer = null;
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
  $("sheet").value = transfer?.s ?? sample;
  transfer = null;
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

function ledger(id) {
  let today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const date = (n) =>
      new Date(+today + n * 86400000).toISOString().slice(0, 10),
    weekday = (today.getUTCDay() + 6) % 7;
  const shifts = ["İzin", "Sabah", "Akşam", "Gece"],
    attendance = ["Var", "Yok", "Geç", "İzinli"];
  const statuses = ["Bekliyor", "İşlemde", "Parça bekliyor", "Tamamlandı"];
  const conf = {
    printqueue: [
      ["Baskı işi", "Süre (dk)", "Filament (g)"],
      ["Yazıcı", "Başla (dk)", "Bitir (dk)"],
      [["Yazıcı sayısı", 2]],
      [
        ["Gövde", 150, 86],
        ["Kapak", 90, 53],
        ["Klip seti", 45, 18],
        ["Ayak", 60, 32],
      ],
      "Her satır tek tabla. Hazırlığı süreye dahil et. Aynı özellikteki yazıcılardan ilk boşalana sıradaki iş atanır. Zamanlar başlangıçtan itibaren dakikadır. Oklarla sırayı değiştir.",
    ],
    marina: [
      ["Tekne", "En (m)"],
      ["Sol uç (m)", "Sağ uç (m)"],
      [
        ["İskele (m)", 20],
        ["Ara (m)", 0.6],
        ["Uç payı (m)", 1],
      ],
      [
        ["Ada", 3.4],
        ["Rüzgâr", 4],
        ["Mavi", 3.2],
        ["Duru", 3.8],
      ],
      "Kıçtan bağlama için soldan sağa en planı. İki uçta aynı pay bırakılır. Oklarla sırala. Yalnızca yatay alanı gösterir.",
    ],
    apiary: [
      ["Arılık", "Kovan", "Brüt (kg)", "Toplam dara (kg)"],
      ["Net (kg)", "kg / kovan", "Kavanoz", "Artan (g)"],
      [["Kavanoz (g)", 850]],
      [
        ["Yayla", 10, 103, 5],
        ["Koru", 8, 76, 4],
      ],
      "Her arılık ayrı doldurulur. Tüm kapların toplam darasını gir. Kilogram değerlerini gram hassasiyetinde yaz.",
    ],
    petstay: [
      ["Misafir", "Mama türü", "Gün", "Günlük (g)", "Getirilen (g)"],
      ["Toplam (g)", "Hazırla (g)"],
      [],
      [
        ["Luna", "Kuru A", 4, 80, 100],
        ["Pati", "Kuru B", 3, 220, 0],
        ["Badem", "Kuru A", 2, 60, 200],
      ],
      "Sahibinin belirttiği günlük miktarı gir. Her misafirin kendi maması önce düşülür. Fazla mama diğer misafirlere aktarılmaz.",
    ],
    surveyquota: [
      ["Grup", "Hedef", "Tamamlanan", "Dönüş (%)"],
      ["Eksik", "İlave davet", "Fazla"],
      [],
      [
        ["18–24", 100, 72, 35],
        ["25–34", 150, 154, 40],
        ["35+", 100, 82, 25],
      ],
      "Her gruba tahmini geçerli yanıt oranını gir. Davet tahmini yukarı yuvarlanır. Bir gruptaki fazla yanıt diğerinin açığını kapatmaz.",
    ],
    vending: [
      ["Makine", "Ürün", "Kapasite", "Mevcut", "Yanında"],
      ["Doldur", "Depodan al"],
      [],
      [
        ["Giriş", "Su", 40, 12, 8],
        ["Kat 1", "Su", 30, 5, 0],
        ["Giriş", "Kahve", 24, 18, 6],
      ],
      "Her satır bir ürün gözü. Yanında sütununa o göze ayırdığın adedi gir. Depodan alınacaklar ürün adına göre birleşir.",
    ],
    beads: [
      ["Model", "Hedef (cm)", "Kapama (mm)", "Boncuk (mm)", "Adet"],
      ["Tane / takı", "Son boy (cm)", "Toplam tane"],
      [],
      [
        ["İnci", 18, 15, 8, 5],
        ["Mercan", 42, 12, 6, 2],
      ],
      "Düz dizimde boşluksuz eşit boncuk kullanılır. Kapama uzunluğuna bağlantı halkalarını ekle. Hedef boy aşılmadan sığan en çok boncuk hesaplanır.",
    ],
    pcm: [
      ["Oturum", "Dakika", "Kanal", "Bit"],
      ["Ham (MB)", "Kopyalı (MB)"],
      [
        ["Örnekleme (Hz)", 48000],
        ["Toplam kopya", 2],
      ],
      [
        ["Röportaj", 60, 2, 24],
        ["Canlı grup", 45, 8, 24],
      ],
      "Sıkıştırmasız PCM için kanal başına bit derinliğini gir. Stereo iki kanaldır. Kopya sayısına asıl kayıt dahildir. Başlıklar hariç, 1 MB bir milyon bayttır.",
    ],

    gallery: [
      ["Eser", "En (cm)", "Boy (cm)"],
      ["Sol kenar (cm)", "Merkez (cm)"],
      [
        ["Duvar eni (cm)", 500],
        ["Duvar boyu (cm)", 270],
        ["Yan pay (cm)", 30],
        ["Merkez kotu (cm)", 150],
      ],
      [
        ["Kıyı", 80, 100],
        ["İz", 120, 90],
        ["Avlu", 90, 120],
      ],
      "Çerçeve dahil ölçüleri gir. İlk ve son eserin duvara uzaklığı yan pay kadardır. Aradaki boşluk eşit dağıtılır. Tek eser ortalanır. Yatay konumlar soldan, merkez kotu zeminden ölçülür.",
    ],
    routeplan: [
      ["Durak", "Binen", "İnen"],
      ["Yolcu", "Doluluk (%)", "Aşım"],
      [
        ["Kapasite", 40],
        ["Başlangıç yolcusu", 0],
      ],
      [
        ["Gar", 24, 0],
        ["Merkez", 20, 3],
        ["Kampüs", 7, 16],
        ["Terminal", 0, 32],
      ],
      "Durakları sefer sırasına göre gir. Önce inenler, ardından binenler sayılır. Kapasite aşımı gözlenen yolcu sayısı üzerinden gösterilir.",
    ],
    photospace: [
      ["Çekim / biçim", "Dosya adedi", "MB / dosya"],
      ["GB", "Yedekli GB"],
      [
        ["Kart (GB)", 64],
        ["Ek kopya", 1],
      ],
      [
        ["RAW", 1200, 42],
        ["JPEG", 1200, 6],
        ["Video", 12, 1500],
      ],
      "1 GB = 1000 MB. Kart sayısı yalnızca ilk çekim içindir. Kartların kullanılabilir kapasitesini gir. Büyük dosyalar önce yerleştirilir. Dosyalar bölünmeden kartlara yerleştirilir. Ortalama boyutlara dayalı tahmindir. En fazla 50.000 dosya.",
    ],
    edition: [
      ["Eser", "İç sayfa", "Forma (sayfa)", "Tiraj"],
      ["Forma / kitap", "Ek sayfa", "Toplam forma"],
      [],
      [
        ["Öyküler", 178, 16, 500],
        ["Deneme", 96, 8, 300],
      ],
      "Kapak hariç sayfa sayısını gir. Her eser tek tip tam formalara yuvarlanır. Ek sayfa kitap başınadır. Farklı boyda formalar birlikte kullanılmaz.",
    ],
    network: [
      ["Aktarım", "Boyut (GB)", "Hız (Mbps)"],
      ["Etkin Mbps", "Süre (sa:dk:sn)"],
      [["Verim (%)", 80]],
      [
        ["Günlük yedek", 9, 100],
        ["Video arşivi", 45, 200],
      ],
      "1 GB = 8000 megabit. Her aktarım tam saniyeye yukarı yuvarlanır ve sırayla yapılır. Hızların sabit kaldığı varsayılır. Verim oranını bağlantına göre ayarla.",
    ],
    garage: [
      ["Araç kodu", "Giriş", "Çıkış"],
      ["Dakika", "Dilim", "Tutar (₺)"],
      [
        ["Ücretsiz dakika", 15],
        ["Dilim (dk)", 30],
        ["Dilim tutarı (₺)", 20],
      ],
      [
        ["A01", "09:00", "09:15"],
        ["A02", "10:00", "11:16"],
        ["A03", "23:45", "00:30"],
      ],
      "Ücretsiz süre düşüldükten sonra başlayan her dilim ücretlendirilir. Daha erken çıkış ertesi güne aittir. Aynı saat sıfır dakika sayılır. Örnek tutarı kendi tarifenle değiştir.",
    ],
    volunteer: [
      ["Gönüllü kodu", "Etkinlik", "Saat", "Dakika"],
      ["Katkı (dk)"],
      [["Hedef (saat)", 40]],
      [
        ["G01", "Kütüphane", 3, 30],
        ["G02", "Saha", 4, 0],
        ["G01", "Saha", 2, 15],
      ],
      "Her satır bir katkı kaydıdır. Aynı kodun tüm etkinlikleri birlikte toplanır. Farklı gönüllüler için farklı kod kullan.",
    ],
    theatre: [
      ["Blok", "Koltuk", "Satılan", "Davetli", "Kapalı"],
      ["Satılabilir", "Doluluk (%)"],
      [],
      [
        ["Parter", 120, 84, 10, 5],
        ["Balkon", 80, 56, 4, 0],
        ["Loca", 20, 12, 3, 2],
      ],
      "Davetli koltuklarını satılanlara ekleme. Doluluk satılan ve davetli toplamının kullanıma açık koltuklara oranıdır. Kapalı yerler hesap dışıdır.",
    ],

    seating: [
      ["Grup adı", "Kişi"],
      ["Masa"],
      [["Masa kapasitesi", 8]],
      [
        ["Aile A", 5],
        ["Aile B", 4],
        ["Arkadaşlar", 3],
        ["Ekip", 4],
        ["Konuklar", 2],
      ],
      "Büyük gruplar önce yerleştirilir. Gruplar bölünmez. Tüm masalar aynı kapasitede kabul edilir. Öneri en az masa sayısını garanti etmez.",
    ],
    hire: [
      ["Kayıt", "Adet", "Başlangıç", "İade"],
      ["Gün", "Durum"],
      [["Toplam stok", 10]],
      [
        ["İş A", 6, date(0), date(3)],
        ["İş B", 5, date(1), date(4)],
        ["İş C", 3, date(3), date(6)],
      ],
      "Her proje tek ekipman türü içindir. İade günü tekrar kiralanabilir. Aynı tarih aralığında tüm talepler birlikte değerlendirilir.",
    ],
    bouquet: [
      ["Çiçek", "Dal / buket", "Stok (dal)"],
      ["Gereken", "Eksik", "Fazla"],
      [["Sipariş (buket)", 12]],
      [
        ["Gül", 5, 48],
        ["Papatya", 3, 40],
        ["Okaliptüs", 2, 22],
      ],
      "Her çeşit için tek satır kullan. Hazırlanabilecek buket sayısını ilk tükenecek çiçek belirler.",
    ],
    laundry: [
      ["Parti", "Ağırlık (kg)", "Program (dk)"],
      ["Tur", "Son bitiş"],
      [
        ["Makine adedi", 2],
        ["Kapasite (kg)", 10],
        ["Başlama", "08:00", "time"],
      ],
      [
        ["Havlu", 25, 45],
        ["Çarşaf", 18, 60],
        ["Önlük", 8, 30],
      ],
      "Aynı kapasiteli makineler varsayılır. Partiler sırayla, ilk boşalan makineye atanır. Partiler birbirine karıştırılmaz. Yükleme ve boşaltma süresini programa ekle. En çok 250 tur.",
    ],
    calls: [
      ["Dönem", "Gelen", "Yanıtlanan", "Ort. işlem (sn)"],
      ["Yanıtsız", "Yanıt (%)", "İş (sa.)"],
      [],
      [
        ["09–10", 120, 108, 180],
        ["10–11", 160, 120, 210],
        ["11–12", 100, 92, 150],
      ],
      "Ortalama işlem süresi yanıtlanan çağrılar içindir. Genel yanıt oranı toplamlar üzerinden hesaplanır. Bekleme süresi bu hesaba dahil değildir.",
    ],
    sprint: [
      ["Görev", "Sorumlu", "Kalan (sa.)"],
      ["Kişi yükü (%)"],
      [
        ["İş günü", 5],
        ["Net saat / gün", 6],
      ],
      [
        ["Arayüz", "Deniz", 18],
        ["Testler", "Deniz", 16],
        ["Veri aktarımı", "Ece", 22],
      ],
      "Kişi kapasitesi iş günü ile günlük net saat çarpımıdır. Aynı adı taşıyan satırlar tek kişide toplanır. Yük yüzdesi o kişinin tüm görevlerini içerir.",
    ],
    meter: [
      ["Sayaç", "İlk (m³)", "Son (m³)", "Önceki L/gün"],
      ["Tüketim (m³)", "L/gün", "Fark (%)"],
      [["Dönem (gün)", 30]],
      [
        ["Bina A", 140, 155, 400],
        ["Bina B", 95, 104, 300],
        ["Bahçe", 80, 86, 250],
      ],
      "İlk ve son endeks aynı sayacın değerleri olmalı. Önceki günlük ortalama sıfırsa yüzde değişimi gösterilmez. Sayaç sıfırlanması hesaba katılmaz.",
    ],
    clay: [
      ["Parça", "Son en (cm)", "Son boy (cm)", "Küçülme (%)"],
      ["İlk en (cm)", "İlk boy (cm)"],
      [],
      [
        ["Karo", 15, 15, 10],
        ["Pano", 22, 33, 12],
      ],
      "Ölçülmüş toplam doğrusal küçülme yüzdesini gir. Her iki eksende aynı oranın geçerli olduğu varsayılır. Örnek oranlar malzemene özel değildir.",
    ],

    league: [
      ["Ev sahibi", "Deplasman", "Ev gol", "Dep. gol"],
      ["Sonuç"],
      [],
      [
        ["Mavi", "Yeşil", 2, 1],
        ["Beyaz", "Mavi", 1, 1],
        ["Yeşil", "Beyaz", 3, 0],
      ],
      "Yalnızca oynanmış maçları gir. Galibiyet 3, beraberlik 1 puan. Eşitlikte sırasıyla averaj, atılan gol ve takım adı kullanılır.",
    ],
    timber: [
      ["Parça", "Boy (mm)", "Adet"],
      ["Net mm"],
      [
        ["Stok boyu (mm)", 3000],
        ["Kesim payı (mm)", 3],
      ],
      [
        ["Raf", 1150, 2],
        ["Dikme", 850, 2],
        ["Kayıt", 400, 2],
      ],
      "Tek tip çıta için uzun parçalar önce yerleştirilir. Her parça için bir kesim payı ayrılır. Bu bir yerleşim önerisidir. En az çıta sayısını garanti etmez. En çok 500 parça.",
    ],
    books: [
      ["Kitap / kod", "Üye kodu", "Ödünç tarihi", "Durum"],
      ["İade günü", "Takip"],
      [
        ["Kontrol tarihi", date(0), "date"],
        ["Süre (gün)", 14],
      ],
      [
        ["K-004", "U-08", date(-17), "Ödünçte"],
        ["K-037", "U-12", date(-14), "Ödünçte"],
        ["K-218", "U-13", date(-20), "İade edildi"],
      ],
      "İade günü ödünç tarihine takvim günü eklenerek bulunur. Aynı kitap kodunu iki kişiye aynı anda veremezsin. Kişisel bilgi yerine üye kodu kullan.",
    ],
    estate: [
      ["İlan", "Net m²", "Brüt m²", "Fiyat (₺)"],
      ["₺ / net m²", "Net oran (%)", "Ölçüt"],
      [
        ["Bütçe (₺)", 3500000],
        ["En az net m²", 80],
      ],
      [
        ["Daire A", 90, 110, 3150000],
        ["Daire B", 78, 96, 2900000],
        ["Daire C", 105, 127, 3650000],
      ],
      "Fiyat ve alanı yalnızca girdiğin ölçütlerle karşılaştırır. Uygun ilanlar net metrekare başına fiyata göre sıralanır.",
    ],
    translate: [
      ["Proje", "Toplam kelime", "Tamamlanan", "Teslim"],
      ["Kalan", "İlerleme (%)", "Plan"],
      [
        ["Başlangıç", date(0), "date"],
        ["Kelimeler / gün", 1800],
      ],
      [
        ["Katalog", 5400, 2200, date(1)],
        ["Sunum", 2300, 1000, date(2)],
        ["Kılavuz", 7200, 1600, date(3)],
      ],
      "Kalan işler teslim tarihine göre sıralanır. Günlük kapasite tüm projeler için ortaktır. Başlangıç ve teslim günü dahil, hafta sonları da çalışıldığı varsayılır.",
    ],
    energy: [
      ["Cihaz", "Watt", "Adet", "Saat / gün", "Gün"],
      ["kWh", "Tutar (₺)"],
      [["Birim fiyat (₺ / kWh)", 3]],
      [
        ["Aydınlatma", 12, 15, 8, 25],
        ["Bilgisayar", 120, 4, 7, 22],
      ],
      "Örnek birim fiyatı kendi değerinle değiştir. Sabit güç ve sabit birim fiyat üzerinden tahmindir. Kademeler ve ek bedeller dahil değildir.",
    ],
    clean: [
      ["Bölüm", "Alan (m²)", "m² / saat", "Kez / hafta"],
      ["Saat / tur", "Saat / hafta"],
      [["Kişi başı saat / hafta", 35]],
      [
        ["Ofis", 800, 160, 5],
        ["Giriş", 300, 100, 7],
        ["Depo", 480, 120, 1],
      ],
      "Hızı bir kişi için gir. Haftalık süreler toplanır ve gereken kişi sayısı yukarı yuvarlanır. Yol, hazırlık ve molalar kapasiteden ayrıca düşülmelidir.",
    ],
    waste: [
      ["Atık türü", "Toplanan kg", "Ayrılan kg"],
      ["Kalan kg", "Ayrılan (%)"],
      [],
      [
        ["Kağıt", 120, 108],
        ["Plastik", 70, 40],
        ["Cam", 50, 44],
      ],
      "Ayrılan miktar, geri dönüşüm için ayrıştırılan atığı ifade eder. Genel oran toplam kilogramlar üzerinden hesaplanır.",
    ],

    salon: [
      ["Çalışan", "Müşteri / Kod", "Başlama", "İşlem (dk)", "Ara (dk)"],
      ["Bitiş", "Uygunluk"],
      [["Tarih", date(0), "date"]],
      [
        ["Ada", "A01", "09:00", 45, 10],
        ["Ada", "A02", "09:50", 30, 0],
        ["Can", "B01", "10:00", 50, 5],
      ],
      "Bitiş saati hizmetin sonudur. Çakışma kontrolü işlemden sonraki arayı da içerir. Tek gün için plan yap.",
    ],
    press: [
      ["İş", "En (mm)", "Boy (mm)", "Adet"],
      ["Yerleşim", "Adet / tabaka", "Tabaka"],
      [
        ["Tabaka eni (mm)", 320],
        ["Boy (mm)", 450],
        ["Kenar (mm)", 10],
        ["Ara (mm)", 2],
      ],
      [
        ["Etiket", 60, 40, 500],
        ["Kart", 85, 55, 200],
      ],
      "Kesim payı dahil ürün ölçüsünü gir. Her kenardan belirtilen boşluk düşülür. Tek yönlü iki ızgara karşılaştırılır. Farklı işler ayrı tabakalarda basılır.",
    ],
    workshop: [
      ["İş kodu", "İşlem", "Teslim günü", "Aşama"],
      ["Takvim"],
      [["Kontrol tarihi", date(0), "date"]],
      [
        ["SR-21", "Ekran değişimi", date(-1), "Parça bekliyor"],
        ["SR-22", "Kontrol", date(0), "İşlemde"],
        ["SR-23", "Teslim", date(1), "Tamamlandı"],
      ],
      "Takvim günü esas alınır. Tamamlanan kayıtlar gecikme hesabına katılmaz.",
    ],
    fabric: [
      ["Model / beden", "Adet", "Metre / adet", "Fire (%)"],
      ["Net (m)", "Fireli (m)"],
      [["Top uzunluğu (m)", 50]],
      [
        ["Önlük S", 24, 1.4, 8],
        ["Önlük M", 16, 1.6, 10],
      ],
      "Aynı kumaştan üretilen modelleri birlikte gir. Tüm artıkların kullanılabildiği varsayılır. Sonuç, kesim öncesi tahmini ihtiyaçtır.",
    ],
    quality: [
      ["Parti", "Kontrol", "Kusurlu"],
      ["Sağlam", "Kusur (%)", "Durum"],
      [["Hedef üst sınırı (%)", 2]],
      [
        ["P-01", 200, 4],
        ["P-02", 100, 5],
      ],
      "Birden fazla kusuru olan ürünü bir kez say. Genel oran, tüm kusurlu ürünlerin kontrol edilen toplam adede bölünmesiyle hesaplanır.",
    ],
    fleet: [
      ["Araç", "Mesafe (km)", "Yakıt (L)", "Tutar (₺)"],
      ["L / 100 km", "₺ / km"],
      [],
      [
        ["Araç 1", 500, 35, 1400],
        ["Araç 2", 300, 24, 960],
      ],
      "Aynı dönemin mesafe, tüketilen yakıt ve tutarını gir. Filo ortalaması toplam mesafeye göre ağırlıklandırılır.",
    ],
    ads: [
      ["Kampanya", "Gösterim", "Tıklama", "Sonuç", "Harcama (₺)"],
      ["Tıklama (%)", "₺ / sonuç"],
      [],
      [
        ["Arama", 10000, 450, 30, 1200],
        ["Sosyal", 6000, 180, 8, 480],
      ],
      "Aynı hedefi ölçen kampanyaları karşılaştır. Sonuç bir satış veya başvuru olabilir. Sonuç yoksa birim maliyet gösterilmez.",
    ],
    show: [
      ["Bölüm", "Süre (dk)", "Geçiş (dk)"],
      ["Başlangıç", "Bitiş"],
      [["Başlama", "09:30", "time"]],
      [
        ["Açılış", 10, 5],
        ["Söyleşi", 35, 10],
        ["Kapanış", 10, 0],
      ],
      "Satırlar yukarıdan aşağıya oynatılır. Bitiş saatine geçiş dahil değildir. Toplam süre son geçiş dahil hesaplanır.",
    ],
    stock: [
      ["Ürün", "Mevcut", "Alt sınır", "Hedef"],
      ["Durum", "Sipariş"],
      [],
      [
        ["Defter", 7, 10, 30],
        ["Kalem", 60, 25, 90],
        ["Dosya", 0, 5, 20],
      ],
      "Mevcut miktar alt sınıra eşit veya altındaysa hedefe tamamlanır. Adetleri tam sayı gir.",
    ],
    shift: [
      ["Çalışan", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"],
      ["Saat"],
      [
        ["Pazartesi", date(-weekday), "date"],
        ["Sabah (sa.)", 8],
        ["Akşam (sa.)", 8],
        ["Gece (sa.)", 8],
      ],
      [
        ["Deniz", "Sabah", "Sabah", "Sabah", "Akşam", "Akşam", "İzin", "İzin"],
        ["Ece", "Akşam", "Akşam", "İzin", "İzin", "Sabah", "Sabah", "Sabah"],
      ],
      "Gün başına bir vardiya seç. Vardiya sürelerini net çalışma saati olarak gir.",
    ],
    floor: [
      ["Alan", "En (m)", "Boy (m)", "Adet"],
      ["Net m²", "Fireli m²"],
      [
        ["Fire (%)", 10],
        ["Paket (m²)", 2.4],
      ],
      [
        ["Salon", 4, 5, 1],
        ["Koridor", 1.5, 4, 1],
      ],
      "Aynı kaplama için alanlar toplanır. Paket sayısı toplam üzerinden yukarı yuvarlanır.",
    ],
    classroom: [
      ["Öğrenci", "Durum", "Not"],
      [],
      [["Ders tarihi", date(0), "date"]],
      [
        ["Öğrenci 1", "Var", ""],
        ["Öğrenci 2", "Yok", ""],
        ["Öğrenci 3", "Geç", "10 dk"],
      ],
      "Geç gelenler katılanlara dahildir. İzinliler ayrı sayılır. Kişisel bilgileri paylaşmadan önce çıktıyı kontrol et.",
    ],
    recipe: [
      ["Malzeme", "Miktar", "Birim"],
      ["Yeni miktar"],
      [
        ["Tarif (kişi)", 4],
        ["Hedef (kişi)", 20],
      ],
      [
        ["Pirinç", 300, "g"],
        ["Su", 600, "ml"],
        ["Yağ", 2, "kaşık"],
      ],
      "Miktarlar aynı birimde, kişi sayısıyla orantılı hesaplanır. Adetle alınan malzemeleri kontrol et.",
    ],
    cargo: [
      ["Koli", "En (cm)", "Boy (cm)", "Yük. (cm)", "Kg / koli", "Adet"],
      ["Desi / koli", "Esas toplam"],
      [["Hacim böleni", 3000]],
      [
        ["Küçük", 30, 20, 15, 1, 2],
        ["Büyük", 40, 30, 30, 14, 1],
      ],
      "Hacim bölenini taşıyıcıya göre gir. Karşılaştırmada her kolinin desisi ile ağırlığından büyük olan kullanılır. Taşıyıcıya özel yuvarlama ve fiyatlandırma uygulanmaz.",
    ],
    garden: [
      ["Parsel", "En (m)", "Boy (m)", "Sıra arası (cm)", "Bitki arası (cm)"],
      ["Sıra", "Fide"],
      [],
      [
        ["Bahçe", 6, 10, 75, 40],
        ["Sera", 4, 8, 50, 25],
      ],
      "Sıralar boy yönündedir. Her aralığa bir bitki düşer. Yürüyüş yollarını ve kenar boşluklarını düşerek net ölçüleri gir.",
    ],
    stay: [
      ["Oda", "Kayıt adı", "Giriş", "Çıkış"],
      ["Gece", "Durum"],
      [["Kontrol tarihi", date(0), "date"]],
      [
        ["101", "Grup A", date(-1), date(1)],
        ["101", "Grup B", date(1), date(4)],
        ["102", "Grup C", date(0), date(2)],
      ],
      "Aynı odadaki tarih çakışmaları işaretlenir. Çıkış günü yeni giriş yapılabilir. Gece toplamı tüm kayıtları içerir.",
    ],
  };
  let [cols, extra, params, sample, help] = conf[id],
    title = sectorTools.find((t) => t[0] === id)[3],
    rows = sample.map((r) => r.map(String)),
    data = null,
    example = true;
  const choices = (j) =>
    id === "books" && j === 3
      ? ["Ödünçte", "İade edildi"]
      : id === "workshop" && j === 3
        ? statuses
        : id === "shift" && j
          ? shifts
          : id === "classroom" && j === 1
            ? attendance
            : null;
  const isDate = (j) =>
    (id === "hire" && j >= 2) ||
    (id === "translate" && j === 3) ||
    (id === "books" && j === 2) ||
    (id === "stay" && j >= 2) ||
    (id === "workshop" && j === 2);
  const template = () =>
    cols.map(
      (_, i) =>
        choices(i)?.[0] ??
        (isDate(i)
          ? date(i - 2)
          : id === "garage" && i > 0
            ? i === 1
              ? "09:00"
              : "10:00"
            : id === "salon" && i === 2
              ? "09:00"
              : (["show", "gallery", "routeplan"].includes(id) && i === 2) ||
                  (id === "salon" && i === 4)
                ? "0"
                : ""),
    );
  const numeric = (v, label, min = 0, max = 1e8, int = false) => {
    let s = String(v).trim().replace(",", "."),
      n = Number(s);
    if (
      !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s) ||
      n < min ||
      n > max ||
      (int && !Number.isInteger(n))
    )
      fail(
        label +
          " için " +
          fmt(min) +
          " ile " +
          fmt(max) +
          " arasında " +
          (int ? "tam sayı" : "sayı") +
          " gir.",
      );
    return n;
  };
  const minutes = (s) => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s))
      fail("Saatleri 09:30 biçiminde gir.");
    return +s.slice(0, 2) * 60 + Number(s.slice(3));
  };
  const clock = (m) =>
    String(Math.floor(m / 60) % 24).padStart(2, "0") +
    ":" +
    String(m % 60).padStart(2, "0") +
    (m >= 1440 ? " (+" + Math.floor(m / 1440) + " gün)" : "");
  const day = (s) => {
    let time = Date.parse(s + "T00:00:00Z");
    if (
      !/^\d{4}-\d\d-\d\d$/.test(s) ||
      !Number.isFinite(time) ||
      new Date(time).toISOString().slice(0, 10) !== s
    )
      fail("Geçerli bir tarih gir.");
    return time / 86400000;
  };
  const plain = (v) => String(v ?? "").trim();
  body(`<div class="ledger"><div class="meta"><small id="example"></small><div class="row"><button class="line" id="blank">Boş başla</button><button class="line" id="demo">Örnek yükle</button><button class="line" id="openProject">Proje aç</button><input type="file" id="loadProject" hidden accept=".json"></div></div>
${fields(input("job", "Çalışma adı", title), ...params.map(([k, v, t], i) => input("param" + i, k, v, t || "text")))}
<div id="summary" class="stats"></div>
<small class="scrollNote">Diğer sütunlar için tabloyu yana kaydır.</small><div class="sheetbox"><table><thead><tr>${[...cols, ...extra, ""].map((x) => "<th>" + esc(x) + "</th>").join("")}</tr></thead><tbody id="records"></tbody></table></div>
<div id="coverage"></div><div class="meta"><button class="line" id="addRow">+ Satır ekle</button><small id="rowCount"></small></div><div id="invalid" role="alert"></div>
<details id="pastePanel"><summary>Excel’den veya listeden ekle</summary><div class="stack"><small>Başlıksız satırları tablo sırasıyla yapıştır. Yalnızca ilk sütunu da ekleyebilirsin. Sekme veya noktalı virgül kullan.</small>${area("payload", "Satırlar", sample[0].join(";"))}<div class="row"><button class="line" id="append">Listeye ekle</button><button class="line" id="replaceRows">Tabloyu değiştir</button></div></div></details>
<small id="hint">${help}</small>
<div class="meta"><button id="saveProject" class="line">${icon("download")}Projeyi kaydet</button>${action("PDF ve CSV hazırla")}</div>
<small>Kapatınca veriler silinir. Devam etmek için projeyi cihazına kaydet.</small></div>`);
  function draw() {
    $("records").innerHTML = rows
      .map(
        (r, i) =>
          "<tr>" +
          r
            .map((v, j) => {
              let options = choices(j),
                attr = `aria-label="${esc(cols[j])} ${i + 1}" data-row="${i}" data-col="${j}"`;
              return (
                "<td>" +
                (options
                  ? `<select ${attr}>${options.map((x) => "<option " + (x === v ? "selected" : "") + ">" + x + "</option>").join("")}</select>`
                  : `<input ${attr} type="${isDate(j) ? "date" : (id === "garage" && j > 0) || (id === "salon" && j === 2) ? "time" : "text"}" maxlength="120" value="${esc(v)}">`) +
                "</td>"
              );
            })
            .join("") +
          extra
            .map((_, j) => `<td class="sumcell" id="cell${i}-${j}"></td>`)
            .join("") +
          `<td style="white-space:nowrap">${["show", "gallery", "routeplan", "printqueue", "marina"].includes(id) && i ? '<button data-earlier="' + i + '" aria-label="Önceki sıraya taşı">' + icon("chevron-up") + "</button>" : ""}${["show", "gallery", "routeplan", "printqueue", "marina"].includes(id) && i + 1 < rows.length ? '<button data-later="' + i + '" aria-label="Sonraki sıraya taşı">' + icon("chevron-down") + "</button>" : ""}<button data-delete="${i}" aria-label="${i + 1}. satırı kaldır">${icon("x")}</button></td></tr>`,
      )
      .join("");
    update();
  }
  function update() {
    data = null;
    clear();
    $("coverage").textContent = "";
    $("invalid").textContent = "";
    $("summary").innerHTML = "";
    $("example").textContent = example
      ? "Örnek veriler · Başlamak için değerleri değiştir veya boş başla."
      : "Düzenlenebilir çalışma";
    $("rowCount").textContent = rows.length + " / 200 satır";
    document.querySelectorAll(".sumcell").forEach((e) => {
      e.textContent = "—";
      e.classList.remove("alert");
    });
    try {
      let p = params.map((a, i) =>
        a[2] === "time"
          ? minutes(val("param" + i))
          : a[2]
            ? day(val("param" + i))
            : numeric(
                val("param" + i),
                a[0],
                (id === "marina" && i > 0) ||
                  (id === "gallery" && i === 2) ||
                  (id === "garage" && i === 0) ||
                  (["routeplan", "photospace"].includes(id) && i === 1) ||
                  (id === "timber" && i === 1) ||
                  id === "quality" ||
                  (id === "press" && i >= 2) ||
                  id === "shift" ||
                  (id === "floor" && !i)
                  ? 0
                  : 0.000001,
                id === "printqueue"
                  ? 32
                  : id === "network"
                    ? 100
                    : id === "photospace" && i === 1
                      ? 100
                      : id === "garage" && i < 2
                        ? 1440
                        : id === "laundry" && i === 0
                          ? 50
                          : id === "sprint" && i === 1
                            ? 24
                            : id === "shift"
                              ? 24
                              : id === "books"
                                ? 36500
                                : id === "estate" && i === 0
                                  ? 1e12
                                  : 1e7,
                [
                  "recipe",
                  "books",
                  "translate",
                  "timber",
                  "seating",
                  "hire",
                  "bouquet",
                  "meter",
                  "printqueue",
                  "pcm",
                  "apiary",
                ].includes(id) ||
                  id === "routeplan" ||
                  (id === "photospace" && i === 1) ||
                  (id === "garage" && i < 2) ||
                  (["sprint", "laundry"].includes(id) && i === 0),
              ),
      );
      if (id === "shift" && new Date(p[0] * 86400000).getUTCDay() !== 1)
        fail("Hafta başlangıcı için pazartesi seç.");
      let stats = [],
        out = [],
        sum = 0,
        count = 0,
        aux = 0,
        bad = new Set();
      if (!rows.length) fail("Bir satır ekle.");
      let timeline = [],
        seats = [],
        batches = [],
        members = new Map(),
        demand = [],
        byTime = new Map(),
        varieties = new Set(),
        possible = Infinity,
        chartTitle = "",
        notice = "",
        warn = false;
      let displays = [],
        seatTotal = 0,
        opening = 0,
        stopCount = 0,
        guestCount = 0,
        spacing = 0,
        cardCount = 0,
        sourceMB = 0;
      const duration = (t) =>
        [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]
          .map((n) => String(n).padStart(2, "0"))
          .join(":");
      if (id === "routeplan") {
        if (p[1] > p[0]) fail("Başlangıç yolcusu kapasiteyi aşamaz.");
        opening = p[1];
        sum = opening;
      }
      if (id === "gallery" && p[2] * 2 >= p[0]) fail("Yan payları azalt.");
      let machines = id === "printqueue" ? Array(p[0]).fill(0) : [],
        groups = new Map();
      function collect(label, a, b) {
        if (!plain(label)) fail("Ürün veya mama türünü gir.");
        let k = key(label),
          v = groups.get(k) || [plain(label), 0, 0];
        v[1] += a;
        v[2] += b;
        groups.set(k, v);
      }
      let derived = null,
        teams = new Map(),
        pieces = [],
        loans = new Set(),
        plans = [],
        bars = [],
        boxes = [],
        eligible = [];
      const key = (s) => plain(s).replace(/\s+/g, " ").toLocaleLowerCase("tr");
      function team(name) {
        let k = key(name);
        if (!k) fail("Her iki takım adını da gir.");
        if (!teams.has(k))
          teams.set(k, {
            name: plain(name),
            w: 0,
            d: 0,
            l: 0,
            gf: 0,
            ga: 0,
            pts: 0,
          });
        return teams.get(k);
      }
      function iso(d) {
        let v = new Date(d * 86400000);
        if (!Number.isFinite(v.getTime()) || v.getUTCFullYear() > 9999)
          fail("Tarih aralığı çok uzun.");
        return v.toISOString().slice(0, 10);
      }
      const labelDate = (d) => iso(d).split("-").reverse().join(".");
      if (id === "timber" && p[0] < 1) fail("Geçerli bir stok boyu gir.");
      if (id === "timber" && p[1] >= p[0])
        fail("Kesim payı stok boyundan küçük olmalı.");

      if (id === "stay")
        for (let i = 0; i < rows.length; i++)
          for (let j = 0; j < i; j++) {
            let a = rows[i],
              b = rows[j];
            if (
              norm(plain(a[0])) === norm(plain(b[0])) &&
              a[2] < b[3] &&
              b[2] < a[3]
            ) {
              bad.add(i);
              bad.add(j);
            }
          }
      let layouts = [],
        problems = [];
      if (id === "quality" && p[0] > 100) fail("Hedef yüzde 100’ü geçemez.");
      if (id === "press" && (p[0] <= 2 * p[2] || p[1] <= 2 * p[2]))
        fail("Kenar boşlukları tabakadan büyük.");
      if (id === "salon") {
        let slots = rows.map((r, i) => {
          let start = minutes(r[2]),
            end =
              start +
              numeric(r[3], "İşlem süresi", 1, 1440, true) +
              numeric(r[4], "Ara", 0, 1440, true);
          if (end > 1440) fail(i + 1 + ". randevu ara dahil günü aşıyor.");
          return { who: r[0].trim().toLocaleLowerCase("tr"), start, end };
        });
        slots.forEach((s, i) => {
          for (let j = 0; j < i; j++) {
            let b = slots[j];
            if (s.who === b.who && s.start < b.end && s.end > b.start) {
              bad.add(i);
              bad.add(j);
            }
          }
        });
      }
      rows.forEach((r, i) => {
        try {
          if (!plain(r[0]))
            fail(
              i +
                1 +
                ". satırda " +
                cols[0].toLocaleLowerCase("tr") +
                " alanını doldur.",
            );
          let n = (j, min = 0, int = false) =>
              numeric(r[j], i + 1 + ". satır · " + cols[j], min, 1e7, int),
            values = [],
            flag = false;
          switch (id) {
            case "printqueue": {
              let t = n(1, 1, true),
                g = n(2),
                start = Math.min(...machines),
                j = machines.indexOf(start);
              machines[j] += t;
              sum = Math.max(sum, machines[j]);
              count += g;
              aux += t;
              values = [j + 1, start, start + t];
              displays.push({ name: r[0], start, t, j });
              break;
            }
            case "marina": {
              let w = n(1, 0.01),
                x = p[2] + sum + (i ? p[1] : 0);
              sum = x + w - p[2];
              count = sum + 2 * p[2];
              aux = p[0] - count;
              values = [x, x + w];
              flag = aux < -1e-9;
              displays.push({ name: r[0], start: x, t: w, j: 0 });
              break;
            }
            case "apiary": {
              let h = n(1, 1, true),
                gross = n(2) * 1000,
                tare = n(3) * 1000;
              if ([gross, tare].some((x) => Math.abs(x - Math.round(x)) > 1e-5))
                fail("Gram hassasiyeti için en fazla üç ondalık basamak gir.");
              let g = Math.round(gross) - Math.round(tare);
              if (g < 0) fail("Dara brüt ağırlığı aşamaz.");
              values = [g / 1000, g / 1000 / h, Math.floor(g / p[0]), g % p[0]];
              sum += g / 1000;
              count += values[2];
              aux += values[3];
              bars.push([r[0], values[1]]);
              chartTitle = "Kovan başına bal (kg)";
              break;
            }
            case "petstay": {
              let g = n(2, 1, true) * n(3, 1, true),
                need = Math.max(0, g - n(4, 0, true));
              collect(r[1], g, need);
              sum += g;
              count += need;
              values = [g, need];
              break;
            }
            case "surveyquota": {
              let goal = n(1, 1, true),
                done = n(2, 0, true),
                rate = n(3, 0.001);
              if (rate > 100) fail("Dönüş oranı 100’ü aşamaz.");
              let left = Math.max(0, goal - done),
                inv = Math.ceil(Number(((left * 100) / rate).toPrecision(14)));
              values = [left, inv, Math.max(0, done - goal)];
              sum += goal;
              count += left;
              aux += inv;
              bars.push([r[0], left]);
              chartTitle = "Eksik görüşmeler";
              break;
            }
            case "vending": {
              let need = n(2, 1, true) - n(3, 0, true),
                pick = Math.max(0, need - n(4, 0, true));
              if (need < 0) fail("Mevcut ürün kapasiteyi aşamaz.");
              collect(r[1], need, pick);
              values = [need, pick];
              sum += need;
              count += pick;
              break;
            }
            case "beads": {
              let size = n(1, 0.01) * 10,
                lock = n(2),
                width = n(3, 0.01),
                qty = n(4, 1, true);
              let beads = Math.floor(
                Number(((size - lock) / width).toPrecision(14)),
              );
              if (beads < 1)
                fail("Kapamadan sonra bir boncuk için yer kalmalı.");
              values = [beads, (beads * width + lock) / 10, beads * qty];
              sum += qty;
              count += values[2];
              bars.push([r[0], values[2]]);
              chartTitle = "Model başına boncuk";
              break;
            }
            case "pcm": {
              let mins = n(1, 0.001),
                ch = n(2, 1, true),
                bits = n(3, 1, true);
              if (![8, 16, 24, 32, 64].includes(bits))
                fail("Bit derinliği 8, 16, 24, 32 veya 64 olmalı.");
              let mb = (mins * 60 * ch * bits * p[0]) / 8e6;
              values = [mb, mb * p[1]];
              sum += mins;
              count += mb;
              aux += values[1];
              bars.push([r[0], mb]);
              chartTitle = "Ham kayıt (MB)";
              break;
            }
            case "gallery": {
              let w = n(1, 0.01),
                h = n(2, 0.01);
              if (h / 2 > p[3] || p[3] + h / 2 > p[1])
                fail(i + 1 + ". eser seçilen merkez kotunda duvara sığmıyor.");
              sum += w;
              displays.push({ w, h, name: r[0] });
              values = ["", ""];
              break;
            }
            case "routeplan": {
              let enter = n(1, 0, true),
                leave = n(2, 0, true);
              if (leave > opening)
                fail(i + 1 + ". durakta araçta bulunandan fazla yolcu inemez.");
              opening += enter - leave;
              sum = Math.max(sum, opening);
              count += enter;
              aux += Number(opening > p[0]);
              flag = opening > p[0];
              values = [
                opening,
                (opening * 100) / p[0],
                Math.max(0, opening - p[0]),
              ];
              displays.push({ name: r[0], load: opening });
              break;
            }
            case "photospace": {
              let qty = n(1, 1, true),
                mb = n(2, 0.001);
              if (mb > p[0] * 1000)
                fail("Tek bir dosya kart kapasitesini aşıyor.");
              if (count + qty > 50000)
                fail("En fazla 50.000 dosya planlanabilir.");
              count += qty;
              sourceMB += qty * mb;
              displays.push({ qty, mb });
              values = [(qty * mb) / 1000, (qty * mb * (1 + p[1])) / 1000];
              bars.push([r[0], values[0]]);
              chartTitle = "Kaynak boyutu (GB)";
              break;
            }
            case "edition": {
              let page = n(1, 1, true),
                fold = n(2, 4, true),
                copies = n(3, 1, true);
              if (fold % 4 !== 0)
                fail("Bir formadaki sayfa sayısı 4’ün katı olmalı.");
              let units = Math.ceil(page / fold),
                extra = units * fold - page;
              sum += copies;
              count += extra * copies;
              aux += units * copies;
              values = [units, extra, units * copies];
              bars.push([r[0], extra]);
              chartTitle = "Kitap başına ek sayfa";
              break;
            }
            case "network": {
              let gb = n(1, 0.000001),
                speed = (n(2, 0.000001) * p[0]) / 100,
                t = Math.ceil(Number(((gb * 8000) / speed).toPrecision(14)));
              if (!Number.isSafeInteger(t) || t > 1e10)
                fail("Boyut ve bağlantı hızını kontrol et.");
              sum += gb;
              count += t;
              values = [speed, duration(t)];
              bars.push([r[0], t]);
              chartTitle = "Aktarım süresi (sn)";
              break;
            }
            case "garage": {
              let a = minutes(r[1]),
                b = minutes(r[2]),
                t = (b - a + 1440) % 1440,
                units = Math.ceil(Math.max(t - p[0], 0) / p[1]);
              let price = Math.round(p[2] * 100);
              if (Math.abs(p[2] * 100 - price) > 0.00001)
                fail("Dilim tutarını en fazla iki ondalık basamakla gir.");
              sum += t;
              count += units * price;
              aux += Number(!units);
              values = [t, units, (units * price) / 100];
              bars.push([r[0], t]);
              chartTitle = "Park süresi (dk)";
              break;
            }
            case "volunteer": {
              if (!plain(r[1])) fail("Etkinlik adı gir.");
              let h = n(2, 0, true),
                m = n(3, 0, true);
              if (m > 59 || h * 60 + m > 1440 || h * 60 + m === 0)
                fail(
                  "Her kayıtta süre 1 dakika ile 24 saat arasında, dakika alanı 0–59 olmalı.",
                );
              let code = key(r[0]),
                t = h * 60 + m,
                entry = members.get(code) || {
                  name: plain(r[0]),
                  mins: 0,
                  events: new Set(),
                };
              entry.mins += t;
              entry.events.add(key(r[1]));
              members.set(code, entry);
              sum += t;
              values = [t];
              break;
            }
            case "theatre": {
              let total = n(1, 1, true),
                sold = n(2, 0, true),
                guest = n(3, 0, true),
                closed = n(4, 0, true),
                available = total - closed;
              if (available < sold + guest)
                fail(i + 1 + ". blokta koltuk kapasitesi aşıldı.");
              seatTotal += available;
              sum += sold;
              guestCount += guest;
              aux += available - sold - guest;
              values = [
                available - sold - guest,
                available ? (100 * (sold + guest)) / available : "—",
              ];
              displays.push({ name: r[0], total, sold, guest, closed });
              break;
            }
            case "seating": {
              let k = n(1, 1, true);
              if (k > p[0])
                fail(
                  i +
                    1 +
                    ". grup tek masaya sığmıyor. Grubu böl veya kapasiteyi artır.",
                );
              batches.push({ name: plain(r[0]), i, k });
              sum += k;
              values = [""];
              break;
            }
            case "hire": {
              let q = n(1, 1, true),
                a = day(r[2]),
                b = day(r[3]);
              if (b <= a) fail("İade tarihi başlangıçtan sonra olmalı.");
              byTime.set(a, (byTime.get(a) || 0) + q);
              byTime.set(b, (byTime.get(b) || 0) - q);
              demand.push({ a, b, i });
              values = [b - a, ""];
              break;
            }
            case "bouquet": {
              if (varieties.has(key(r[0])))
                fail("Aynı çiçeği tek satırda birleştir.");
              varieties.add(key(r[0]));
              let stems = n(1, 1, true),
                stock = n(2, 0, true),
                need = stems * p[0],
                missing = Math.max(0, need - stock);
              possible = Math.min(possible, Math.floor(stock / stems));
              sum += need;
              count += missing;
              aux += Number(missing > 0);
              flag = missing > 0;
              values = [need, missing, Math.max(0, stock - need)];
              if (missing) plans.push([r[0], missing, need, stock]);
              break;
            }
            case "laundry": {
              let kg = n(1, 0.001),
                mins = n(2, 1, true),
                turns = Math.ceil(Number((kg / p[1]).toPrecision(14)));
              if (mins > 1440)
                fail("Bir program en fazla 1440 dakika olabilir.");
              if (count + turns > 250)
                fail("En fazla 250 tur planlayabilirsin.");
              sum += kg;
              count += turns;
              for (let j = 0; j < turns; j++)
                batches.push({ i, kg: Math.min(p[1], kg - j * p[1]), mins });
              values = [turns, ""];
              break;
            }
            case "calls": {
              let incoming = n(1, 0, true),
                ok = n(2, 0, true),
                secs = n(3);
              if (ok > incoming)
                fail("Yanıtlanan çağrı sayısı gelen çağrıyı aşamaz.");
              if (ok && !secs)
                fail("Yanıtlanan çağrılar için işlem süresi gir.");
              sum += incoming;
              count += ok;
              aux += ok * secs;
              values = [
                incoming - ok,
                incoming ? (ok * 100) / incoming : "—",
                (ok * secs) / 3600,
              ];
              bars.push([r[0], incoming - ok]);
              chartTitle = "Yanıtsız çağrı";
              break;
            }
            case "sprint": {
              if (!plain(r[1])) fail("Her görev için sorumlu gir.");
              let h = n(2),
                k = key(r[1]),
                m = members.get(k) || { name: plain(r[1]), h: 0, items: [] };
              m.h += h;
              m.items.push(i);
              members.set(k, m);
              sum += h;
              values = [""];
              break;
            }
            case "meter": {
              let start = n(1),
                end = n(2),
                prev = n(3);
              if (end < start) fail("Son endeks ilk değerden küçük olamaz.");
              let used = end - start,
                avg = (used * 1000) / p[0];
              values = [used, avg, prev ? ((avg - prev) * 100) / prev : "—"];
              sum += used;
              count += prev;
              bars.push([r[0], avg]);
              chartTitle = "Günlük ortalama (L)";
              break;
            }
            case "clay": {
              let w = n(1, 0.001),
                h = n(2, 0.001),
                shrink = n(3);
              if (shrink >= 100) fail("Küçülme yüzde 100’den az olmalı.");
              let ratio = 1 - shrink / 100;
              values = [w / ratio, h / ratio];
              sum = Math.max(sum, values[0]);
              count = Math.max(count, values[1]);
              bars.push([r[0], Math.max(...values)]);
              chartTitle = "İlk ölçüde uzun kenar (cm)";
              break;
            }
            case "league": {
              let a = team(r[0]),
                b = team(r[1]),
                x = n(2, 0, true),
                y = n(3, 0, true);
              if (a === b) fail("Bir takım kendiyle oynayamaz.");
              a.gf += x;
              a.ga += y;
              b.gf += y;
              b.ga += x;
              sum += x + y;
              if (x === y) {
                a.d++;
                b.d++;
                a.pts++;
                b.pts++;
                count++;
              } else {
                let [w, l] = x > y ? [a, b] : [b, a];
                w.w++;
                w.pts += 3;
                l.l++;
              }
              values = [
                x === y ? "Berabere" : x > y ? "Ev sahibi" : "Deplasman",
              ];
              break;
            }
            case "timber": {
              let length = n(1, 1, true),
                qty = n(2, 1, true);
              if (length + p[1] > p[0])
                fail(i + 1 + ". parça kesim payıyla stok boyunu aşıyor.");
              if (pieces.length + qty > 500)
                fail("Bir planda en çok 500 parça olabilir.");
              for (let j = 0; j < qty; j++)
                pieces.push({ name: r[0], length, i });
              sum += length * qty;
              values = [length * qty];
              break;
            }
            case "books": {
              let due = day(r[2]) + p[1],
                delta = due - p[0],
                returned = r[3] === "İade edildi";
              if (!plain(r[1])) fail("Üye kodu gerekli.");
              if (day(r[2]) > p[0])
                fail("Ödünç tarihi kontrol tarihinden sonra olamaz.");
              if (!returned) {
                if (loans.has(key(r[0])))
                  fail("Aynı kitap kodu iki kez ödünçte görünüyor.");
                loans.add(key(r[0]));
                sum++;
                if (delta < 0) count++;
                if (delta === 0) aux++;
                flag = delta <= 0;
                plans.push([r[0], r[1], labelDate(due), delta]);
              }
              values = [
                labelDate(due),
                returned
                  ? "İade edildi"
                  : delta < 0
                    ? -delta + " gün geçti"
                    : delta === 0
                      ? "Bugün"
                      : delta + " gün kaldı",
              ];
              break;
            }
            case "estate": {
              let net = n(1, 0.01),
                gross = n(2, 0.01),
                price = numeric(r[3], "Fiyat", 0.01, 1e12);
              if (net > gross) fail("Net alan brüt alanı aşamaz.");
              let ok = net >= p[1] && price <= p[0];
              if (ok) eligible.push([r[0], net, price, price / net]);
              values = [
                price / net,
                (net * 100) / gross,
                ok
                  ? "Uygun"
                  : net < p[1] && price > p[0]
                    ? "İkisi de dışarıda"
                    : net < p[1]
                      ? "Alan küçük"
                      : "Bütçe üstü",
              ];
              break;
            }
            case "translate": {
              let total = n(1, 1, true),
                done = n(2, 0, true),
                due = day(r[3]),
                left = total - done;
              if (left < 0) fail("Tamamlanan kelime toplamı aşamaz.");
              sum += left;
              plans.push({ i, due, left });
              values = [
                left,
                (100 * done) / total,
                left ? "Bekliyor" : "Bitti",
              ];
              bars.push([r[0], (100 * done) / total]);
              break;
            }
            case "energy": {
              let w = n(1, 0.001),
                q = n(2, 1, true),
                h = n(3),
                days = n(4, 1, true);
              if (h > 24) fail("Günlük süre 24 saati aşamaz.");
              let kwh = (w * q * h * days) / 1000;
              sum += kwh;
              count += q;
              values = [kwh, kwh * p[0]];
              bars.push([r[0], kwh]);
              break;
            }
            case "clean": {
              let area = n(1, 0.01),
                speed = n(2, 0.01),
                freq = n(3, 1, true),
                hours = area / speed;
              sum += hours * freq;
              count += area * freq;
              values = [hours, hours * freq];
              bars.push([r[0], hours * freq]);
              break;
            }
            case "waste": {
              let a = n(1, 0.001),
                b = n(2);
              if (b > a) fail("Ayrılan atık toplanan miktarı aşamaz.");
              sum += a;
              count += b;
              values = [a - b, (100 * b) / a];
              bars.push([r[0], a - b]);
              break;
            }
            case "salon": {
              if (!plain(r[1])) fail("Müşteri adı veya kodu gir.");
              let duration = n(3, 1, true);
              sum += duration;
              count += n(4, 0, true);
              flag = bad.has(i);
              values = [
                clock(minutes(r[2]) + duration),
                flag ? "Çakışma" : "Uygun",
              ];
              break;
            }
            case "workshop": {
              let delta = day(r[2]) - p[0],
                closed = r[3] === statuses[3];
              flag = !closed && delta <= 0;
              if (closed) aux++;
              else if (delta < 0) sum++;
              else if (!delta) count++;
              values = [
                closed
                  ? "Tamamlandı"
                  : delta < 0
                    ? -delta + " gün geçti"
                    : !delta
                      ? "Bugün"
                      : delta + " gün kaldı",
              ];
              break;
            }
            case "show": {
              let duration = n(1, 1, true),
                pause = n(2, 0, true),
                start = p[0] + sum + count;
              if (duration + pause > 1440)
                fail("Her bölüm geçişle birlikte en fazla 24 saat olabilir.");
              values = [clock(start), clock(start + duration)];
              sum += duration;
              count += pause;
              break;
            }
            case "fabric": {
              let units = n(1, 1, true),
                net = units * n(2, 0.0001),
                gross = net * (1 + n(3) / 100);
              sum += gross;
              count += units;
              values = [net, gross];
              break;
            }
            case "quality": {
              let qty = n(1, 1, true),
                fault = n(2, 0, true);
              if (fault > qty)
                fail("Kusurlu adet kontrol edilen adedi aşamaz.");
              flag = fault * 100 > qty * p[0] + 1e-9;
              sum += qty;
              count += fault;
              aux += Number(flag);
              values = [
                qty - fault,
                (fault * 100) / qty,
                flag ? "Sınır üstü" : "Hedefte",
              ];
              break;
            }
            case "fleet": {
              let km = n(1, 0.001),
                liters = n(2),
                cost = n(3);
              sum += km;
              count += liters;
              aux += cost;
              values = [(liters * 100) / km, cost / km];
              break;
            }
            case "ads": {
              let impressions = n(1, 1, true),
                clicks = n(2, 0, true),
                conversions = n(3, 0, true),
                cost = n(4);
              sum += cost;
              count += conversions;
              aux += clicks;
              values = [
                (100 * clicks) / impressions,
                conversions ? cost / conversions : "—",
              ];
              break;
            }
            case "press": {
              let w = n(1, 0.01),
                h = n(2, 0.01),
                quantity = n(3, 1, true),
                [W, H, m, gap] = p;
              function fit(x, y) {
                let across = Math.floor((W - 2 * m + gap) / (x + gap) + 1e-10),
                  down = Math.floor((H - 2 * m + gap) / (y + gap) + 1e-10);
                return { x, y, across, down, total: across * down };
              }
              let a = fit(w, h),
                b = fit(h, w),
                best = b.total > a.total ? b : a;
              if (!best.total) fail(i + 1 + ". ürün tabakaya sığmıyor.");
              layouts.push(best);
              let sheets = Math.ceil(quantity / best.total);
              sum += sheets;
              count += quantity;
              aux += sheets * best.total - quantity;
              values = [
                best.across + " × " + best.down + (best === b ? " ↻" : ""),
                best.total,
                sheets,
              ];
              break;
            }
            case "stock": {
              let have = n(1, 0, true),
                min = n(2, 0, true),
                target = n(3, 0, true);
              if (target < min)
                fail(i + 1 + ". satırda hedef alt sınırdan küçük olamaz.");
              let need = have <= min ? target - have : 0;
              sum += have;
              count += Number(need > 0);
              aux += need;
              flag = need > 0;
              values = [need ? "Sipariş" : "Tamam", need];
              break;
            }
            case "shift": {
              let hours = r
                .slice(1)
                .reduce(
                  (s, v) => s + (v === "İzin" ? 0 : p[shifts.indexOf(v)]),
                  0,
                );
              sum += hours;
              count += r.slice(1).filter((x) => x !== "İzin").length;
              values = [hours];
              break;
            }
            case "floor": {
              let net = n(1, 0.000001) * n(2, 0.000001) * n(3, 1, true),
                gross = net * (1 + p[0] / 100);
              sum += net;
              aux += gross;
              values = [net, gross];
              break;
            }
            case "classroom":
              sum += Number(["Var", "Geç"].includes(r[1]));
              count += Number(r[1] === "Yok");
              aux += Number(r[1] === "İzinli");
              break;
            case "recipe":
              if (!plain(r[2])) fail(i + 1 + ". satırda birim gir.");
              values = [(n(1) * p[1]) / p[0]];
              break;
            case "cargo": {
              let desi =
                  (n(1, 0.000001) * n(2, 0.000001) * n(3, 0.000001)) / p[0],
                kg = n(4),
                qty = n(5, 1, true),
                bill = Math.max(desi, kg) * qty;
              count += qty;
              sum += kg * qty;
              aux += bill;
              values = [desi, bill];
              break;
            }
            case "garden": {
              let w = n(1, 0.000001),
                h = n(2, 0.000001),
                lines = Math.floor((w * 100) / n(3, 0.000001) + 1e-9),
                plants = lines * Math.floor((h * 100) / n(4, 0.000001) + 1e-9);
              sum += w * h;
              count += lines;
              aux += plants;
              values = [lines, plants];
              break;
            }
            case "stay": {
              let a = day(r[2]),
                b = day(r[3]);
              if (b <= a)
                fail(i + 1 + ". satırda çıkış girişten sonra olmalı.");
              sum += b - a;
              let now = p[0] >= a && p[0] < b;
              flag = bad.has(i);
              values = [b - a, flag ? "Çakışma" : now ? "Konaklıyor" : "—"];
              break;
            }
          }
          if (
            values.some(
              (v) => typeof v === "number" && (!isFinite(v) || v > 1e14),
            )
          )
            fail("Ölçüler çok büyük. Birimleri kontrol et.");
          values.forEach((v, j) => {
            let td = $("cell" + i + "-" + j);
            td.textContent = typeof v === "number" ? fmt(v) : v;
            td.classList.toggle("alert", flag);
          });
          out.push([...r, ...values]);
        } catch (e) {
          problems.push(e.message);
        }
      });
      if (problems.length)
        fail(
          problems[0] +
            (problems.length > 1
              ? " (" + problems.length + " hatalı satır)"
              : ""),
        );
      if (id === "league") {
        let ranking = [...teams.values()].sort(
          (a, b) =>
            b.pts - a.pts ||
            b.gf - b.ga - (a.gf - a.ga) ||
            b.gf - a.gf ||
            a.name.localeCompare(b.name, "tr"),
        );
        derived = {
          title: "Puan durumu",
          head: ["Takım", "O", "G", "B", "M", "Attığı", "Yediği", "AV", "Puan"],
          out: ranking.map((t) => [
            t.name,
            t.w + t.d + t.l,
            t.w,
            t.d,
            t.l,
            t.gf,
            t.ga,
            t.gf - t.ga,
            t.pts,
          ]),
        };
      }
      if (id === "timber") {
        for (let part of pieces.sort((a, b) => b.length - a.length)) {
          let used = part.length + p[1],
            box = boxes
              .filter((b) => b.left >= used)
              .sort((a, b) => a.left - b.left)[0];
          if (!box) {
            box = { left: p[0], items: [] };
            boxes.push(box);
          }
          box.left -= used;
          box.items.push(part);
        }
        aux = boxes.reduce((a, b) => a + b.left, 0);
        count = boxes.length;
        derived = {
          title: "Çıta başına kesim sırası",
          head: ["Çıta", "Parça", "Boy (mm)", "Pay (mm)", "Son kalan (mm)"],
          out: boxes.flatMap((b, i) =>
            b.items.map((t, j) => [
              "Çıta " + (i + 1),
              t.name,
              t.length,
              p[1],
              j === b.items.length - 1 ? b.left : "",
            ]),
          ),
        };
      }
      if (id === "translate") {
        let used = 0,
          order = [];
        for (let t of plans.sort((a, b) => a.due - b.due)) {
          if (!t.left) continue;
          used += t.left;
          let end = p[0] + Math.ceil(used / p[1]) - 1,
            late = end > t.due;
          if (late) count++;
          let status =
            labelDate(end) + (late ? " · " + (end - t.due) + " gün geç" : "");
          let td = $("cell" + t.i + "-2");
          td.textContent = status;
          td.classList.toggle("alert", late);
          out[t.i][cols.length + 2] = status;
          order.push([
            rows[t.i][0],
            t.left,
            labelDate(t.due),
            labelDate(end),
            Math.max(0, end - t.due),
          ]);
        }
        if (order.length)
          derived = {
            title: "Önerilen iş sırası",
            head: [
              "Proje",
              "Kalan",
              "Teslim",
              "Planlanan bitiş",
              "Gecikme (gün)",
            ],
            out: order,
          };
      }
      if (id === "books" && plans.length)
        derived = {
          title: "İade sırası",
          head: ["Kitap", "Üye", "İade günü", "Kalan gün"],
          out: plans.sort((a, b) => a[3] - b[3]),
        };
      if (id === "estate" && eligible.length)
        derived = {
          title: "Ölçütlere uyan ilanlar",
          head: ["İlan", "Net m²", "Fiyat", "₺ / net m²"],
          out: eligible.sort((a, b) => a[3] - b[3]),
        };
      function setComputed(i, j, v, bad = false) {
        let cell = $("cell" + i + "-" + j);
        cell.textContent = typeof v === "number" ? fmt(v) : v;
        cell.classList.toggle("alert", bad);
        out[i][cols.length + j] = v;
      }
      if (id === "seating") {
        for (let part of batches.sort((a, b) => b.k - a.k)) {
          let seat = seats
            .filter((x) => x.free >= part.k)
            .sort((a, b) => a.free - b.free)[0];
          if (!seat) {
            seat = { id: seats.length + 1, free: p[0], groups: [] };
            seats.push(seat);
          }
          seat.groups.push(part);
          seat.free -= part.k;
          setComputed(part.i, 0, seat.id);
        }
        count = seats.length;
        aux = count * p[0] - sum;
        derived = {
          title: "Masa listesi",
          head: ["Masa", "Grup", "Kişi", "Masadaki boş yer"],
          out: seats.flatMap((s) =>
            s.groups.map((t, i) => [
              "Masa " + s.id,
              t.name,
              t.k,
              i === 0 ? s.free : "",
            ]),
          ),
        };
      }
      if (id === "hire") {
        let times = [...byTime.keys()].sort((a, b) => a - b),
          active = 0,
          spans = [];
        for (let i = 0; i < times.length - 1; i++) {
          let a = times[i],
            b = times[i + 1];
          active += byTime.get(a);
          if (!active) continue;
          sum = Math.max(sum, active);
          if (active > p[0]) count += b - a;
          spans.push([
            labelDate(a),
            labelDate(b - 1),
            active,
            Math.max(p[0] - active, 0),
            Math.max(active - p[0], 0),
          ]);
          if (active > p[0])
            for (let d of demand) if (d.a < b && d.b > a) bad.add(d.i);
        }
        aux = Math.max(0, sum - p[0]);
        for (let d of demand)
          setComputed(
            d.i,
            1,
            bad.has(d.i) ? "Açık var" : "Uygun",
            bad.has(d.i),
          );
        derived = {
          title: "Talep dönemleri · son gün dahil",
          head: ["İlk gün", "Son gün", "Talep", "Boşta", "Eksik"],
          out: spans,
        };
        warn = aux > 0;
        notice = warn
          ? "En yoğun dönemde " + aux + " ek ekipman gerekiyor."
          : "Mevcut stok tüm talepleri karşılıyor.";
      }
      if (id === "bouquet") {
        warn = !!count;
        notice = warn
          ? "Siparişi tamamlamak için " +
            aux +
            " çeşit çiçekten " +
            count +
            " dal gerekli."
          : "Sipariş için yeterli stok var.";
        if (plans.length)
          derived = {
            title: "Alış listesi",
            head: ["Çiçek", "Alınacak dal", "Gereken dal", "Mevcut"],
            out: plans,
          };
      }
      if (id === "laundry") {
        let machines = Array(p[0]).fill(0),
          ends = new Map();
        timeline = machines.map(() => []);
        for (let b of batches) {
          let start = Math.min(...machines),
            index = machines.indexOf(start),
            end = start + b.mins;
          machines[index] = end;
          timeline[index].push({ start, end, label: rows[b.i][0], i: b.i });
          plans.push([
            "Makine " + (index + 1),
            rows[b.i][0],
            b.kg,
            clock(p[2] + start),
            clock(p[2] + end),
          ]);
          ends.set(b.i, Math.max(ends.get(b.i) || 0, end));
          aux = Math.max(aux, end);
        }
        for (let [i, v] of ends) setComputed(i, 1, clock(p[2] + v));
        derived = {
          title: "Makine programı",
          head: ["Makine", "Parti", "Yük (kg)", "Başlangıç", "Bitiş"],
          out: plans,
        };
        notice = "Tüm makineler " + clock(p[2] + aux) + " itibarıyla boş.";
      }
      if (id === "sprint") {
        let cap = p[0] * p[1];
        for (let m of [...members.values()].sort((a, b) => b.h - a.h)) {
          let exceeds = m.h > cap + 1e-9;
          count += Number(exceeds);
          for (let i of m.items) setComputed(i, 0, (m.h * 100) / cap, exceeds);
          plans.push([
            m.name,
            m.items.length,
            m.h,
            cap,
            Math.max(0, m.h - cap),
            Math.max(0, cap - m.h),
          ]);
        }
        derived = {
          title: "Kişi bazında kapasite",
          head: [
            "Sorumlu",
            "Görev",
            "Kalan sa.",
            "Kapasite",
            "Fazla yük",
            "Boş saat",
          ],
          out: plans,
        };
        warn = count > 0;
        notice = warn
          ? count + " kişinin yükü kapasitesini aşıyor."
          : "Tüm görevler kişisel kapasitelere sığıyor.";
      }
      if (id === "gallery") {
        let room = p[0] - 2 * p[2] - sum;
        if (room < -0.000001)
          fail(
            "Eserler yan paylarla birlikte duvarı " +
              fmt(-room) +
              " cm aşıyor. Ölçüleri kontrol et.",
          );
        spacing = rows.length === 1 ? 0 : Math.max(0, room) / (rows.length - 1);
        let offset = rows.length === 1 ? (p[0] - sum) / 2 : p[2];
        displays.forEach((item, i) => {
          item.x = offset;
          setComputed(i, 0, offset);
          setComputed(i, 1, offset + item.w / 2);
          offset += item.w + spacing;
        });
      }
      if (id === "photospace") {
        let capacity = p[0] * 1000,
          gaps = [];
        for (let item of displays.sort((a, b) => b.mb - a.mb)) {
          let remaining = item.qty;
          for (let j = 0; j < gaps.length && remaining; j++) {
            let fit = Math.min(
              remaining,
              Math.floor((gaps[j].free + 1e-8) / item.mb),
            );
            if (!fit) continue;
            let before = gaps[j],
              full = Math.min(before.cards, Math.floor(remaining / fit));
            if (full) {
              if (full < before.cards) {
                gaps.splice(j + 1, 0, {
                  free: before.free,
                  cards: before.cards - full,
                });
                before.cards = full;
              }
              before.free -= fit * item.mb;
              remaining -= full * fit;
            } else {
              if (before.cards > 1) {
                before.cards--;
                gaps.push({
                  cards: 1,
                  free: before.free - remaining * item.mb,
                });
              } else before.free -= remaining * item.mb;
              remaining = 0;
            }
          }
          if (remaining) {
            let per = Math.floor((capacity + 1e-8) / item.mb),
              full = Math.floor(remaining / per),
              last = remaining % per;
            if (full)
              gaps.push({ cards: full, free: capacity - per * item.mb });
            if (last) gaps.push({ cards: 1, free: capacity - last * item.mb });
            cardCount += full + Number(last > 0);
          }
        }
      }
      if (id === "volunteer") {
        derived = {
          title: "Gönüllü özeti",
          head: ["Kod", "Etkinlik", "Saat", "Dakika", "Toplam dk"],
          out: [...members.values()]
            .sort((a, b) => b.mins - a.mins)
            .map((v) => [
              v.name,
              v.events.size,
              Math.floor(v.mins / 60),
              v.mins % 60,
              v.mins,
            ]),
        };
        notice =
          sum >= p[0] * 60
            ? "Saat hedefine ulaşıldı."
            : "Hedefin %" +
              fmt((100 * sum) / (p[0] * 60)) +
              " kadarı tamamlandı.";
      }
      if (groups.size)
        derived = {
          title:
            id === "petstay" ? "Mama hazırlık listesi" : "Depo toplama listesi",
          head:
            id === "petstay"
              ? ["Mama", "Toplam (g)", "Hazırla (g)"]
              : ["Ürün", "Dolum", "Depodan al"],
          out: [...groups.values()],
        };
      if (id === "marina" && aux < -1e-9) {
        notice = "İskele sınırı " + fmt(-aux) + " m aşıldı.";
        warn = true;
      }
      let occupied =
        id === "stay"
          ? new Set(
              rows
                .filter((r) => day(r[2]) <= p[0] && day(r[3]) > p[0])
                .map((r) => norm(plain(r[0]))),
            ).size
          : 0;
      stats = {
        printqueue: [
          ["Bitiş (dk)", sum],
          ["Filament (g)", count],
          ["Yazıcı yükü (dk)", aux],
        ],
        marina: [
          ["Gerekli (m)", count],
          ["Kalan (m)", Math.max(0, aux)],
          ["Aşım (m)", Math.max(0, -aux)],
        ],
        apiary: [
          ["Net (kg)", sum],
          ["Kavanoz", count],
          ["Artan (g)", aux],
        ],
        petstay: [
          ["Mama türü", groups.size],
          ["Toplam (g)", sum],
          ["Hazırla (g)", count],
        ],
        surveyquota: [
          ["Hedef", sum],
          ["Eksik", count],
          ["Davet", aux],
        ],
        vending: [
          ["Ürün türü", groups.size],
          ["Dolum", sum],
          ["Depodan al", count],
        ],
        beads: [
          ["Model", rows.length],
          ["Takı", sum],
          ["Boncuk", count],
        ],
        pcm: [
          ["Dakika", sum],
          ["Ham (MB)", count],
          ["Kopyalı (MB)", aux],
        ],
        gallery: [
          ["Eser", rows.length],
          ["Toplam en (cm)", sum],
          ["Ara (cm)", spacing],
        ],
        routeplan: [
          ["En yüksek yolcu sayısı", sum],
          ["Binen", count],
          ["Aşım olan durak", aux],
        ],
        photospace: [
          ["Dosya", count],
          ["Kart", cardCount],
          ["Yedekli GB", (sourceMB * (1 + p[1])) / 1000],
        ],
        edition: [
          ["Kitap", sum],
          ["Ek sayfa", count],
          ["Toplam forma", aux],
        ],
        network: [
          ["Veri (GB)", sum],
          ["Aktarım", rows.length],
          ["Süre", duration(count)],
        ],
        garage: [
          ["Araç", rows.length],
          ["Ücretsiz", aux],
          ["Toplam ₺", count / 100],
        ],
        volunteer: [
          ["Gönüllü", members.size],
          ["Toplam saat", sum / 60],
          ["Kalan saat", Math.max(0, p[0] - sum / 60)],
        ],
        theatre: [
          ["Satılan", sum],
          ["Boş", aux],
          [
            "Doluluk (%)",
            seatTotal ? (100 * (sum + guestCount)) / seatTotal : "—",
          ],
        ],
        seating: [
          ["Davetli", sum],
          ["Masa", count],
          ["Boş sandalye", aux],
        ],
        hire: [
          ["En yüksek talep", sum],
          ["Açık olan gün", count],
          ["Ek ihtiyaç", aux],
        ],
        bouquet: [
          ["Stoktan buket", possible],
          ["Gereken dal", sum],
          ["Eksik dal", count],
        ],
        laundry: [
          ["Toplam kg", sum],
          ["Yıkama", count],
          ["Geçen dakika", aux],
        ],
        calls: [
          ["Gelen", sum],
          ["Yanıt (%)", sum ? (100 * count) / sum : "—"],
          ["İş (saat)", aux / 3600],
        ],
        sprint: [
          ["Ekip", members.size],
          ["Kalan saat", sum],
          ["Aşırı yüklü", count],
        ],
        meter: [
          ["Toplam m³", sum],
          ["L / gün", (sum * 1000) / p[0]],
          ["Fark (L/gün)", (sum * 1000) / p[0] - count],
        ],
        clay: [
          ["Parça", rows.length],
          ["En büyük en (cm)", sum],
          ["En büyük boy (cm)", count],
        ],
        league: [
          ["Takım", teams.size],
          ["Maç", rows.length],
          ["Gol", sum],
        ],
        timber: [
          ["Çıta", count],
          ["Parça", pieces.length],
          ["Artık (mm)", aux],
        ],
        books: [
          ["Ödünçte", sum],
          ["Gecikmiş", count],
          ["Bugün", aux],
        ],
        estate: [
          ["İlan", rows.length],
          ["Uygun", eligible.length],
          ["Ölçüt dışı", rows.length - eligible.length],
        ],
        translate: [
          ["Kalan kelime", sum],
          ["Gerekli gün", Math.ceil(sum / p[1])],
          ["Gecikecek iş", count],
        ],
        energy: [
          ["Cihaz", count],
          ["Toplam kWh", sum],
          ["Tutar (₺)", sum * p[0]],
        ],
        clean: [
          ["Haftalık m²", count],
          ["Saat / hafta", sum],
          ["Kişi", Math.ceil(Number((sum / p[0]).toPrecision(14)))],
        ],
        waste: [
          ["Toplanan kg", sum],
          ["Kalan kg", sum - count],
          ["Ayrılan (%)", sum ? (count * 100) / sum : 0],
        ],
        salon: [
          ["Randevu", rows.length],
          ["İşlem (dk)", sum],
          ["Çakışan kayıt", bad.size],
        ],
        workshop: [
          ["Gecikmiş", sum],
          ["Bugün", count],
          ["Tamamlanan", aux],
        ],
        fabric: [
          ["Parça", count],
          ["Fireli metre", sum],
          ["Tam top", Math.ceil(Number((sum / p[0]).toPrecision(14)))],
        ],
        quality: [
          ["Kontrol", sum],
          ["Kusur (%)", sum ? (100 * count) / sum : 0],
          ["Sınır üstü parti", aux],
        ],
        fleet: [
          ["Toplam km", sum],
          ["L / 100 km", sum ? (count * 100) / sum : 0],
          ["Toplam ₺", aux],
        ],
        ads: [
          ["Harcama (₺)", sum],
          ["Tıklama", aux],
          ["Sonuç", count],
        ],
        show: [
          ["Yayın (dk)", sum],
          ["Geçiş (dk)", count],
          ["Toplam (dk)", sum + count],
        ],
        press: [
          ["Baskı adedi", count],
          ["Tabaka", sum],
          ["Boş yer", aux],
        ],
        stock: [
          ["Mevcut adet", sum],
          ["Sipariş kalemi", count],
          ["Alınacak adet", aux],
        ],
        shift: [
          ["Çalışan", rows.length],
          ["Vardiya", count],
          ["Toplam saat", sum],
        ],
        floor: [
          ["Net m²", sum],
          ["Fireli m²", aux],
          ["Paket", Math.ceil(Number((aux / p[1]).toPrecision(14)))],
        ],
        classroom: [
          ["Katılan", sum],
          ["Yok", count],
          ["İzinli", aux],
        ],
        recipe: [
          ["Malzeme", rows.length],
          ["Hedef kişi", p[1]],
          ["Çarpan", p[1] / p[0]],
        ],
        cargo: [
          ["Koli", count],
          ["Toplam kg", sum],
          ["Esas toplam", aux],
        ],
        garden: [
          ["Alan (m²)", sum],
          ["Sıra", count],
          ["Fide", aux],
        ],
        stay: [
          ["Dolu oda", occupied],
          ["Toplam gece", sum],
          ["Çakışan kayıt", bad.size],
        ],
      }[id];
      $("summary").innerHTML = stats
        .map(
          ([k, v]) =>
            "<div><small>" +
            k +
            "</small><strong>" +
            fmt(v) +
            "</strong></div>",
        )
        .join("");
      if (id === "shift")
        $("coverage").innerHTML = cols
          .slice(1)
          .map(
            (name, i) =>
              "<small>" +
              name +
              " · " +
              rows.filter((r) => r[i + 1] !== "İzin").length +
              " kişi</small>",
          )
          .join("");
      if (id === "press") {
        let [W, H, m, gap] = p,
          { x, y, across, down } = layouts[0],
          box = $("coverage");
        box.innerHTML =
          '<div class="printPlan"><svg aria-label="İlk işin baskı düzeni" viewBox="0 0 ' +
          W +
          " " +
          H +
          '"><defs><pattern id="tiles" x="' +
          m +
          '" y="' +
          m +
          '" width="' +
          (x + gap) +
          '" height="' +
          (y + gap) +
          '" patternUnits="userSpaceOnUse"><rect width="' +
          x +
          '" height="' +
          y +
          '" fill="#b6a2ff" stroke="#6745dc" stroke-width="' +
          Math.min(x, y) * 0.025 +
          '"/></pattern></defs><rect width="100%" height="100%" fill="#eeeaff"/><rect x="' +
          m +
          '" y="' +
          m +
          '" width="' +
          ((x + gap) * across - gap) +
          '" height="' +
          ((y + gap) * down - gap) +
          '" fill="url(#tiles)"/></svg><small>İlk iş · ' +
          across +
          " sütun × " +
          down +
          " sıra<br>" +
          fmt(x) +
          " × " +
          fmt(y) +
          " mm</small></div>";
      }
      if (id === "workshop") {
        let queue = rows
          .filter((r) => r[3] !== statuses[3])
          .sort((a, b) => a[2].localeCompare(b[2]));
        if (queue.length)
          $("coverage").innerHTML =
            '<div class="plotbox"><strong>En yakın teslimler</strong>' +
            queue
              .slice(0, 5)
              .map(
                (r) =>
                  '<div class="chartline"><b>' +
                  esc(r[0]) +
                  "</b><div>" +
                  esc(r[1]) +
                  "</div><span>" +
                  r[2].split("-").reverse().join(".") +
                  "</span></div>",
              )
              .join("") +
            "</div>";
      }
      if (id === "show")
        $("coverage").innerHTML =
          "<small>Program sonu · " + clock(p[0] + sum + count) + "</small>";
      if (id === "ads" && count)
        $("coverage").innerHTML =
          "<small>Genel sonuç maliyeti · " + fmt(sum / count) + " ₺</small>";
      if (["quality", "fleet", "fabric", "ads", "salon"].includes(id)) {
        let col = { quality: 4, fleet: 4, fabric: 5, ads: 5, salon: 3 }[id],
          legend = {
            quality: "Kusur (%)",
            fleet: "L / 100 km",
            fabric: "Fireli metre",
            ads: "Tıklama (%)",
            salon: "Hizmet süresi (dk)",
          }[id];
        let top = out
          .map((r) => ({
            label: r[0] + (id === "salon" ? " · " + r[1] : ""),
            v: Number(String(r[col]).replace(",", ".")),
          }))
          .sort((a, b) => b.v - a.v)
          .slice(0, 5);
        $("coverage").insertAdjacentHTML(
          "beforeend",
          '<div class="plotbox"><small>' +
            legend +
            " · En yüksek " +
            top.length +
            " kayıt</small>" +
            top
              .map(
                (t) =>
                  '<div class="chartline"><b>' +
                  esc(t.label) +
                  '</b><div class="meter"><i style="width:' +
                  (100 * t.v) / (top[0].v || 1) +
                  '%"></i></div><span>' +
                  fmt(t.v) +
                  "</span></div>",
              )
              .join("") +
            "</div>",
        );
      }
      if (id === "stay" && bad.size)
        $("coverage").innerHTML =
          "<small>Aynı odaya ait çakışan kayıtları kontrol et.</small>";
      if (id === "gallery") {
        let colors = ["#744cdb", "#148571", "#c15734", "#326ab3", "#ac4783"];
        let rects = displays
          .map(
            (t, i) =>
              '<rect x="' +
              t.x +
              '" y="' +
              (p[1] - p[3] - t.h / 2) +
              '" width="' +
              t.w +
              '" height="' +
              t.h +
              '" fill="' +
              colors[i % 5] +
              '"><title>' +
              esc(t.name) +
              "</title></rect>",
          )
          .join("");
        $("coverage").innerHTML =
          '<div class="wall"><strong>Duvar görünümü</strong><svg role="img" aria-label="Eserlerin ölçekli yerleşimi" class="elevation" viewBox="0 0 ' +
          p[0] +
          " " +
          p[1] +
          '"><rect width="100%" height="100%" fill="#e4e2ef"/><path d="M0 ' +
          (p[1] - p[3]) +
          "h" +
          p[0] +
          '" stroke="#706b82" stroke-width="' +
          p[0] / 550 +
          '" stroke-dasharray="4 3"/>' +
          rects +
          '</svg><div class="keys">' +
          displays
            .map(
              (t, i) =>
                '<span><i style="background:' +
                colors[i % 5] +
                '"></i>' +
                esc(t.name) +
                " · " +
                fmt(t.x + t.w / 2) +
                " cm</span>",
            )
            .join("") +
          "</div></div>";
      }
      if (id === "routeplan" || id === "theatre") {
        let bus = id === "routeplan",
          peak = Math.max(sum, p[0] || 1);
        $("coverage").innerHTML =
          '<div class="journey"><strong>' +
          (bus
            ? "Sefer boyunca yolcu sayısı"
            : "Bloklara göre koltuk dağılımı") +
          "</strong><small>" +
          (bus
            ? "Dikey çizgi kapasiteyi, kırmızı bölüm aşımı gösterir."
            : "Mor satılan, turuncu davetli, koyu gri kapalı ve açık gri boş koltukları gösterir.") +
          "</small>" +
          displays
            .map((t) => {
              let x = bus ? Math.min(t.load, p[0]) / peak : t.sold / t.total,
                y = bus ? Math.max(0, t.load - p[0]) / peak : t.guest / t.total;
              return (
                '<div class="stop"><b>' +
                esc(t.name) +
                '</b><div class="' +
                (bus ? "capacity" : "") +
                '" style="--limit:' +
                (100 * (p[0] || 0)) / peak +
                '%"><div class="rail"><i style="width:' +
                x * 100 +
                '%"></i><i class="' +
                (bus ? "excess" : "") +
                '" style="width:' +
                y * 100 +
                '%"></i>' +
                (bus
                  ? ""
                  : '<i style="background:#757486;width:' +
                    (100 * t.closed) / t.total +
                    '%"></i>') +
                "</div></div><span>" +
                (bus
                  ? t.load + " / " + p[0]
                  : t.sold + t.guest + " / " + (t.total - t.closed)) +
                "</span></div>"
              );
            })
            .join("") +
          "</div>";
      }
      if (id === "printqueue" || id === "marina") {
        let pier = id === "marina",
          limit = pier ? Math.max(p[0], count) : sum;
        $("coverage").innerHTML =
          '<div class="newviz"><b>' +
          (pier ? "İskele boyunca yerleşim (m)" : "Yazıcı çalışma planı (dk)") +
          "</b>" +
          Array.from(
            { length: pier ? 1 : machines.length },
            (_, j) =>
              '<div style="margin-top:12px">' +
              (pier
                ? "İskele " + fmt(p[0]) + " m"
                : "Yazıcı " + (j + 1) + " · " + fmt(machines[j]) + " dk") +
              '</div><div style="position:relative;height:32px;background:#8882;border-radius:6px;overflow:hidden">' +
              displays
                .map((d, i) =>
                  j !== d.j
                    ? ""
                    : '<span title="' +
                      esc(d.name) +
                      '" style="position:absolute;inset-block:0;left:' +
                      (100 * d.start) / limit +
                      "%;width:" +
                      (100 * d.t) / limit +
                      "%;background:" +
                      ["#5845bc", "#11776c", "#a24c24", "#40619e"][i % 4] +
                      ';color:white;line-height:32px;text-align:center;overflow:hidden;white-space:nowrap">' +
                      esc(d.name) +
                      "</span>",
                )
                .join("") +
              (pier && aux < 0
                ? '<i style="position:absolute;inset-block:0;border-left:3px dashed red;left:' +
                  (100 * p[0]) / limit +
                  '%"></i>'
                : "") +
              "</div>",
          ).join("") +
          "</div>";
      }
      if (derived) {
        let header = derived.head
            .map((h) => "<th>" + esc(h) + "</th>")
            .join(""),
          lines = derived.out
            .map(
              (r, i) =>
                '<tr class="' +
                (!i && id === "league" ? "leader" : "") +
                '">' +
                r
                  .map(
                    (v) =>
                      "<td>" +
                      esc(typeof v === "number" ? fmt(v) : v) +
                      "</td>",
                  )
                  .join("") +
                "</tr>",
            )
            .join("");
        $("coverage").innerHTML =
          '<div class="derived"><h3>' +
          derived.title +
          '</h3><div class="sheetbox"><table id="derived"><thead><tr>' +
          header +
          "</tr></thead><tbody>" +
          lines +
          "</tbody></table></div></div>";
      }
      if (boxes.length) {
        $("coverage").insertAdjacentHTML(
          "afterbegin",
          '<div class="newviz cutscroll"><b>Kesim görünümü</b>' +
            boxes
              .map(
                (b, i) =>
                  "<span>Çıta " +
                  (i + 1) +
                  " · " +
                  fmt(b.left) +
                  ' mm artık</span><div class="barCut">' +
                  b.items
                    .map(
                      (part) =>
                        '<b title="' +
                        esc(part.name) +
                        " · " +
                        part.length +
                        ' mm" style="background:' +
                        ["#6546c1", "#047f72", "#bd4f35", "#455da8"][
                          part.i % 4
                        ] +
                        ";width:" +
                        (part.length * 100) / p[0] +
                        '%">' +
                        part.length +
                        "</b>",
                    )
                    .join("") +
                  "</div>",
              )
              .join("") +
            "</div>",
        );
      }
      if (id === "laundry") {
        let colors = ["#7152d4", "#107462", "#a64333", "#2b62bd", "#965294"];
        let graphic = timeline
          .map((lane, i) =>
            lane.length
              ? '<div class="lane"><strong>M' +
                (i + 1) +
                "</strong><div>" +
                lane
                  .map((t) => {
                    let text =
                      t.label +
                      " · " +
                      clock(p[2] + t.start) +
                      " – " +
                      clock(p[2] + t.end);
                    return (
                      '<span aria-label="' +
                      esc(text) +
                      '" title="' +
                      esc(text) +
                      '" style="background:' +
                      colors[t.i % colors.length] +
                      ";width:" +
                      (100 * (t.end - t.start)) / aux +
                      '%">' +
                      esc(t.label) +
                      "</span>"
                    );
                  })
                  .join("") +
                "</div></div>"
              : "",
          )
          .join("");
        $("coverage").insertAdjacentHTML(
          "afterbegin",
          '<div class="machinePlan"><strong>Makine doluluk çizelgesi</strong><div class="laneScale"><small>' +
            clock(p[2]) +
            "</small><small>" +
            clock(p[2] + aux) +
            "</small></div>" +
            graphic +
            "</div>",
        );
      }
      if (id === "hire" || id === "sprint") {
        let target = 4;
        Array.from($("derived").tBodies[0].rows).forEach((tr, i) => {
          if (derived.out[i][target] > 0)
            tr.cells[target].classList.add("alert");
        });
      }
      if (notice)
        $("coverage").insertAdjacentHTML(
          "afterbegin",
          '<div class="' +
            (warn ? "sectorWarn" : "sectorGood") +
            '">' +
            esc(notice) +
            "</div>",
        );
      if (seats.length)
        $("coverage").insertAdjacentHTML(
          "afterbegin",
          '<div class="tablesPlan">' +
            seats
              .map(
                (s) =>
                  '<div class="seats"><strong>Masa ' +
                  s.id +
                  "<em>" +
                  (p[0] - s.free) +
                  " / " +
                  p[0] +
                  "</em></strong>" +
                  (p[0] <= 40
                    ? '<div class="places">' +
                      '<i class="taken"></i>'.repeat(p[0] - s.free) +
                      "<i></i>".repeat(s.free) +
                      "</div>"
                    : '<div class="meter"><i style="width:' +
                      (100 * (p[0] - s.free)) / p[0] +
                      '%"></i></div>') +
                  "<p>" +
                  s.groups
                    .map((g) => esc(g.name) + " (" + g.k + ")")
                    .join(" · ") +
                  "</p></div>",
              )
              .join("") +
            "</div>",
        );
      if (bars.length) {
        let m =
          id === "translate"
            ? 100
            : Math.max(...bars.map((v) => v[1]), 0.000001);
        $("coverage").innerHTML =
          '<div class="newviz"><b>' +
          (chartTitle ||
            {
              energy: "Tüketim (kWh)",
              translate: "Tamamlanan (%)",
              clean: "Haftalık saat",
              waste: "Kalan atık (kg)",
            }[id]) +
          "</b>" +
          bars
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(
              ([k, v]) =>
                '<div class="vrow"><span>' +
                esc(k) +
                "</span><strong>" +
                fmt(v) +
                '</strong><div class="meter"><i style="width:' +
                (v * 100) / m +
                '%"></i></div></div>',
            )
            .join("") +
          "</div>";
      }
      if (id === "network")
        $("coverage").insertAdjacentHTML(
          "afterbegin",
          "<small>Toplam süre · " + duration(count) + " (sa:dk:sn)</small>",
        );
      data = {
        derived,
        out,
        stats,
        title: val("job").trim() || title,
        subtitle: params
          .map(([k], i) => k + " " + val("param" + i))
          .join("   ·   "),
      };
    } catch (e) {
      $("invalid").textContent =
        e.cause === "user" ? e.message : "Girdileri kontrol et.";
    }
  }
  $("body").oninput = (e) => {
    let t = e.target;
    if (["payload", "loadProject"].includes(t.id)) return;
    if (t.dataset.row !== undefined)
      rows[+t.dataset.row][+t.dataset.col] = t.value;
    example = false;
    update();
  };
  $("records").onclick = (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-earlier") || b.hasAttribute("data-later")) {
      let i = +(b.dataset.earlier ?? b.dataset.later),
        j = i + (b.hasAttribute("data-earlier") ? -1 : 1);
      [rows[i], rows[j]] = [rows[j], rows[i]];
    } else rows.splice(+b.dataset.delete, 1);
    example = false;
    draw();
  };
  $("addRow").onclick = () => {
    if (rows.length >= 200) return error("200 satır sınırına ulaştın.");
    rows.push(template());
    example = false;
    draw();
    $("records").lastElementChild.querySelector("input").focus();
  };
  function resetLedger(demo) {
    if (
      !example &&
      rows.length &&
      !confirm("Tablodaki veriler değişecek. Devam edilsin mi?")
    )
      return;
    rows = demo ? sample.map((r) => r.map(String)) : [template()];
    example = demo;
    params.forEach((a, i) => ($("param" + i).value = a[1]));
    $("job").value = title;
    draw();
  }
  $("blank").onclick = () => resetLedger(false);
  $("demo").onclick = () => resetLedger(true);
  function validate(a) {
    if (
      !Array.isArray(a) ||
      a.length > 200 ||
      a.some(
        (r) =>
          !Array.isArray(r) ||
          r.length !== cols.length ||
          r.some(
            (x, j) =>
              typeof x !== "string" ||
              x.length > 120 ||
              (choices(j) && !choices(j).includes(x)),
          ),
      )
    )
      fail("Sütunları, seçenekleri ve 200 satır sınırını kontrol et.");
  }
  function paste(replace) {
    try {
      let input = val("payload").trim();
      if (!input) fail("Önce listeyi yapıştır.");
      let list = Papa.parse(input, {
        delimiter: input.includes("\t") ? "\t" : ";",
        skipEmptyLines: "greedy",
      }).data.map((r) => {
        if (r.length > cols.length)
          fail("Fazla sütun var. Yalnızca giriş sütunlarını yapıştır.");
        let a = template();
        r.forEach((v, i) => (a[i] = v.trim()));
        return a;
      });
      let next = replace ? list : [...rows, ...list];
      validate(next);
      if (
        replace &&
        !example &&
        rows.some((r) => r[0]) &&
        !confirm("Tablo değiştirilsin mi?")
      )
        return;
      rows = next;
      example = false;
      $("payload").value = "";
      $("pastePanel").open = false;
      draw();
    } catch (e) {
      report(e);
    }
  }
  $("append").onclick = () => paste(false);
  $("replaceRows").onclick = () => paste(true);
  $("saveProject").onclick = () => {
    let obj = {
      pratik: 1,
      id,
      title: val("job"),
      fields: params.map((_, i) => val("param" + i)),
      rows,
    };
    let a = document.createElement("a");
    a.href = url(new Blob([JSON.stringify(obj)], { type: "application/json" }));
    a.download = id + "-pratik.json";
    a.click();
  };
  $("openProject").onclick = () => $("loadProject").click();
  $("loadProject").onchange = async (e) => {
    let target = e.target,
      f = target.files[0];
    target.value = "";
    if (!f) return;
    try {
      if (f.size > 1e6) fail("Proje 1 MB sınırını aşıyor.");
      let obj = JSON.parse(await f.text());
      if (!target.isConnected) return;
      if (
        obj?.pratik !== 1 ||
        obj.id !== id ||
        typeof obj.title !== "string" ||
        !Array.isArray(obj.fields) ||
        obj.fields.length !== params.length ||
        obj.fields.some((x) => typeof x !== "string")
      )
        fail("Bu araca ait bir Pratik projesi seç.");
      validate(obj.rows);
      if (
        !example &&
        rows.some((r) => r[0]) &&
        !confirm("Mevcut çalışma değiştirilsin mi?")
      )
        return;
      rows = obj.rows;
      obj.fields.forEach((v, i) => ($("param" + i).value = v));
      $("job").value = obj.title;
      example = false;
      draw();
    } catch (e) {
      if (target.isConnected) report(e);
    }
  };
  draw();
  run(async (g) => {
    if (!data) fail($("invalid").textContent || "Tabloyu kontrol et.");
    let d = data.derived
        ? {
            ...data,
            out: data.derived.out,
            title: data.title + " · " + data.derived.title,
          }
        : data,
      head = data.derived?.head || [...cols, ...extra],
      pdf = await PDFDocument.create();
    let csv = Papa.unparse(
      [
        head,
        ...d.out.map((r) =>
          r.map((v) =>
            typeof v === "number" ? String(+v.toFixed(6)).replace(".", ",") : v,
          ),
        ),
      ],
      {
        delimiter: ";",
        escapeFormulae: /^\s*(?:[=+@\t\r]|-(?!\d+(?:,\d+)?$))/,
      },
    );
    for (let from = 0; from < d.out.length; from += 17) {
      if (g !== generation) return;
      let [c, x] = artboard(1684, 1190);
      paint(x, d.title, 70, 87, 48, "#242338", "left", 1270);
      paint(
        x,
        "Pratik   /   " + (1 + from / 17),
        1610,
        85,
        27,
        "#6845dc",
        "right",
      );
      paint(x, d.subtitle || title, 70, 144, 26, "#686678", "left", 1520);
      d.stats.forEach(([k, v], i) => {
        let pos = 70 + i * 520;
        x.fillStyle = "#eeeaff";
        x.fillRect(pos, 178, 500, 83);
        paint(x, k + "   " + fmt(v), pos + 18, 231, 30, "#5236b0", "left", 470);
      });
      let width = 1544 / (head.length + 0.7);
      function line(row, y, header = false) {
        let pos = 70;
        row.forEach((v, i) => {
          let w = i ? width : width * 1.7;
          paint(
            x,
            typeof v === "number" ? fmt(v) : v,
            pos + 7,
            y,
            header ? 23 : 24,
            header ? "#6851ac" : "#222338",
            "left",
            w - 14,
            header ? 800 : 500,
          );
          pos += w;
        });
      }
      line(head, 318, true);
      d.out.slice(from, from + 17).forEach((r, i) => {
        if (i % 2 === 0) {
          x.fillStyle = "#f4f4f9";
          x.fillRect(70, 341 + 44 * i, 1544, 44);
        }
        line(r, 372 + 44 * i);
      });
      paint(
        x,
        title + "   ·   " + d.out.length + " kayıt",
        70,
        1145,
        22,
        "#737085",
      );
      await putPage(pdf, c, true);
    }
    if (g !== generation) return;
    let drawing = null;
    if (id === "gallery") {
      let svg = document.querySelector("#coverage .elevation").cloneNode(true);
      svg.setAttribute("width", "1200");
      let vb = svg.getAttribute("viewBox").split(" ").map(Number);
      svg.setAttribute(
        "height",
        String(Math.max(1, Math.min(6000, Math.round((1200 * vb[3]) / vb[2])))),
      );
      drawing = new Blob([new XMLSerializer().serializeToString(svg)], {
        type: "image/svg+xml",
      });
    }
    let raw = d.derived
      ? Papa.unparse(
          [
            [...cols, ...extra],
            ...data.out.map((r) =>
              r.map((v) =>
                typeof v === "number"
                  ? String(+v.toFixed(6)).replace(".", ",")
                  : v,
              ),
            ),
          ],
          { delimiter: ";", escapeFormulae: true },
        )
      : "";
    let b = await pdf.save();
    if (g === generation)
      output(
        (raw
          ? "<small>PDF ve özet CSV · " + d.derived.title + "</small>"
          : "") +
          fields(
            link(new Blob([b], { type: "application/pdf" }), id + ".pdf"),
            link(
              new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
              id + ".csv",
            ),
            ...(drawing ? [link(drawing, "duvar.svg")] : []),
            ...(raw
              ? [
                  link(
                    new Blob(["\ufeff", raw], {
                      type: "text/csv;charset=utf-8",
                    }),
                    id + "-veriler.csv",
                  ),
                ]
              : []),
          ) +
          "<small>PDF’de uzun metinler kısaltılabilir. Tam hücre değerleri CSV dosyasındadır.</small>",
      );
  });
}
