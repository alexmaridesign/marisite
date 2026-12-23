# Мари — бренд-дизайнер, иллюстратор

Сайт-портфолио Мари Алекс. Айдентика, мерч, упаковка, иллюстрации и цифровой дизайн для брендов.

**[Открыть сайт → alexmaridesign.ru](https://alexmaridesign.ru/)**

![Обложка портфолио Мари](public/assets/og-mari-v1.jpg)

## О портфолио

На сайте собраны работы для МеренКофе, Mirai, Round, Sofacinic, Pinhead и «Друг».
Главный экран построен вокруг парной карусели: слева — компании, справа — связанные с ними работы.

Также на сайте есть услуги и стоимость, процесс работы, инструменты дизайнера и контакты для обсуждения проекта.

У каждого направления своя страница с кейсами — их показывают фильтры на странице «Кейсы»: [все кейсы](https://alexmaridesign.ru/cases), [айдентика](https://alexmaridesign.ru/identity), [мерч](https://alexmaridesign.ru/merch), [иллюстрации](https://alexmaridesign.ru/illustrations) (блокнот листается в кейсе [Matter and Me](https://alexmaridesign.ru/matter-and-me)), [приложения](https://alexmaridesign.ru/apps) и [соцсети](https://alexmaridesign.ru/social).

## Направления работы

- Айдентика и ребрендинг.
- Дизайн мерча и коллекций.
- Дизайн упаковки.
- Оформление и контент для социальных сетей.
- Печатная продукция.
- Дизайн приложений.
- Авторские иллюстрации.

## О сайте

Сайт собран на Next.js 16 (App Router) с React 19, TypeScript, Tailwind 4 и Motion. Сборка — статическая (`output: 'export'`): в папке `out/` получаются обычные HTML-файлы, их раздаёт GitHub Pages с доменом `alexmaridesign.ru`. Выкладку делает GitHub Actions при каждом изменении ветки `main`.

Список кейсов лежит в `src/data/cases.ts` — его читают и главная, и страницы разделов. Шрифты Inter и Dela Gothic One лежат в `src/fonts`, картинки — в `public/assets`.

Как запустить у себя (нужен Node.js 22):

```bash
npm install
npm run dev
```

Сайт откроется на http://localhost:4173. Полная проверка перед выкладкой — `npm run check` (типы, линтеры, сборка, браузерные тесты).

Разработка — [alkislovdev](https://alkislovdev.ru/).

## Контакты

- [Telegram — @alexmari_a](https://t.me/alexmari_a)
- [Почта — i@alexmaria.ru](mailto:i@alexmaria.ru)
- [Политика конфиденциальности](https://alexmaridesign.ru/privacy)
