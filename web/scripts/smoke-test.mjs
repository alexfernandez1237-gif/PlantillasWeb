#!/usr/bin/env node
/**
 * End-to-end smoke test of the main store flows (Playwright, headless Chromium).
 *
 *   npm run build && npm start            # in one terminal
 *   npm run test:e2e                      # in another (BASE_URL defaults to http://localhost:3000)
 *
 * Optional: start the server with POLAR_WEBHOOK_SECRET=whsec_test_secret to also verify
 * webhook signature checking.
 */
import { createHmac } from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const WEBHOOK_SECRET = process.env.POLAR_WEBHOOK_SECRET;

let passed = 0;
let failed = 0;
const results = [];
async function check(name, fn) {
  try {
    await fn();
    passed++;
    results.push(`  ✓ ${name}`);
  } catch (err) {
    failed++;
    results.push(`  ✗ ${name}\n      ${String(err.message).split("\n")[0]}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const consoleErrors = [];
page.on("pageerror", (e) => consoleErrors.push(e.message));
page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));

/* ───────── Navigation & pages ───────── */
await check("All main pages return 200", async () => {
  const paths = ["/", "/templates", "/templates/norte", "/categories/ecommerce", "/categories/landing-pages", "/categories/business", "/categories/portfolios", "/categories/professional-services", "/about", "/contact", "/faq", "/license", "/refund-policy", "/privacy", "/terms", "/cart", "/checkout", "/demo/sobremesa", "/sitemap.xml", "/robots.txt"];
  for (const p of paths) {
    const res = await page.request.get(BASE + p);
    assert(res.status() === 200, `${p} → ${res.status()}`);
  }
});

await check("Unknown route returns 404 page", async () => {
  const res = await page.goto(BASE + "/this-does-not-exist");
  assert(res.status() === 404, `status ${res.status()}`);
  await page.getByText("Nothing on this").waitFor();
});

await check("Header navigation reaches the catalog", async () => {
  await page.goto(BASE + "/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Templates" }).click();
  await page.waitForURL(/\/templates$/);
  await page.getByRole("heading", { level: 1 }).waitFor();
});

/* ───────── Search ───────── */
await check("Search dialog finds a template and opens it", async () => {
  await page.goto(BASE + "/");
  await page.getByRole("button", { name: "Search templates" }).click();
  const input = page.getByRole("dialog", { name: "Search templates" }).getByRole("combobox").or(page.getByLabel("Search templates").last());
  await input.fill("restaurant");
  await page.getByRole("option").first().waitFor();
  const first = await page.getByRole("option").first().innerText();
  assert(first.includes("Sobremesa"), `first result was ${first}`);
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/templates\/sobremesa/);
});

/* ───────── Catalog filters, search, sort ───────── */
const countText = async () => (await page.locator("p[aria-live=polite]").first().innerText()).trim();
await check("Catalog category filter", async () => {
  await page.goto(BASE + "/templates");
  await page.getByRole("group", { name: "Filter by category" }).getByRole("button", { name: "Business" }).click();
  await page.waitForURL(/category=business/);
  assert((await countText()).startsWith("4 "), `got "${await countText()}"`);
});
await check("Catalog search", async () => {
  await page.goto(BASE + "/templates");
  await page.getByPlaceholder("Search templates").fill("portfolio");
  await page.waitForURL(/q=portfolio/);
  const t = await countText();
  assert(/^\d+ templates? for/.test(t) && !t.startsWith("0"), t);
});
await check("Catalog sort by price (low → high)", async () => {
  await page.goto(BASE + "/templates?sort=price-asc&platform=framer");
  const prices = await page.locator("article h3 + p").allInnerTexts();
  assert(prices.length > 3, "no cards");
  const first = await page.locator("article").first().innerText();
  assert(first.includes("Free"), "first item should be the free template");
});
await check("Catalog empty state", async () => {
  await page.goto(BASE + "/templates?q=zzzxxyy");
  await page.getByText("No templates match these filters.").waitFor();
});

/* ───────── Cart ───────── */
await check("Add to cart with Studio license opens drawer with correct price", async () => {
  await page.goto(BASE + "/templates/sobremesa");
  await page.locator("label", { hasText: "Studio" }).first().click();
  await page.getByRole("button", { name: /Add to cart/ }).click();
  const drawer = page.getByRole("dialog", { name: "Shopping cart" });
  await drawer.getByText("Sobremesa").first().waitFor();
  const text = await drawer.innerText();
  assert(text.includes("$199"), "Studio price $199 not shown");
});
await check("Cart persists and totals two products", async () => {
  await page.goto(BASE + "/templates/norte");
  await page.getByRole("button", { name: /Add to cart/ }).click();
  await page.goto(BASE + "/cart");
  await page.getByText("Order summary").waitFor();
  const summary = await page.locator("aside").innerText();
  assert(summary.includes("$298"), `expected subtotal $298 (199 + 99), got: ${summary.replace(/\s+/g, " ")}`);
  const badge = await page.getByRole("button", { name: /Open cart, 2 items/ }).count();
  assert(badge === 1, "header cart count should be 2");
});
await check("Changing license and removing items updates the cart", async () => {
  await page.goto(BASE + "/cart");
  await page.locator("main").getByLabel("License for Sobremesa").selectOption("standard");
  await page.locator("aside").getByText("$178").waitFor();
  await page.locator("main").getByRole("button", { name: "Remove Norte" }).click();
  await page.locator("aside").getByText("$79").first().waitFor();
});
await check("Coming-soon products cannot be added", async () => {
  await page.goto(BASE + "/templates/drop");
  const btn = page.getByRole("button", { name: "Coming soon" });
  assert(await btn.isDisabled(), "button should be disabled");
});

/* ───────── Checkout (no payments simulated) ───────── */
await check("Checkout shows 'not connected' state and disabled pay button", async () => {
  await page.goto(BASE + "/checkout");
  await page.getByText("Payments are not connected yet").first().waitFor();
  assert(await page.getByRole("button", { name: /Payments not connected yet|Continue to secure payment/ }).isDisabled(), "pay button should be disabled without credentials");
});
const post = (path, data, headers = {}) => page.request.post(BASE + path, { data, headers });
await check("Checkout API: 503 without payment credentials (nothing charged)", async () => {
  const res = await post("/api/checkout", { items: [{ slug: "norte", license: "studio" }], acceptTerms: true, waiveWithdrawal: true });
  const body = await res.json();
  assert(res.status() === 503 && body.code === "PAYMENTS_NOT_CONFIGURED", `${res.status()} ${JSON.stringify(body)}`);
  assert(body.order.total === 249, `server-side total should be 249, got ${body.order.total}`);
});
await check("Checkout API: rejects unknown products / licenses (422)", async () => {
  const res = await post("/api/checkout", { items: [{ slug: "drop", license: "studio" }], acceptTerms: true, waiveWithdrawal: true });
  assert(res.status() === 422, `status ${res.status()}`);
});
await check("Checkout API: requires consent (400)", async () => {
  const res = await post("/api/checkout", { items: [{ slug: "norte", license: "standard" }] });
  assert(res.status() === 400, `status ${res.status()}`);
});
await check("Checkout API: ignores client-sent prices", async () => {
  const res = await post("/api/checkout", { items: [{ slug: "norte", license: "standard", price: 1 }], acceptTerms: true, waiveWithdrawal: true });
  const body = await res.json();
  assert(body.order?.total === 99, `total should be 99, got ${JSON.stringify(body)}`);
});
await check("Checkout API: blocks cross-origin requests (403)", async () => {
  const res = await post("/api/checkout", { items: [{ slug: "norte", license: "standard" }], acceptTerms: true, waiveWithdrawal: true }, { Origin: "https://evil.example" });
  assert(res.status() === 403, `status ${res.status()}`);
});
await check("Success page never confirms an unverified payment", async () => {
  await page.goto(BASE + "/checkout/success?checkout_id=fake_checkout_123");
  await page.getByText("There’s no payment to confirm.").waitFor();
});

/* ───────── Contact form ───────── */
await check("Contact form validates fields", async () => {
  await page.goto(BASE + "/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText("Please enter your name").waitFor();
});
await check("Contact form submits (email or dev log; 503 if production without provider)", async () => {
  const res = await post("/api/contact", { name: "Test Buyer", email: "test@example.com", topic: "Pre-sale question", message: "Hello, this is an automated smoke test." });
  const body = await res.json();
  assert((res.status() === 200 && body.ok) || (res.status() === 503 && body.code === "CONTACT_NOT_CONFIGURED"), `${res.status()} ${JSON.stringify(body)}`);
});

/* ───────── Webhook ───────── */
await check("Webhook rejects unsigned / badly signed requests", async () => {
  const res = await post("/api/webhooks/polar", { type: "order.paid" }, { "webhook-id": "x", "webhook-timestamp": String(Math.floor(Date.now() / 1000)), "webhook-signature": "v1,AAAA" });
  assert([403, 503].includes(res.status()), `status ${res.status()}`);
});
if (WEBHOOK_SECRET) {
  await check("Webhook accepts a correctly signed request (signature verified)", async () => {
    const body = JSON.stringify({ type: "order.paid", timestamp: new Date().toISOString(), data: {} });
    const id = "msg_smoke_1";
    const ts = String(Math.floor(Date.now() / 1000));
    const sig = createHmac("sha256", Buffer.from(WEBHOOK_SECRET, "utf8")).update(`${id}.${ts}.${body}`).digest("base64");
    const res = await page.request.post(BASE + "/api/webhooks/polar", { data: body, headers: { "content-type": "application/json", "webhook-id": id, "webhook-timestamp": ts, "webhook-signature": `v1,${sig}` } });
    // Signature passes; the minimal payload is then rejected as invalid (400/422) — never 403.
    assert(res.status() !== 403, `signature should verify, got ${res.status()}`);
  });
}

/* ───────── Demos ───────── */
await check("Demo: restaurant menu dietary filter works", async () => {
  await page.goto(BASE + "/demo/sobremesa");
  const items = page.locator("#menu [role=tabpanel] > li");
  const before = await items.count();
  await page.locator("#menu").getByRole("button", { name: "Vegan" }).click();
  const after = await items.count();
  assert(after < before && after > 0, `before ${before}, after ${after}`);
});
await check("Demo: real estate listing filters work", async () => {
  await page.goto(BASE + "/demo/domus");
  await page.locator("#listings").getByRole("button", { name: "For rent" }).click();
  const t = await page.locator("#listings p[aria-live=polite]").innerText();
  assert(/^4 properties/.test(t), t);
});
await check("Demo: forms say they are demo-only", async () => {
  await page.goto(BASE + "/demo/norte");
  await page.locator("#brief input[name=name]").fill("Ana");
  await page.locator("#brief input[name=email]").fill("ana@example.com");
  await page.locator("#brief").getByRole("button", { name: "Send brief" }).click();
  await page.getByText("Demo form — nothing was sent").waitFor();
});

/* ───────── Mobile ───────── */
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const m = await mobile.newPage();
await check("Mobile: menu opens and no horizontal overflow on key pages", async () => {
  for (const p of ["/", "/templates", "/templates/norte", "/checkout", "/contact", "/demo/drop"]) {
    await m.goto(BASE + p);
    const overflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(overflow <= 1, `${p} overflows by ${overflow}px`);
  }
  await m.goto(BASE + "/");
  await m.getByRole("button", { name: "Open menu" }).click();
  await m.locator("#mobile-menu").getByRole("link", { name: "FAQ" }).click();
  await m.waitForURL(/\/faq$/);
});

await check("No uncaught JavaScript errors", async () => {
  const relevant = consoleErrors.filter((e) => !/Failed to load resource: the server responded with a status of (4|5)\d\d/.test(e));
  assert(relevant.length === 0, relevant.slice(0, 3).join(" | "));
});

await browser.close();
console.log(`\nSmoke test against ${BASE}\n`);
console.log(results.join("\n"));
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
