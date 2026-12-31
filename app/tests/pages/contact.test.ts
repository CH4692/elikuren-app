import { test, expect, type Page } from "@playwright/test";

async function gotoContact(page: Page) {
  await page.goto("/contact", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: "Schreib uns!" }),
  ).toBeVisible();
  const form = page.getByRole("main").locator("form");
  await expect(
    form.getByRole("button", { name: "Nachricht senden" }),
  ).toBeVisible();
  await expect(form).toHaveJSProperty("noValidate", true);
  return form;
}

test("contact page shows form", async ({ page }) => {
  const form = await gotoContact(page);
  await expect(page.getByText("Kontakt").first()).toBeVisible();
  await expect(form.locator("#firstName")).toBeVisible();
  await expect(form.locator("#lastName")).toBeVisible();
  await expect(form.locator("#email")).toBeVisible();
  await expect(form.locator("#subject")).toBeVisible();
  await expect(form.locator("#message")).toBeVisible();
});

test("contact form validates required fields", async ({ page }) => {
  const form = await gotoContact(page);
  await form.getByRole("button", { name: "Nachricht senden" }).click();
  await expect(page.getByText("Bitte Vornamen eingeben.")).toBeVisible();
  await expect(page.getByText("Bitte Nachnamen eingeben.")).toBeVisible();
  await expect(page.getByText("Bitte E-Mail eingeben.")).toBeVisible();
  await expect(page.getByText("Bitte Betreff eingeben.")).toBeVisible();
  await expect(page.getByText("Bitte Nachricht eingeben.")).toBeVisible();
});

test("contact form validates email format", async ({ page }) => {
  const form = await gotoContact(page);
  await form.locator("#firstName").fill("Ada");
  await form.locator("#lastName").fill("Lovelace");
  // Fails app regex (needs a dot in the domain); novalidate bypasses HTML5.
  await form.locator("#email").fill("ada@example");
  await form.locator("#subject").fill("Probe");
  await form.locator("#message").fill("Hallo");
  await form.getByRole("button", { name: "Nachricht senden" }).click();
  await expect(
    page.getByText("Bitte eine gültige E-Mail-Adresse eingeben."),
  ).toBeVisible();
});

test("contact form success with mocked API", async ({ page }) => {
  await page.route("**/api/contact", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true }),
    });
  });

  const form = await gotoContact(page);
  await form.locator("#firstName").fill("Ada");
  await form.locator("#lastName").fill("Lovelace");
  await form.locator("#email").fill("ada@example.com");
  await form.locator("#subject").fill("Probe");
  await form.locator("#message").fill("Hallo vom Test");
  await form.getByRole("button", { name: "Nachricht senden" }).click();
  await expect(form.getByRole("status")).toHaveText(
    "Deine Nachricht wurde erfolgreich gesendet.",
  );
});
