# Pratik kullanım kılavuzu

## Kullanım

- Arama kutusuna araç adı veya işlem yazın. Klavyeden / ile aramaya geçebilirsiniz.
- Yıldız ile favori ekleyin. Favoriler, tema ve en son açılan araçların kimlikleri tarayıcının yerel depolama alanında saklanır. Yardım menüsünden sıfırlanabilir.
- Dosyaları seçin veya yükleme alanına bırakın. Birleştirme sırasında yukarı ve aşağı düğmeleriyle sıralamayı değiştirin. İşlem sonunda indir bağlantısını kullanın. Araç kapanınca kaydedilmemiş sonuçlar ekrandan silinir.
- Excel verilerini sütun başlıklarıyla kopyalayıp tablo araçlarına yapıştırın. Metin olarak işlenir. Çalışma kitabı biçimlendirmesi aktarılmaz. Ondalıklı sayılar için sütun özetindeki bölgesel biçimi seçin.
- İnternet üzerinden kullanırken bağlantı düğmesi yalnızca aracın adresini kopyalar. İçerik ve dosyalar bağlantıya eklenmez. Çevrimdışı kullanım için HTML dosyasını bilgisayara kaydedin.
- Dosya araçlarında toplam 100 MB, 200 dosya sınırı vardır. Tablo dosyası içe aktarma sınırı 5 MB. Çok büyük belgeler veya görseller tarayıcının bellek sınırına takılabilir. Şifreli PDF’ler desteklenmez. PDF dönüştürmelerinde etkileşimli formlar ve dijital imzalar korunmayabilir. Görüntü işlemleri hareketsiz çıktılar üretir.
- Metin ve tablo araçları UTF-8 kullanır. Eşleştirme, ilk tablodaki satır sırasını korur. İkinci tabloda aynı anahtara sahip iki kayıt varsa kullanıcıdan düzeltme istenir.
- Dönüştürülmüş dosyaları kullanmadan önce kontrol edin ve özgün dosyaları saklayın.

## Dosya ve metin araçları

Sıralama menüsünden “Yeni eklenenler” seçilince sekiz araç ilk iki sırada görünür.

- Görselden metin aracı basılı Türkçe yazıları cihazdaki Tesseract motoruyla okur. Sonuç düzenlenebilir. El yazısı, düşük çözünürlük ve eğik çekim hatalara yol açabilir.
- Belge tara aracına bir fotoğraf ekleyin, mor noktaları sayfanın köşelerine taşıyın. Renk, gri veya siyah beyaz görünümü seçip belgeyi hazırlayın. PDF ve JPEG seçenekleri bulunur.
- Barkod oluştur aracı CODE128, EAN13 ve EAN8 destekler. Kendi ürün numaranızı girin. Ticari kod tahsisi yapmaz.
- Toplu adlandırma aracı, dosya sırasını ve uzantıları koruyarak ZIP indirir.
- PDF numaralandırma, seçilen sayfa konumuna sabit numara basar. Altta veya üstteki mevcut metinlerle çakışmadığını kontrol edin.
- Filigran aracı tek fotoğraf için PNG, birden fazla fotoğraf için ZIP verir.
- Dijital kartvizit iletişim bilgilerini VCF ve QR biçimlerinde üretir. Kartı gören herkes bilgileri okuyabilir.
- Takvim etkinliği cihazın saat dilimini kullanır. ICS dosyasını takvime aktardıktan sonra hatırlatma ayarını kontrol edin. Uygulama davet veya e-posta göndermez.

Metin tanıma motoru ve Türkçe dil verisi dosyaya gömülüdür. İşlemler sırasında harici sunucudan model indirilmez.

## Çalışma alanları

Ana sayfanın üstündeki üç alanı arama, kategori veya yeni eklenenler sıralamasıyla da bulabilirsiniz.

- Veri panosu CSV ve TSV dosyalarını veya Excel’den kopyalanan tabloyu kabul eder. İlk satırda farklı sütun adları olmalıdır. Gruplama ve değer sütunlarını seçin. İlk 10 grup grafikte, tüm gruplar PDF ve CSV özetinde görünür. Üst sınırlar 3 MB, 30.000 satır, 120 sütun ve 500 gruptur.
- Fotoğraf otomasyonu tek işlemde en çok 80 dosya ve 100 MB kabul eder. Web, ürün ve portfolyo ayarlarıyla başlayıp boyutu, kadrajı, filigranı, dosya adını ve çıktı biçimini değiştirebilirsiniz. Şeffaf alanlar beyaz olur. Fotoğrafı panodan da yapıştırabilirsiniz.
- Yaka kartı atölyesi en çok 200 satırlık bir listeden A4 sayfalara 6 veya 8 kart yerleştirir. Kod sütunu QR kodda doğrudan yer alır. Baskı öncesinde bir deneme kartı okutun. Uzun metinler alana sığması için kısaltılır.
- Tablo temizleme, dönüştürme veya eşleştirme araçlarının CSV ve TSV sonuçlarını dosya indirmeden veri panosuna veya yaka kartı atölyesine aktarabilirsiniz. Aktarılan içerik adres çubuğuna yazılmaz.

