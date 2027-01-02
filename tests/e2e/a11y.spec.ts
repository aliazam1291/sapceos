import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/*
 * Accessibility, by axe-core against WCAG 2.1 A and AA. Serious and critical
 * violations fail; moderate and minor are printed so they are seen.
 *
 * Nothing on the page animates in, so what axe measures is what is read.
 */
test.use({ contextOptions: { reducedMotion: "reduce" } });

test.beforeEach(async ({ page }) => {
  await page.route("**/_vercel/**", (r) => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
});

const ROUTES = ["/", "/missions", "/missions/vahan-shakti", "/field-notes", "/field-notes/uber-driver-retention", "/writing", "/writing/ai-agent-frameworks", "/about", "/decisions", "/contact", "/faq", "/hire", "/lab", "/flight-data", "/mission-history", "/tools", "/tools/claude-md-generator", "/tools/rice-score-calculator", "/field-notes/quick-commerce-drip-pricing", "/missions/driver-safety", "/missions/mappls-shop-admin", "/writing/agentic-checkout-upi", "/tools/impact-effort-matrix", "/tools/prd-generator", "/tools/color-contrast-checker", "/tools/meeting-cost-calculator", "/fly", "/play", "/studio", "/smaak", "/dumbmoney"];

for (const route of ROUTES) {
  test(`axe: ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: "load" });
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const fmt = (v: (typeof violations)[number]) =>
      `${v.impact} ${v.id}: ${v.help} — ${v.nodes
        .slice(0, 3)
        .map((n) => n.target.join(" "))
        .join(" | ")}${v.nodes.length > 3 ? ` (+${v.nodes.length - 3})` : ""}`;
    const blocking = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    const advisory = violations.filter((v) => !blocking.includes(v));
    if (advisory.length) console.log(`${route} advisory:\n  ${advisory.map(fmt).join("\n  ")}`);
    expect(blocking.map(fmt)).toEqual([]);
  });
}

test("axe: Juno, with an answer that shows things", async ({ page }) => {
  await page.goto("/missions/intouch", { waitUntil: "load" });
  await page.locator("[data-juno], nav[aria-label='Quick links'] button").filter({ hasText: "Juno" }).locator("visible=true").first().click();
  const juno = page.getByRole("dialog", { name: /Juno/ });
  await juno.getByRole("button", { name: "The short version" }).click();
  await expect(juno.getByRole("link").first()).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include("[role=dialog]").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
});
