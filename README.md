# Blossom Shop

Full-stack e-commerce application to manage products, users and orders.

| Part | Stack |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Data JPA, Spring Security, PostgreSQL |
| Frontend | React 19, TypeScript, Vite, Redux Toolkit, Material UI |

## Quick start

The only requirement is Docker, and there is nothing to configure:

```bash
docker compose up -d
```

The first run builds the images and takes a few minutes. When the command ends, the shop is ready:

| Address | Content |
|---|---|
| http://localhost:8081 | Shop, with demo products and accounts |
| http://localhost:8081/swagger-ui.html | API documentation |

After changing or updating the code, run `docker compose up -d --build`. `docker compose down` stops it and keeps the data; `docker compose down -v` also removes the data.

### Demo accounts

An empty database starts with 14 products and two accounts:

| Email | Password | Role |
|---|---|---|
| `admin@blossom.test` | `BlossomDemo2026` | Administrator: also creates, edits and deletes products |
| `customer@blossom.test` | `BlossomDemo2026` | Customer |

Their password is public, so never publish this setup on a real server.

## Development

To change the code, run only the database in Docker. This also needs Java 21 and Node 20 or later.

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

### Settings

The first `docker compose up` creates a random database password and token key, and later runs keep them. They live in a volume, with a copy in `.secrets/`, which git ignores, for running the backend without Docker.

If port 8081 or 15432 (database) is taken, change `WEB_PORT` or `DB_PORT`. These and other optional settings are in `.env.example` and `frontend/.env.example`.

On a real server, build the backend with `./mvnw package` and start it with `java -jar target/ecommerce-0.0.1-SNAPSHOT.jar`, which creates no demo accounts. Give it its own `JWT_SECRET`, `DB_URL`, `DB_USER` and `DB_PASSWORD` as environment variables; they override the generated keys. Every account registers as a customer; to create the first administrator, run `UPDATE users SET role = 'ADMIN' WHERE email = '...'` in the database and sign in again.

## Tests

Run `npm install` in `frontend` once before its tests.

```bash
(cd backend && ./mvnw verify)   # fails below 80% line or branch coverage; report in target/site/jacoco
(cd frontend && npm run test:coverage)   # fails below 80% line or branch coverage; report in coverage
(cd frontend && npm run test:e2e)   # full purchase in Chrome, with the shop running in Docker
```

## API documentation

Swagger UI: http://localhost:8081/swagger-ui.html with Docker, or http://localhost:8080/swagger-ui.html in development.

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
