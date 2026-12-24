const { chromium } = require("playwright"),
  assert = require("node:assert");
const base = "http://localhost:3000";
const api = async (action, body = {}) =>
  (
    await fetch(base + "/api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, action }),
    })
  ).json();
(async () => {
  let day = new Date(Date.now() + 7 * 864e5);
  while (day.getDay() < 2) day.setDate(day.getDate() + 1);
  day = day.toISOString().slice(0, 10);
  let body = {
    items: [0],
    day,
    time: "09:00",
    first: "Test",
    last: "Demo",
    phone: "0600000000",
    email: "demo@example.org",
    note: "",
    total: 20,
    duration: 30,
  };
  assert((await api("admin")).error);
  let results = await Promise.all([api("book", body), api("book", body)]);
  assert.equal(results.filter((x) => x.key).length, 1);
  assert(!(await api("slots", body)).slots.includes("09:15"));
  let key = results.find((x) => x.key).key;
  let change = await api("book", { ...body, key, time: "10:00" });
  assert(change.key);
  assert((await api("lookup", { key })).error);
  assert(!(await api("cancel", { key: change.key })).error);
  assert((await api("slots", body)).slots.includes("10:00"));
  console.log("concurrency, overlap, change, cancellation OK");
  const b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    for (let width of [320, 390, 768, 1024, 1440]) {
      const p = await b.newPage({
        viewport: { width, height: 820 },
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(45000);
      p.on("pageerror", console.error);
      const ready = p.waitForResponse((r) => r.url() === base + "/api", {
        timeout: 30000,
      });
      await p.goto(base, { waitUntil: "domcontentloaded" });
      await ready;
      await p.waitForTimeout(600);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth === innerWidth,
        ),
        "Overflow " + width,
      );
      console.log(width);
      if (![390, 1440].includes(width)) {
        await p.close();
        continue;
      }
      const click = (t) =>
        (console.log(t), p).getByText(t, { exact: true }).first().click();
      await p
        .locator(width === 390 ? ".mobile button" : "header button.btn")
        .click();
      await p.locator("dialog input").first().check();
      await click("Continuer");
      await p.locator("input[type=date]").fill(day);
      await click("11:00");
      await click("Continuer");
      for (const [i, v] of [
        "Test",
        "Exemple",
        "0600000000",
        "demo@example.org",
      ].entries())
        await p.locator("dialog input").nth(i).fill(v);
      await click("Continuer");
      await click("Confirmer le rendez-vous");
      await p.getByText("Rendez-vous confirmé", { exact: true }).waitFor();
      p.on("dialog", (d) => d.accept());
      await click("Gérer");
      await click("Annuler le rendez-vous");
      await p.getByText("Rendez-vous annulé").waitFor();
      await p.keyboard.press("Escape");
      await p.locator(".filters button").nth(1).click();
      await p.locator(".gridpics button").first().click();
      await p.locator(".light img").waitFor();
      console.log("UI OK", width);
      await p.close();
    }
    const p = await b.newPage();
    await Promise.all([
      p.waitForResponse((r) => r.url() === base + "/api"),
      p.goto(base + "/admin", { waitUntil: "domcontentloaded" }),
    ]);
    await p.fill(
      "input",
      require("fs").readFileSync(".env.local", "utf8").trim().split("=")[1],
    );
    await p.click("button");
    await p.getByText("Déconnexion").waitFor({ timeout: 25000 });
    console.log("admin OK");
  } finally {
    await b.close();
  }
})();
