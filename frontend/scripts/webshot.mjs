// node scripts/webshot.mjs <url> <out.png> [wait] [w] [h]
import { chromium } from "playwright";
const [url, out, wait = "6000", w = "1360", h = "1000"] = process.argv.slice(2);
const px = process.env.HTTPS_PROXY || process.env.https_proxy;
let proxy; if (px) { const u = new URL(px); proxy = { server: `${u.protocol}//${u.host}`, username: decodeURIComponent(u.username), password: decodeURIComponent(u.password), bypass: "localhost,127.0.0.1" }; }
const b = await chromium.launch({ proxy });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1.5, ignoreHTTPSErrors: true });
await p.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
await p.waitForTimeout(+wait);
await p.screenshot({ path: out });
console.log((await p.evaluate(() => document.body.innerText)).slice(0, 600).replace(/\s+/g, " "));
await b.close();
