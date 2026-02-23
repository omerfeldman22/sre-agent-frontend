# SRE Order Tracker — Frontend

E-Commerce Order Tracker frontend built with **React 19**, **TypeScript**, and **Fluent UI v9**.
Designed as a workload to showcase **Azure SRE Agent** capabilities.

## Architecture

```
┌─────────────────┐      ┌──────────────────┐      ┌──────────────────┐
│   React App     │─────▶│  Azure API Mgmt  │─────▶│  FastAPI (AKS)   │
│ (App Service)   │      │   (Gateway)      │      │   Backend        │
└─────────────────┘      └──────────────────┘      └──────────────────┘
```

- **Frontend**: React + TypeScript + Fluent UI → Docker (nginx) → Azure App Service
- **Backend**: Python FastAPI → Docker → AKS
- **Gateway**: Azure API Management routes `/api/*` to the backend

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:5173)
npm run dev

# Type check
npm run type-check

# Lint
npm run lint

# Production build
npm run build
```

## Docker

```bash
# Build
docker build -t sre-agent-frontend .

# Run (with runtime env vars)
docker run -p 8080:80 \
  -e VITE_API_BASE_URL=https://my-apim.azure-api.net/api \
  -e VITE_APPINSIGHTS_CONNECTION_STRING="InstrumentationKey=..." \
  -e VITE_ENVIRONMENT=production \
  sre-agent-frontend
```

The container uses a `docker-entrypoint.sh` script to inject environment variables at
runtime into `/env.js`, so the **same image** works across dev/staging/prod without
rebuilding.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL (via APIM) | `/api` |
| `VITE_APPINSIGHTS_CONNECTION_STRING` | Application Insights connection string | _(empty)_ |
| `VITE_ENVIRONMENT` | Environment name | `development` |
| `VITE_APP_VERSION` | App version tag | `1.0.0` |

## Pages

| Route | Page | Description |
|-------|------|-------------|
| `/products` | Product Catalog | Browse products with search & category filter |
| `/products/:id` | Product Detail | View product details, add to order |
| `/orders` | Order List | View all orders, filter by status |
| `/orders/create` | Create Order | Build and submit a new order |
| `/orders/:id` | Order Detail | View order items & status timeline |
| `/inventory` | Inventory Dashboard | Stock levels, charts, low-stock alerts |

## API Contract (expected from backend)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (search, category, page, pageSize) |
| GET | `/api/products/:id` | Get product by ID |
| GET | `/api/products/categories` | List product categories |
| GET | `/api/orders` | List orders (status, page, pageSize) |
| GET | `/api/orders/:id` | Get order by ID |
| POST | `/api/orders` | Create order |
| PATCH | `/api/orders/:id/status` | Update order status |
| GET | `/api/inventory` | List inventory items |
| GET | `/api/inventory/:productId` | Get inventory for product |
| GET | `/api/health` | Backend health check |

## Observability

- **Application Insights** integration via `@microsoft/applicationinsights-web`
- Auto page-view tracking with React Router
- Custom events: `product_viewed`, `order_created`
- Exception tracking with component stack traces
- Correlation ID injection on every API request (`x-correlation-id` header)
- Backend health polling every 30 seconds (visible in header badge)

## Project Structure

```
src/
├── config/          # Environment configuration
├── telemetry/       # Application Insights setup
├── types/           # TypeScript interfaces
├── services/        # API client & service modules
├── hooks/           # Custom React hooks for data fetching
├── components/      # Shared UI components
├── pages/           # Route-level page components
├── App.tsx          # App shell with nav & layout
└── main.tsx         # Entry point & router
```
