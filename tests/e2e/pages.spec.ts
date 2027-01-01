import { expect, test, type Page } from "@playwright/test";

/*
 * The reader's side: key pages load without errors, the structure a screen
 * reader and a keyboard rely on is there, nothing scrolls sideways on a
 * phone, and the controls on the home page work.
 */

// Vercel serves its analytics scripts under /_vercel on a deployment only;
// a local production server 404s them as text/plain.
test.beforeEach(async ({ page }) => {
  await page.route("**/_vercel/**", (r) => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
});

// One of each kind of page: the indexes plus the first report, note and essay.
const ROUTES = ["/", "/missions", "/missions/vahan-shakti", "/field-notes/uber-driver-retention", "/writing/ai-agent-frameworks", "/about", "/contact", "/faq", "/studio", "/smaak", "/galaxy"];

// Three's deprecation notice and the software renderer's own warnings (/galaxy).
const NOISE = /THREE\.Clock|GPU stall|SwiftShader|software WebGL|was preloaded using link preload/i;

for (const route of ROUTES) {
  test(`${route} loads cleanly and is navigable`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && !NOISE.test(m.text())) errors.push(m.text());
    });
    const res = await page.goto(route, { waitUntil: "load" });
    expect(res?.status()).toBe(200);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("main#main")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();

    // No sideways scroll, on any viewport.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);

    await page.waitForTimeout(1500);
    expect(errors).toEqual([]);
  });
}

test("the first Tab lands on the skip link, and it goes to the content", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard path");
  await page.goto("/about", { waitUntil: "load" });
  await page.keyboard.press("Tab");
  const skip = page.locator("a.skip-link");
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("every image has alt text and every link has a name", async ({ page }) => {
  for (const route of ["/", "/missions", "/about"]) {
    await page.goto(route, { waitUntil: "load" });
    const bad = await page.evaluate(() => {
      const out: string[] = [];
      document.querySelectorAll("img:not([alt])").forEach((i) => out.push(`img ${(i as HTMLImageElement).src.slice(-40)}`));
      document.querySelectorAll("a[href]").forEach((a) => {
        const name = (a.getAttribute("aria-label") ?? a.textContent ?? "").trim() || a.querySelector("img[alt]")?.getAttribute("alt") || a.getAttribute("title");
        if (!name) out.push(`link ${a.getAttribute("href")}`);
      });
      return out;
    });
    expect(bad, route).toEqual([]);
  }
});

test("every problem and its result is on the home page without scripts", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/", { waitUntil: "load" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  for (const text of ["4×", "10,000+", "4.5 / 5", "Live"]) await expect(page.locator("#work").getByText(text, { exact: true })).toBeVisible();
  await page.close();
});

test("a design picture opens larger, and the filter narrows the list", async ({ page }) => {
  await page.goto("/studio", { waitUntil: "load" });
  await page.getByRole("button", { name: /View .* larger/ }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  const all = await page.locator("main h3").count();
  await page.getByRole("button", { name: /^Brand/ }).click();
  expect(await page.locator("main h3").count()).toBeLessThan(all);
});

test("search opens from the header", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("dialog", { name: "Search the site" })).toBeVisible();
});

test("search opens from the keyboard and finds a project", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard path");
  await page.goto("/missions", { waitUntil: "load" });
  await page.keyboard.press("Control+K");
  const palette = page.getByRole("dialog", { name: "Search the site" });
  await expect(palette).toBeVisible();
  await page.getByRole("combobox", { name: "Go to" }).fill("vahan");
  await expect(page.getByRole("option").first()).toContainText(/Vahan/i);
  await page.keyboard.press("Escape");
  await expect(palette).toBeHidden();
});

test("the header comes back on the way up, and the phone menu opens and leads on", async ({ page, isMobile }) => {
  await page.goto("/missions");
  const header = page.locator("header").first();
  // Until the page is listening, a scroll goes unheard: so scroll till it is.
  await expect(async () => {
    await page.evaluate(() => scrollBy({ top: 300, behavior: "instant" }));
    await expect(header).toHaveAttribute("data-at", "down", { timeout: 300 });
  }).toPass();
  await page.evaluate(() => scrollBy({ top: -200, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-at", "up");
  if (!isMobile) return;
  await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(menu).toBeHidden();
});
