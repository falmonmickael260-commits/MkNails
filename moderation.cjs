const assert = require("node:assert");
let session = "";
async function post(action, p = {}) {
  let r = await fetch("http://localhost:3000/api", {
    method: "POST",
    headers: { cookie: session, "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...p }),
  });
  if (r.headers.get("set-cookie"))
    session = r.headers.get("set-cookie").split(";")[0];
  const result = await r.json();
  assert(!result.error, result.error);
  return result;
}
(async () => {
  await post("review", {
    first: "Test",
    text: "Contrôle de modération",
    stars: 4,
  });
  assert.equal((await post("public")).reviews.length, 0);
  await post("login", { password: process.env.DEMO_PASSWORD });
  const { reviews, version, config } = await post("admin");
  const id = reviews[0].id;
  await post("approve", { id });
  assert.equal((await post("public")).reviews[0].id, id);
  await post("remove", { id });
  const date = new Date(Date.now() + 604800000);
  while (date.getDay() < 2) date.setDate(date.getDate() + 1);
  const day = date.toISOString().slice(0, 10);
  await post("save", {
    version: (await post("admin")).version,
    config: { ...config, closed: day },
  });
  assert.equal((await post("slots", { day, items: [1] })).slots.length, 0);
  await post("save", { version: (await post("admin")).version, config });
  console.log("moderation + fermeture OK");
})();
