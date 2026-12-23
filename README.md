# Unibrix Demo

Telegram Mini App студии Unibrix: мобильные приложения, Telegram-боты и Mini App, сайты. Внутри восемь готовых демо: запись, магазин, анкета и аренда.

Главная страница — витрина Unibrix. Каталог демо — на `/demo`. Каждое демо открывается по своему адресу: `/lumi`, `/forge`, `/dent`, `/bloom`, `/aroma`, `/relax`, `/saffron`, `/riel`.

## Что нужно заранее

1. Аккаунт [Vercel](https://vercel.com).
2. База Postgres в [Neon](https://neon.tech). Скопируйте строку подключения.
3. Бот [@unibrixbot](https://t.me/unibrixbot) в Telegram. Токен выдаёт [@BotFather](https://t.me/BotFather).

Файл `.env` в git не кладём. Образец переменных лежит в `.env.example`.

## Переменные

| Переменная | Зачем |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | Токен бота. Секрет. |
| `TELEGRAM_ADMIN_CHAT_ID` | Куда бот пишет заявки. Обычно ваш числовой Telegram id. |
| `TELEGRAM_WEBAPP_URL` | Адрес сайта на Vercel, с `https`, без слэша в конце. |
| `DATABASE_URL` | Строка Neon. Нужна и при сборке, и после запуска. |

## Как выложить на Vercel

1. Залейте этот репозиторий на GitHub, если его там ещё нет.
2. В Vercel нажмите **Add New → Project** и выберите репозиторий.
3. Framework оставьте пустым: в проекте уже есть `vercel.json`. Команда сборки: `npm run build`.
4. В настройках проекта откройте **Environment Variables** и добавьте четыре переменные выше. `DATABASE_URL` отметьте и для **Build**, и для **Production**.
5. Нажмите **Deploy**. Дождитесь зелёной сборки. Адрес будет вида `https://что-то.vercel.app`.
6. Впишите этот адрес в `TELEGRAM_WEBAPP_URL` и нажмите **Redeploy**, чтобы бот узнал ссылку.

При сборке проект сам создаёт таблицы в базе, если задан `DATABASE_URL`. Отдельно заходить в базу не нужно.

Локально то же самое делает команда `npm run db:migrate`. Без `DATABASE_URL` сайт поднимается на встроенной базе в памяти: данные пропадут после перезапуска. Для настоящей работы нужен Neon.

## Один вебхук

Вебхук ставится один раз на весь сайт. Демо сами его не перезаписывают.

Подставьте свой токен и адрес:

```bash
curl "https://api.telegram.org/bot<ТОКЕН>/setWebhook" \
  -d "url=https://ВАШ-ДОМЕН.vercel.app/api/telegram/webhook"
```

Проверка:

```bash
curl "https://api.telegram.org/bot<ТОКЕН>/getWebhookInfo"
```

В ответе должен быть этот адрес. После этого напишите боту `/start`. Он ответит коротко и даст кнопку «Открыть Mini App».

## Mini App в BotFather

1. Откройте [@BotFather](https://t.me/BotFather).
2. Команда `/mybots` → `@unibrixbot`.
3. **Bot Settings → Configure Mini App** или команда `/newapp`.
4. Укажите адрес сайта: `https://ВАШ-ДОМЕН.vercel.app`.
5. Сохраните.

Ссылка вида `https://t.me/unibrixbot/app?startapp=lumi` сразу открывает демо Lumi. Так же работают `forge`, `dent`, `bloom`, `aroma`, `relax`, `saffron`, `riel`. Админка аренды: `startapp=riel_admin`.

Кнопка «Хочу такое для своего бизнеса» внутри демо открывает чат [t.me/unibrix](https://t.me/unibrix).

## Заявки

Запись, заказ или заявка сохраняются в свою таблицу и дублируются в Telegram на `TELEGRAM_ADMIN_CHAT_ID`. В тексте есть название демо, например «Новая заявка из Forge (барбершоп)».

Тот же путь есть у адреса `/api/lead`: POST с JSON `{ "demo": "lumi", "text": "проверка" }`.
