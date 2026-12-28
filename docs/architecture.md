# Architecture

This document describes how Blossom Shop is designed and why. It is updated whenever the design changes.

## 1. Scope

**Included:** registration and login, product catalog with search, product management through the API, shopping cart, order creation and order history. The whole application runs with Docker Compose, and the screens adapt to mobile devices.

**Not included:** payments, shipping, refresh tokens, password recovery and an administration screen. Administrators manage products through the API (Swagger UI).

## 2. Components

| Component | Technology | Responsibility |
|---|---|---|
| Web client | React 19, TypeScript, Redux Toolkit, Material UI | Screens, form validation, cart and session |
| API | Java 21, Spring Boot 4, Spring Security, Spring Data JPA | Business rules, security and persistence |
| Database | PostgreSQL 17 | Users, products and orders |

The browser calls the API with JSON over HTTP. The API is stateless: each private request carries a JWT. Only the API talks to the database.

With Docker Compose, Nginx serves the web client and forwards `/api` and Swagger to the API, so the browser uses a single origin and only one port is needed.

![Components](diagrams/01-architecture.svg)

## 3. Project structure

### Backend: `com.blossom.ecommerce`

Code is grouped by feature, so everything about orders is in one place.

| Package | Contents |
|---|---|
| `user` | User entity, registration, login and token creation |
| `product` | Product entities, search and management |
| `order` | Order entities, order creation and history |
| `error` | Application exceptions and the shared error format |
| `config` | Security, JWT, OpenAPI and demo data |

Inside each feature: controller (HTTP) → service (rules and transactions) → repository (data access). Controllers receive and return DTOs, never entities.

### Frontend: `src`

| Folder | Contents |
|---|---|
| `api` | HTTP client, endpoint functions and error conversion |
| `store` | Redux slices: `auth`, `products`, `cart` and `orders` |
| `pages` | One component per screen |
| `components` | Shared pieces such as the layout and the protected route |
| `types` | Types of the API contract |
| `utils` | Validation, formatting and URL filters |

## 4. Data model

| Table | Columns |
|---|---|
| `users` | `id`, `name`, `email` (unique, lowercase), `password_hash`, `role` |
| `products` | `id`, `type`, `name`, `description` (optional), `price`, `category`, `weight_kg`, `stock`, `download_url` |
| `orders` | `id`, `user_id`, `created_at`, `total` |
| `order_items` | `id`, `order_id`, `product_id`, `product_name`, `unit_price`, `quantity` |

- A user has many orders. An order has one or more items, and each item points to one product.
- **Inheritance:** `Product` is abstract. `PhysicalProduct` adds weight and stock; `DigitalProduct` adds a download link and has no stock limit. Both live in the `products` table and `type` tells them apart.
- Each order item keeps the product name and price at the time of purchase, so later changes do not alter past orders.
- `category` is one of `ELECTRONICS`, `CLOTHING`, `HOME`, `BOOKS` or `SOFTWARE`.
- Money uses `BigDecimal` in Java and `numeric` in PostgreSQL.

![Domain classes](diagrams/02-domain-classes.svg)

![Database tables](diagrams/03-database.svg)

## 5. API contract

Base path: `/api`. Dates are ISO-8601 in UTC.

| Method and path | Access | Success | Errors |
|---|---|---|---|
| `POST /auth/register` | Public | 201 | 400, 409 email already registered |
| `POST /auth/login` | Public | 200 | 400, 401 |
| `GET /products` | Public | 200 | 400 |
| `GET /products/{id}` | Public | 200 | 400, 404 |
| `POST /products` | Admin | 201 | 400, 401, 403 |
| `PUT /products/{id}` | Admin | 200 | 400, 401, 403, 404, 409 type change |
| `DELETE /products/{id}` | Admin | 204 | 400, 401, 403, 404, 409 product already ordered |
| `POST /orders` | Signed in | 201 | 400, 401, 404, 409 not enough stock |
| `GET /orders` | Signed in | 200 | 401 |

### Registration and login

```json
{ "name": "Ana Ruiz", "email": "ana@example.com", "password": "secret123" }
```

Login sends only `email` and `password`. Both return:

