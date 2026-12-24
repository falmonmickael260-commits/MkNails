const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  for (let [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    let p = await b.newPage({ viewport: { width, height } });
    p.on("pageerror", console.log);
    await p.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(3600);
    await p.screenshot({ path: "/tmp/" + width + ".png" });
    await require("sharp")("/tmp/" + width + ".png")
      .resize(width / 2)
      .toFile("/tmp/s" + width + ".png");
  }
  await b.close();
})();
