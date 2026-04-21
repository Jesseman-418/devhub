# DevHub — Developer API Management Platform

Full-stack API management platform with key generation, configurable rate limiting, and real-time usage analytics.

## Architecture

```
┌─────────────────────────────────────────────────┐
│                   Next.js App                    │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │  Auth     │  │ Dashboard│  │  API Docs     │  │
│  │  (Login)  │  │ (Usage)  │  │  (Reference)  │  │
│  └──────────┘  └──────────┘  └───────────────┘  │
├─────────────���───────────────────────────────────┤
│                  API Layer                        │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ /api/keys│  │/api/v1/* │  │ /api/usage    │  │
│  │ CRUD     │  │ Protected│  │ Analytics     │  │
│  └────┬─────┘  └────┬─────┘  └───────┬───────┘  │
│       │              │                │          │
│  ┌────▼──────────────▼────────────────▼───────┐  │
│  │          API Key Auth Middleware            │  │
│  │    Validate → Rate Limit → Log → Respond   │  │
│  └────────────────────┬───────────────────────┘  │
│                       │                          │
│  ┌────────────────────▼───────────────────────┐  │
│  │   In-Memory Rate Limiter (Sliding Window)  │  │
│  └────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────┐  │
│  │          Prisma ORM + SQLite               │  │
│  │  Users │ Projects │ ApiKeys │ UsageLogs    │  │
│  └────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

## Tech Stack

| Layer      | Technology            |
|------------|-----------------------|
| Framework  | Next.js 14 (App Router) |
| Language   | TypeScript            |
| Database   | SQLite + Prisma ORM   |
| Auth       | NextAuth.js (GitHub OAuth + Credentials) |
| Styling    | Tailwind CSS          |
| Rate Limit | In-memory sliding window |

## Features

- **API Key Management** — Generate, revoke, regenerate keys per project. Keys stored as SHA-256 hashes. Only prefix + last 4 chars visible in UI. Full key shown once on creation.
- **Projects** — Organize API keys and usage logs by project.
- **Rate Limiting** — Configurable per-key sliding window rate limiter. Returns `429` with `Retry-After` and `X-RateLimit-*` headers.
- **Usage Tracking** — Every API call logged with endpoint, method, status, response time. Aggregated into daily stats.
- **Usage Dashboard** — Requests over time chart, top endpoints, error rates, avg response times.
- **Sample API** — Mock endpoints (`/api/v1/data`, `/api/v1/users`) demonstrating API key auth and rate limiting.
- **API Documentation** — Built-in docs page with curl examples.

## Setup

```bash
# Clone
git clone https://github.com/Jesseman-418/devhub.git
cd devhub

# Install
npm install

# Setup database
cp .env.example .env
npx prisma db push

# (Optional) Seed with demo data
npm run db:seed

# Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo credentials (after seeding): `demo@devhub.io` / `demo123`

### GitHub OAuth (Optional)

1. Create a GitHub OAuth App at https://github.com/settings/developers
2. Set callback URL to `http://localhost:3000/api/auth/callback/github`
3. Add `GITHUB_ID` and `GITHUB_SECRET` to `.env`

## API Documentation

### Authentication

All `/api/v1/*` endpoints require an API key via the `x-api-key` header.

### Endpoints

#### GET /api/v1/data

Retrieve sample metric data.

```bash
curl -H "x-api-key: dh_your_key" \
  http://localhost:3000/api/v1/data?limit=5&offset=0
```

#### POST /api/v1/data

Submit a new data entry.

```bash
curl -X POST \
  -H "x-api-key: dh_your_key" \
  -H "Content-Type: application/json" \
  -d '{"name":"temperature","value":23.5}' \
  http://localhost:3000/api/v1/data
```

#### GET /api/v1/users

Retrieve sample user data. Filter by `role` or `status`.

```bash
curl -H "x-api-key: dh_your_key" \
  "http://localhost:3000/api/v1/users?role=admin"
```

### Rate Limiting

Response headers on every API call:

```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 57
X-RateLimit-Reset: 45
```

When exceeded (HTTP 429):

```json
{
  "error": "Rate limit exceeded",
  "retryAfterMs": 45000
}
```

### Management API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/projects | List user's projects |
| POST | /api/projects | Create project |
| GET | /api/projects/:id | Get project + keys |
| PATCH | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project + all keys |
| GET | /api/keys?projectId=X | List keys for project |
| POST | /api/keys | Generate new API key |
| PATCH | /api/keys/:id | Revoke/activate/regenerate key |
| DELETE | /api/keys/:id | Delete key permanently |
| GET | /api/usage?projectId=X&days=7 | Get usage analytics |

## Project Structure

```
devhub/
├── app/
│   ├── api/            # API routes
│   │   ├── auth/       # NextAuth
│   │   ├── keys/       # API key CRUD
│   │   ├── projects/   # Project CRUD
│   │   ├── usage/      # Usage analytics
│   │   └── v1/         # Protected sample endpoints
│   ├── dashboard/      # Usage dashboard
│   ├── projects/       # Project management
│   ├── docs/           # API documentation
│   └── login/          # Auth page
├── components/         # React components
├── lib/                # Core utilities
│   ├── auth.ts         # NextAuth config
│   ├── prisma.ts       # Prisma client
│   ├── rateLimit.ts    # Sliding window rate limiter
│   ├── apiKeyAuth.ts   # API key validation middleware
│   └── usage.ts        # Usage logging + aggregation
└── prisma/
    └── schema.prisma   # Database schema
```

## License

MIT
