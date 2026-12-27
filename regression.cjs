const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");
const { PDFDocument } = require("pdf-lib");

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ offline: true });
    page.setDefaultTimeout(15000);
    const url = pathToFileURL("dist/Pratik.html").href;
    await page.goto(url + "#sum");
    await page.fill("#text", "9".repeat(400));
    assert.match(await page.innerText("#error"), /çok büyük/);
    await page.fill("#text", "12,5\n7,5");
    assert.match(await page.innerText("#out"), /Toplam\s+20/);
    console.log("PASS numeric overflow and recovery");

    const pdf = await PDFDocument.create();
    for (let i = 0; i < 3001; i++) pdf.addPage([20, 20]);
    await page.goto(url + "#split");
    await page.setInputFiles('#body input[type="file"]', {
      name: "pages.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await pdf.save()),
    });
    for (const range of ["", "1-3001", "1-3000,1"]) {
      await page.fill("#pages", range);
      await page.click("#go");
      await page.waitForSelector("#error:visible");
      assert.match(await page.innerText("#error"), /3000/);
    }
    await page.fill("#pages", "3001");
    await page.click("#go");
    await page.waitForSelector("#out a[download]");
    console.log("PASS PDF selection limit and recovery");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
