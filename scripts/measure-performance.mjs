import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync(".qa", { recursive: true });
const label = process.argv[2] || "current";
const browser = await chromium.launch(
  process.platform === "win32"
    ? {
        executablePath:
          process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ||
          "C:/Program Files/Google/Chrome/Application/chrome.exe",
      }
    : {},
);
const results = [];
try {
  for (const width of [375, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    await page.addInitScript((language) => {
      if (window.top !== window) return;
      if (language === "ne")
        localStorage.setItem("bangalamukhi-language-v1", "ne");
      window.qaMetrics = { lcp: 0, cls: 0, longTasks: 0 };
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          window.qaMetrics.lcp = e.startTime;
          window.qaMetrics.lcpElement =
            e.element?.tagName + (e.element?.id ? `#${e.element.id}` : "");
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          if (!e.hadRecentInput) window.qaMetrics.cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          window.qaMetrics.longTasks += e.duration;
      }).observe({ type: "longtask", buffered: true });
    }, process.env.MEASURE_LANGUAGE);
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 100,
      downloadThroughput: 200 * 1024,
      uploadThroughput: 100 * 1024,
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.goto(process.env.BASE_URL || "http://localhost:3001/", {
      waitUntil: "load",
    });
    await page.waitForTimeout(3000);
    const measured = await page.evaluate(() => {
      const resources = performance.getEntriesByType("resource");
      const scripts = resources.filter((r) => r.initiatorType === "script");
      return {
        ...window.qaMetrics,
        firstContentfulPaint: performance.getEntriesByName(
          "first-contentful-paint",
        )[0]?.startTime,
        navigation: performance.getEntriesByType("navigation")[0].toJSON(),
        jsBytes: scripts.reduce((s, r) => s + r.encodedBodySize, 0),
        jsRequests: scripts.length,
        totalBytes: resources.reduce((s, r) => s + r.encodedBodySize, 0),
        assets: resources
          .filter((r) => r.encodedBodySize > 5000)
          .map((r) => ({
            name: r.name.replace(location.origin, ""),
            bytes: r.encodedBodySize,
            start: r.startTime,
            end: r.responseEnd,
          }))
          .sort((a, b) => b.bytes - a.bytes),
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      };
    });
    results.push({ width, ...measured });
    await page.screenshot({ path: `.qa/design-${label}-${width}.png` });
    await context.close();
  }
  writeFileSync(
    `.qa/performance-${label}.json`,
    JSON.stringify(results, null, 2),
  );
  console.log(
    JSON.stringify(
      results.map((r) => ({
        width: r.width,
        lcp: Math.round(r.lcp),
        cls: r.cls,
        longTasks: Math.round(r.longTasks),
        jsBytes: r.jsBytes,
        jsRequests: r.jsRequests,
        totalBytes: r.totalBytes,
        overflow: r.overflow,
        largest: r.assets.slice(0, 4),
      })),
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