Veri panosu ve kart atölyesinde ilk açılışta örnek veriler vardır. Verileri değiştirin veya Temizle düğmesini kullanın.

## Sektör araçları

Sektörler sekmesinden 48 düzenlenebilir tabloya erişebilirsiniz. Her biri örnek değerlerle açılır. Boş başla düğmesiyle sıfırlayın veya Excel’den başlık olmadan en fazla 200 satır yapıştırın. Çalışmayı sürdürmek için Projeyi kaydet ile JSON indirin ve aynı araçta Proje aç ile yükleyin. Otomatik kayıt yoktur. Dosyaları paylaşırken kişisel verileri kontrol edin. PDF kısa görünüm, CSV ise tablo verilerini içerir.

- Perakende · Eşik altındaki veya eşikteki stok için sipariş adetleri.
- İnsan kaynakları · Pazartesi başlayan haftalık vardiya planı, kişi başına saat ve günlük ekip büyüklüğü.
- İnşaat · Aynı tür malzemenin net alanı, fire payı ve tam paket sayısı.
- Eğitim · Günlük sınıf listesi ve yoklama özeti.
- Yeme içme · Tarifin hedef kişi sayısına göre ölçeklenmesi.
- Lojistik · Taşıyıcıya göre ayarlanabilen hacim böleni ve koli bazında hesap.
- Tarım · Net dikim yüzeyi ve girilen aralıklara göre fide adedi.
- Turizm · Oda bazında çakışma kontrolü, gece sayısı ve seçilen gün dolu oda sayısı. Bu araç harici rezervasyon sistemleriyle eşitleme yapmaz.

## İşletme araçları

Ana sayfadaki sektör seçicisi tek bir iş alanına göre filtreleme yapar. Sektörler sekmesi 48 aracın tamamını gösterir. Çalışmalar bu araçlarda cihazdaki JSON dosyasına kaydedilir ve aynı araçtan açılır.

- Güzellik salonu · Tek günlük randevu çizelgesi, çalışan bazında çakışma ve ara süresi kontrolü.
- Matbaa · Ürün ölçülerini kesim payı dahil girin. İki düz ızgara karşılaştırılır. Ön izleme ilk işe aittir. Karışık yönlü yerleşim hesaplanmaz.
- Teknik servis · İş emirleri, teslim tarihi ve gecikme kontrolü.
- Tekstil · Parça başına kumaş, fire ve top ihtiyacı. Kesim artıkları yeniden kullanılabilir kabul edilir.
- Üretim · Partilerde kontrol edilen ürün adedi üzerinden ağırlıklı kusur oranı.
- Filo yönetimi · Aynı döneme ait kilometre, litre ve yakıt tutarı üzerinden tüketim karşılaştırması.
- Pazarlama · Kampanyalar için tıklama oranı, sonuç başına maliyet ve toplam harcama.
- Medya · Bölüm sırasına göre geçiş süreleri dahil yayın başlangıçları ve ertesi güne geçişler.

## Sektörel hesaplamalar

- Spor · Maç skorlarından galibiyet, beraberlik, mağlubiyet, averaj ve puan hesaplanır. Eşitlik sırası averaj, atılan gol ve takım adıdır.
- Marangozluk · En uzun parçalar önce, yeterli yeri olan ve en az boşluk bırakacak çıtaya yerleştirilir. Aynı stok boyu kullanılır. Kesim payı son parça dahil her parça için ayrılır. 500 parçaya kadar öneri üretir ve en az malzeme kullanımını garanti etmez.
- Kütüphane · Kitap kodu, üye kodu ve ödünç gününden iade tarihi ve geciken kayıtlar çıkarılır.
- Gayrimenkul · Net alanı ve bütçeyi karşılayan ilanlar metrekare başına fiyata göre listelenir.
- Çeviri · Ortak günlük kelime kapasitesi, en yakın teslimden başlayarak projelere dağıtılır. Her takvim günü çalışma günü sayılır.
- Enerji · Cihaz gücü, kullanım süresi ve girilen birim fiyat ile yaklaşık tüketim ve tutar hesaplanır. Örnek fiyat güncel tarife değildir.
- Temizlik · Kullanıcının girdiği çalışma hızı ve haftalık saatlere göre ekip sayısı hesaplanır.
- Geri dönüşüm · Ayrıştırma oranı toplam ağırlık üzerinden hesaplanır.

