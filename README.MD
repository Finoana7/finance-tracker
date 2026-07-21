# Personal Finance Tracker

A full-stack personal finance tracker: manage bank accounts, record income and
expenses, organise transactions by category, and consult a monthly summary of
your spending. REST API backend + web frontend.

## Live demo

- **Frontend:** `https://resourceful-rebirth-production-c830.up.railway.app/categories`
- **API:** `https://finance-tracker-production-780f.up.railway.app/api`

> The API runs on a free tier that sleeps when idle — the first request after a
> pause can take ~30–60s to wake up. This is expected, not a bug.

## Tech stack

- **Backend:** Java 17+, Spring Boot 3, Spring Data JPA, PostgreSQL, Maven
- **Frontend:** React + TypeScript, Vite, Tailwind CSS, React Router, Axios
- **Deployment:** Railway (API + PostgreSQL + frontend)

## Architecture decisions

- **CQRS** — reads and writes are separated at the service layer
  (`service.command` vs `service.query`), each with its own DTO packages
  (`dto.command`, `dto.query`). Controllers stay thin.
- **SOLID** — one responsibility per service; command/query interfaces with
  dedicated implementations; DTOs decouple the public API from JPA entities.
- **DTOs as Java records** — immutable, minimal boilerplate.
- **Centralised error handling** — a single `@RestControllerAdvice` translates
  domain exceptions into the right HTTP status and a human-readable message
  (names, not IDs).
- **Business rules enforced server-side** — an account balance can never go
  below zero; exceeding a category's monthly limit raises a *non-blocking*
  warning (the transaction still goes through).

## Features

1. **Accounts** — create / list / edit / delete (checking, savings, cash). An
   account that has transactions cannot be deleted.
2. **Transactions** — log income or expense on an account, with a category, a
   date and an optional note. The balance updates automatically and can't go
   negative.
3. **Categories** — optional monthly spending limit. Exceeding it warns the
   user, but the transaction is still allowed.
4. **Monthly summary** — total income, total expenses, net balance, and a
   per-category breakdown with progress toward each limit.

## Project structure

```
.
├── finance-backend/    # Spring Boot REST API
├── finance-frontend/   # React + Vite web app
└── README.md
```

## Run locally

Prerequisites: Java 17+, Node 18+, and a PostgreSQL database.

**Backend**

```bash
cd finance-backend
./mvnw spring-boot:run
# API on http://localhost:8080/api
```

**Frontend**

```bash
cd finance-frontend
npm install
npm run dev
# App on http://localhost:5173
```

See `finance-backend/README.md` and `finance-frontend/README.md` for the details.

## Environment variables

**Backend:** `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`,
`SPRING_DATASOURCE_PASSWORD`, `SPRING_JPA_HIBERNATE_DDL_AUTO`,
`FRONTEND_ALLOWED_ORIGINS`, `PORT` (injected by the host).

**Frontend:** `VITE_API_URL` — the public API base URL, must end with `/api`.

## Deployment (Railway)

One project, three services: **PostgreSQL**, the **backend** (built from its
Dockerfile), and the **frontend** (Nixpacks). Both the API and the frontend get
a public domain. Exact variables are in each sub-README.

## Tests

```bash
cd finance-backend
./mvnw test
```

Cover the core business rules: balance never goes negative, category-limit
warning, and delete guarded by existing transactions.

## Trade-offs (one-day scope)

- **`ddl-auto=update`** instead of Flyway/Liquibase migrations — faster to ship,
  less control over schema evolution.
- **Balance is stored and updated transactionally**, not recomputed from
  transactions on each read — simpler, faster reads, at the cost of a
  denormalised field.
- **The dashboard is composed client-side** from per-account endpoints; there's
  no aggregate "all accounts" endpoint, so it focuses on a selected account. A
  fully global view would mean N calls (one per account).
- **Category name is immutable via the API** (only the limit is editable) —
  matches the update DTO and keeps category identity stable.
- **Free-tier cold starts** on the API.
