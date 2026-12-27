const { chromium } = require("playwright-core"),
  fs = require("fs"),
  { PDFDocument } = require("pdf-lib"),
  { PNG } = require("pngjs"),
  assert = require("node:assert/strict"),
  { unzipSync } = require("fflate");
const { pathToFileURL } = require("node:url"),
  path = require("path");
(async () => {
  let b = await chromium.launch({ channel: process.argv[2] || "chrome" });
  let p = await b.newPage({ acceptDownloads: true }),
    errors = [],
    requests = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push(r.url());
  });
  p.setDefaultTimeout(18000);
  p.on("pageerror", (e) => console.log(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  let click = (s) => p.click(s),
    v = (s) => p.inputValue("#" + s),
    txt = (s = "#out") => p.innerText(s),
    fill = (id, s) => p.fill("#" + id, s),
    sel = (id, index) => p.selectOption("#" + id, { index }),
    go = async () => {
      await click("#go");
      await p.waitForFunction(() => !document.getElementById("go").disabled);
      let e = await txt("#error");
      if (e) throw Error(e);
    },
    answer = () => v("answer");
  let file = (name, buffer, mimeType = "application/pdf") => ({
    name,
    mimeType,
    buffer: Buffer.from(buffer),
  });
  async function pdf(...ws) {
    let d = await PDFDocument.create();
    ws.forEach((w) => d.addPage([w, 500]));
    return file("test" + ws[0] + ".pdf", await d.save());
  }
  let a = await pdf(101, 102, 103),
    d = await pdf(201),
    png = new PNG({ width: 320, height: 200 });
  for (let i = 0; i < png.data.length; i += 4) {
    png.data[i] = 255;
    png.data[i + 1] = 128;
    png.data[i + 2] = 0;
    png.data[i + 3] = 255;
  }
  let img = file("örnek.png", PNG.sync.write(png), "image/png");
  async function load(...args) {
    await p.setInputFiles("#file", args);
  }
  async function download() {
    let [dl] = await Promise.all([p.waitForEvent("download"), click(".dl")]);
    return fs.readFileSync(await dl.path());
  }
  async function doc() {
    return PDFDocument.load(await download());
  }
  let cell = (i, j) =>
    p.locator('[data-row="' + i + '"][data-col="' + j + '"]');
  async function outputs(id) {
    await go();
    let pdf = await doc();
    assert.ok(pdf.getPageCount() > 0);
    let [dl] = await Promise.all([
      p.waitForEvent("download"),
      click('a[download="' + id + '.csv"]'),
    ]);
    assert.ok(fs.readFileSync(await dl.path(), "utf8").includes(";"));
  }
  let cases = {
    printqueue: async () => {
      assert.equal(await txt("#cell3-2"), "195");
      assert.equal(await txt("#cell2-0"), "2");
      await click('[data-later="0"]');
      assert.equal(await txt("#cell2-0"), "1");
      await fill("param0", "1");
      assert.equal(await txt("#cell3-2"), "345");
      await outputs("printqueue");
    },
    marina: async () => {
      assert.equal(await txt("#cell1-0"), "5");
      await fill("param0", "15");
      assert.match(await txt(".sectorWarn"), /aşıldı/);
      await fill("param0", "20");
      await outputs("marina");
    },
    apiary: async () => {
      assert.equal(await txt("#cell0-2"), "115");
      assert.equal(await txt("#cell0-3"), "250");
      await cell(0, 3).fill("104");
      assert.match(await txt("#invalid"), /Dara/);
      await cell(0, 3).fill("5");
      await outputs("apiary");
    },
    petstay: async () => {
      assert.equal(await txt("#cell2-1"), "0");
      assert.equal(
        await txt("#derived tbody tr:first-child td:last-child"),
        "220",
      );
      await cell(2, 4).fill("0");
      assert.equal(
        await txt("#derived tbody tr:first-child td:last-child"),
        "340",
      );
      await outputs("petstay");
    },
    surveyquota: async () => {
      assert.equal(await txt("#cell0-1"), "80");
      assert.equal(await txt("#cell1-2"), "4");
      await cell(0, 3).fill("101");
      assert.match(await txt("#invalid"), /100/);
      await cell(0, 3).fill("30");
      assert.equal(await txt("#cell0-1"), "94");
      await outputs("surveyquota");
    },
    vending: async () => {
      assert.equal(
        await txt("#derived tbody tr:first-child td:last-child"),
        "45",
      );
      await cell(0, 3).fill("41");
      assert.match(await txt("#invalid"), /kapasite/);
      await cell(0, 3).fill("12");
      await outputs("vending");
    },
    beads: async () => {
      assert.equal(await txt("#cell0-0"), "20");
      assert.equal(await txt("#cell0-1"), "17,5");
      await cell(0, 2).fill("180");
      assert.match(await txt("#invalid"), /boncuk/);
      await cell(0, 2).fill("15");
      await outputs("beads");
    },
    pcm: async () => {
      assert.equal(await txt("#cell0-0"), "1.036,8");
      await cell(0, 3).fill("17");
      assert.match(await txt("#invalid"), /Bit/);
      await cell(0, 3).fill("16");
      assert.equal(await txt("#cell0-0"), "691,2");
      await outputs("pcm");
    },
    gallery: async () => {
      assert.equal(await txt("#cell0-1"), "70");
      assert.equal(await txt("#cell1-0"), "185");
      assert.equal(await p.locator(".elevation rect").count(), 4);
      await click('[data-later="0"]');
      assert.equal(await txt("#cell0-1"), "90");
      await fill("param0", "300");
      assert.match(await txt("#invalid"), /aşıyor/);
      await fill("param0", "500");
      await outputs("gallery");
      let [svgDownload] = await Promise.all([
        p.waitForEvent("download"),
        click('a[download="duvar.svg"]'),
      ]);
      let xml = fs.readFileSync(await svgDownload.path(), "utf8");
      assert.equal(
        await p.evaluate(
          (s) =>
            new DOMParser()
              .parseFromString(s, "image/svg+xml")
              .querySelectorAll("rect").length,
          xml,
        ),
        4,
      );
    },
    routeplan: async () => {
      assert.equal(await txt("#cell1-0"), "41");
      assert.equal(await txt("#cell1-2"), "1");
      assert.equal(await txt("#cell3-0"), "0");
      await cell(0, 2).fill("1");
      assert.match(await txt("#invalid"), /inemez/);
      await cell(0, 2).fill("0");
      await outputs("routeplan");
    },
    photospace: async () => {
      assert.match(await txt("#summary"), /Yedekli GB\s*151,2/);
      assert.match(await txt("#summary"), /Kart\s*2/);
      await cell(2, 2).fill("65000");
      assert.match(await txt("#invalid"), /kapasitesini/);
      await cell(2, 2).fill("1500");
      await outputs("photospace");
      await fill("param0", "1");
      await cell(2, 2).fill("600");
      await cell(0, 2).fill("600");
      await cell(1, 2).fill("600");
      assert.match(await txt("#summary"), /Kart\s*2\.412/);
    },
    edition: async () => {
      assert.equal(await txt("#cell0-0"), "12");
      assert.equal(await txt("#cell0-1"), "14");
      await cell(0, 2).fill("15");
      assert.match(await txt("#invalid"), /katı/);
      await cell(0, 2).fill("16");
      await outputs("edition");
    },
    network: async () => {
      assert.equal(await txt("#cell0-1"), "00:15:00");
      assert.equal(await txt("#cell1-1"), "00:37:30");
      assert.match(await txt("#coverage"), /00:52:30/);
      await fill("param0", "101");
      assert.ok(await txt("#invalid"));
      await fill("param0", "80");
      await outputs("network");
    },
    garage: async () => {
      assert.equal(await txt("#cell0-2"), "0");
      assert.equal(await txt("#cell1-2"), "60");
      assert.equal(await txt("#cell2-0"), "45");
      assert.equal(await txt("#cell2-2"), "20");
      await fill("param1", "0");
      assert.ok(await txt("#invalid"));
      await fill("param1", "30");
      await outputs("garage");
    },
    volunteer: async () => {
      assert.equal(
        await txt("#derived tbody tr:first-child td:last-child"),
        "345",
      );
      assert.match(await txt("#summary"), /9,75/);
      await cell(0, 3).fill("60");
      assert.ok(await txt("#invalid"));
      await cell(0, 3).fill("30");
      await outputs("volunteer");
    },
    theatre: async () => {
      assert.equal(await txt("#cell0-0"), "21");
      assert.match(await txt("#summary"), /Boş\s*44/);
      await cell(0, 2).fill("120");
      assert.match(await txt("#invalid"), /kapasitesi/);
      await cell(0, 2).fill("84");
      await outputs("theatre");
    },
    seating: async () => {
      assert.equal(await p.locator(".seats").count(), 3);
      assert.equal(await p.locator(".taken").count(), 18);
      assert.equal(await txt("#cell0-0"), await txt("#cell2-0"));
      await cell(0, 1).fill("9");
      assert.match(await txt("#invalid"), /sığmıyor/);
      await fill("param0", "10");
      assert.equal(await p.locator(".taken").count(), 22);
      await outputs("seating");
    },
    hire: async () => {
      assert.match(await txt("#summary"), /En yüksek talep\s*11/);
      assert.equal(await p.locator("#derived td.alert").count(), 1);
      assert.match(await txt("#summary"), /Açık olan gün\s*2/);
      assert.equal(await txt("#cell2-1"), "Uygun");
      await fill("param0", "11");
      assert.equal(await txt("#cell1-1"), "Uygun");
      await outputs("hire");
      await cell(0, 3).fill(await cell(0, 2).inputValue());
      assert.match(await txt("#invalid"), /sonra/);
    },
    bouquet: async () => {
      assert.match(await txt("#summary"), /Stoktan buket\s*9/);
      assert.match(await txt("#summary"), /Eksik dal\s*14/);
      assert.equal(await p.locator("#derived tbody tr").count(), 2);
      await outputs("bouquet");
      await fill("param0", "9");
      assert.match(await txt("#coverage"), /yeterli/);
      await cell(1, 0).fill("GÜL");
      assert.match(await txt("#invalid"), /tek satır/);
    },
    laundry: async () => {
      assert.match(await txt("#summary"), /Geçen dakika\s*150/);
      assert.equal(await txt("#cell1-1"), "10:30");
      let jobs = await p
        .locator("#derived tbody tr")
        .evaluateAll((a) =>
          a.map((r) => Array.from(r.cells, (c) => c.innerText)),
        );
      let free = {};
      assert.equal(jobs.length, 6);
      assert.equal(await p.locator(".lane span").count(), 6);
      for (let [machine, part, weight, start, end] of jobs) {
        assert.ok(!free[machine] || free[machine] <= start);
        free[machine] = end;
        assert.ok(Number(weight) <= 10);
      }
      await fill("param2", "23:50");
      assert.match(await txt("#cell1-1"), /02:20/);
      await outputs("laundry");
      await fill("param0", "0");
      assert.ok(await txt("#invalid"));
    },
    calls: async () => {
      assert.match(await txt("#summary"), /84,210526/);
      assert.equal(await txt("#cell0-2"), "5,4");
      await cell(0, 2).fill("121");
      assert.match(await txt("#invalid"), /aşamaz/);
      await cell(0, 2).fill("120");
      await outputs("calls");
    },
    sprint: async () => {
      assert.equal(await txt("#cell0-0"), "113,333333");
      assert.equal(
        await txt("#derived tbody tr:first-child td:nth-child(5)"),
        "4",
      );
      await fill("param1", "7");
      assert.match(await txt("#coverage"), /sığıyor/);
      await outputs("sprint");
    },
    meter: async () => {
      assert.equal(await txt("#cell0-1"), "500");
      assert.equal(await txt("#cell0-2"), "25");
      await cell(0, 2).fill("139");
      assert.match(await txt("#invalid"), /küçük/);
      await cell(0, 2).fill("155");
      await cell(0, 3).fill("0");
      assert.equal(await txt("#cell0-2"), "—");
      await outputs("meter");
    },
    clay: async () => {
      assert.equal(await txt("#cell1-0"), "25");
      assert.equal(await txt("#cell1-1"), "37,5");
      await cell(0, 3).fill("100");
      assert.match(await txt("#invalid"), /100/);
      await cell(0, 3).fill("0");
      assert.equal(await txt("#cell0-1"), "15");
      await outputs("clay");
    },
    league: async () => {
      assert.equal(
        await txt("#derived tbody tr:first-child td:first-child"),
        "Mavi",
      );
      assert.equal(
        await txt("#derived tbody tr:first-child td:last-child"),
        "4",
      );
      await cell(0, 1).fill("MAVİ");
      assert.match(await txt("#invalid"), /kendiyle/);
      await cell(0, 1).fill("Yeşil");
      await cell(0, 2).fill("0");
      assert.equal(
        await txt("#derived tbody tr:first-child td:last-child"),
        "6",
      );
      await outputs("league");
      assert.equal(await p.locator("#out a").count(), 3);
      let [raw] = await Promise.all([
        p.waitForEvent("download"),
        click('a[download="league-veriler.csv"]'),
      ]);
      assert.ok(
        fs.readFileSync(await raw.path(), "utf8").includes("Mavi;Yeşil;0;1"),
      );
      await cell(0, 2).fill("1");
      await cell(1, 2).fill("1");
      await cell(2, 2).fill("1");
      await cell(2, 3).fill("1");
      assert.equal(
        await txt("#derived tbody tr:first-child td:first-child"),
        "Beyaz",
      );
    },
    timber: async () => {
      assert.equal(await p.locator(".barCut").count(), 2);
      assert.equal(await p.locator("#derived tbody tr").count(), 6);
      assert.match(await txt("#summary"), /1\.182/);
      await cell(0, 1).fill("3000");
      assert.match(await txt("#invalid"), /stok boyunu/);
      await fill("param1", "0");
      assert.equal(await txt("#invalid"), "");
      await outputs("timber");
    },
    books: async () => {
      assert.match(await txt("#cell0-1"), /3 gün geçti/);
      assert.equal(await txt("#cell1-1"), "Bugün");
      await cell(1, 0).fill("K-004");
      assert.match(await txt("#invalid"), /iki kez/);
      await cell(0, 3).selectOption("İade edildi");
      assert.equal(await txt("#invalid"), "");
      await outputs("books");
    },
    estate: async () => {
      assert.equal(await txt("#cell0-0"), "35.000");
      assert.equal(await p.locator("#derived tbody tr").count(), 1);
      await fill("param0", "4000000");
      assert.equal(await p.locator("#derived tbody tr").count(), 2);
      await cell(1, 1).fill("99");
      assert.match(await txt("#invalid"), /brüt/);
      await cell(1, 1).fill("78");
      await outputs("estate");
    },
    translate: async () => {
      assert.equal(await txt("#cell0-0"), "3.200");
      assert.match(await txt("#cell2-2"), /2 gün geç/);
      await fill("param1", "4000");
      assert.doesNotMatch(await txt("#cell2-2"), /geç/);
      await cell(1, 2).fill("3000");
      assert.match(await txt("#invalid"), /aşamaz/);
      await cell(1, 2).fill("1000");
      await outputs("translate");
    },
    energy: async () => {
      assert.equal(await txt("#cell0-0"), "36");
      assert.match(await txt("#summary"), /109,92/);
      await cell(1, 3).fill("25");
      assert.match(await txt("#invalid"), /24/);
      await cell(1, 3).fill("7");
      await outputs("energy");
    },
    clean: async () => {
      assert.equal(await txt("#cell0-1"), "25");
      assert.match(await txt("#summary"), /Kişi\s*2/);
      await fill("param0", "50");
      assert.match(await txt("#summary"), /Kişi\s*1/);
      await cell(0, 2).fill("0");
      assert.ok(await txt("#invalid"));
      await cell(0, 2).fill("160");
      await outputs("clean");
    },
    waste: async () => {
      assert.equal(await txt("#cell0-1"), "90");
      assert.match(await txt("#summary"), /Kalan kg\s*48/);
      assert.match(await txt("#summary"), /Ayrılan \(%\)\s*80/);
      await cell(0, 2).fill("121");
      assert.match(await txt("#invalid"), /aşamaz/);
      await cell(0, 2).fill("120");
      await outputs("waste");
    },
    salon: async () => {
      assert.equal(await txt("#cell0-0"), "09:45");
      assert.equal(await txt("#cell1-1"), "Çakışma");
      await cell(1, 2).fill("09:55");
      assert.equal(await txt("#cell1-1"), "Uygun");
      await cell(0, 2).fill("23:50");
      assert.match(await txt("#invalid"), /aşıyor/);
      await cell(0, 2).fill("09:00");
      await outputs("salon");
    },
    press: async () => {
      await cell(0, 1).fill("500");
      assert.match(await txt("#invalid"), /sığmıyor/);
      await cell(0, 1).fill("60");
      assert.equal(await txt("#cell0-1"), "42");
      assert.equal(await txt("#cell0-2"), "12");
      assert.equal(await p.locator(".printPlan svg").count(), 1);
      await outputs("press");
    },
    workshop: async () => {
      assert.equal(await txt("#cell0-0"), "1 gün geçti");
      await cell(0, 3).selectOption("Tamamlandı");
      assert.match(await txt("#summary"), /Gecikmiş\s*0/);
      assert.match(await txt("#coverage"), /SR-22/);
      await outputs("workshop");
    },
    fabric: async () => {
      assert.equal(await txt("#cell0-0"), "33,6");
      assert.equal(await txt("#cell0-1"), "36,288");
      assert.match(await txt("#summary"), /Tam top\s*2/);
      await outputs("fabric");
    },
    quality: async () => {
      assert.equal(await txt("#cell0-2"), "Hedefte");
      assert.equal(await txt("#cell1-2"), "Sınır üstü");
      await cell(0, 2).fill("201");
      assert.match(await txt("#invalid"), /aşamaz/);
      await cell(0, 2).fill("4");
      assert.match(await txt("#summary"), /3/);
      await outputs("quality");
    },
    fleet: async () => {
      assert.equal(await txt("#cell0-0"), "7");
      assert.equal(await txt("#cell0-1"), "2,8");
      assert.match(await txt("#summary"), /7,375/);
      await cell(0, 1).fill("0");
      assert.ok(await txt("#invalid"));
      await cell(0, 1).fill("500");
      await outputs("fleet");
    },
    ads: async () => {
      assert.equal(await txt("#cell0-0"), "4,5");
      assert.equal(await txt("#cell0-1"), "40");
      await cell(0, 3).fill("0");
      assert.equal(await txt("#cell0-1"), "—");
      await outputs("ads");
    },
    show: async () => {
      await fill("param0", "23:50");
      assert.equal(await txt("#cell0-1"), "00:00 (+1 gün)");
      assert.equal(await txt("#cell1-0"), "00:05 (+1 gün)");
      await click('[data-later="0"]');
      assert.equal(await cell(0, 0).inputValue(), "Söyleşi");
      await outputs("show");
    },
    stock: async () => {
      assert.equal(await txt("#cell0-1"), "23");
      await cell(0, 1).fill("10");
      assert.equal(await txt("#cell0-1"), "20");
      let [dl] = await Promise.all([
        p.waitForEvent("download"),
        click("#saveProject"),
      ]);
      let buf = fs.readFileSync(await dl.path());
      assert.equal(JSON.parse(buf).rows[0][1], "10");
      await cell(0, 1).fill("15");
      assert.equal(await txt("#cell0-1"), "0");
      p.once("dialog", (d) => d.accept());
      await p.setInputFiles(
        "#loadProject",
        file("stok.json", buf, "application/json"),
      );
      await p.waitForFunction(
        () => document.getElementById("cell0-1").textContent === "20",
      );
      await outputs("stock");
    },
    shift: async () => {
      assert.equal(await txt("#cell0-0"), "40");
      await cell(0, 1).selectOption("İzin");
      assert.equal(await txt("#cell0-0"), "32");
      await outputs("shift");
    },
    floor: async () => {
      assert.equal(await txt("#cell0-1"), "22");
      assert.match(await txt("#summary"), /Paket\s*12/);
      await outputs("floor");
    },
    classroom: async () => {
      await click("summary");
      await fill("payload", "Ali\nEce\nCan");
      await click("#replaceRows");
      assert.match(await txt("#summary"), /Katılan\s*3/);
      await cell(0, 1).selectOption("Yok");
      assert.match(await txt("#summary"), /Katılan\s*2/);
      await outputs("classroom");
    },
    recipe: async () => {
      await fill("param1", "10");
      assert.equal(await txt("#cell0-0"), "750");
      await outputs("recipe");
    },
    cargo: async () => {
      assert.equal(await txt("#cell0-0"), "3");
      assert.equal(await txt("#cell0-1"), "6");
      await outputs("cargo");
    },
    garden: async () => {
      assert.equal(await txt("#cell0-0"), "8");
      assert.equal(await txt("#cell0-1"), "200");
      await outputs("garden");
    },
    stay: async () => {
      assert.match(await txt("#summary"), /Çakışan kayıt\s*0/);
      await cell(1, 2).fill(await cell(0, 2).inputValue());
      assert.match(await txt("#summary"), /Çakışan kayıt\s*2/);
      await outputs("stay");
    },

    dashboard: async () => {
      await fill(
        "sheet",
        "Bölge\tCiro\nİzmir\t1.234,50\nAnkara\t10\nİzmir\t65,50",
      );
      assert.match(await txt("#chartRows"), /1\.300/);
      await sel("agg", 1);
      assert.match(await txt("#chartRows"), /650/);
      await sel("chart", 1);
      await go();
      assert.equal((await doc()).getPageCount(), 2);
      let [dl] = await Promise.all([
        p.waitForEvent("download"),
        click('a[download="ozet.csv"]'),
      ]);
      assert.match(fs.readFileSync(await dl.path(), "utf8"), /İzmir;650/);
      await fill("sheet", "Grup\tAdet\nA\tbozuk");
      assert.match(await txt("#note"), /sayısal/);
      assert.equal(await p.locator(".dl").count(), 0);
    },
    batch: async () => {
      await p.setInputFiles("#photos", [img, img]);
      await sel("preset", 1);
      await sel("format", 2);
      await fill("water", "Örnek");
      await fill("side", "400");
      await go();
      let data = unzipSync(await download()),
        im = PNG.sync.read(Buffer.from(data["Fotoğraf-001.png"]));
      assert.equal(Object.keys(data).length, 2);
      assert.deepEqual([im.width, im.height], [400, 400]);
      assert.deepEqual([...im.data.slice(0, 4)], [255, 255, 255, 255]);
      await sel("preset", 2);
      await go();
      assert.equal((await doc()).getPageCount(), 2);
    },
    cards: async () => {
      await fill(
        "sheet",
        "İsim\tKod\n" +
          Array.from({ length: 9 }, (_, i) => "Özge " + i + "\tKOD-" + i).join(
            "\n",
          ),
      );
      await p.waitForSelector("#stampView canvas");
      await click("#next");
      await p.waitForSelector("#stampView canvas");
      assert.match(await txt("#cardCount"), /2 \/ 9/);
      let src = await p
          .locator("#stampView canvas")
          .evaluate((c) => c.toDataURL().split(",")[1]),
        png = PNG.sync.read(Buffer.from(src, "base64"));
      assert.equal(
        require("jsqr")(new Uint8ClampedArray(png.data), png.width, png.height)
          .data,
        "KOD-1",
      );
      await go();
      assert.equal((await doc()).getPageCount(), 2);
    },

    ocr: async () => {
      let data = await p.evaluate(() => {
        let c = document.createElement("canvas");
        c.width = 1050;
        c.height = 240;
        let ctx = c.getContext("2d");
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, 1050, 240);
        ctx.fillStyle = "black";
        ctx.font = "60px Arial";
        ctx.fillText("Türkçe belge 2026", 55, 100);
        ctx.fillText("Pratik araçlar", 55, 185);
        return c.toDataURL().split(",")[1];
      });
      await load(file("metin.png", Buffer.from(data, "base64"), "image/png"));
      await go();
      assert.match(await answer(), /Türkçe belge 2026/);
      await fill("answer", "İzmir");
      assert.equal((await download()).toString(), "İzmir");
    },
    scanner: async () => {
      await load(img);
      await go();
      await click("#full");
      await sel("turn", 1);
      await click("#make");
      await p.waitForSelector("#scanout .dl");
      let pdf = await doc();
      assert.equal(pdf.getPageCount(), 1);
      assert.equal(Math.round(pdf.getPage(0).getHeight()), 842);
    },
    pages: async () => {
      await load(a);
      await click("#skip");
      await go();
      let pdf = await doc();
      assert.equal(pdf.getPageCount(), 3);
      assert.ok(pdf.getPage(1).node.Contents());
      assert.equal(pdf.getPage(0).node.Contents(), undefined);
    },
    rename: async () => {
      await load(img, a);
      await fill("prefix", "Ürün");
      await go();
      let r = unzipSync(await download());
      assert.deepEqual(Object.keys(r), ["Ürün-001.png", "Ürün-002.pdf"]);
      assert.deepEqual(Buffer.from(r["Ürün-001.png"]), img.buffer);
    },
    mark: async () => {
      await load(img);
      await fill("label", "Deneme");
      await go();
      let r = PNG.sync.read(await download());
      assert.equal(r.width, 320);
      assert.notDeepEqual(r.data, png.data);
    },
    contact: async () => {
      await fill("who", "İpek");
      await fill("surname", "Özen");
      await fill("tel", "05550000000");
      await go();
      let s = (await download()).toString();
      assert.match(s, /FN:İpek Özen/);
      assert.match(s, /TEL;TYPE=CELL:05550000000/);
    },
    event: async () => {
      await fill("eventName", "İş toplantısı");
      await go();
      let s = (await download()).toString();
      assert.match(s, /SUMMARY:İş toplantısı/);
      assert.match(s, /TRIGGER:-PT15M/);
    },
    barcode: async () => {
      await fill("code", "PRATIK-42");
      await go();
      let r = PNG.sync.read(await download());
      assert.ok(r.width > 100);
      await sel("standard", 1);
      await fill("code", "123");
      await click("#go");
      await p.waitForSelector("#error:visible");
      await fill("code", "123456789012");
      await go();
    },

    redact: async () => {
      await load(img);
      await go();
      let c = p.locator("#redact");
      await c.scrollIntoViewIfNeeded();
      let r = await c.boundingBox();
      let m = p.mouse;
      await m.move(r.x + 5, r.y + 5);
      await m.down();
      await m.move(r.x + 110, r.y + 110);
      await m.up();
      await click("#finish");
      let im = PNG.sync.read(await download());
      assert.deepEqual(
        [...im.data.slice((320 * 20 + 20) * 4, (320 * 20 + 20) * 4 + 4)],
        [0, 0, 0, 255],
      );
      assert.deepEqual([...im.data.slice(-4)], [255, 128, 0, 255]);
      await click("#undo");
      assert.equal(await p.locator(".dl").count(), 0);
    },
    compare: async () => {
      await fill("old", "bugün 3 gün");
      await fill("new", "bugün 5 gün");
      await go();
      assert.equal(await p.locator(".diff ins").innerText(), "5");
      assert.equal(await p.locator(".diff del").innerText(), "3");
    },
    share: async () => {
      let rows = p.locator(".spend");
      for (let i = 0; i < 3; i++)
        await rows
          .nth(i)
          .locator("input")
          .first()
          .fill(["Ada", "Efe", "Ali"][i]);
      await rows.first().locator("input").last().fill("100");
      await go();
      assert.match(await answer(), /Efe → Ada   33,33/);
      assert.match(await answer(), /Ali → Ada   33,33/);
    },
    match: async () => {
      await fill("left", "Kod\tAd\nA\tAhmet\nB\tBurak");
      await fill("right", "Kod\tİl\nA\tOrdu");
      await go();
      assert.equal(await answer(), "Kod\tAd\tİl\nA\tAhmet\tOrdu\nB\tBurak\t");
      await click("#unmatched");
      await go();
      assert.equal(await answer(), "Kod\tAd\nB\tBurak");
    },

    merge: async () => {
      await load(a, d);
      await click('[data-d="1"]');
      await go();
      assert.deepEqual(
        (await doc()).getPages().map((x) => x.getWidth()),
        [201, 101, 102, 103],
      );
    },
    split: async () => {
      await load(a);
      await fill("pages", "3,1-2");
      await go();
      assert.deepEqual(
        (await doc()).getPages().map((x) => x.getWidth()),
        [103, 101, 102],
      );
      await click("#separate");
      await go();
      assert.equal(Object.keys(unzipSync(await download())).length, 3);
      await fill("pages", "9");
      await click("#go");
      await p.waitForSelector("#error:visible");
    },
    rotate: async () => {
      await load(a);
      await fill("pages", "2");
      await go();
      assert.deepEqual(
        (await doc()).getPages().map((x) => x.getRotation().angle),
        [0, 90, 0],
      );
    },
    imgpdf: async () => {
      await load(img, img);
      await go();
      assert.equal((await doc()).getPageCount(), 2);
    },
    resize: async () => {
      await load(img);
      await fill("w", "160");
      await go();
      let r = PNG.sync.read(await download());
      assert.deepEqual([r.width, r.height], [160, 100]);
    },
    compress: async () => {
      await load(img);
      await go();
      let r = await download();
      assert.equal(r.slice(8, 12).toString(), "WEBP");
    },
    convert: async () => {
      await load(img, img);
      await sel("format", 1);
      await go();
      let data = unzipSync(await download());
      assert.equal(Object.keys(data).length, 2);
      assert.equal(Object.values(data)[0][0], 255);
    },
    color: async () => {
      await load(img);
      await go();
      assert.match(await txt(), /#FF8000/);
    },
    zip: async () => {
      await load(a, img);
      await go();
      let r = unzipSync(await download());
      assert.deepEqual(Buffer.from(r["2-örnek.png"]), img.buffer);
    },
    qr: async () => {
      await fill("text", "İstanbul • 42");
      await go();
      let q = await download();
      assert.equal(PNG.sync.read(q).width, 512);
      global.qr = file("qr.png", q, "image/png");
    },
    read: async () => {
      await load(global.qr);
      await go();
      assert.equal(await answer(), "İstanbul • 42");
    },
    case: async () => {
      await fill("text", "ışık izmir");
      await go();
      assert.equal(await answer(), "IŞIK İZMİR");
    },
    count: async () => {
      await fill("text", "Bir iki\n\nüç");
      assert.match(await txt(), /Kelime\s*3/);
      assert.match(await txt(), /Paragraf\s*2/);
    },
    lines: async () => {
      await fill("text", "C\nA\nC");
      await sel("mode", 1);
      await go();
      assert.equal(await answer(), "A\nC");
    },
    replace: async () => {
      await fill("text", "iki iki");
      await fill("find", "iki");
      await fill("repl", "bir");
      await go();
      assert.equal(await answer(), "bir bir");
    },
    json: async () => {
      await fill("text", '{"x": 1}');
      await sel("mode", 2);
      await go();
      assert.equal(await answer(), '{"x":1}');
    },
    random: async () => {
      await fill("text", "A\nB\nC\nC");
      await fill("n", "3");
      await go();
      assert.equal((await answer()).split("\n").sort().join(""), "ABC");
    },
    csv: async () => {
      await p.setInputFiles(
        "#source",
        file(
          "test.csv",
          Buffer.from("Ad;Yer\n A ;B\nA;B\n; \n=4;X"),
          "text/csv",
        ),
      );
      await go();
      assert.deepEqual(
        require("papaparse").parse(await answer(), { delimiter: ";" }).data,
        [
          ["Ad", "Yer"],
          ["A", "B"],
          ["'=4", "X"],
        ],
      );
    },
    table: async () => {
      await fill("text", "Ad\tŞehir\nZeynep\tİzmir");
      await sel("format", 3);
      await go();
      assert.deepEqual(JSON.parse(await answer()), [
        { Ad: "Zeynep", Şehir: "İzmir" },
      ]);
    },
    sum: async () => {
      await fill("text", "1.200,5\n20\n10,5");
      assert.match(await txt(), /1\.231/);
    },
    percent: async () => {
      await sel("mode", 1);
      await fill("b", "12,5");
      assert.match(await txt(), /875/);
    },
    time: async () => {
      await fill("a", "22:00");
      await fill("b", "06:00");
      assert.match(await txt(), /7 saat 0 dakika/);
    },
    dates: async () => {
      await fill("a", "2024-02-28");
      await fill("b", "2024-03-01");
      assert.match(await txt(), /2 gün/);
    },
    unit: async () => {
      await sel("mode", 4);
      await fill("a", "100");
      assert.match(await txt(), /212/);
    },
  };
  try {
    await p.goto(pathToFileURL(path.resolve("dist/Pratik.html")).href);
    await click('[data-fav="qr"]');
    await click("#theme");
    await p.reload();
    await click("#favorites");
    assert.equal(await p.locator(".card").count(), 1);
    assert.equal(await p.locator("body.dark").count(), 1);
    await click("#home");
    await fill("q", "gorsel sikistir");
    assert.equal(await p.locator(".card").count(), 1);
    await click("#home");

    await click('[data-id="csv"]');
    await fill("text", "Ad;Satış\nEce;3\nEce;3\nAli;7");
    await go();
    await click("#handoffReport");
    await p.waitForSelector("#chartRows");
    assert.match(await txt("#stats"), /10/);
    assert.ok(!(await v("sheet")).includes("Ocak"));
    await click("#close");
    await click('[data-id="batch"]');
    await p.waitForSelector("#photos");
    await p.evaluate((data) => {
      let f = new File(
        [Uint8Array.from(atob(data), (c) => c.charCodeAt(0))],
        "panodan.png",
        { type: "image/png" },
      );
      let d = new DataTransfer();
      d.items.add(f);
      document.dispatchEvent(new ClipboardEvent("paste", { clipboardData: d }));
    }, img.buffer.toString("base64"));
    await p.waitForSelector("#photoView");
    await click("#close");
    console.log("PASS table handoff and image paste");
    await p.selectOption("#sectorPick", "salon");
    assert.equal(await p.locator(".card").count(), 1);
    await click('[data-g="7"]');
    assert.equal(await p.locator(".card").count(), 48);
    await click("#home");
    assert.equal(await p.locator(".card, .feature").count(), 87);
    console.log("PASS sector filters");
    for (let [id, fn] of Object.entries(cases)) {
      try {
        await click('[data-id="' + id + '"]');
        await p.waitForSelector("dialog[open]");
        await fn();
        console.log("PASS", id);
      } catch (e) {
        console.log("FAIL", id, e.message.slice(0, 250), await txt("#error"));
        process.exitCode = 1;
      } finally {
        if (await p.locator("dialog[open]").count()) await click("#close");
      }
    }
    console.log("Errors", errors, "Remote requests", requests);
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.log(e);
  process.exitCode = 1;
});
