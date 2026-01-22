Markdown

# NestJS Articles API

Компактный API для управления статьями, построенный на **NestJS**, **CQRS**, **TypeORM** и **Redis**.

---

## 🚀 Быстрый старт

### 1. Окружение (Environment)
В репозиторий уже включен файл `.env` с предустановленными настройками для локальной разработки. Дополнительная настройка не требуется.

### 2. Запуск инфраструктуры
Для работы приложения необходимы PostgreSQL и Redis. Запустите их через Docker:

```bash

docker-compose up -d
Доступные сервисы:

PostgreSQL: localhost:5432 (User: postgres, Pass: postgres, DB: articles_db)

Redis: localhost:6379

pgAdmin: http://localhost:5050 (Login: admin@admin.com, Pass: admin)

3. Установка и миграции
Установите зависимости и примените существующую миграцию для создания структуры БД:

Bash

yarn install
yarn migration:run
4. Запуск приложения
Bash

# API
localhost:3000/docs - документация.
localhost:3000/api - API

# Режим разработки
yarn start:dev
🛠 Доступные скрипты
yarn test — Запуск Unit-тестов (бизнес-логика, Use Cases).

yarn migration:run — Выполнение миграций.

yarn migration:revert — Откат последней миграции.

🏗 Архитектурные особенности:

Result Pattern & Interceptor
В проекте используется паттерн Result. Бизнес-логика не выбрасывает исключения напрямую, а возвращает объект-результат.

За преобразование этих объектов в HTTP-ответы отвечает ResultInterceptor:

Success: Автоматически выставляет статус (200, 201, 204) и возвращает data.

Errors: Маппит ошибки на стандартные исключения NestJS:

400 → BadRequestException

401 → UnauthorizedException

403 → ForbiddenException

404 → NotFoundException

409 → ConflictException

Кэширование
Чтение статей кэшируется в Redis:

Одна статья кэшируется на 300 секунд.

Список статей кэшируется на более краткий срок(180).


Кэш автоматически инвалидируется при выполнении команд Update или Delete.