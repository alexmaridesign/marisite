import { expect, test } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

for (const at of [
  "/#case/meren-coffee",
  "/#case/mirai",
  "/#case/round",
  "/#case/sofacinic",
  "/#case/pinhead-tee",
  "/#case/pinhead-shoes",
  "/#case/drug-shirt",
  "/#case/meren-coffee-mascot",
  "/#case/drug-award",
  "/#case/pinhead-posters",
  "/#case/krai",
  "/mater-and-me",
  "/meren-coffee-app",
]) {
  test(`${at} ends with the contact block`, async ({ page }) => {
    await suppressDevNotice(page);
    await page.goto(at);
    const contact = page.getByRole("region", { name: "Связаться со мной" });
    await expect(contact.getByRole("link", { name: "Телеграм" })).toHaveAttribute("href", "https://t.me/alexmari_a");
    await expect(contact.getByRole("link", { name: "Почта" })).toHaveAttribute("href", /^mailto:i@alexmaria\.ru/);
    await contact.getByRole("button", { name: "Заполнить бриф" }).click();
    const brief = page.locator("dialog.brief-dialog[open]");
    await expect(brief).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(brief).toHaveCount(0);
    await expect(contact.getByRole("button", { name: "Заполнить бриф" })).toBeFocused();
  });
}
