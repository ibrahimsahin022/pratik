# Pratik

[![Pratik testleri](https://github.com/ibrahimsahin022/pratik/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/ibrahimsahin022/pratik/actions/workflows/test.yml)

[Canlı uygulama](https://pratik-47.ibrahim-adl-1988.chatgpt.site/) · [Çevrimdışı sürüm](https://github.com/ibrahimsahin022/pratik/releases/latest) · [Kullanım kılavuzu](docs/kullanim.md)

Pratik, dosya işlemleri ve iş planlaması için 87 Türkçe aracı tek bir HTML dosyasında birleştirir. 39 genel araç ve 48 sektörel çalışma tablosu tarayıcıda çalışır. Hesap veya sunucu kurulumu gerekmez.

![İki yazıcıya dağıtılan dört baskı işinin başlangıç ve bitiş süreleri](docs/baski-plani.png)

## Neler yapılabilir?

| İş | Örnek |
| --- | --- |
| Belgeler | PDF dosyalarını birleştirin, taranmış görsellerden Türkçe metin çıkarın. |
| Veri | Excel'den tablo yapıştırın, satırları temizleyin ve veri panosuna aktarın. |
| Görseller | Görselleri topluca sıkıştırın, QR kod ve yaka kartı oluşturun. |
| Planlama | Yazıcı kuyruğunu düzenleyin, oda rezervasyonlarındaki çakışmaları bulun veya otomatlar için toplama listesi çıkarın. |

## Hızlı başlangıç

Canlı uygulamayı açın veya sürümlerden **Pratik.html** dosyasını indirip tarayıcıda açın. **Sektörler → 3B baskı kuyruğu** üzerinden örnek işleri inceleyin. Yazıcı sayısını ikiden bire düşürdüğünüzde bitiş süresi 195 dakikadan 345 dakikaya çıkar.

Dosyalar cihazda işlenir. Türkçe OCR modeli pakete dahildir. Tema ve favoriler tarayıcıda tutulur. Sektör çalışmalarına daha sonra devam etmek için **Projeyi kaydet** ile JSON dosyasını indirin.

## Yerel geliştirme

Node.js 24 ve npm ile proje klasöründe çalıştırın.

```sh
npm ci
npm run build
node serve.cjs
```

[Yerel uygulamayı açın](http://127.0.0.1:47821/). Kaynak dosyalarını değiştirdikten sonra derlemeyi tekrarlayın ve sayfayı yenileyin. Derleme aynı içeriği `dist/index.html` ve `dist/Pratik.html` olarak üretir.

## Testler

Kurulu Chrome ile `npm test`, Edge ile `node test.cjs msedge` çalıştırın. Testler çevrimdışı dosyayı açar, araçları ve çıktıları sınar, harici HTTP isteklerini denetler. Yerel sunucu çalışırken ikinci terminalde `node mobile.cjs` komutu 320, 390, 768 ve 1280 piksel genişliklerde taşma kontrolü yapar.

## Proje yapısı

- `page.html` arayüz şablonunu ve stilleri içerir.
- `app.js` ana ekranı, tercihleri ve araç yönlendirmesini yönetir.
- `src/catalog.js` araç listesini, `src/ui.js` ortak arayüz işlevlerini, `src/session.js` sonuçları, geçici bağlantıları ve işlem iptalini yönetir.
- `src/files.js`, `media.js`, `pdf.js` ve `images.js` dosya, PDF, görüntü ve OCR işlemlerini içerir. Diğer araçlar işlevlerine göre ayrı modüllerdedir.
- `node regression.cjs` derlenmiş dosyada sayı taşmasını ve PDF sayfa sınırını çevrimdışı Chrome ile sınar.
- `build.cjs` JavaScript, simgeler, yazı tipi, OCR verileri ve bağımlılık lisanslarını paketler.
- `package-lock.json` bağımlılık sürümlerini sabitler.

Üçüncü taraf bileşenlerin lisansları uygulamanın Yardım bölümündedir.
