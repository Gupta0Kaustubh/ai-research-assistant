# AI Research & Reporting Assistant — Report Service (v1)

Part of a full-stack Agentic AI capstone project. This is the **Report microservice** — Module 1 checkpoint.

## What this service does

Manages research report lifecycle for the capstone's AI agent pipeline:

- Users submit a topic → report is created with `status: PENDING`
- An AI agent (Module 2) will later pick it up, research it via web search + RAG, and update `status` through `IN_PROGRESS` → `COMPLETED`
- Users query and paginate their reports via a GraphQL API

## Tech stack

- **NestJS** (code-first GraphQL via `@nestjs/graphql` + Apollo Server)
- **TypeScript** with strict mode
- **DataLoader** for N+1-safe field resolution
- **class-validator** for input validation
- **Jest** for unit + E2E tests

## Storage

Reports are stored **in-memory** intentionally — this is Module 1, focused on the API layer. AWS RDS (Postgres) + S3 are introduced in Module 3. Restarting the server resets all data.

## Running locally

```bash
npm install
npm run start:dev
```

GraphQL Playground available at: `http://localhost:3000/graphql`

All requests require the header:
x-api-key: secret123

## Example queries

**Create a report:**
```graphql
mutation {
  createReport(input: { topic: "AI safety" }) {
    id
    topic
    status
    createdAt
  }
}
```

**Paginated list:**
```graphql
query {
  reportsPaginated(first: 5) {
    edges {
      cursor
      node { id topic status }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

## Running tests

```bash
npm run test        # unit tests (ReportsService)
npm run test:e2e    # end-to-end GraphQL tests
```

## What's next (Module 2)

- Agent service: web search + RAG via MCP
- Auth/User service: JWT-based authentication replacing the stub API key
- API Gateway: routing between microservices


## Running with Docker (recommended)

### Prerequisites
- Docker Desktop installed and running

### Start everything
```bash
docker-compose up --build
```

All services start automatically:
- API Gateway: http://localhost:3000
- Auth Service: http://localhost:3001 (internal)
- Report Service: http://localhost:3002 (internal)
- Agent Service: http://localhost:3003 (internal)

### Test the stack
```bash
# Get a token
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@test.com", "password": "password123"}'

# Create a report (use token from above)
curl -X POST http://localhost:3000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer fake-jwt-token-for-testing" \
  -d '{"query": "mutation { createReport(input: { topic: \"AI safety\" }) { id topic status } }"}'
```

### Stop everything
```bash
docker-compose down
```