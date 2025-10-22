# Nomination API - Nova Network Challenge

Microservice that implements a nomination flow, to create new nominations and list the non rejected ones. Built for long-term maintainability, performance, and resilience to provider outages.

---

## Requirements

- **Only Docker** (Docker Desktop or compatible).

---

## Quick Start

### 1) Clone & setup env

```bash
git clone <your-repo-url> nomination-nova-api
cd nomination-nova-api
cp .env.example .env
```

### 2) Run the stack (DB + app)

```bash
docker compose up --build
```

This will:

- Start **Postgres** (creates `nova_db`, `nova_tester` automatically).
- Build the app image (multi-stage).
- Start the API on **http://localhost:3000**.
- Create database table (the configuration is synchronize: true)
- Run the test suite in a separate container (tester) against nova_tester, then exit.

> The tester container is a job that runs Jest and exits. Seeing it as Exited (0) is expected when tests pass.

### 3) Seed the Database

The server is running, but the nova_db database is empty. Run the seed script inside the api container to create test members.

```bash
docker-compose exec api npm run seed
```

### 4) Get an Authentication Token

To test protected endpoints, you need a token. Run this command to generate an Admin token:

```bash
#Admin user
docker-compose exec api npm run get-token "11111111-1111-1111-1111-111111111111" "admin@novatest.com" "admin"

#Member user
docker-compose exec api npm run get-token "22222222-2222-2222-2222-222222222222" "member@novatest.com" "member"
```

The token will be printed to the console.

### 5) Test with Postman

- Import the Postman collection (nova-challenge.postman_collection.json) included in this repository.
- Go to the request you want to test (e.g., GET /nominations).
- Go to the Authorization tab.
- Select Type: Bearer Token.
- Paste the token you copied in the previous step into the Token field.
- Send the request

### 6) Stopping & re-running

```bash
# stop and remove containers
docker compose down

# remove containers + volumes (recreate DBs & rerun seed/tests on next up)
docker compose down -v

# run again (will rebuild if needed, rerun seed and tests)
docker compose up --build
```

---

## API (Public)

### `POST /api/nominations`

Creates a new nomination.

- Authentication: Member/Admin (Bearer Token)

**Body params**

- `email` (valid email addresss)
- `reason` (text between 10 and 500 characters long.)
- `scoreCommunity` (number 0-10)
- `scoreTalent` (number 0-10)

**Rules**

- If there is an invalid param, returns 400 Bad Request.
- If the email already exists in members table, returns 409 Conflict.
- If the scoreTalent is less than 8, creates the nomination with Rejected status and send an email to referred and referral.
- If everything is ok, creates the nomination with Pending status.

### `GET /api/nominations`

Lists all non-rejected nominations, including referrer details.

- Authentication: Admin (Bearer Token)

**Rules**

- If the Authentication token is not from and Admin, return 403 Forbidden.
- If there is no nominations, returns empty array.
- Returns all the nominations with status different from rejected.

---

# Email Previews (Ethereal)

The notification service is configured to use Ethereal, a fake mail service.
When a nomination is auto-rejected (scoreTalent < 8), check the logs of your api container

```bash
docker-compose logs -f api

```

You will see a log from Nodemailer with a link to preview the sent email in a fake web mailbox.

---

## Tech Stack

- **Api:** Node.js, Express, TypeScript
- **Database:** PostgreSQL, TypeORM
- **Authentication:** JWT (Bearer Tokens)
- **Containerization:** Docker, Docker Compose
- **Testing:** Jest, Supertest
- **Notifications:** Nodemailer (with Ethereal for previewing)
- **Validation:** `class-validator`

---

## Project Architecture

The project follows a Hexagonal Architecture (Ports & Adapters) to separate business logic from infrastructure details.

```

src/
├── domain/
│ ├── entities/ # (Pure business entities, e.g., Nomination.ts)
│ ├── repositories/ # (Repository interfaces, e.g., INominationRepository.ts)
│ └── services/ # (Service interfaces, e.g., INotificationService.ts)
│
├── application/
│ ├── use-cases/ # (Logic orchestrators, e.g., CreateNomination.ts)
│ ├── dtos/ # (Input and Output data contracts)
│ └── errors/ # (Custom application errors, e.g., ConflictError.ts)
│
├── infrastructure/
│ ├── http/ # (Express adapter: Controllers, Routes, Middlewares)
│ ├── persistence/ # (TypeORM adapter: dataSource.ts, DB Entities, Repositories)
│ ├── notifications/ # (Nodemailer adapter)
│ └── security/ # (JWT adapter)
│
├── scripts/ # (App scripts (seed, get-token) - compiled)
│
└── main.ts # (Composition Root: initializes and wires everything up)

```

---

## Features

- **Pure Hexagonal Architecture:** Clear separation between `domain` (pure business logic), `application` (use cases), and `infrastructure` (Express, TypeORM, etc.).
- **100% Dockerized:** The application, database, and testers all run in containers.
- **Business Rules Implemented:**
  - Validation for duplicate emails already in the network.
  - Automatic rejection of nominations with `scoreTalent < 8`.
- **Authentication & Authorization:** Endpoints are protected by roles (`member`, `admin`) using JWT.
- **Email Notifications:** Real email sending (captured by Ethereal) for automatic rejections.
- **Dual-Database Setup:** Automatic creation of `nova_db` (for development) and `nova_db_test` (for a clean E2E environment).
- **Containerized Test Pipeline:** Unit and E2E tests run in their own dedicated containers.

---

# Future Improvements

- Migrations: Replace synchronize: true with a TypeORM migration system for safe production schema management.
- Real Email Service: Replace the Ethereal adapter with a production-ready service (e.g., AWS SES, SendGrid).
- Pagination: Implement pagination on the GET /nominations endpoint to handle large data volumes.
- Auth Flow: Add POST /auth/register and POST /auth/login endpoints to replace the seed and get-token scripts.
- Advanced Logging: Implement a robust logger (like Pino or Winston) instead of console.log.

---
