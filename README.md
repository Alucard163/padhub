# PadHub - Расписание пробных тренировок

Виджет расписания «Первых пробных тренировок» в формате турнирного расписания. Backend синхронизирует данные о тренировках из VivaCRM API и отдаёт их через REST API. Frontend отображает расписание в виде карточек, аналогичных турнирному формату

## Технологии

**Backend:** NestJS, TypeScript, Kysely, PostgreSQL, Swagger, Pino, prom-client, Vitest

**Frontend:** React 19, TypeScript, Vite, CSS Modules

## Запуск

### Docker (рекомендуется)

```bash
docker compose up --build
```

После запуска:
- Frontend: http://localhost
- Backend API: http://localhost:3000/api/docs (Swagger)
- Метрики: http://localhost:3000/metrics

### Локально

Требуется Node.js 22+ и PostgreSQL 16

```bash
# Установка зависимостей
npm ci --registry=https://registry.npmjs.org/
cd client && npm ci --registry=https://registry.npmjs.org/ && cd ..

# Настройка окружения
cp .env.example .env
# Отредактируйте .env под вашу БД

# Миграции
npm run migration:run

# Запуск backend
npm run start:dev

# Запуск frontend (отдельный терминал)
cd client && npm run dev
```

## Тесты

```bash
# Все тесты
npm test

# Только unit-тесты
npm run test:unit

# Только интеграционные тесты (требуется Docker)
npm run test:integration
```

### Unit-тесты

Покрывают доменную логику и use cases:
- `Training.getStatus()` — логика определения статуса (AVAILABLE/FULL)
- `GetScheduleUseCase` — делегирование запроса в репозиторий
- `GetTrainingDetailsUseCase` — обработка NotFound
- `SyncTrainingsUseCase` — обработка SyncLockError

### Интеграционные тесты

Работают через Testcontainers (реальный PostgreSQL в Docker контейнере):
- `TrainingRepository.findAll()` — фильтрация по дате, студии
- `TrainingRepository.findById()` — получение с joined данными
- `TrainingRepository.findAvailableDates()` — группировка по датам
- `StudioRepository.findAll()` — сортировка по имени

## Архитектура

### Backend

Проект следует DDD-подходу с разделением на слои:

```
src/
├── config/                  # Конфигурация (zod валидация env, config-объекты)
├── modules/schedule/
│   ├── domain/              # Сущности, енумы, типы (без зависимостей от NestJS и БД)
│   ├── application/         # Use cases, порты (интерфейсы репозиториев)
│   ├── infrastructure/      # Kysely репозитории, VivaCRM клиент, sync-сервис
│   └── presentation/        # Контроллеры, DTO, Swagger-декораторы
└── shared/                  # Общая инфраструктура (логгер, метрики, health, exception filters)
```

### API Endpoints

| Метод | Путь | Описание |
|-------|------|----------|
| GET | /api/trainings | Расписание тренировок (фильтры: from, to, studioId) |
| GET | /api/trainings/dates | Доступные даты с количеством тренировок |
| GET | /api/trainings/:id | Детали тренировки |
| GET | /api/studios | Список студий |
| POST | /api/sync | Ручной запуск синхронизации |
| GET | /readiness | Readiness probe (проверка БД) |
| GET | /liveness | Liveness probe |
| GET | /metrics | Prometheus метрики |
| GET | /api/docs | Swagger документация |

## Инженерные решения

### Синхронизация данных

Данные о тренировках синхронизируются из VivaCRM API (typeId=605 — первые пробные тренировки). Синхронизация использует advisory lock PostgreSQL для предотвращения параллельного запуска. Все данные upsert-ятся в рамках одной транзакции — UNIQUE constraint на externalId гарантирует идемпотентность

### Консистентность данных

- UNIQUE на externalId для всех сущностей — защита от дублей
- ON CONFLICT DO UPDATE — idempotent upsert при синхронизации
- Advisory lock (pg_try_advisory_lock) — защита от параллельных sync
- Транзакционная граница на всю операцию синхронизации
- Read committed isolation — достаточно для read-heavy нагрузки

### Обработка ошибок

- Централизованный GlobalExceptionFilter с requestId из CLS
- Типизированные exception-классы: NotFoundError (404), SyncLockError (409), ExternalApiError (502)
- Группировка ошибок БД и внешних API в понятные доменные ошибки

### Frontend

React SPA с тёмной темой в стиле турнирного расписания. Дата-селектор с горизонтальным скроллом (как padlhub.ru/tournaments), фильтр по студиям, карточки тренировок со статусами и информацией о тренерах
