# location service

Fastify + TypeScript API for restaurant locations: search by user position, read/update by id, JSON file storage.

## Prerequisites

- Node.js 20+ (recommended)

## Running the service 

## 1. Node locally 
```bash
npm install
npm run build
npm start
```
## 2. Run with Docker image
```bash
docker run -p 3000:3000 amarjain91/location-service:v1
```
This runs the service without requiring Node.js installation locally.

Default base URL: `http://localhost:3000` (override with `PORT` / `HOST`).

## Swagger / OpenAPI

Interactive docs (when the server is running):

- **Swagger UI:** [http://localhost:3000/docs](http://localhost:3000/docs)

Routes use JSON Schema; Fastify validates with **Ajv** and exposes the same shapes to **@fastify/swagger** so the UI matches the API.

## Tests

```bash
npm test
```

```bash
npm run test:watch
```

Included some of the test cases (Jest):

- **GET `/locations/:id`** — happy path and 404 when missing.
- **PUT `/locations/:id`** — create/upsert and validation failure when required fields are missing.
- **GET `/locations/search`** — visible restaurants + sort by distance (seeded data), bad/missing query → 400, empty result when far from all points.

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/locations/search?x=&y=` | Restaurants whose circle contains the user (Euclidean distance ≤ radius). Results sorted by **distance** ascending. `x`, `y`: non-negative integers (URL query strings). |
| `GET` | `/locations/:id` | Restaurant detail (no `radius` in the body). |
| `PUT` | `/locations/:id` | Upsert; path `id` must match body `id`. Body includes `radius` and full detail fields. |


## Configuration

| Variable | Description |
|----------|-------------|
| `LOCATIONS_FILE` | Optional. Path to the JSON file. Relative paths are resolved from the **current working directory**; use an absolute path to point anywhere. Default: `data/locations.json` under cwd. |
| `PORT` | Listen port (default `3000`) |
| `HOST` | Listen host (default `0.0.0.0`) |

## Project layout

- `src/server.ts` — load data, start HTTP server
- `src/app.ts` — Fastify app, Swagger, global error handler
- `src/routes/locations.ts` — location routes
- `src/schemas/location.ts` — JSON Schema for routes / OpenAPI
- `src/services/locationStore.ts` — in-memory store + file persistence
- `src/utils/parseCoordinates.ts` — parse `coordinates` strings
- `data/locations.json` — sample dataset

## Search implementation (v1)

**Why this version:** Search currently performs a linear O(n) scan over all restaurants.  
Before evaluating the circular distance condition, an additional **bounding-box early rejection filter** is applied to skip locations that cannot possibly match. This reduces unnecessary distance computations and improves performance for larger datasets.

That is simple to reason about, easy to test, and sufficient for typical challenge-sized datasets. It is **not** aimed at millions of points in production; the section below describes how the service would evolve for that scale.

## Future roadmap (approaches to evaluate depending on workload and infrastructure constraints): scaling to millions of points

To evolve this service for a production environment with **millions** of records, three primary scaling paths are worth evaluating:

### 1. Implementation of a spatial index (uniform grid)

The current **O(N)** linear scan can be improved by an **in-memory spatial hash** that shrinks the candidate set before running the same distance checks.

- **Strategy:** map coordinates into discrete **buckets** or **tiles** at ingestion time (and keep them updated on writes).
- **Benefit:** queries only evaluate restaurants in the user’s cell and **neighboring** tiles (exact neighbor set depends on cell size and radius), so work grows with **local** density rather than **total** N in the common case.

### 2. Managed geospatial storage (PostgreSQL + PostGIS)

For **persistent** storage and richer queries, **PostgreSQL + PostGIS** is a common industry choice.

### 3. Low-latency caching (Redis geospatial)

If the main need is **very fast** “nearby” reads under high traffic, **Redis** can be evaluated as a **cache** or hot store.

**Note:** choosing PostGIS vs Redis vs an in-process index depends on consistency needs, query complexity, ops cost, and measured load—not one-size-fits-all.

## Other enhancements (ideas; not implemented here)

- **More automated tests** and higher **code coverage** (e.g. toward ~80% with `jest --coverage`): edge cases, error paths, store/helpers.
- **Git hooks (e.g. Husky):** optional **pre-commit** running **lint** + **tests** so a failed check blocks a commit — not wired in this repo.

## Validation, Ajv, and Swagger

- Each route declares a **JSON Schema** (`querystring`, `params`, `body`, `response` where used).
- Fastify uses **Ajv** to validate incoming data; failures typically return **400** with a validation-style message.
- **@fastify/swagger** + **@fastify/swagger-ui** publish those schemas so `/docs` stays aligned with runtime behavior.

## Tech stack and tradeoffs

| Piece | Why |
|-------|-----|
| **JSON file + in-memory `Map`** | Simple to run and test; fine for the exercise. Writes on **PUT** rewrite the file. Not suitable alone for heavy concurrent writes or huge catalogs. |
| **Jest** | API tests with `inject()` without a live port. |
| **Linear search** | O(n) per request; acceptable when *n* is in the thousands. For millions of points, see **Future roadmap** above. |

Errors return JSON with `statusCode`, `error`, and `message` where applicable. Logging uses Fastify’s default **pino** logger.
