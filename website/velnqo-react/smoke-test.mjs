import { chromium } from "playwright";

const url = process.argv[2] || "http://localhost:5173/";
const screenshotPath = process.argv[3] || "smoke-screenshot.png";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

const consoleMessages = [];
const pageErrors = [];

page.on("console", (msg) => {
  consoleMessages.push({ type: msg.type(), text: msg.text() });
});
page.on("pageerror", (err) => {
  pageErrors.push(err.message);
});

await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
await page.waitForTimeout(2500);

await page.screenshot({ path: screenshotPath, fullPage: false });

const headingText = await page.locator("h1").first().textContent().catch(() => null);
const canvasCount = await page.locator("canvas").count();

console.log("--- SMOKE TEST RESULT ---");
console.log("Hero heading:", JSON.stringify(headingText));
console.log("Canvas elements found:", canvasCount);
console.log("Console errors:", consoleMessages.filter((m) => m.type === "error").length);
consoleMessages
  .filter((m) => m.type === "error")
  .forEach((m) => console.log("  [console.error]", m.text));
console.log("Uncaught page errors:", pageErrors.length);
pageErrors.forEach((e) => console.log("  [pageerror]", e));

await browser.close();
