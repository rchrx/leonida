import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
});
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(5000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
const btn = (name) => p.getByRole("button", { name, exact: true });
const shot = async (name) => {
  await p.waitForTimeout(500);
  if (process.env.SCREENSHOTS)
    await p.screenshot({ path: process.env.SCREENSHOTS + "/" + name + ".png" });
};
try {
  await p.goto(process.env.APP_URL || "http://localhost:3000/");
  await p.locator(".pin").first().waitFor();
  await shot("desktop");
  await btn("Cheats").click();
  await shot("cheatsDesktop");
  assert.equal(await p.locator(".cheat-list article").count(), 62);
  await p.getByLabel("Search cheats").fill("money");
  await p.getByLabel("Tried $250,000").check();
  await p.reload();
  await btn("Cheats").click();
  await p.getByLabel("Cheat status").selectOption("tried");
  assert.equal(await p.locator(".cheat-list article").count(), 1);
  await p.getByLabel("Tried $250,000").click();
  assert.equal(await p.locator(".cheat-list article").count(), 0);
  await btn("Close cheats").click();
  assert.equal(await p.locator(".row").count(), 26);
  await btn("Hide all").click();
  assert.equal(await p.locator(".pin").count(), 0);
  await btn("Garages").click();
  await p.locator("footer .location-count").click();
  assert.equal(await p.locator(".result").count(), 21);
  await p.locator(".search input").fill("7th Avenue garage");
  await p.locator(".result button").first().click();
  assert.equal(
    await p.locator(".popup strong").textContent(),
    "7th Avenue Garage",
  );
  await p.locator(".popup .save").click();
  await shot("garageview");
  await p.reload();
  await p.locator("nav button").last().click();
  assert.equal(
    await p.locator(".result strong").textContent(),
    "7th Avenue Garage",
  );
  await p.locator(".result .save").click();
  await btn("Explore").click();
  await btn("Fit full map").click();
  await shot("state");
  await btn("Map style").click();
  await btn("Sunset").click();
  await btn("Map style").click();
  await btn("Daylight").click();
  await btn("Zoom in").click();
  await btn("Zoom out").click();
  await btn("Collapse panel").click();
  await btn("Open filters and search").click();
  await btn("Map information & credits").click();
  await btn("Close").click();
  await btn("Show all").click();
  assert.match(await p.locator(".sidebar > footer").innerText(), /4,866/);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.reload();
  await p.locator(".pin").first().waitFor();
  await shot("phonefinal");
  await btn("Open filters and search").click();
  await btn("Cheats").click();
  await p.getByLabel("Cheat category").selectOption("Vehicle spawn");
  assert.equal(await p.locator(".cheat-list article").count(), 21);
  await shot("mobilecheats");
  await btn("Close cheats").click();
  await p.locator(".search input").fill("Vice Auto Customs");
  await p.locator(".result button").first().click();
  await p.locator(".popup").waitFor();
  await btn("Close location").click();
  await p.locator(".pin").first().click();
  await p.locator(".popup").waitFor();
  await shot("phonezoom");
  assert.deepEqual(errors, []);
  console.log("All desktop and mobile checks passed.");
} finally {
  await browser.close();
}
