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

test("the work menu opens without a mouse, and Escape closes it", async ({ page, isMobile }) => {
  test.skip(isMobile, "the phone has the bar at the bottom");
  await page.goto("/about");
  const button = page.getByRole("button", { name: "Show the work" });
  await expect(async () => {
    await button.press("Enter");
    await expect(button).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
  }).toPass();
  await expect(page.locator("#work-peek").getByRole("link", { name: /Mappls Shop.*4×/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#work-peek")).toBeHidden();
  await expect(button).toBeFocused();
});

test("on a phone everything is in thumb reach, and nothing sits under the bar", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone only");
  await page.goto("/about");
  const bar = page.getByRole("navigation", { name: "Quick links" });
  for (const name of ["Work", "Design", "Play"]) await expect(bar.getByRole("link", { name })).toBeVisible();
  for (const name of ["Juno", "Menu"]) await expect(bar.getByRole("button", { name })).toBeVisible();
  await expect(page.locator("header").getByRole("link", { name: "Résumé" })).toHaveAttribute("href", /\.pdf$/);
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  const end = await page.locator("footer").last().evaluate((f) => f.getBoundingClientRect().bottom);
  expect(end).toBeLessThanOrEqual((await bar.boundingBox())!.y + 1);
  await page.goto("/fly");
  await expect(bar).toHaveCount(0);
});

test("opening a result on the home page brings its picture, one at a time", async ({ page }) => {
  await page.goto("/");
  const work = page.locator("#work");
  await expect(work.locator('img[src*="mappls-shop"]')).toBeAttached();
  const roles = work.locator("summary", { hasText: "Indane Yatra Mitra" });
  await roles.focus();
  await page.keyboard.press("Enter");
  await expect(work.locator('img[src*="indane-yatra-mitra"]')).toBeAttached();
  await expect(work.locator("details[open]")).toHaveCount(1);
  await expect(work.getByRole("link", { name: /Read about Indane Yatra Mitra/ })).toBeVisible();
});

test("how I sort one out is four steps you can read without the 3D", async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
  await page.goto("/");
  const method = page.locator("#method");
  for (const step of ["Find the decision nobody has made", "Draw it before writing much", "Build it with the team", "Check what happened"]) await expect(method.getByText(step, { exact: true })).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(method.locator("canvas")).toHaveCount(0);
  await page.close();
});

test("a cover keeps its picture for people who ask for less motion", async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
  await page.goto("/missions/intouch");
  await expect(page.locator('main [data-shape] img[src*="intouch"]')).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(page.locator("main [data-shape] canvas")).toHaveCount(0);
  await page.close();
});

test("Juno knows the page, follows the conversation and takes you there", async ({ page, isMobile }) => {
  await page.goto("/missions/intouch");
  await page.getByRole("button", { name: isMobile ? "Juno" : "Ask Juno", exact: true }).click();
  const juno = page.getByRole("dialog", { name: /Juno/ }), said = juno.getByRole("log");
  await expect(said).toContainText("You’re looking at Mappls Intouch");
  const ask = async (q: string) => {
    await juno.getByLabel("Ask Juno a question").fill(q);
    await juno.getByLabel("Ask Juno a question").press("Enter");
  };
  await ask("what was the result?");
  await expect(said).toContainText("10,000+");
  await ask("what is the capital of France");
  await expect(said.getByRole("link", { name: /Send it to Ali/ })).toHaveAttribute("href", /^mailto:.*capital/);
  await ask("i am a recruiter");
  for (const [i, name] of ["The proof", "The résumé", "Book a call"].entries()) {
    await said.getByRole("button", { name }).first().click();
    await expect(said).toContainText(`${i + 2} of 4`);
  }
  await ask("take me to the design work");
  await expect(page).toHaveURL(/\/studio$/);
});
