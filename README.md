# Smart EduPay

Smart EduPay is a Spring Boot payment backend with a React frontend for a college ERP fee-payment demonstration.

## Backend

The Java backend remains the source of truth for data and payment behavior. It exposes:

- `GET /api/test`
- `GET /api/student/{mobileNumber}`
- `GET /api/students`
- `POST /api/student`
- `POST /api/payment/create-order`
- `POST /api/payment/verify`
- `GET /api/payment/qr/{mobileNumber}`
- `GET /api/transactions/{mobileNumber}`
- `GET /api/transactions`

Run tests:

```powershell
.\mvnw.cmd test
```

Runtime configuration is in `src/main/resources/application.properties` and currently points to local MySQL. Test execution uses `src/test/resources/application.properties` with H2 so it does not require a local MySQL server.

## Frontend

The frontend is in `frontend/` and runs on port `3000`, matching the backend CORS configuration.

```powershell
cd frontend
npm install
npm run dev
```

Build and verification:

```powershell
npm run lint
npm run build
npm audit --audit-level=low
```

By default the frontend calls `/api` and Vite proxies that to `http://localhost:8080`. For a different backend URL, set `VITE_API_BASE_URL`.

## Demo Notes

- The current backend has no password/session authentication layer; student access is based on registered mobile number lookup, and staff data uses unrestricted list endpoints.
- Documents, approval queues, notification records, and settings APIs are not exposed by the current backend. The frontend shows explicit empty or read-only states for those areas instead of using fake data.
- Payment order creation and verification are wired to the existing Razorpay-backed endpoints.