```json
{
  "token": "eyJ...",
  "expiresAt": "2026-12-27T20:00:00Z",
  "user": { "id": 1, "name": "Ana Ruiz", "email": "ana@example.com", "role": "CUSTOMER" }
}
```

### Products

`GET /products?name=mouse&category=ELECTRONICS&minPrice=10&maxPrice=50&page=0&size=12&sort=price,asc`

- All parameters are optional and combined with AND. `name` matches any part of the name, ignoring case. Price limits are inclusive.
- `minPrice` greater than `maxPrice` returns 400. Search prices go from 0 to 99999999.99 with up to 2 decimals.
- `sort` accepts `id` (default), `name`, `price` or `category`; anything else returns 400. The id breaks ties, so pages never repeat products.
- `size` is 12 by default. A larger value than 50 becomes 50, and a negative page becomes the first one.

```json
{
  "content": [
    { "id": 1, "type": "PHYSICAL", "name": "Wireless Mouse", "description": "...", "price": 25.90, "category": "ELECTRONICS", "weightKg": 0.120, "stock": 8 },
    { "id": 2, "type": "DIGITAL", "name": "Photo Editor", "description": "...", "price": 49.00, "category": "SOFTWARE", "weightKg": null, "stock": null }
  ],
  "page": { "size": 12, "number": 0, "totalElements": 2, "totalPages": 1 }
}
```

Create and update send the same fields without `id`. Digital products also send `downloadUrl`. No product response includes it: only buyers receive it, in their orders. It is required to create a digital product; an update without it keeps the current link.

### Orders

```json
{ "items": [{ "productId": 1, "quantity": 2 }, { "productId": 2, "quantity": 1 }] }
```

The client never sends prices, totals or the user. Repeated products are added together. The response is:

```json
{
  "id": 7,
  "createdAt": "2026-12-27T18:05:00Z",
  "total": 100.80,
  "items": [
    { "productId": 1, "productName": "Wireless Mouse", "quantity": 2, "unitPrice": 25.90, "subtotal": 51.80, "downloadUrl": null },
    { "productId": 2, "productName": "Photo Editor", "quantity": 1, "unitPrice": 49.00, "subtotal": 49.00, "downloadUrl": "https://example.com/editor.zip" }
  ]
}
```

`GET /orders` returns a plain array of these objects, newest first and without pagination.

### Field limits

The API checks every limit, and a value outside them returns 400. The forms check the main ones before sending.

| Field | Rule |
|---|---|
| User `name` | Required, up to 100 characters |
| `email` | Valid address, up to 254 characters |
| `password` | From 8 characters to 72 bytes |
| Product `name` | Required, up to 150 characters |
| `description` | Optional, up to 2000 characters |
| `price` | Greater than 0, up to 99999999.99 and 2 decimals |
| `weightKg` | Physical products only, greater than 0, up to 99999.999 and 3 decimals |
| `stock` | Physical products only, 0 or more |
| `downloadUrl` | Digital products only, `http` or `https` address up to 500 characters |
| Order `items` | From 1 to 50 |
| `quantity` | From 1 to 99 per product, after adding repeated ones |

Fields that belong to the other product type are ignored.

### Errors

Every error of the API uses `application/problem+json`. The only exceptions are rejected before the application: a malformed or too long URL, a body over 1 MB or a stopped API when Docker is used, where Nginx answers with its own page, and a request from a web origin that is not allowed, which gets a plain 403. Validation errors add one message per field:

```json
{ "title": "Bad Request", "status": 400, "detail": "Validation failed", "errors": { "email": "must be a well-formed email address" } }
```

Spring Security rejects requests before they reach a controller, so its 401 and 403 responses are configured to use this same format.

## 6. Security

