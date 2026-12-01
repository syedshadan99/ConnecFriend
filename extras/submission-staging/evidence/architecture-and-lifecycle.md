# FixFlow architecture and lifecycle

## Architecture

The application uses NestJS modules. `StorageModule` owns the in-memory store provider. It exports `FIXFLOW_STORE`, and controllers or services inject the provider through constructors. `InMemoryStore` holds plain arrays and entity ID counters. The store is reset whenever the server process restarts.

- `AuthModule` handles login, JWT creation, authentication guard, and role guard.
- `UsersModule` provides shared user lookup.
- `CategoriesModule` manages the category catalog.
- `RequestsModule` contains request creation, editing, list scoping, actions, history, and capacity rules.
- `ReportsModule` contains feedback and dashboard calculations.
- `SeedModule` fills the store once on application startup.
- `common` contains middleware and the success response interceptor.

Controllers handle HTTP parameters and call services. Services enforce ownership, role rules, status transitions, deactivation, capacity, and feedback rules. DTO classes validate and transform request bodies and query parameters.

## Request lifecycle

Every request begins with `RequestIdMiddleware`. It creates a UUID, attaches it to the request, adds `X-Request-Id`, and logs the method, path, status, and duration when the response finishes. This finish log also covers rejected requests.

Nest then runs guards before validation pipes. `AuthGuard` verifies JWT and `RoleGuard` checks the required role. Ownership checks are intentionally in services, not guards, because ownership belongs to the record and may require the stored request.

Next, the global `LifecycleValidationPipe` transforms numeric values and performs whitelist, unknown-field, and class-validator checks. The controller then delegates to the service. The success interceptor wraps only successful JSON results as `{ success: true, data, requestId }`. Exceptions remain standard Nest 400, 401, 403, 404, 409 responses and are never converted to success.

## Concurrency strategy

A failed check may never change a request or history. Services first perform all checks and only then write. Every create, edit, cancellation, assignment, status action, and feedback write uses `FixFlowStore.runExclusive`.

The lock is a promise queue. It waits for the previous operation to finish before running the next operation. Two concurrent requests therefore cannot both pass the same active-request or technician-workload check. This is sufficient for a single-process in-memory demonstration. It is not a database transaction and does not prevent conflicts across multiple separate server processes.

## Feedback attribution

A final resolve operation stores `finalRepairTechnicianId = actor.sub`. A reopen only clears the current assignment, not the audit history or the final repair attribution. The next successful repair updates the final repair technician. Closing then submitting feedback attributes the rating to the technician who completed the final successful repair.
