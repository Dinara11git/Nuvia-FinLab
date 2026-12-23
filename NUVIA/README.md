# NUVIA — Vue 3 + FastAPI + SQLite

Рабочий MVP персонального финансового навигатора.

## Возможности
- Регистрация и вход по email и паролю (JWT).
- Dashboard: баланс, доходы, расходы, доля накоплений, последние операции и цели.
- CRUD доходов и расходов с категориями и датами.
- Финансовые цели: сумма, срок, накоплено, прогресс.
- Расчёт ориентировочного ежемесячного взноса.
- Бюджет по категориям на текущий месяц.
- Базовые рекомендации на основе операций.
- Интерфейс RU / KZ / EN.
- SQLite хранит пользователей, операции и цели.

> Это MVP для планирования личного бюджета, а не банковский сервис. Не подключает банковские счета и не выполняет платежи. Все данные вводятся пользователем. Финансовые подсказки носят информационный характер.

## Структура
```text
nuvia-vue-fastapi/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── security.py
│   │   └── routers/
│   │       ├── auth.py
│   │       ├── transactions.py
│   │       ├── goals.py
│   │       └── dashboard.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── router/
│   │   ├── stores/
│   │   ├── views/
│   │   ├── App.vue
│   │   ├── main.js
│   │   └── style.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── .gitignore
```

## Запуск локально

### 1. Backend
Требуется Python 3.10+.

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

API: http://127.0.0.1:8000  
Swagger: http://127.0.0.1:8000/docs

### 2. Frontend
Требуется Node.js 20+.

В новом терминале:
```bash
cd frontend
npm install
npm run dev
```

Открой адрес Vite, обычно http://localhost:5173.

Frontend обращается к API через `/api`; Vite проксирует запросы на `http://127.0.0.1:8000`.

## Важные настройки перед публикацией
1. Установить уникальный `SECRET_KEY` в `backend/.env`.
2. Задать `CORS_ORIGINS` для домена frontend.
3. Для production заменить SQLite на управляемую БД при необходимости, включить HTTPS и настроить резервные копии.
4. Не публиковать `.env`, базу данных и секреты в Git.
5. Для реальных пользователей добавить подтверждение email, восстановление пароля, rate limiting и политику конфиденциальности.

## API
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET/POST /api/transactions`
- `PUT/DELETE /api/transactions/{id}`
- `GET/POST /api/goals`
- `PUT/DELETE /api/goals/{id}`
- `GET /api/dashboard/summary`
- `GET /api/dashboard/budget`

При первом запуске база SQLite и таблицы создаются автоматически.