- Passwords are stored with BCrypt, which only supports 72 bytes.
- Tokens are signed with HS256, last 2 hours and contain the user id and role. The secret needs at least 32 bytes and the API does not start without it.
- No key is stored in the repository. On the first run, Docker Compose creates the token key and the database password and keeps them in a volume next to the database. `.secrets/` holds a copy, ignored by git, for running the backend without Docker. On a real server the backend takes `JWT_SECRET` and `DB_PASSWORD` from environment variables.
- The client sends the token only on private requests. Spring Security rejects an expired token with 401 even on public paths, so sending it everywhere would break the catalog and the login.
- A 401 on a private request ends the session. The order history then opens the login screen; the cart stays open, keeps its products and offers a button to log in. A 401 from the login itself only shows a message in the form.
- Registration always creates a `CUSTOMER`, even if the request includes a role. The `ADMIN` account comes from the demo data.
- Demo data is loaded only when `DEMO_DATA_ENABLED=true` and the database is empty: `admin@blossom.test`, `customer@blossom.test` and 14 products, enough for a second page. Both accounts use the password in `DEMO_PASSWORD`, which has a public default written in the README so reviewers can sign in. Docker Compose and `./mvnw spring-boot:run` turn demo data on; it is off in any other case.
- Login returns the same message for an unknown email and a wrong password.
- Users only see their own orders: the user id is always taken from the token.
- CSRF protection is disabled because the API uses no cookies.

![Login and private requests](diagrams/04-login-sequence.svg)

## 7. Creating an order

Everything happens in one transaction:

1. Add together the repeated products.
2. Lock the products in the database, always ordered by id to avoid deadlocks.
3. Check and decrease the stock. Digital products skip this step.
4. Save the order with the current names and prices.

If any product fails, nothing is saved. When two people buy the last unit, the second one waits for the lock and then receives 409.

Editing a product sets the stock to the value sent. If units are sold while an administrator has the form open, saving it overwrites that change.

![Two customers buy the last unit](diagrams/05-create-order-sequence.svg)

## 8. Screens

| Path | Screen | Access |
|---|---|---|
| `/` | Product list with filters | Public |
| `/products/:id` | Product detail | Public |
| `/cart` | Shopping cart and checkout | Public, checkout requires login |
| `/orders` | Order history | Signed in |
| `/login`, `/register` | Login and registration | Public |

- Private screens redirect to login and return to the original page afterwards.
- Filters and page number live in the URL, so a search can be shared and the back button works.
- Session and cart are stored in the browser. When the session expires the cart is kept; it is emptied on logout or after a purchase.
- The cart stores a copy of each product and its quantity. Opening `/cart` reads the products again, so prices and stock are current, and products that are sold out or no longer exist are marked. The same happens after a rejected order.
- The other tabs of the browser follow the cart, and restart after a login or logout.
- If the API rejects an order, the cart is kept and its message is shown. Server and connection failures show a general message.
- Every screen that loads data handles loading, error and empty states.

![Screens and navigation](diagrams/06-screens.svg)

## 9. Testing

| Level | Tools | Focus |
|---|---|---|
| Backend unit | JUnit | Stock rules of each product type |
| Backend integration | MockMvc, H2 | Endpoints, login and order rules, permissions and concurrent purchases |
| Frontend | Vitest, Testing Library | Forms, cart, session and error states |
| End to end | Playwright | Full purchase and protected page |

The target is at least 80% line and branch coverage in the backend and in the frontend: `./mvnw verify` and `npm run test:coverage` fail below it. The Docker images are built without running the tests. H2 does not lock rows exactly like PostgreSQL, so concurrent purchases are also checked by hand against the PostgreSQL container.

## 10. Decisions

| Decision | Reason | Cost |
|---|---|---|
| Single table for products | Simple searches without joins | Columns of each type must allow nulls, so the API validates them |
| Database lock for stock | The second buyer gets a clear answer without retries | Purchases of the same product wait for each other |
| Price copied to the order | History stays correct | Some repeated data |
| JWT without server sessions | Simple and easy to scale | A token cannot be revoked before it expires |
| Session in `localStorage` | Survives page reloads | A script injection could read the token, so it is short-lived |
| Material UI | Accessible components ready to use | Larger download |
| Redux Toolkit | Several screens use the session and the cart, and a purchase changes both the cart and the orders | More structure than local state |
| H2 in tests | Tests run without Docker | Needs an extra check on PostgreSQL |
| Schema generated by Hibernate | Enough for this project | Production would need versioned migrations such as Flyway |

## 11. Known limitations

- An administrator who edits stock while someone buys the same product can overwrite that purchase's decrease.
- If the connection fails right after an order is created, trying again can duplicate it.
- If a price changes while the cart is open, the order uses the new price. The confirmation shows the real total.
- There is no limit on login attempts.
