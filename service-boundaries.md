# Service Boundaries — AI Research & Reporting Assistant

Architectural blueprint for the capstone microservices system.  
Written: Day 6 (Module 2). Followed from Day 7 onward.

---

## The Three Services

### 1. `auth-service`
**Owns:** User identity — registration, login, password hashing, JWT issuance and refresh.  
**Does NOT own:** Reports, research results, AI operations.  
**Database:** `users` table — `id`, `email`, `passwordHash`, `createdAt`.  
**Exposes:** REST endpoints for register/login/refresh. Internal endpoint for token introspection (called by the gateway).

### 2. `report-service`
**Owns:** The `Report` entity lifecycle — creation, status tracking, content storage, pagination.  
**Does NOT own:** User authentication, AI research execution.  
**Database:** `reports` table — `id`, `userId` (reference only, no join), `topic`, `status`, `content`, `createdAt`.  
**Exposes:** GraphQL API (what we built in Module 1). Listens for agent completion events to update report status and content.  
**Note on `userId`:** Stores the user's ID from the JWT claim (forwarded by the gateway as `x-user-id`). Never joins against `auth-service`'s database — if it needs the user's name for display, it calls `auth-service`'s API.

### 3. `agent-service`
**Owns:** The AI research loop — receiving a job (topic + report ID), running web search and RAG via MCP, producing a written report.  
**Does NOT own:** Report storage, user data, authentication.  
**Database:** None for core operations. May cache embeddings later.  
**Exposes:** One internal endpoint: `POST /research` (accepts topic + reportId, returns 202 Accepted immediately, processes async). Calls back to `report-service` when done.

---

## Boundary Rules

### Rule 1: Data ownership is exclusive
No service reads or writes another service's database directly. Ever.  
If `agent-service` needs to update a report, it sends a request to `report-service`'s API — it does not connect to `report-service`'s database.

### Rule 2: JWT validation happens once, at the gateway
The gateway validates the JWT, extracts `userId` and `email`, and forwards them as trusted internal headers:
- `x-user-id: <uuid>`
- `x-user-email: <email>`

Individual services (`report-service`, `agent-service`) trust these headers because they only accept traffic from the gateway — they are never exposed to the public internet directly.

### Rule 3: The agent job is always async
Triggering AI research is a fire-and-forget operation from the user's perspective:
1. User submits a topic → `report-service` creates a `PENDING` report and returns it immediately.
2. `report-service` calls `agent-service` asynchronously (does not wait for the result).
3. `agent-service` processes the job (15–30 seconds), then calls back to `report-service` with the completed content.
4. `report-service` updates the report to `COMPLETED`.
5. The dashboard, which is polling or subscribed via WebSocket, sees the status change.

If this were synchronous, the user's browser would hang for 30 seconds. Any connection drop would lose the result. This pattern is non-negotiable for long-running AI jobs.

### Rule 4: Failure isolation
- If `report-service` goes down: `auth-service` is completely unaffected — it has no dependency on reports. Users can still log in.
- If `agent-service` goes down: `report-service` still works — users can still view existing reports. New research jobs will queue or fail gracefully. Reports stay in `PENDING` until the agent recovers.
- If `auth-service` goes down: the gateway cannot validate new JWTs, so all authenticated requests fail. Existing in-flight operations on other services are unaffected until their tokens are re-checked.

---

## Communication Patterns

| Caller | Callee | Pattern | Reason |
|---|---|---|---|
| Gateway | `auth-service` | Sync HTTP | Gateway needs validation result before routing the request |
| Gateway | `report-service` | Sync GraphQL | User is waiting for a response |
| Gateway | `agent-service` | Never directly | Agent is an internal service only; triggered by report-service |
| `report-service` | `agent-service` | Async HTTP (fire-and-forget) | Research takes 15–30s; user gets PENDING report immediately |
| `agent-service` | `report-service` | Async HTTP callback | Agent fires result when done; report-service updates independently |

**For the capstone:** we simulate async with direct HTTP callbacks rather than a full message queue (Kafka/RabbitMQ). The pattern is identical — fire-and-forget from the caller's perspective. A real production system would use a queue for durability and retry guarantees.

---

## API Gateway Responsibilities

### Gateway does:
- JWT validation (calls `auth-service`'s introspection endpoint)
- Request routing to the correct downstream service
- Injecting `x-user-id` and `x-user-email` headers after validation
- Rate limiting
- CORS

### Gateway does NOT do:
- Business logic of any kind
- Database access
- Report creation/reading
- AI job management
- Authorization rules (e.g. "can this user see this report" — that's `report-service`'s job)

---

## What Data Crosses Boundaries — And How

| Data needed | Needed by | Comes from | How |
|---|---|---|---|
| `userId` for a report | `report-service` | JWT claim | Gateway extracts and forwards as `x-user-id` header |
| User's name/email for display | `report-service` (future) | `auth-service` | Synchronous API call to `auth-service` |
| Topic + reportId for research | `agent-service` | `report-service` | Async HTTP POST to `/research` |
| Completed report content | `report-service` | `agent-service` | Async HTTP callback `PATCH /reports/:id/complete` |

---

## Questions Answered

**If `report-service` goes down, what happens to `auth-service`?**  
Nothing. `auth-service` has no runtime dependency on `report-service`. Users can still log in and their tokens are still valid. This is failure isolation working correctly — each service fails independently.

**What data does each service need from other services, and how?**  
`report-service` needs `userId` from the auth token (gets it via gateway header — no service call needed).  
`agent-service` needs topic + reportId (pushed to it by `report-service`).  
`report-service` needs the completed content (pushed back by `agent-service`).  
No service ever pulls data by querying another service's database.

**Why is the agent job async?**  
A 30-second synchronous HTTP request would freeze the user's browser, tie up a server thread for the entire duration, and lose the result on any connection drop. Async means the user gets an immediate `PENDING` response and the dashboard updates reactively when the job finishes.