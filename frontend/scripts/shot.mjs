// Headless screenshots: node scripts/shot.mjs <url> <outDir>
import { chromium } from "playwright";
const [url = "http://localhost:4173/", out = "../screenshots"] = process.argv.slice(2);
const px = process.env.HTTPS_PROXY || process.env.https_proxy;
let proxy;
if (px) { const u = new URL(px); proxy = { server: `${u.protocol}//${u.host}`, username: decodeURIComponent(u.username), password: decodeURIComponent(u.password), bypass: "localhost,127.0.0.1" }; }
const browser = await chromium.launch({ proxy });
async function shot(name, vp, dpr, fn, full = false) {
  const page = await browser.newPage({ viewport: vp, deviceScaleFactor: dpr, ignoreHTTPSErrors: true, isMobile: vp.width < 600, hasTouch: vp.width < 600 });
  const logs = [];
  page.on("pageerror", (e) => logs.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") logs.push(m.text()); });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForSelector(vp.width < 600 ? ".acard" : ".rt tbody tr", { timeout: 30000 });
  await page.waitForTimeout(1500);
  if (fn) { await fn(page); await page.waitForTimeout(1800); }
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: full });
  console.log(name, logs.join(" | ") || "ok");
  await page.close();
}
await shot("desktop", { width: 1440, height: 900 }, 2);
await shot("desktop-full", { width: 1440, height: 900 }, 1, null, true);
await shot("desktop-agent", { width: 1440, height: 900 }, 2, (p) => p.evaluate(() => window.__keel.showAgent(3)));
await shot("mobile", { width: 393, height: 852 }, 3);
await shot("mobile-agent", { width: 393, height: 852 }, 3, (p) => p.evaluate(() => window.__keel.showAgent(3)));
await browser.close();
