# Digital Mandi API

TypeScript + Node.js + MySQL (Prisma + raw query) with security hardening.

## Setup

```bash
cp .env.example .env
# Edit .env: DATABASE_URL, SESSION_SECRET, JWT_SECRET (min 32 chars), etc.

npm install
npx prisma generate
npx prisma migrate dev
```

## Run

```bash
npm run dev          # development
npm run build && npm start   # production (cluster if CLUSTER_ENABLED=true)
```

## Structure

- `src/server.ts` – Entry (cluster support)
- `src/app.ts` – Express app
- `src/config/` – Env validation
- `src/controllers/` – Request handlers
- `src/services/` – Business logic
- `src/interfaces/` – Types
- `src/middlewares/` – Security & auth
- `src/routes/` – API routes
- `src/prisma/` – DB client, safe raw query
- `src/socket/` – Socket.IO
- `src/validation/` – Zod schemas

## Auth API (ARTI & USER)

- `POST /api/v1/auth/signup/arti` – Signup ARTI (business)
- `POST /api/v1/auth/signup/user` – Signup USER (consumer)
- `POST /api/v1/auth/login` – Login (body: phone, password, role)
- `POST /api/v1/auth/refresh` – Refresh access token
- `POST /api/v1/auth/logout` – Logout (Bearer token)
- `POST /api/v1/auth/reset-password` – Request OTP for reset
- `POST /api/v1/auth/verify-otp` – Verify OTP and set new password
- `PATCH /api/v1/auth/change-password` – Change password (Bearer)
- `GET /api/v1/auth/me` – Current profile (Bearer)
- `PATCH /api/v1/auth/profile` – Edit profile (Bearer)

**Swagger:** `http://localhost:3000/api-docs`  
**Postman:** Import `postman/Digital-Mandi-Auth.postman_collection.json`

## Ledger / Entry System (no payment table)

- **Party** (4 types: ZAMENDAR, EXPORTER, SHOP, BANK)  
  `GET/POST /api/v1/party` · `GET/PATCH /api/v1/party/:id`
- **Product**  
  `GET/POST /api/v1/product` · `GET/PATCH /api/v1/product/:id`
- **Entry** (maal movement; creates ledger entries + updates balances when `isLoan`)  
  `POST /api/v1/entry` · `GET /api/v1/entry` · `GET /api/v1/entry/:id`
- **Ledger** (manual debit/credit, list by party)  
  `POST /api/v1/ledger/manual` · `GET /api/v1/ledger?partyId=1`
- **Report** (party balances summary)  
  `GET /api/v1/report/party-balances?type=EXPORTER`

Balance rule: `newBalance = previousBalance + credit - debit`. Negative = udhaar.

See `SECURITY.md` for threat mitigations.
