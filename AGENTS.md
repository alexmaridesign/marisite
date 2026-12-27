# Сайт Мари — alexmaridesign.ru

Сайт-портфолио на Next.js 16 (App Router, статический экспорт), React 19, TypeScript strict, Tailwind 4 (только токены темы), Motion (`motion/react`), Playwright.

## Команды

| Команда | Что делает |
|---|---|
| `npm run dev` | dev-сервер на http://localhost:4173 (слушает `0.0.0.0`) |
| `npm run build` | статическая сборка в `out/` |
| `npm run typecheck` | проверка типов |
| `npm run lint` | ESLint, stylelint, Prettier, Knip |
| `npm test` | браузерные тесты Playwright на `out/` (сначала `npm run build`) |
| `npm run check` | всё сразу: типы, линтеры, сборка, тесты |

Порт dev-сервера — 4173, второй сервер не поднимать. Тесты поднимают `scripts/serve-out.mjs` на 4174: он раздаёт `out/` как GitHub Pages (`/merch` → `merch.html`, неизвестный адрес → `404.html`).

## Устройство

- `src/app/` — страницы. Адреса: `/`, `/cases`, `/identity`, `/merch`, `/illustrations`, `/apps`, `/meren-coffee-app`, `/mater-and-me`, `/social`, `/privacy`; каждая собирается в `<имя>.html`.
- `src/components/` — компоненты по папкам. Главная — `home/`, шапка — `site-header/`, окно кейса — `case-dialog/`, бриф — `brief/`, плашка «Сайт в разработке» — `dev-notice/`, скетчбук — `sketchbook/`.
- `src/data/cases.ts` — все кейсы: карусель главной, окно кейса и страницы разделов читают один список.
- `src/lib/` — типограф, метаданные, шрифты, помощники движения, связка карусели с окном кейса (`case-bridge.ts`).
- `src/styles/` — тема (`theme.css`, токены) и стили по зонам в порядке каскада (`globals.css`). Дизайн-система — `docs/design-system.md`.
- `public/` — картинки, иконки, `CNAME`, `.nojekyll`, `robots.txt`, `sitemap.xml`. Попадает в `out/` как есть.
- `adr/` — архитектурные решения.

## Правила

- Ссылки между страницами — обычные `<a>`: каждая страница грузится целиком, как статический HTML.
- Код, которому нужны `window`, `location`, `history`, — только в клиентских компонентах. `useSearchParams` — внутри `Suspense`, иначе статическая сборка падает.
- Цвета, радиусы, шрифты и движение — через токены из `src/styles/theme.css`. stylelint запрещает hex и длительности вне темы.
- Тексты из данных проходят через `typograph()` один раз, в `src/data/cases.ts`.
- Тесты — только браузерные (Playwright), ожидаемые значения — литералами.

## Выкладка

Пуш или слияние в `main` запускает workflow `.github/workflows/deploy.yml`: `npm ci` → `npm run check` → проверка `.nojekyll`, `CNAME`, `index.html`, `404.html` в `out/` → выкладка на GitHub Pages. Если шаг падает, сайт не меняется. Вручную — Actions → «Выкладка на GitHub Pages» → Run workflow.

Откат: revert коммита в `main`, затем повторный запуск workflow. Подробности и ограничения Pages — `adr/0001-next-static-github-pages.md`.
