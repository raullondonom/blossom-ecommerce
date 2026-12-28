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

If port 8081 or 15432 (database) is taken, copy `.env.example` to `.env`, uncomment and change `WEB_PORT` or `DB_PORT` there, and repeat the command.

After changing or updating the code, run `docker compose up -d --build`. `docker compose down` stops it and keeps the data; `docker compose down -v` also removes the data.

### Demo accounts

An empty database starts with 14 products and two accounts:

| Email | Password | Role |
|---|---|---|
| `admin@blossom.test` | `BlossomDemo2026` | Administrator: also manages products, only through the [API](#api) |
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

The optional settings are explained in `.env.example` and `frontend/.env.example`. They take effect in a copy named `.env`.

### Production

The Docker setup is a demo. On a real server:

- Backend: build it with `./mvnw package` and start it with `java -jar target/ecommerce-0.0.1-SNAPSHOT.jar`, which creates no demo accounts. Set `JWT_SECRET`, `DB_URL`, `DB_USER` and `DB_PASSWORD` as environment variables, and the address of the frontend in `CORS_ALLOWED_ORIGINS`.
- Frontend: set `VITE_API_URL` to the address of the API, such as `https://api.example.com/api`, run `npm run build` and publish `dist`. The server must return `index.html` for any path that is not a file, as `frontend/nginx.conf` does. To reuse that file, add the address of the API to its `Content-Security-Policy`, as `connect-src`.
- First administrator: every account registers as a customer. Run `UPDATE users SET role = 'ADMIN' WHERE email = '...'` in the database and sign in again.

## Tests

Backend, from `backend`. It fails below 80% line or branch coverage, and leaves the report in `target/site/jacoco`:

```bash
./mvnw verify
```

Frontend, from `frontend`. The coverage command has the same limit, and leaves the report in `coverage`:

```bash
npm install
npm run test:coverage
npm run test:e2e
```

The end-to-end tests (`test:e2e`) need Google Chrome and the shop running in Docker. If it does not use port 8081, set its address in `E2E_URL`.

| Part | Tests | Lines covered | Branches covered |
|---|---|---|---|
| Backend: JUnit and MockMvc | 88 | 99% | 88% |
| Frontend: Vitest and Testing Library | 37 | 98% | 96% |
| Full application: Playwright | 2 | | |

### Code quality

`sonar-project.properties` analyzes the backend and the frontend as one SonarQube project. Run `./mvnw verify dependency:copy-dependencies` from `backend` and `npm run test:coverage` from `frontend`. Then run `sonar-scanner` from the root, with `SONAR_HOST_URL` and `SONAR_TOKEN` set.

The last analysis gives an A in security, reliability and maintainability, with 97.3% coverage and no duplicated code. It leaves 29 maintainability suggestions open. One security warning is marked as a false positive: CSRF protection is off because the API uses no cookies.

![SonarQube summary with the quality gate passed](docs/screenshots/11-sonarqube.png)

## API

Base path: `/api`. Swagger UI: http://localhost:8081/swagger-ui.html with Docker, or http://localhost:8080/swagger-ui.html in development.

| Endpoint | Purpose | Access |
|---|---|---|
| `POST /auth/register` | Create an account and sign in | Public |
| `POST /auth/login` | Sign in | Public |
| `GET /products` | Search by `name`, `category`, `minPrice` and `maxPrice`, with `page`, `size` and `sort` | Public |
| `GET /products/{id}` | Product detail | Public |
| `POST /products` | Create a product | Administrator |
| `PUT /products/{id}` | Edit a product | Administrator |
| `DELETE /products/{id}` | Delete a product that has no orders | Administrator |
| `POST /orders` | Buy one or more products | Signed in |
| `GET /orders` | Own order history, newest first | Signed in |

To use the private endpoints in Swagger, sign in with `POST /api/auth/login`, copy the `token` and paste it in **Authorize**.

## Architecture

Components, data model, API contract and security: [docs/architecture.md](docs/architecture.md).

## Design decisions

| Decision | Reason | Cost |
|---|---|---|
| `PhysicalProduct` and `DigitalProduct` inherit from `Product` and share one table | Each type has its own stock rule, and a search needs no joins | Columns of each type allow nulls, so the API validates them |
| Buying locks the products in the database | Two people cannot buy the same last unit | Purchases of the same product wait for each other |
| An order keeps the name and price of each product | Later changes do not alter the history | Some repeated data |
| JWT without server sessions | Any instance of the API can answer any request | A token cannot be revoked before its 2 hours end |
| Session in `localStorage` | It survives a page reload | An injected script could read the token |
| Redux Toolkit | Several screens use the session and the cart, and a purchase changes both the cart and the orders | More structure than local state |
| Docker Compose creates the keys on the first run | Nothing to configure and no secrets in the repository | One more container that runs and ends |

The remaining decisions are in [docs/architecture.md](docs/architecture.md#10-decisions).

## Challenges

- **Selling more units than the stock.** With 5 units and 10 simultaneous purchases, the first version sold all 10 and left the stock at 4. Now each purchase locks its products, always ordered by id so that two orders cannot block each other. The same test sells 5, rejects 5 and leaves 0.
- **Orders that crossed with other requests.** Opening the order history while a purchase was being sent could lose the new order or show it twice, depending on which answer arrived first. The store now adds the new order without repeating it, and when the purchase ends the page cancels the history request in progress and sends a new one.
- **An error message that disappeared.** If a purchase failed while another page was open, the cart did not explain why. The first fix passed every test but failed in the browser: in development, React `StrictMode` closes and reopens each page once, and that cleared the message. The test now uses `StrictMode` too.
- **Values changed without warning.** A stock of 1.5 was saved as 1, and category 0 became the first one in the list. The API now rejects both with 400.
- **A setup without configuration.** Creating the keys next to the code failed on a second download of the project: it created a new password while the database kept the old one. The keys now live in a Docker volume, next to the data they protect.

## Known limitations

- Products are managed through the API; there are no administration screens.
- If the connection fails right after an order is created, trying again can duplicate it.
- There is no payment, email confirmation or limit on login attempts.
- Hibernate creates the tables. A production system would use versioned migrations.

## Demo

<table>
<tr>
<td width="50%"><b>Registration, with validation</b><br><img src="docs/screenshots/01-registration.png" alt="Sign up form with an invalid email and a short password"></td>
<td width="50%"><b>Login</b><br><img src="docs/screenshots/02-login.png" alt="Log in form"></td>
</tr>
<tr>
<td width="50%"><b>Product list</b><br><img src="docs/screenshots/03-products.png" alt="Product list with filters"></td>
<td width="50%"><b>Search by category and price</b><br><img src="docs/screenshots/04-search.png" alt="Books up to 30 dollars, from high to low price"></td>
</tr>
<tr>
<td width="50%"><b>Product detail</b><br><img src="docs/screenshots/05-product.png" alt="Detail of a product with its stock and the add to cart button"></td>
<td width="50%"><b>Cart</b><br><img src="docs/screenshots/06-cart.png" alt="Cart with a physical and a digital product"></td>
</tr>
<tr>
<td width="50%"><b>Order placed</b><br><img src="docs/screenshots/07-order-placed.png" alt="Confirmation of a new order"></td>
<td width="50%"><b>Order history</b><br><img src="docs/screenshots/08-order-history.png" alt="Two orders, newest first"></td>
</tr>
</table>

On a phone:

![Product list, cart and order history on a phone](docs/screenshots/09-mobile.png)

API documentation:

![Swagger UI with the endpoints](docs/screenshots/10-swagger.png)

## Theoretical questions

Answers: [docs/theoretical-questions.md](docs/theoretical-questions.md).
