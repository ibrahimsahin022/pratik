import { PDFDocument } from "pdf-lib";
import Papa from "papaparse";
import { sectorTools } from "./catalog.js";
import { $, icon, esc, fmt, norm, val, body, output, error, input, area, fields, action, fail } from "./ui.js";
import { generation, clear, url, link, report, run } from "./session.js";
import { artboard, paint, putPage } from "./studio.js";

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

export { ledger };
