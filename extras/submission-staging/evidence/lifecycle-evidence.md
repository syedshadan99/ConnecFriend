# FixFlow lifecycle evidence

## Success: protected POST /api/requests

A fresh requester returned 201 and the response was wrapped:

```text
{"success":true,"data":{"id":7,"status":"OPEN","history":[...]},"requestId":"7a0a76d4-067d-47da-bea6-6a6954263ed5"}
```

Observed lifecycle:

1. Middleware created and attached the request ID.
2. Authentication guard verified the bearer token.
3. Role guard allowed REQUESTER.
4. Interceptor entry was reached.
5. The global pipe transformed and validated the body.
6. The controller called the requests service.
7. The service wrote the OPEN request and creation history.
8. The interceptor wrapped the success response.
9. Middleware logged the final status and duration.

## 401: missing token

```text
Status: 401
{"message":"Missing or invalid access token","error":"Unauthorized","statusCode":401}
```

The middleware runs first. The authentication guard rejects the request, so pipes, controller, service, and success interceptor handling are skipped. The middleware finish handler still logs status 401.

## 400: unknown field and invalid values

```text
Status: 400
property unknownField should not exist
categoryId must be an integer number
priority must be one of the following values
```

The authentication and role guards run before the pipe. A valid authenticated requester reaches the pipe, but validation rejects the body. Controller and service are skipped. The errors are standard Nest JSON and are not wrapped by the success interceptor.

## Concurrency

```text
Concurrent creation requests sent: 8
Successful creations: 3
Rejected creations: 5
All statuses: 201, 201, 201, 409, 409, 409, 409, 409
```
