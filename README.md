# Blossom Shop

Full-stack e-commerce application to manage products, users and orders.

| Part | Stack |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Data JPA, Spring Security, PostgreSQL |
| Frontend | React 19, TypeScript, Vite, Redux Toolkit, Material UI |

## Run locally

Requirements: Java 21, Node 20 and Docker.

```bash
# 1. Database. The first run also creates the keys
docker compose up -d db

# 2. Backend, http://localhost:8080
cd backend
./mvnw spring-boot:run

# 3. Frontend, http://localhost:5173 (in another terminal)
cd frontend
npm install
npm run dev
```

### Demo accounts

An empty database starts with 14 products and two accounts:

| Email | Password | Role |
|---|---|---|
| `admin@blossom.test` | `BlossomDemo2026` | Administrator: also creates, edits and deletes products |
| `customer@blossom.test` | `BlossomDemo2026` | Customer |

`./mvnw spring-boot:run` creates them. Their password is public, so never use that command on a real server.

### Settings

There is nothing to configure. The first `docker compose up` creates a random database password and token key in `.secrets/`, which git ignores, and later runs keep them. `docker compose down -v` removes the data and starts over.

The database listens on port 15432, so it does not clash with a PostgreSQL already installed on 5432. This and other optional settings are in `.env.example` and `frontend/.env.example`.

On a real server, build the backend with `./mvnw package` and start it with `java -jar target/ecommerce-0.0.1-SNAPSHOT.jar`, which creates no demo accounts. Give it its own `JWT_SECRET`, `DB_URL`, `DB_USER` and `DB_PASSWORD` as environment variables; they override the generated keys. Every account registers as a customer; to create the first administrator, run `UPDATE users SET role = 'ADMIN' WHERE email = '...'` in the database and sign in again.

## Tests

```bash
(cd backend && ./mvnw verify)   # fails below 80% line or branch coverage; report in target/site/jacoco
(cd frontend && npm run test:coverage)   # fails below 80% line or branch coverage; report in coverage
```

## API documentation

Swagger UI: http://localhost:8080/swagger-ui.html

To use the private endpoints, sign in with `POST /api/auth/login`, copy the `token` and paste it in **Authorize**.

## Architecture

Components, data model, API contract and security: [docs/architecture.md](docs/architecture.md).

## Design decisions

TODO

## Challenges

TODO

## Demo

TODO: screenshots of registration and login, product list and search, order creation and order history.

## Theoretical questions

See [docs/theoretical-questions.md](docs/theoretical-questions.md).
