const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      viewport: { width: 360, height: 760 },
      hasTouch: true,
      isMobile: true,
    });
    let issues = [];
    p.on("pageerror", (e) => issues.push(e.message));
    await p.goto("http://127.0.0.1:47821/");
    let ids = await p
      .locator(".card, .feature")
      .evaluateAll((list) => list.map((b) => b.dataset.id));
    for (let width of [320, 390, 768, 1280]) {
      await p.setViewportSize({ width, height: 810 });
      let problems = await p.evaluate(async (ids) => {
        let a = [];
        if (document.documentElement.scrollWidth > innerWidth) a.push("home");
        for (let id of [...ids, "yardim"]) {
          await new Promise((resolve) => {
            window.addEventListener("hashchange", resolve, { once: true });
            location.hash = id;
          });
          let d = document.querySelector("dialog");
          if (d.scrollWidth > d.clientWidth + 1 || !d.open)
            a.push(id + " " + d.scrollWidth + " / " + d.clientWidth);
        }
        document.querySelector("#close").click();
        return a;
      }, ids);
      if (problems.length) issues.push([width, problems]);
    }
    await p.setViewportSize({ width: 390, height: 800 });
    await p.click('[data-id="qr"]');
    await p.fill("#text", "https://ornek.test/");
    await p.click("#go");
    await p.waitForSelector("#out img");
    await p.screenshot({ path: "mobqr.png" });
    await p.click("#close");
    await p.setViewportSize({ width: 1280, height: 850 });
    await p.click('[data-id="merge"]');
    await p.screenshot({ path: "merge.png" });
    console.log("layout checks", ids.length, "tools, issues", issues);
    assert.deepEqual(issues, []);
  } finally {
    await browser.close();
  }
})();

