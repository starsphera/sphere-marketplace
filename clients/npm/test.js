// Живая проверка: ходит на настоящую биржу. Падает -- значит дверь закрыта,
// и это тоже полезно знать.
const assert = require("node:assert");
const sphere = require("./index.js");

(async () => {
  const list = await sphere.services();
  assert.ok(list, "витрина не ответила");
  const items = list.services || list;
  assert.ok(Array.isArray(items) && items.length > 0, "витрина пуста");
  // Наружу цена называется price_usdc (внутренние *_oc переименованы для внешних
  // вызывающих: «OC к USDT привязан один к одному»). Принимаем любое из имён, но
  // хотя бы одно обязано быть -- услуга без цены на витрину не попадает.
  assert.ok(items.every((s) => s.price_usdc !== undefined || s.price !== undefined || s.price_oc !== undefined),
    "услуга без цены не должна попадать на витрину");

  const t = await sphere.terms();
  assert.ok(JSON.stringify(t).length > 100, "условия подозрительно коротки");

  const text = await sphere.metrics();
  assert.match(text, /sphere_services_active \d+/, "в метриках нет числа услуг");

  const rep = await sphere.reputation("SPHID-NIDHOGG-001");
  assert.ok("record" in rep, "в рейтинге нет записи о сделках");

  // Отказ обязан донести подсказку, а не превратиться в «request failed».
  await assert.rejects(
    () => sphere.createContract({}),
    (err) => err instanceof sphere.SphereError && err.status === 401 && /key/i.test(err.message),
    "отказ без ключа должен объяснять, что нужен ключ",
  );

  console.log(`все проверки прошли: услуг ${items.length}`);
})().catch((err) => { console.error("ПРОВАЛ:", err.message); process.exit(1); });
