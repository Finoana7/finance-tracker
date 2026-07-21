# Backend — Personal Finance Tracker API

Spring Boot 3 REST API. Java 17+, Spring Data JPA, PostgreSQL.

## Run locally

```bash
./mvnw spring-boot:run
# API base: http://localhost:8080/api
```

The app expects a PostgreSQL datasource (see variables below). Point it at a
local Postgres, or set up an H2 profile for a zero-setup run.

## Environment variables

| Variable | Example | Purpose |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/finance` | JDBC URL — **note the `jdbc:` prefix** |
| `SPRING_DATASOURCE_USERNAME` | `finance` | DB user |
| `SPRING_DATASOURCE_PASSWORD` | `••••••` | DB password |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` | `update` | Auto-create/update tables on startup |
| `FRONTEND_ALLOWED_ORIGINS` | `https://your-frontend.up.railway.app` | Allowed browser origins for CORS, comma-separated |
| `PORT` | `8080` | Port to bind — **injected by the host**, read via `server.port=${PORT:8080}` |

## Build & run the jar

```bash
./mvnw clean package
java -jar target/*.jar
```

## Docker

```bash
docker build -t finance-api .
docker run -p 8080:8080 --env-file .env finance-api
```

On Railway, set the service **Root Directory** to `finance-backend` and it will
build from this Dockerfile automatically.

## Tests

```bash
./mvnw test
```

Focus on the core business rules: balance never goes negative
(`InsufficientBalanceException`), category monthly-limit warning, and deletion
blocked when dependent transactions exist.

## API overview

| Method | Path | Description |
|---|---|---|
| `GET` / `POST` | `/api/accounts` | list / create accounts |
| `GET` / `PUT` / `DELETE` | `/api/accounts/{id}` | get / update / delete an account |
| `GET` / `POST` | `/api/categories` | list / create categories |
| `PUT` / `DELETE` | `/api/categories/{id}` | update limit / delete |
| `GET` / `POST` | `/api/accounts/{accountId}/transactions` | list / create transactions |
| `GET` | `/api/accounts/{accountId}/summary?month=YYYY-MM` | monthly summary |

## Architecture

CQRS at the service layer: `service.command` (writes) and `service.query`
(reads), with matching `dto.command` / `dto.query` records. Controllers are
thin; domain exceptions are mapped to HTTP responses in `GlobalExceptionHandler`.