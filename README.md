# ksPOS — Bakery POS SaaS

A modern, production-ready multi-tenant **Bakery POS SaaS** built with NestJS, React, Prisma/MySQL, and Redis.

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn-style UI |
| State | Zustand (cart/auth) + TanStack Query (server state) |
| Backend | NestJS 12 + TypeScript + REST API |
| ORM | Prisma 6 + MySQL |
| Cache | Redis (ioredis) |
| Offline | Dexie.js (IndexedDB) with auto-sync |

## Architecture

```
React POS (Vite)
     ↓ REST /api/*
NestJS (modular monolith)
     ↓
Prisma ORM
     ↓
MySQL + Redis
```

## Features

- **Multi-tenant SaaS** — tenant slug-based isolation, per-tenant branches
- **Authentication** — JWT, bcrypt, tenant-scoped login
- **RBAC** — SUPER_ADMIN / TENANT_ADMIN / MANAGER / CASHIER / INVENTORY_STAFF
- **POS Checkout** — category → product → cart → payment → receipt
- **Cart** — qty controls, per-item discount, global discount, tax calculation, change computation
- **Payments** — Cash / Card / UPI
- **Order management** — history, detail view, refunds with inventory restore
- **Product/Category CRUD** — with images, SKU, barcode, tax rate
- **Inventory** — stock tracking, adjustments, batch/expiry tracking
- **Customers** — loyalty points, total spend tracking
- **Suppliers & Purchases** — GRN with batch/expiry
- **Recipes & Production Batches** — bakery production tracking
- **Cash Register / Shift** — open/close with opening/closing balances
- **Reports** — sales summary, daily chart, top products
- **Audit Logs** — entity-level change tracking
- **Offline POS** — Dexie.js queues orders when offline, syncs on reconnect

## Quick Start

### Prerequisites
- Node.js 20+, MySQL 8+, Redis 7+

### Backend

```bash
cd backend
cp .env.example .env        # configure DATABASE_URL, REDIS_URL, JWT_SECRET
npm install --legacy-peer-deps
npx prisma migrate dev --name init
npm run start:dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### First login

1. Open http://localhost:5173/register
2. Create your bakery store (slug = URL identifier)
3. You'll be logged in as TENANT_ADMIN
4. Go to Categories → add your product categories
5. Go to Products → add products
6. Go to POS → start selling 🥐

## API Endpoints

| Module | Base Path |
|--------|----------|
| Auth | `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me` |
| Tenants | `GET/PUT /api/tenants/me` |
| Branches | `GET/POST/PUT/DELETE /api/branches` |
| Users | `GET/POST/PUT/DELETE /api/users` |
| Categories | `GET/POST/PUT/DELETE /api/categories` |
| Products | `GET/POST/PUT/DELETE /api/products` |
| Inventory | `GET /api/inventory`, `POST /api/inventory/adjust` |
| Customers | `GET/POST/PUT/DELETE /api/customers` |
| Orders | `GET/POST /api/orders`, `POST /api/orders/:id/refund` |
| Cash Registers | `GET/POST /api/cash-registers`, `PUT /api/cash-registers/:id/close` |
| Suppliers | `GET/POST/PUT/DELETE /api/suppliers` |
| Purchases | `GET/POST /api/purchases` |
| Recipes | `GET/POST/DELETE /api/recipes`, `GET/POST /api/recipes/batches` |
| Reports | `GET /api/reports/sales-summary`, `/top-products`, `/daily-sales` |
| Audit | `GET /api/audit-logs` |

## Environment Variables

```env
DATABASE_URL="******localhost:3306/ksposapi"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-very-long-random-secret"
JWT_EXPIRES_IN="7d"
PORT=3000
FRONTEND_URL="http://localhost:5173"
```

## Project Structure

```
ksPOSApi/
├── backend/
│   ├── prisma/schema.prisma     # Full data model (20+ models)
│   └── src/
│       ├── auth/                # JWT auth, guards, RBAC
│       ├── tenants/             # Tenant management
│       ├── branches/            # Branch CRUD
│       ├── users/               # User management
│       ├── categories/          # Product categories
│       ├── products/            # Product catalog
│       ├── inventory/           # Stock management
│       ├── customers/           # Customer profiles
│       ├── orders/              # POS checkout + refunds
│       ├── cash-registers/      # Shift management
│       ├── suppliers/           # Supplier management
│       ├── purchases/           # Purchase orders / GRN
│       ├── recipes/             # Bakery recipes + batches
│       ├── reports/             # Sales analytics
│       └── audit/               # Audit trail
└── frontend/
    └── src/
        ├── api/                 # Axios API client
        ├── store/               # Zustand (cart, auth)
        ├── components/          # UI components + layout
        ├── pages/               # Route-level page components
        └── lib/                 # Utils, Dexie offline DB
```
