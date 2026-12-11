# FixFlow Campus Maintenance API

## Student

- Student name: SYED SHADAN RAZA
- Roll number: 241911

## Tested versions

- Node.js: v24.21.0
- npm: 11.19.0
- Nest CLI: 12.0.15
- NestJS: 12.0.1
- TypeScript: 6.0.2

## Install and configuration

```bash
npm install
copy .env.example .env
npm run start
```

Create a PostgreSQL database named `fixflow`, then set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `.env`. Set `JWT_SECRET` to a long private value and `JWT_EXPIRES_IN_SECONDS` to a positive number. TypeORM creates and updates the tables with `synchronize: true`. The server runs at `http://127.0.0.1:3000/api`.

## Seed and reset behavior

```bash
npm run seed
npm run seed -- --reset
```

The seed command inserts demo data if the database is empty. Add `--reset` to clear the tables and reseed. Server startup also seeds an empty database. It creates 2 requesters, 3 technicians, 1 dispatcher, 4 categories, and 3 representative requests. Every demo password is `Password1`.

- Requesters: `ayesha@example.com`, `bilal@example.com`
- Technicians: `sara.tech@example.com`, `usman.tech@example.com`, `hamza.tech@example.com`
- Dispatcher: `dispatcher@example.com`
- Categories: Electrical, Plumbing, IT Support, Furniture

## Commands

```bash
npm run build
npm run start
npm run start:dev
npm test
npm run test:fake-store
npm run test:concurrency
npm run test:technician-capacity
npm run test:extended-acceptance
npm run lint
```

## Extra files and evidence

- `evidence/submission/postman/` contains the Postman collection and local environment template.
- `evidence/submission/scripts/concurrency-test.mjs` runs competing request creations against the live API.
- `evidence/submission/scripts/technician-capacity-test.mjs` tests competing assignments to one technician against the three-job limit.
- `evidence/submission/scripts/extended-acceptance-test.mjs` tests additional authentication, ownership, edit/cancel, reopen, rating, and category-deactivation cases.
- `evidence/submission/` contains the requirement checklist, lifecycle examples, concurrency output, and architecture explanation required for submission.
- `extras/` contains non-required staging material and is not included in the submission archive.

The Postman files use `baseUrl`, `requesterToken`, `technicianToken`, and `dispatcherToken` variables. Import the collection and environment into Postman, start the API, then add tokens after logging in as each seeded account.

## Endpoints

All endpoints are below `/api`:

| Method | Endpoint | Role |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /categories | Authenticated |
| POST | /categories | Dispatcher |
| PATCH | /categories/:id | Dispatcher |
| POST | /requests | Requester |
| GET | /requests | Scoped |
| GET | /requests/:id | Scoped |
| PATCH | /requests/:id | Owner, OPEN |
| POST | /requests/:id/cancel | Owner, OPEN |
| POST | /requests/:id/assign | Dispatcher |
| POST | /requests/:id/start | Assigned technician |
| POST | /requests/:id/resolve | Assigned technician |
| POST | /requests/:id/close | Owner |
| POST | /requests/:id/reopen | Owner |
| POST | /requests/:id/feedback | Closed request owner |
| GET | /dashboard | Authenticated |

## Sample payloads

Create request:

```json
{"title":"Air conditioner fault","description":"The classroom air conditioner stopped cooling and makes a loud noise.","categoryId":1,"building":"Science Block","room":"S-201","priority":"HIGH"}
```

- Assign: `{"technicianId":3}`
- Resolve: `{"resolutionNote":"Inspected the equipment and repaired the failed power connection."}`
- Reopen: `{"reason":"The same projector fault appeared again after the repair."}`
- Feedback: `{"rating":5,"comment":"Fast and professional repair."}`

## Known limitations

- Refresh tokens and logout revocation are not implemented.
- The fake-store test replaces `FIXFLOW_STORE` through constructor injection.

## AI-assistance statement

AI assistance was used to generate, inspect, and test this implementation. I am responsible for explaining and changing every submitted feature during evaluation.
