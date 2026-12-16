import { test, expect } from "@playwright/test";
import { loginAsMember } from "../helpers/auth";

test("a favorite stays available across voices and page reloads", async ({
  page,
}) => {
  await loginAsMember(page);
  await page.route("**/api/library/audio?*", (route) =>
    route.fulfill({
      json: {
        items: ["ALTO", "BASS"].map((type) => ({
          title: "Abendlied",
          composer: "",
          audio_type: type,
          voice_group: "ELIKUREN",
          stored_file_id: type,
          id: type,
          is_my_voice: type === "ALTO",
        })),
      },
    }),
  );
  await page.goto("/library/audio");
  await page.getByRole("button", { name: "Favorit: Abendlied" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Nur Favoriten" }).click();
  await page.getByLabel("Stimme oder Aufnahme auswählen").selectOption("BASS");
  await expect(
    page.getByRole("button", { name: "Abspielen: Abendlied, Bass" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Abspielen: Abendlied, Alt" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Suche zurücksetzen" }).click();
  await expect(
    page.getByRole("button", { name: "Abspielen: Abendlied, Alt" }),
  ).toBeVisible();
});