Puan tablosu veya kesim listesi gibi ikinci bir tablo oluştuğunda PDF ve özet CSV bu tabloyu içerir. Ayrı veriler CSV dosyasında girişler ve satır sonuçları bulunur. Düzenlemeye devam etmek için JSON proje dosyasını kaydedin.

## Planlama tabloları

- Organizasyon · Büyük gruplar önce yerleştirilir. Bir grup bir masaya sığmıyorsa grup büyüklüğünü veya masa kapasitesini değiştirin. Plan en az sayıda masayı garanti etmez.
- Ekipman kiralama · Aynı tür ekipmanın tüm kiralamalarını tek tabloda planlayın. İade günü boş kabul edilir. Ek ihtiyaç en yoğun gündeki stok açığıdır.
- Çiçekçilik · Aynı türü tek satırda toplayın. Buket sayısı ilk tükenecek malzemeye göre belirlenir. Eksik miktarlar için alış listesi çıkarılır.
- Çamaşırhane · Eşit kapasiteli en fazla 50 makine ve 250 tur için plan oluşturur. Farklı partiler birleştirilmez. Son turda makine kısmen doldurulabilir.
- Çağrı merkezi · Gerçekleşen yanıt oranı ve işlem saatleri, dönem bazında verilen çağrı sayılarından hesaplanır.
- Yazılım · Sprint için net saatleri ve iş günlerini girin. Aynı kişiye atanan görevler toplanır. Aynı isimli çalışanlar için farklı kodlar kullanın.
- Su yönetimi · Sayaç endeksleri metreküp, günlük ortalamalar litre cinsindendir. Karşılaştırma dönemi tüm satırlarda aynıdır.
- Seramik · Ölçülmüş doğrusal küçülme oranını girin. Ölçüler iki yönde aynı oranda küçülme varsayımıyla hesaplanır.

## Etkinlik ve kapasite planlaması

- Sanat galerisi · Ölçüler santimetredir. Çerçeve dış ölçülerini girin. Birden çok eser için kenar payları sabit, aradaki boşluklar eşittir. Duvar çizimi SVG olarak indirilebilir.
- Toplu taşıma · Durakları sıraya koyun. Önce inenler, ardından binenler işlenir. Grafik, yolcu sayısını ve kapasitenin aşıldığı durakları gösterir.
- Fotoğrafçılık · 1 GB, 1000 MB olarak hesaplanır. Tahmini kart sayısı büyük dosyalar önce yerleştirilerek bulunur. Ek kopyalar toplam depolama hesabına girer.
- Yayıncılık · Kapak hariç iç sayfalara aynı boyda tam formalar uygulanır. Kalan boş sayfalar ayrıca gösterilir.
- Telekomünikasyon · Aktarım sürelerinin toplamı, ardışık aktarımlar ve sabit etkin hız varsayımıyla hesaplanır.
- Otopark · Tarifeyi kullanıcı belirler. Ücretsiz dakika düştükten sonra her başlayan dilim ücretlendirilir. Bir günden kısa parklar içindir.
- Sivil toplum · Aynı kodu kullanan gönüllünün farklı etkinliklerdeki süreleri toplanır. Bir katkı kaydı en fazla 24 saat olabilir.
- Sahne sanatları · Doluluk ve satışa açık koltuk sayısı bloklara göre gösterilir. Kullanıma kapalı koltuklar doluluk oranına dahil değildir.

## Üretim ve hizmet araçları

- 3B baskı · 3B baskı kuyruğu — Baskıları yazıcılara dağıt, bitiş süresini ve filament ihtiyacını gör.
- Marina · İskele yerleşimi — Tekne enleri ve aralıklarla iskelede kalan yeri ölç.
- Arıcılık · Bal hasadı — Dara düşerek net balı, kovan verimini ve dolacak kavanozları bul.
- Hayvan pansiyonu · Mama hazırlığı — Konaklama süresine göre mama ihtiyacını tür bazında birleştir.
- Pazar araştırması · Anket kotası — Katılımcı gruplarında eksik görüşmeleri ve yeni davet sayısını bul.
- Otomat işletmeciliği · Otomat ikmali — Dolum rotasına çıkmadan önce ürünleri makinelere göre topla.
- Takı tasarımı · Boncuk dizimi — Kapama payına göre boncuk sayısını ve bitmiş takı boyunu hesapla.
- Ses kayıt stüdyosu · Stüdyo kayıt alanı — Kanal, süre ve örnekleme hızından ham ses boyutunu hesapla.
