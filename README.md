# Blossom Shop

Full-stack e-commerce application to manage products, users and orders.

| Part | Stack |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Data JPA, Spring Security, PostgreSQL |
| Frontend | React 19, TypeScript, Vite, Redux Toolkit, Material UI |

## Run locally

Requirements: Java 21, Node 20 and Docker.

```bash
# 1. Database
docker compose up -d db

# 2. Backend, http://localhost:8080
cd backend
./mvnw spring-boot:run

# 3. Frontend, http://localhost:5173 (in another terminal)
cd frontend
npm install
npm run dev
```

The backend reads `DB_URL`, `DB_USER`, `DB_PASSWORD` and `CORS_ALLOWED_ORIGINS`; the defaults match `docker-compose.yml`. To change them, copy `.env.example` to `.env`. The frontend reads `VITE_API_URL`, see `frontend/.env.example`.

## Tests

```bash
cd backend && ./mvnw verify   # fails below 80% line coverage; report in target/site/jacoco
cd frontend && npm test
```

## API documentation

Swagger UI: http://localhost:8080/swagger-ui.html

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
