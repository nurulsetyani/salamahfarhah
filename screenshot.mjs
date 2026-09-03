// Ambil screenshot halaman dari server lokal untuk QA visual.
// Usage: node screenshot.mjs <url> [label] [--mobile]
import puppeteer from "puppeteer";
import fs from "node:fs";

const url = process.argv[2] || "http://localhost:3000";
const rest = process.argv.slice(3);
const mobile = rest.includes("--mobile");
const label = rest.find((a) => a !== "--mobile");

const dir = "./temporary screenshots";
fs.mkdirSync(dir, { recursive: true });

let n = 1;
while (fs.existsSync(`${dir}/screenshot-${n}${label ? "-" + label : ""}.png`)) n++;
const outPath = `${dir}/screenshot-${n}${label ? "-" + label : ""}.png`;

const EDGE_PATH = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

const browser = await puppeteer.launch({
  headless: true,
  executablePath: fs.existsSync(EDGE_PATH) ? EDGE_PATH : undefined,
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
await page.setViewport(mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 });
await page.goto(url.replace("localhost", "127.0.0.1"), { waitUntil: "load", timeout: 30000 });
await new Promise((r) => setTimeout(r, 600));
await page.screenshot({ path: outPath, fullPage: true });
await browser.close();
console.log(outPath);
