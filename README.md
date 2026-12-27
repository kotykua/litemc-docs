# LiteMC Docs

Офіційний сайт документації **LiteMC** — Java-бібліотеки для створення власного лаунчера Minecraft: Java Edition.

[![Built with Starlight](https://astro.badg.es/v2/built-with-starlight/tiny.svg)](https://starlight.astro.build)
[![Бібліотека: kotykua/litemc](https://img.shields.io/badge/GitHub-kotykua%2Flitemc-blue?logo=github)](https://github.com/kotykua/litemc)

## Про проєкт

**LiteMC** — це Java-бібліотека, яка дозволяє створити власний лаунчер Minecraft: Java Edition. Вона встановлює vanilla та модованих клієнтів у ізольовані директорії і запускає їх із офлайн-нікнеймом або обліковим записом Microsoft — без готового виконуваного файла лаунчера, лише будувальні блоки для *вашого* лаунчера.

Цей репозиторій містить саме сайт документації, збутий на [Astro](https://astro.build) з [Starlight](https://starlight.astro.build). Вихідний код бібліотеки розробляється окремо: [kotykua/litemc](https://github.com/kotykua/litemc).

## Можливості

- **Vanilla-клієнти** — будь-яка версія з маніфесту Mojang (релізи, снапшоти, старі версії) із перевіркою SHA-1 завантажених файлів.
- **Завантажувачі модів** — Forge, NeoForge, Fabric, Quilt і LiteLoader через офіційні API метаданих та інсталятори.
- **OptiFine** — пошук збірки через BMCLAPI із перевіркою контрольної суми сервера та валідацією інсталятор-JAR; працюють також локальні JAR-файли інсталятора.
- **Контент Modrinth** — моди, пакунки ресурсів, дата-паки, шейдери та модпаки, встановлюються у потрібну папку гри автоматично.
- **Контент CurseForge** — моди, модпаки, пакунки ресурсів, шейдери, світи та дата-паки (потрібен API-ключ CurseForge).
- **Temurin JDK** — завантаження Eclipse Temurin JDK з Adoptium: конкретна мажорна версія або та, що вимагається версією гри.
- **Облікові записи Microsoft** — вхід через браузер (OAuth 2.0 + PKCE), обмін токенами Xbox Live / XSTS, збереження облікових записів із оновленням токенів.
- **Запуск клієнта** — офлайн-нікнейм або онлайн-обліковий запис; `LaunchOptions` керує обмеженням купи, розміром вікна та додатковими прапрами JVM.
- **Надійне завантаження** — 16 паралельних завантажень, перевірка MD5/SHA-1/SHA-256 + розміру, атомарна заміна файлів, повторні спроби, лише HTTPS-перенаправлення.

## Швидкий старт

Вимоги: Node.js 18+ (npm, pnpm або yarn).

```bash
# 1. Клонуйте репозиторій
git clone https://github.com/kotykua/litemc-docs.git
cd litemc-docs

# 2. Встановіть залежності
npm install

# 3. Запустіть dev-сервер (http://localhost:4321)
npm run dev

# 4. Збірка для продакшену у ./dist/
npm run build

# 5. Перевірте збірку локально
npm run preview
```

| Команда | Дія |
|---------|-----|
| `npm install` | Встановлює залежності проєкту |
| `npm run dev` | Запускає dev-сервер на `localhost:4321` |
| `npm run build` | Збирає виробничий сайт у `./dist/` |
| `npm run preview` | Запускає локальний попередній перегляд збірки |
| `npx astro check` | Перевіряє типи та контент-колекції |
| `npx astro --help` | Допомога з команд CLI Astro |

## Структура проєкту

```
.
├── public/               # Статичні файли (favicon тощо)
├── src/
│   ├── assets/           # Зображення та інші ресурси
│   └── content/
│       └── docs/         # Джерела сторінок документації (.md / .mdx)
├── astro.config.mjs      # Конфігурація Astro + Starlight
├── package.json
├── tsconfig.json
└── README.md
```

Starlight шукає `.md` та `.mdx` файли в `src/content/docs/` — кожен файл стає маршрутом сторінки за своєю назвою.

## Розділи документації

**Посібники**

- [Створити власний лаунчер](/guides/create-a-launcher/) — повний крок-за-кроком посібник.
- [Встановити версію](/guides/install-a-version/) — каталог версій та процес інсталяції.
- [Встановити завантажувачі модів](/guides/install-loaders/) — Forge, NeoForge, Fabric, Quilt, LiteLoader, OptiFine.
- [Встановити моди](/guides/install-mods/) — Modrinth та CurseForge.
- [Встановити модпаки](/guides/modpacks/) — `.mrpack` модпаки із встановленням залежностей.
- [Облікові записи Microsoft](/guides/accounts/) — вхід, збережені облікові записи, офлайн-нікнейми.
- [JDK](/guides/jdks/) — керування Temurin JDK через Adoptium.
- [Параметри запуску](/guides/launch-options/) — купа, роздільна здатність вікна, додаткові прапори JVM.

**Довідка**

- [Огляд API](/reference/api/) — публічні класи, винятки та що може піде не так.
- [Макет кешу](/reference/cache-layout/) — що LiteMC зберігає і де.

## Як внести внесок

1. Усі сторінки документації лежать у `src/content/docs/` у форматі Markdown/MDX.
2. Після змін перевірте проєкт: `npx astro check` і `npm run build`.
3. Відкривайте Pull Request — зміни будуть опубліковані автоматично після злиття у `master`.
4. Питання та пропозиції щодо самої бібліотеки LiteMC надавайте у репозиторії [kotykua/litemc](https://github.com/kotykua/litemc).

## Посилання

- [kotykua/litemc — бібліотека лаунчера (вихідний код)](https://github.com/kotykua/litemc)
- [kotykua/litemc-docs — цей сайт документації](https://github.com/kotykua/litemc-docs)
- [Документація Starlight](https://starlight.astro.build)
- [Документація Astro](https://docs.astro.build)

---

Побудовано з [Astro](https://astro.build) + [Starlight](https://starlight.astro.build).
