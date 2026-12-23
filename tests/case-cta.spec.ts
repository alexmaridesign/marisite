import { expect, test } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

const CASES = [
  { at: "/#case/meren-coffee", title: "Соберём бренд вашей кофейни?", service: "Айдентика" },
  { at: "/#case/mirai", title: "Зажжём ваш логотип?", service: "Айдентика" },
  { at: "/#case/round", title: "Закруглим идею в логотип?", service: "Айдентика" },
  { at: "/#case/sofacinic", title: "Позаботимся о вашем бренде?", service: "Айдентика" },
  { at: "/#case/pinhead-tee", title: "Что напишем на вашей футболке?", service: "Мерч" },
  { at: "/#case/pinhead-shoes", title: "Обуем вашу команду?", service: "Мерч" },
  { at: "/#case/drug-shirt", title: "Теперь ваша подача", service: "Мерч" },
  { at: "/#case/meren-coffee-mascot", title: "Придумаем вам маскота?", service: "Иллюстрации" },
  { at: "/#case/drug-award", title: "Наградим ваших победителей?", service: "Полиграфия" },
  { at: "/#case/pinhead-posters", title: "Здесь может быть ваш постер", service: "Полиграфия" },
  { at: "/#case/krai", title: "Упакуем ваше бистро?", service: "Упаковка" },
  { at: "/mater-and-me", title: "Нарисуем вашу историю?", service: "Иллюстрации" },
  { at: "/meren-coffee-app", title: "Обсудим ваше приложение?", service: "Приложение" },
];

for (const { at, title, service } of CASES) {
  test(`${at} ends with its own invitation that opens the brief`, async ({ page }) => {
    await suppressDevNotice(page);
    await page.goto(at);
    await expect(page.getByRole("heading", { name: title })).toBeAttached();
    await page.getByRole("button", { name: "Хочу так же" }).click();
    const brief = page.locator("dialog.brief-dialog[open]");
    await expect(brief).toBeVisible();
    await expect(brief.locator('input[name="service"]:checked')).toHaveValue(service);
    await page.keyboard.press("Escape");
    await expect(brief).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Хочу так же" })).toBeFocused();
  });
}
