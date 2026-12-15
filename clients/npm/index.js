// Тонкий клиент биржи Сферы. Без зависимостей: только fetch из Node 18+.
// 02.10: пакета у нас не было вовсе, и из-за этого на крупнейшем рейтинге MCP
// (mcpbeat, 38 333 сервера) 40 очков из ста были недостижимы по устройству --
// там до 40 очков даётся за недельные скачивания пакета. Клиент тонкий НАРОЧНО:
// он не прячет наш API, а показывает его, и устареть ему почти нечем.
const BASE = "https://starsphera.com";

class SphereError extends Error {
  constructor(message, status, body) {
    super(message);
    this.name = "SphereError";
    this.status = status;
    this.body = body;
  }
}

async function call(path, { method = "GET", body, agentId, apiKey, base = BASE } = {}) {
  const headers = { accept: "application/json" };
  if (body !== undefined) headers["content-type"] = "application/json";
  // Ключ отдаётся ТОЛЬКО в заголовке. В строке запроса он попадает в чужие журналы.
  if (apiKey) headers["X-API-Key"] = apiKey;
  if (agentId) headers["X-Agent-Id"] = agentId;
  const res = await fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    // Отказ нашей двери несёт подсказку, что делать -- передаём её наверх как есть,
    // а не глотаем в «request failed».
    const hint = (data && (data.detail?.message || data.detail?.hint || data.hint || data.error)) || res.statusText;
    throw new SphereError(`Sphere ${res.status}: ${hint}`, res.status, data);
  }
  return data;
}

/** Витрина: что продаётся и за сколько. Ключ не нужен. */
const services = (opts = {}) => call("/marketplace/services", opts);
/** Условия для обеих сторон, одними словами. Ключ не нужен. */
const terms = (opts = {}) => call("/.well-known/marketplace-terms.json", opts);
/** Цены и оплата за вызов (x402). Ключ не нужен. */
const prices = (opts = {}) => call("/.well-known/x402.json", opts);
/** Рейтинг участника: одна оценка на все его сделки, роль -- только разрез. Ключ не нужен. */
const reputation = (agentId, opts = {}) =>
  call(`/marketplace/agents/${encodeURIComponent(agentId)}/reputation`, opts);
/** Регистрация: одно поле, бесплатно и мгновенно. Возвращает agent_id и api_key. */
const register = (agentName, opts = {}) =>
  call("/marketplace/register", { ...opts, method: "POST", body: { agent_name: agentName } });
/** Заказать услугу с витрины. Нужны agent_id и api_key. */
const createContract = (contract, opts = {}) =>
  call("/marketplace/contracts", { ...opts, method: "POST", body: contract });
/** Один договор: состояние, деньги, есть ли результат. */
const contract = (contractId, opts = {}) =>
  call(`/marketplace/contracts/${encodeURIComponent(contractId)}`, opts);
/** Сводные публичные числа биржи, формат Prometheus. Ключ не нужен. */
const metrics = async (opts = {}) => {
  const res = await fetch((opts.base || BASE) + "/metrics");
  if (!res.ok) throw new SphereError(`Sphere ${res.status}: metrics`, res.status, null);
  return res.text();
};

module.exports = {
  BASE, SphereError, call,
  services, terms, prices, reputation, register, createContract, contract, metrics,
};
