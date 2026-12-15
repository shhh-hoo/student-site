import { chromium } from "../.tmp/qa/node_modules/playwright/index.mjs";
import { mkdir, rm } from "node:fs/promises";
import { siteFile } from "./preview-local.mjs";
import assert from "node:assert/strict";

const output = "artifacts/qa";
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.QA_CHROME || undefined });
try {
  for (const [name, width, height] of [
    ["mobile", 390, 844],
    ["desktop", 1440, 960],
  ]) {
    const mobile = name === "mobile";
    const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
    const errors = [];
    page.setDefaultTimeout(10000);
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.origin !== "https://site.test") return route.abort();
      try {
        await route.fulfill(await siteFile(url.href));
      } catch {
        errors.push(url.pathname);
        await route.fulfill({ status: 404 });
      }
    });
    const click = selector => (mobile ? page.tap(selector) : page.click(selector));
    try {
      await page.goto("https://site.test/interactive/");
      await click('a[href*="9701-as-organic-paths"]');
      await page.waitForSelector("#diagramSvg");
      await page.screenshot({ path: output + "/" + name + "-diagram.png", fullPage: true });
      await click("#graphBtn");
      await click('#graphView [data-node="halogenoalkane"]');
      await click('#graphView [data-link="halogenoalkane-to-alcohol-family"]');
      await click("#revealBtn");
      assert.match(await page.inputValue("#quizInput"), /NaOH\(aq\)/);
      await page.locator("#quizPanel").scrollIntoViewIfNeeded();
      await page.screenshot({ path: output + "/" + name + "-recall.png" });
      await click("#diagramBtn");
      await page.waitForSelector("#diagramView");
      assert.deepEqual(errors, []);
      console.log(name, "hub, diagram, graph, route selection, reveal and return passed");
    } catch (error) {
      await page.screenshot({ path: output + "/" + name + "-failure.png" }).catch(() => {});
      throw error;
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
