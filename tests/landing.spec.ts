import { mkdir, readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import brand from "../config/brand.json";

const sizes = [[320, 568], [360, 640], [375, 667], [390, 844], [393, 852], [430, 932], [768, 1024], [1440, 900]];

async function load(page: Page) {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
}

async function dimensions(page: Page) {
  return page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
    viewport: window.innerHeight,
  }));
}

for (const [width, height] of sizes) {
  test(`fits ${width} × ${height} with every action reachable`, async ({ browser }, info) => {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 500,
      hasTouch: width < 840,
      reducedMotion: "reduce",
    });
    try {
      await load(page);
      const measured = await dimensions(page);
      expect(measured.width).toBe(width);
      expect(measured.height).toBeLessThanOrEqual(measured.viewport);
      await expect(page.getByText(brand.footer)).toBeInViewport({ ratio: 1 });
      for (const action of await page.locator("main a, footer a, footer button").all()) {
        await expect(action).toBeInViewport({ ratio: 1 });
        const box = await action.boundingBox();
        expect(box?.height).toBeGreaterThanOrEqual(44);
        expect(box?.width).toBeGreaterThanOrEqual(44);
      }
      const poster = page.locator(".film-poster");
      await expect.poll(() => poster.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBeGreaterThan(0);
      if (process.env.CAPTURE_PREVIEWS === "1" && info.project.name === "chromium" && [390, 1440].includes(width)) {
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await mkdir("previews", { recursive: true });
        await page.screenshot({ path: `previews/${width === 390 ? "mobile" : "desktop"}.png`, animations: "disabled" });
      }
    } finally {
      await page.close();
    }
  });
}

test("adapts when the available mobile height changes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await load(page);
  const fullHeight = (await page.locator(".film").boundingBox())!.height;
  await page.setViewportSize({ width: 390, height: 690 });
  expect((await page.locator(".film").boundingBox())!.height).toBeLessThan(fullHeight);
  const measured = await dimensions(page);
  expect(measured.height).toBeLessThanOrEqual(measured.viewport);
});

test("allows natural scrolling in short landscape", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await load(page);
  const measured = await dimensions(page);
  expect(measured.width).toBe(667);
  expect(measured.height).toBeGreaterThan(measured.viewport);
  const share = page.getByRole("button", { name: "Share" });
  await share.scrollIntoViewIfNeeded();
  await expect(share).toBeInViewport({ ratio: 1 });
});

test("links, metadata, and the social preview use the configured values", async ({ page, request }) => {
  await load(page);
  if (brand.logoPath) {
    const logo = page.getByRole("img", { name: brand.name, exact: true });
    await expect(logo).toHaveAttribute("src", brand.logoPath);
    await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page).toHaveTitle(`${brand.name} — Creative Production Studio`);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", brand.qrDestination);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new URL(brand.media.socialImagePath, brand.qrDestination).href);
  expect((await request.get(brand.media.socialImagePath)).ok()).toBe(true);
  await expect(page.getByRole("link", { name: "Explore our work" })).toHaveAttribute("href", brand.website);
  await expect(page.getByRole("link", { name: /Call us/ })).toHaveAttribute("href", `tel:${brand.phone}`);
  await expect(page.getByRole("link", { name: /Email us/ })).toHaveAttribute("href", `mailto:${brand.email}`);
  for (const [name, destination] of [["Instagram", brand.instagram], ["YouTube", brand.youtube]]) {
    const link = page.getByRole("link", { name });
    await expect(link).toHaveAttribute("href", destination);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  await expect(page.locator('script[src*="/_vercel/"]')).toHaveCount(0);
});

test("saves a real contact as a downloadable vCard", async ({ page, request }) => {
  await load(page);
  const response = await request.get("/contact.vcf");
  expect(response.headers()["content-type"]).toContain("text/vcard");
  const downloaded = page.waitForEvent("download");
  await page.getByRole("link", { name: "Save our contact" }).click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toBe("dodo-prod.vcf");
  const contents = await readFile((await download.path())!, "utf8");
  expect(contents.trimEnd().split("\r\n")).toEqual([
    "BEGIN:VCARD", "VERSION:3.0", `N:${brand.name};;;;`, `FN:${brand.name}`,
    `ORG:${brand.name}`, `TEL;TYPE=WORK,VOICE:${brand.phone}`,
    `EMAIL;TYPE=INTERNET,WORK:${brand.email}`, `URL:${brand.website}`, "END:VCARD",
  ]);
});

test("shares the canonical URL through the Web Share API when available", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperties(navigator, {
      canShare: { value: () => true },
      share: { value: async (data: ShareData) => { document.body.dataset.sharedUrl = data.url; } },
    });
  });
  await load(page);
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-shared-url", brand.qrDestination);
});

test("copies the canonical URL when native sharing is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperties(navigator, {
      share: { value: undefined },
      clipboard: { value: { writeText: async (url: string) => { document.body.dataset.copiedUrl = url; } } },
    });
  });
  await load(page);
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-copied-url", brand.qrDestination);
  await expect(page.getByRole("status")).toHaveText("Link copied");
});

test("offers a selectable link when clipboard access fails", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperties(navigator, {
      share: { value: undefined },
      clipboard: { value: { writeText: async () => { throw new Error("Clipboard denied"); } } },
    });
  });
  await load(page);
  const share = page.getByRole("button", { name: "Share" });
  await share.click();
  const field = page.getByRole("textbox", { name: "Copy this link" });
  await expect(field).toHaveValue(brand.qrDestination);
  await expect(field).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(share).toBeFocused();
});

test("supports keyboard focus, pause, and reduced motion", async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await load(page);
  await page.keyboard.press("Tab");
  const pause = page.getByRole("button", { name: "Pause motion preview" });
  await expect(pause).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".film-poster")).toHaveCSS("animation-play-state", "paused");
  const explore = page.getByRole("link", { name: "Explore our work" });
  // The WebKit desktop port follows system keyboard settings and can skip links on Tab.
  if (browserName === "webkit") await explore.focus();
  else await page.keyboard.press("Tab");
  await expect(explore).toBeFocused();
  await expect(explore).toHaveCSS("outline-style", "solid");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".film-poster")).toHaveCSS("animation-name", "none");
  await expect(page.getByRole("button", { name: "Play motion preview" })).toBeHidden();
});

test("has no automated WCAG A/AA violations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await load(page);
  const audit = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(audit.violations).toEqual([]);
});
