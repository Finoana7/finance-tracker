# Personal Finance Tracker

A full-stack personal finance tracker built in one day: manage bank accounts, record income/expense transactions, organize them by category with monthly limits, and consult a monthly summary per account.

**Stack**: Spring Boot 4.1.0 (Java 17) · PostgreSQL · React 18 + Vite + TypeScript + TailwindCSS · Swagger UI · RailWay 



## Live demo

- Frontend: `<TO FILL — Vercel URL>`
- Backend API / Swagger UI: `<TO FILL — Render URL>/swagger-ui/index.html`



## Setup instructions

### Backend

Requirements: Java 17, Maven, a PostgreSQL database.

```bash
cd finance-backend

# create finance_tracker database locally, then set connection details
# in src/main/resources/application.properties, or export as env vars:
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/finance_tracker
export SPRING_DATASOURCE_USERNAME=your_user
export SPRING_DATASOURCE_PASSWORD=your_password

mvn clean install
mvn spring-boot:run
```

API available at `http://localhost:8080/api`, Swagger UI at `http://localhost:8080/swagger-ui/index.html`.

Run the test suite:
```bash
mvn test
```

### Frontend

Requirements: Node.js 18+.

```bash
cd finance-frontend
npm install
```

Create a `.env` file at the project root:
```
VITE_API_URL=http://localhost:8080/api
```

```bash
npm run dev
```

App available at `http://localhost:5173`.

---

## Architecture

### Layered backend with CQRS-style separation

```
com.ibonia.finance
├── config/         CORS, OpenAPI configuration
├── controller/      REST endpoints, no business logic
├── service/
│   ├── command/     write operations (create, update, delete)
│   └── query/        read-only operations, no mutation
├── repository/      Spring Data JPA interfaces
├── entity/           JPA entities
├── dto/
│   ├── command/     request payloads
│   └── query/        response payloads
└── exception/       centralized error handling (@RestControllerAdvice)
```

Each feature (Account, Category, Transaction) has its command service and query service defined as an **interface** implemented by a separate `*Impl` class — a direct application of the Dependency Inversion Principle (controllers depend on abstractions, not concrete classes). Controllers are thin orchestrators only; all business rules live in command services.

### Data model

- `Account`: name, type (CHECKING/SAVINGS/CASH), balance, timestamps.
- `Category`: name (unique), optional monthly limit, timestamps.
- `Transaction`: amount (always positive, sign carried by `type`), type (INCOME/EXPENSE), transaction date, note, references to Account and Category.

Relationships are **unidirectional** (`Transaction → Account`, `Transaction → Category` via `@ManyToOne`), with no inverse `@OneToMany` collections. Nothing in the business logic ever needs to load "all transactions of an account" through the `Account` entity itself — it's always queried explicitly via `TransactionRepository`. This avoids lazy-loading/serialization pitfalls and keeps entities focused.


### DTOs as Java records
All request/response DTOs are Java `record`s: immutable by nature (a good fit for a DTO, which is a snapshot of data at a point in time), zero boilerplate, and no accidental mutation.

### Business rules enforced

1. An account with existing transactions cannot be deleted (`409 Conflict`).
2. A category with existing transactions cannot be deleted (`409 Conflict`).
3. An EXPENSE transaction that would bring an account's balance below zero is rejected (`409 Conflict`). Reaching exactly zero is allowed.
4. An INCOME transaction always increases the balance, no restriction.
5. If a category has a monthly limit and an EXPENSE transaction would cause the sum of that category's expenses for the month to exceed it, the transaction is **still created**, but the response includes `categoryLimitExceeded: true` so the frontend can surface a warning.
6. The monthly summary (`GET /api/accounts/{id}/summary?month=yyyy-MM`) returns total income, total expenses, net balance, and a per-category breakdown with percentage of limit used.

---

## Trade-offs and decisions made during the day

| Decision | Reasoning |
|---|---|
| **No authentication / login** | Not required by the brief. The data model was kept clean enough to add a `User` entity later without rewriting existing code, but implementing auth today would have eaten hours better spent on the graded business rules and tests. |
| **`Long` IDs instead of UUID** | Faster to work with in Postman/Swagger/logs during a one-day build. UUIDs are the better choice for a real multi-system product, not necessary here. |
| **`transactionDate` kept separate from `createdAt`** | `createdAt` is a technical audit timestamp (when the row was inserted); `transactionDate` is the real-world date of the expense, chosen by the user. Collapsing them would misattribute backdated transactions to the wrong month in the summary. |
| **Categories are not restricted by transaction type** | The brief doesn't require it. Instead of adding validation logic, income-appropriate category names (e.g. "Salary", "Freelance") with no monthly limit are used by convention — the same approach real finance apps take. |
| **`spring.jpa.hibernate.ddl-auto=update`** | Lets the schema evolve automatically during a fast-moving single day of development. In a production system this would be replaced by versioned migrations (Flyway/Liquibase) for safety and repeatability. |
| **Balance is never directly editable** | `PUT /api/accounts/{id}` only allows changing `name` and `type`. The balance can only change through transaction creation, to keep it consistent with the transaction history at all times. |
| **Transactions are immutable** | No update endpoint for transactions. Editing a past transaction would require re-validating the balance and category-limit rules retroactively — out of scope for the time available. |
| **Timestamps stored in UTC (`Instant`), converted client-side** | Standard practice: the backend may run in any timezone once deployed. The frontend converts to the viewer's local time using `Intl`/`Date` on display. |
| **CORS explicitly configured for `*.vercel.app` and localhost** | Required once frontend and backend are deployed on different domains. |

---

## Bonus features

Not implemented due to time constraints (transfer between accounts, Excel export, full CI pipeline) — prioritized correctness and test coverage of the core business rules instead, per the brief's evaluation criteria.

---

## Testing

Unit tests (JUnit 5 + Mockito + AssertJ) cover, per service:

- **Account**: creation, deletion blocked when transactions exist, update without touching balance.
- **Category**: creation with/without limit, update, deletion blocked when transactions exist.
- **Transaction**: balance never goes negative, exact-zero balance allowed, income increases balance, category limit warning triggers correctly (and doesn't when no limit is set), account/category not found handling.
- **Summary**: correct aggregation of income/expense/breakdown, empty-month edge case.

Run with:
```bash
mvn test
```