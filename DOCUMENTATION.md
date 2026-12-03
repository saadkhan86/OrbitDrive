# OrbitDrive — Complete Backend Documentation

> **Author:** Saad Muhammad Bin Ramzan  
> **Version:** 1.0.0  
> **Stack:** Node.js · Fastify 5 · TypeScript · PostgreSQL (Drizzle ORM) · Redis (ioredis / BullMQ) · Socket.IO · Zod · Argon2 · Nodemailer · Cloudinary

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack & Dependencies](#2-tech-stack--dependencies)
3. [Project Structure](#3-project-structure)
4. [Environment Variables](#4-environment-variables)
5. [Database Schema](#5-database-schema)
6. [Authentication, Authorization & Error Handling](#6-authentication-authorization--error-handling)
7. [API Reference](#7-api-reference)
   - [Health Check](#71-health-check)
   - [Auth (`/api/v1/auth`)](#72-auth--apiv1auth)
   - [Verification (`/api/v1/verification`)](#73-verification--apiv1verification)
   - [Users (`/api/v1/users`)](#74-users--apiv1users)
   - [Organizations (`/api/v1/organizations`)](#75-organizations--apiv1organizations)
   - [Organization Members (`/api/v1/organization-members`)](#76-organization-members--apiv1organization-members)
   - [Organization Invitations (`/api/v1/organization-invitations`)](#77-organization-invitations--apiv1organization-invitations)
   - [Clients (`/api/v1/:organizationId/clients`)](#78-clients--apiv1organizationidclients)
   - [Deals (`/api/v1/:organizationId/deals`)](#79-deals--apiv1organizationiddeals)
   - [Tasks (`/api/v1/:organizationId/tasks`)](#710-tasks--apiv1organizationidtasks)
   - [Activities (`/api/v1/:organizationId/activities`)](#711-activities--apiv1organizationidactivities)
   - [Audit Logs (`/api/v1/:organizationId/audit-log`)](#712-audit-logs--apiv1organizationidaudit-log)
   - [Conversations (`/api/v1/conversations`)](#713-conversations--apiv1conversations)
   - [Conversation Members (`/:conversationId/conversation-members`)](#714-conversation-members-currently-disabled-in-router)
   - [Messages (`/api/v1/:conversationId/messages`)](#715-messages--apiv1conversationidmessages)
   - [Notifications (`/api/v1/notifications`)](#716-notifications--apiv1notifications)
8. [Socket.IO Real-Time Protocol](#8-socketio-real-time-protocol)
9. [Pagination Formats](#9-pagination-formats)
10. [Queues, Workers, Caching & Media](#10-queues-workers-caching--media)
11. [Scripts & Migrations](#11-scripts--migrations)

---

## 1. Project Overview

**OrbitDrive** is a multi-tenant SaaS backend built with **Fastify 5** and **TypeScript**, structured around modular domain folders (`Src/Modules/<Module>`), each separating `router`, `validator`, `controller`, `service`, `repo`, and column `reference` definitions.

Core capabilities:
- **Authentication:** Email/password signup & login, Argon2 hashing, JWT access tokens, 64-char refresh tokens, Redis-backed email verification & password reset tokens, and Google ID token verification.
- **Multi-Tenant Workspaces:** Organizations with owner/admin/member/viewer RBAC, member management, and 24-hour tokenized email invitations.
- **CRM & Workflows:** Clients, sales pipeline Deals, assignable Tasks, and CRM Activities.
- **Compliance & Alerts:** Automatic transactional Audit Logs and real-time Notifications via PostgreSQL + Socket.IO.
- **Real-Time Chat:** Direct conversation history and live messaging over Socket.IO. *(Group chat member routes and document sharing are planned/in progress.)*

---

## 2. Tech Stack & Dependencies

### Runtime Dependencies
| Package | Version | Purpose |
|---|---|---|
| `fastify` | ^5.12.3 | HTTP web framework |
| `@fastify/cors` | ^11.3.0 | Cross-origin resource sharing (`origin: "*"`) |
| `@fastify/jwt` | ^10.2.2 | JWT signing and verification |
| `@fastify/rate-limit` | ^11.2.1 | Global (`100 req/min`) and per-route rate limiting |
| `fastify-plugin` | ^6.0.1 | Global plugin encapsulation helper |
| `fastify-type-provider-zod` | ^7.0.0 | Zod validator/serializer compilers + OpenAPI transform |
| `zod` | ^4.6.1 | Request & query schema validation |
| `drizzle-orm` | ^0.45.2 | Type-safe PostgreSQL query builder |
| `pg` | ^8.23.0 | PostgreSQL client pool |
| `ioredis` | ^6.0.0 | Redis client for caching and verification/reset tokens |
| `bullmq` | ^6.3.4 | Redis-backed async email job queue |
| `socket.io` | ^4.8.4 | WebSocket server attached to Fastify's HTTP server |
| `argon2` | ^0.45.1 | Password hashing |
| `google-auth-library` | ^11.3.4 | Google OAuth2 ID token verification |
| `nodemailer` | ^10.0.8 | Pooled Gmail SMTP delivery |
| `cloudinary` | ^2.11.0 | User avatar upload & image transformation |
| `dotenv` | ^17.4.2 | Environment variable loading |

### Dev Dependencies
| Package | Version | Purpose |
|---|---|---|
| `@fastify/swagger` | ^9.9.1 | OpenAPI 3 specification generator |
| `@fastify/swagger-ui` | ^6.1.1 | Interactive Swagger docs at `/swagger` |
| `drizzle-kit` | ^0.31.10 | Drizzle migration generator and Studio |
| `tsx` | ^4.23.13 | TypeScript watch runner |
| `typescript` | ^7.0.2 | TypeScript compiler |

---

## 3. Project Structure

```text
backend/
├── Src/
│   ├── server.ts                         # Fastify init, Swagger, CORS, RateLimit, Router, SocketServer
│   ├── Caching/
│   │   └── redis.caching.ts              # RedisCache class (get, set, delete, exists, expire)
│   ├── Config/
│   │   ├── coudinary.config.ts           # Cloudinary v2 config
│   │   ├── google.config.ts              # OAuth2Client(GOOGLE_CLIENT_ID)
│   │   ├── redis.config.ts               # BullMQ ConnectionOptions + ioredis instance
│   │   ├── shutdownServer.config.ts      # Graceful SIGINT/SIGTERM closing EmailWorker & Fastify
│   │   ├── startServer.config.ts         # checkDatabaseConnection() + listen on port 8080
│   │   ├── swagger.config.ts             # OpenAPI bearerAuth + /swagger UI
│   │   └── transporter.config.ts         # Nodemailer pooled Gmail transport
│   ├── Constants/
│   │   └── constants.ts                  # tokenExpireTime & email HTML/text templates
│   ├── Database/
│   │   ├── index.ts                      # pg Pool + Drizzle db instance
│   │   └── schemas/                      # Drizzle PostgreSQL schemas
│   ├── Drizzle/                          # Generated SQL migrations & journal
│   ├── ErrorHandler/
│   │   ├── CustomError.ts                # CustomError(statusCode, message, code)
│   │   └── GlobalErrorHandler.ts         # Handles DrizzleQueryError, pg DatabaseError, CustomError, JWT, Zod
│   ├── Hooks/
│   │   ├── authentication.hook.ts        # authenticate.user (Google ID token or JWT)
│   │   ├── authorization.hook.ts         # authorize.role, authorize.manageMember, authorize.manageInvitation
│   │   ├── responseTime.hook.ts          # Sets X-Response-Time response header
│   │   └── test.html                     # Google Sign-In test page
│   ├── Interfaces/                       # ICloudinary, ICursor, IEmail, IReply, IUser
│   ├── Modules/                          # 15 domain modules (router, validator, controller, service, repo, ref)
│   ├── Plugin/
│   │   └── JWT.plugin.ts                 # Registers @fastify/jwt and decorates app.jwtUtils
│   ├── Queues/
│   │   └── email.queue.ts                # BullMQ "email" queue (5 attempts, exponential backoff)
│   ├── Router/
│   │   └── router.ts                     # Mounts all module routers under /api/v1
│   ├── Services/
│   │   ├── Email.service.ts              # Email link builders & transporter.sendMail
│   │   └── cloudinary.utils.ts           # Uploads 500x500 face-cropped user avatars
│   ├── Socket/                           # SocketServer, SocketAuth, RegisterSocketEvents, SocketRepo, response, types
│   ├── Types/                            # emailJob.ts, fastify.d.ts, organization.ts
│   ├── Utils/                            # JWT.utils, authToken.utils, cleaner.utils, cursot.utils, redis.utils, slug.utils, uploader.utils
│   └── Workers/
│       └── email.worker.ts               # BullMQ worker handling verify-email, password-reset, organization-invitation
├── drizzle.config.ts
├── package.json
└── tsconfig.json
```

---

## 4. Environment Variables

| Variable | Description | Default / Example |
|---|---|---|
| `DATABASE_URI` | PostgreSQL connection URI | `postgresql://user:pass@localhost:5432/orbitdrive` |
| `JWT_SECRET_KEY` | Secret key for signing/verifying JWTs | `your_jwt_secret` |
| `TOKEN_EXPIRE_TIME` | Redis TTL in minutes for verify-email & password-reset tokens | `15` |
| `VERIFICATION_URL` | Frontend base URL (listed in `.env.example`) | `http://localhost:3000` |
| `APP_URL` | Base URL used by `EmailService` to build email links (`/verify?type=...&token=...`) | `http://localhost:8080` |
| `EMAIL_USER` | Gmail sender address | `youremail@gmail.com` |
| `EMAIL_PASSWORD` | Gmail App Password | `xxxx xxxx xxxx xxxx` |
| `REDIS_HOST` | Redis host for BullMQ | `localhost` |
| `REDIS_PORT` | Redis port (also passed to `new Redis(...)` in `redis.config.ts`) | `6379` |
| `EMAIL_JOB_CONCURRENCY` | BullMQ worker concurrency | `5` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID for `OAuth2Client` | `...apps.googleusercontent.com` |
| `PHASE` | Environment phase flag | `DEVELOPMENT` |

---

## 5. Database Schema

All tables use UUID primary keys (`defaultRandom()`). Enums and schemas live in `Src/Database/schemas/`.

### `users` (`users.Schema.ts`)
- **Enum:** `auth_provider` (`"password"`, `"google"`)
- **Columns:** `id` (uuid PK), `provider` (default `"password"`), `pid` (`provider_user_id`, varchar 255, default `""`), `fullName` (varchar 50, default `"Orbit Drive User"`), `email` (varchar 50, unique), `passwordHash` (varchar 255), `profile` (`jsonb` `{ avatar: string | null, bio: string | null }`), `isEmailVerified` (boolean, default `false`), `refreshToken` (varchar, default `""`), `createdAt`, `updatedAt`.
- **Constraints & Indexes:** `unique(provider, pid)`, `index(id, createdAt)`.

### `organizations` (`organization.Schema.ts`)
- **Columns:** `id` (uuid PK), `ownerId` (FK `users.id` cascade), `name` (varchar 255), `slug` (varchar 255), `createdAt`, `updatedAt`.
- **Constraints:** `unique(ownerId, slug)`.

### `organization_members` (`organization_members.Schema.ts`)
- **Enum:** `organization_member_role` (`"owner"`, `"admin"`, `"member"`, `"viewer"`)
- **Columns:** `id` (uuid PK), `organizationId` (FK `organizations.id` cascade), `userId` (FK `users.id` cascade), `role` (default `"member"`), `createdAt`, `updatedAt`.
- **Constraints:** `unique(organizationId, userId)`.

### `organization_invitations` (`organization_invitation.Schema.ts`)
- **Columns:** `id` (uuid PK), `organizationId` (FK `organizations.id` cascade), `createdBy` (FK `users.id` cascade), `email` (varchar 255), `role` (default `"member"`), `tokenHash` (varchar 64, unique), `expiresAt` (default `now() + 24 hours`), `acceptedAt` (nullable), `createdAt`.

### `clients` (`clients.Schema.ts`)
- **Enum:** `client_status` (`"active"`, `"inactive"`, `"prospect"`, `"customer"`, `"lead"`, `"vip"`)
- **Columns:** `id` (uuid PK), `organizationId` (FK `organizations.id` cascade), `name` (varchar 50), `email` (varchar 50), `phone` (varchar 20), `company` (varchar 255), `status` (default `"active"`), `notes` (text), `createdAt`, `updatedAt`.
- **Constraints:** `unique(email, organizationId)`, `unique(id, organizationId)`.

### `deals` (`deals.Schema.ts`)
- **Enum:** `deal_stage` (`"lead"`, `"qualified"`, `"proposal"`, `"negotiation"`, `"won"`, `"lost"`)
- **Columns:** `id` (uuid PK), `organizationId` (FK `organizations.id` cascade), `clientId` (FK `clients.id` cascade), `title` (varchar 150), `value` (`numeric(12,2)`), `currency` (varchar 3, default `"USD"`), `stage` (default `"lead"`), `expectedCloseDate`, `description` (text), `createdAt`, `updatedAt`.
- **Constraints:** `unique(id, organizationId)`, composite FK `(clientId, organizationId) -> clients(id, organizationId)` (`onDelete: "restrict"`).

### `tasks` (`tasks.Schema.ts`)
- **Enums:** `task_priority` (`"high"`, `"medium"`, `"low"`, `"urgent"`), `task_status` (`"todo"`, `"in_progress"`, `"completed"`, `"cancelled"`)
- **Columns:** `id` (uuid PK), `organizationId` (FK `organizations.id` cascade), `clientId` (uuid), `assignedTo` (FK `users.id` cascade), `dealId` (FK `deals.id` set null), `title` (varchar 255), `description` (text), `priority` (varchar 50), `status` (varchar 50), `dueDate`, `createdAt`, `updatedAt`.
- **Constraints & Indexes:** composite FKs to `clients(id, organizationId)` (set null), `deals(id, organizationId)` (set null), `organization_members(organizationId, userId)` (cascade); `index(createdAt, organizationId, id)`.

### `activities` (`activity.Schema.ts`)
- **Enum:** `activity_type` (`"call"`, `"email"`, `"meeting"`, `"note"`)
- **Columns:** `id` (uuid PK), `organizationId` (FK `organizations.id` cascade), `clientId` (FK `clients.id` set null), `dealId` (FK `deals.id` set null), `userId` (FK `users.id` cascade), `type`, `title` (varchar 150), `description` (text), `occurredAt` (default now), `createdAt`, `updatedAt`.
- **Indexes:** `index(createdAt, id)`.

### `audit_logs` (`audit_log.Schema.ts`)
- **Enums:** `audit_log_action` (`"create"`, `"update"`, `"delete"`, `"invite"`, `"join"`), `audit_log_entity_type` (`"organization_member"`, `"organization_invite"`, `"deal"`, `"client"`, `"task"`, `"activity"`)
- **Columns:** `id` (uuid PK), `organizationId` (FK `organizations.id` cascade), `userId` (FK `users.id` set null), `entityType`, `action`, `entityId` (uuid), `metadata` (jsonb), `createdAt`.
- **Indexes:** `index(id, createdAt)`.

### `notifications` (`notification.Schema.ts`)
- **Enum:** `notification_type` (`"task_assigned"`, `"task_updated"`, `"deal_updated"`, `"role"`, `"invitation"`, `"system"`)
- **Columns:** `id` (uuid PK), `type`, `organizationId` (FK `organizations.id` cascade), `userId` (column `"userId"`, FK `users.id` cascade), `title` (text), `description` (text), `isRead` (boolean, default `false`), `readAt`, `createdAt`, `updatedAt`.
- **Indexes:** `index(id, createdAt)`.

### `conversations`, `conversation_members`, `messages`
- **`conversations`:** `id` (uuid PK), `type` (`"direct"` | `"group"`, default `"direct"`), `name` (varchar 100), `createdBy` (FK `users.id`), `createdAt`, `updatedAt`.
- **`conversation_members`:** `id` (uuid PK), `conversationId` (FK `conversations.id` cascade), `userId` (FK `users.id` cascade), `joinedAt`; `unique(conversationId, userId)`.
- **`messages`:** `id` (uuid PK), `conversationId` (FK `conversations.id` cascade), `senderId` (FK `users.id`), `content` (varchar), `createdAt`, `updatedAt`.

*(Note: `users_sessions.Schema.ts` is currently commented out and unused.)*

---

## 6. Authentication, Authorization & Error Handling

### `authenticate.user` (`Src/Hooks/authentication.hook.ts`)
Expects `Authorization: Bearer <token>`.
1. **Google ID Token Path:** Attempts `googleClient.verifyIdToken({ idToken: token })`. If valid and `sub`, `email`, `email_verified` exist, finds or creates the Google user, updates `refreshToken`, and returns `200` directly from the hook with `{ success: true, message: "Signin successfull", data: { token: { accessToken, refreshToken }, user } }`.
2. **JWT Path:** Calls `request.jwtVerify<{ userId: string }>()`, verifies the user exists, has `isEmailVerified === true`, and has a non-empty `refreshToken` (otherwise throws `401 EXPIRED_TOKEN`). Populates `request.user = { userId, email, type: "access" }`.

### `authorize` (`Src/Hooks/authorization.hook.ts`)
- `authorize.role(allowedRoles = ["admin", "member", "owner", "viewer"])`: Checks membership in `organization_members` for `(params.organizationId, request.user.userId)`. Throws `403 NOT_FOUND` if not a member, or `403 NOT_AUTHORIZED` if role is excluded.
- `authorize.manageMember()`: Blocks assigning `"owner"` role, blocks updating/deleting self, blocks modifying `"owner"`, and prevents `"admin"` from modifying another `"admin"`.
- `authorize.manageInvitation()`: Verifies invitation and organization exist and restricts modification to `organization.owner.id`.

### Standard Error Response (`GlobalErrorHandler.ts`)
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```
Handles:
1. `DrizzleQueryError` (`23505` unique violation -> `400`, `1048` / `23503` -> `400`, others -> `500`)
2. `pg.DatabaseError` (`500 DATABASE_ERROR`)
3. `CustomError` (`error.statusCode`, `error.code`, `error.message`)
4. `@fastify/jwt` errors (`FST_JWT_*`, `401`)
5. Zod validation errors (`400 Validation_ERROR`)
6. Fallback (`500 INTERNAL_SERVER_ERROR`)

---

## 7. API Reference

**Base URL:** `http://localhost:8080`  
**API Prefix:** `/api/v1`  
**Swagger UI:** `http://localhost:8080/swagger`  
**Global Rate Limit:** `100 requests / 1 minute` (plus stricter route overrides noted below).

### 7.1 Health Check
- **`GET /api/v1/ping`** — Public. Returns `{ "message": "pong" }`.

---

### 7.2 Auth — `/api/v1/auth`

| Method & Path | Rate Limit | Body Schema | Response |
|---|---|---|---|
| `POST /signup` | 3 / 1 min | `{ fullName (3–50), email, password (6–20, upper+lower+digit+special @$!%*?&) }` | `201`: `{ success: true, message }` |
| `POST /login` | 5 / 1 min | `{ email, password (6–30) }` | `200`: `{ success: true, message, data: { tokens: { accessToken, refreshToken }, user } }` |
| `POST /forgot-password` | 2 / 1 min | `{ email }` | `201`: `{ success: true, message }` |
| `PATCH /reset-password` | 1 / 5 min | `{ token (64 chars), password (6–30, regex) }` | `200`: `{ success: true, message }` |
| `POST /refresh` | 2 / 1 min | `{ refreshToken (64 chars) }` | `200`: `{ success: true, message, data: { tokens: { refreshToken, accessToken } } }` |

**Notes:**
- `signup` stores SHA-256 hashed verification token in Redis under `verify-email:{hash}` and `verify-email:{userId}` (`TOKEN_EXPIRE_TIME` min) and enqueues `verify-email`.
- `login` requires `isEmailVerified === true` (returns `403 EMAIL_VERIFICATION_PENDING` otherwise). `accessToken` is a JWT (`1d` expiry); `refreshToken` is a 64-char hex string.
- `forgot-password` requires verified user and prevents duplicate active tokens (`400 ALREADY_SENT`).

---

### 7.3 Verification — `/api/v1/verification`

| Method & Path | Rate Limit | Querystring | Response |
|---|---|---|---|
| `POST /email-verification` | 5 / 10 min | `{ action: "verify-email" \| "resend-email", token?: string, email?: string }` | `verify-email`: `200 { success: true, message: "Email verified successfully" }`<br>`resend-email`: `201 { success: true, message: "Verification email has been sent" }` |

**Email Link Formats (`Src/Services/Email.service.ts`):**
- Email verification: `${APP_URL}/verify?type=email&token=${token}`
- Password reset: `${APP_URL}/verify?type=password-reset&token=${token}`
- Org invitation: `${APP_URL}/verify?type=invitation&token=${token}`

---

### 7.4 Users — `/api/v1/users`

All routes require `authenticate.user`.

| Method & Path | Input | Response |
|---|---|---|
| `GET /me` | — | `200`: `{ success: true, message, data: { user } }` (Redis cached 5m) |
| `PATCH /update` | Body (min 1 field): `{ fullName? (3–50), password? (6–30, regex), profile?: { avatar?: string, bio?: string (max 300) } }` | `200`: `{ success: true, message, data: { user } }` |
| `GET /logout` | — | `200`: `{ success: true, message: "logout successfull" }` |
| `GET /query` | Query (requires `search` or `userId`): `{ search?, userId?, limit=10, cursor? }` | `200`: `{ success: true, message, data: { result: { data, pagination } } }` |

*(Note: `avatar` accepts HTTP URLs or base64 strings uploaded to Cloudinary via `uploaderUtils.convertToUrl`.)*

---

### 7.5 Organizations — `/api/v1/organizations`

All routes require `authenticate.user`.

| Method & Path | Rate Limit | Input | Response |
|---|---|---|---|
| `POST /` | 30 / min | Body: `{ name (5–100), logo? }` | `201`: `{ success: true, message, data: { organization } }` (auto-adds creator as `"owner"` in `organization_members`) |
| `GET /` | — | Query: `{ search?, page=1, limit=10 }` | `200`: `{ success: true, message, data: { result: { data, pagination } } }` (lists organizations owned by current user) |
| `GET /:organizationId` | — | Params: `{ organizationId }` | `200`: `{ success: true, message, data: { organization } }` (includes `owner` details) |
| `PATCH /:organizationId` | 30 / min | Params: `{ organizationId }`, Body: `{ name (3–100) }` | `200`: `{ success: true, message, data: { organization } }` (owner only) |
| `DELETE /:organizationId` | 30 / min | Params: `{ organizationId }` | `200`: `{ success: true, message: "Organization deleted successfully" }` (owner only) |

---

### 7.6 Organization Members — `/api/v1/organization-members`

All routes require `authenticate.user`.

| Method & Path | Roles / Guards | Input | Response |
|---|---|---|---|
| `GET /` | Authenticated | — | `200`: `{ success: true, message, data: { organizations } }` (all org memberships for current user) |
| `GET /:organizationId` | Any org member | Query: `{ role?, page=1, limit=10 }` | `200`: `{ success: true, message, data: { result: { data, pagination } } }` |
| `GET /:organizationId/:organizationMemberId` | Any org member | Params: `{ organizationId, organizationMemberId }` | `200`: `{ success: true, message, data: member }` |
| `PATCH /:organizationId/:organizationMemberId` | `owner`, `admin` + `manageMember` (30/min) | Body: `{ role: "owner" \| "admin" \| "member" \| "viewer" }` | `200`: `{ success: true, message, data: organizationMember }` |
| `DELETE /:organizationId/:organizationMemberId` | `owner`, `admin` + `manageMember` (30/min) | Params: `{ organizationId, organizationMemberId }` | `200`: `{ success: true, message }` |

**Side effects:** `PATCH` and `DELETE` record an audit log (`organization_member`) and emit Socket.IO `new-notification` to the target user.

---

### 7.7 Organization Invitations — `/api/v1/organization-invitations`

All routes require `authenticate.user`.

| Method & Path | Roles / Guards | Input | Response |
|---|---|---|---|
| `POST /:organizationId` | `owner`, `admin` (30/min) | Body: `{ email, role: "admin" \| "member" \| "viewer" }` | `201`: `{ success: true, message, data: { invitation } }` |
| `GET /:organizationId` | `owner`, `admin` | Query: `{ search?, role?, createdBy?, page=1, limit=10 }` | `200`: `{ success: true, data: { result: { data, pagination } } }` |
| `GET /:organizationId/:invitationId` | `owner`, `admin` | Params: `{ organizationId, invitationId }` | `200`: `{ success: true, message, data: invitation }` |
| `DELETE /:organizationId/:invitationId` | `owner`, `admin` (30/min) | Params: `{ organizationId, invitationId }` | `200`: `{ success: true, message }` |
| `PATCH /accept/:token` | Authenticated user | Params: `{ token (64 chars) }` | `200`: `{ success: true, message: "Invitation accepted successfully" }` |

**Notes:** `accept` checks token hash, non-accepted status, `24h` expiration, and `invitation.email === user.email` (case-insensitive), then creates the `organization_members` record and `join` audit log in a transaction.

---

### 7.8 Clients — `/api/v1/:organizationId/clients`

All routes require `authenticate.user`.

| Method & Path | Roles | Input | Response |
|---|---|---|---|
| `POST /` | `owner`, `admin`, `member` (30/min) | Body: `{ name (1–255), email, phone (max 30), company (max 255), status? ("active" default), notes (string) }` | `201`: `{ success: true, message, data: { client } }` |
| `GET /` | All roles | Query: `{ search?, status?, page=1, limit=10 }` | `200`: `{ success: true, message, data: { result: { data, pagination } } }` |
| `GET /:clientId` | All roles | Params: `{ organizationId, clientId }` | `200`: `{ success: true, message, data: { client } }` |
| `PATCH /:clientId` | `owner`, `admin`, `member` (30/min) | Body (min 1 field): `{ name?, email?, phone?, company?, status?, notes? }` | `200`: `{ success: true, message, data: { client } }` |
| `DELETE /:clientId` | `owner`, `admin` (30/min) | Params: `{ organizationId, clientId }` | `200`: `{ success: true, message }` |

`status` enum: `"active" | "inactive" | "prospect" | "customer" | "lead" | "vip"`.

---

### 7.9 Deals — `/api/v1/:organizationId/deals`

All routes require `authenticate.user`.

| Method & Path | Roles | Input | Response |
|---|---|---|---|
| `POST /` | `owner`, `admin`, `member` (30/min) | Body: `{ clientId, title (5–150), value (>= 0), currency (len 3, "USD"), stage ("lead" default), expectedCloseDate?, description? (max 1000) }` | `201`: `{ success: true, message, data: { deal } }` |
| `GET /` | `owner`, `admin`, `member` | Query: `{ search?, createdBy?, stage?, page=1, limit=10 }` | `200`: `{ success: true, message, data: { result: { data, pagination } } }` |
| `GET /:dealId` | `owner`, `admin`, `member` | Params: `{ organizationId, dealId }` | `200`: `{ success: true, message, data: { deal } }` (includes `client`) |
| `PATCH /:dealId` | `owner`, `admin`, `member` (30/min) | Body (min 1 field): `{ title?, value?, currency?, stage?, expectedCloseDate?, description? }` | `200`: `{ success: true, message, data: { deal } }` |
| `DELETE /:dealId` | `owner`, `admin` (30/min) | Params: `{ organizationId, dealId }` | `204` No Content |

`stage` enum: `"lead" | "qualified" | "proposal" | "negotiation" | "won" | "lost"`.

---

### 7.10 Tasks — `/api/v1/:organizationId/tasks`

All routes require `authenticate.user`.

| Method & Path | Roles | Input | Response |
|---|---|---|---|
| `POST /` | `owner`, `admin` (30/min) | Body: `{ clientId?, dealId?, assignedTo (uuid), title (10–150), description? (max 1000), priority ("medium" default), status ("todo" default), dueDate? }` | `201`: `{ success: true, data: { task } }` |
| `GET /` | All roles | Query: `{ search?, status?, priority?, limit=10, cursor? }` | `200`: `{ success: true, data: { result: { data, pagination } } }` |
| `GET /:taskId` | All roles | Params: `{ organizationId, taskId }` | `200`: `{ success: true, data: { task } }` (includes `assignedTo`, `client`, `deal`) |
| `PATCH /:taskId` | `owner`, `admin`, `member` (30/min) | Body: `{ assignedTo?, title? (10–150), description? (nullable), priority?, status?, dueDate? (nullable) }` | `200`: `{ success: true, data: task }` |
| `DELETE /:taskId` | `owner`, `admin` (30/min) | Params: `{ organizationId, taskId }` | `204` No Content |

`priority` enum: `"low" | "medium" | "high" | "urgent"`.  
`status` enum: `"todo" | "in_progress" | "completed" | "cancelled"`.

---

### 7.11 Activities — `/api/v1/:organizationId/activities`

All routes require `authenticate.user`.

| Method & Path | Roles | Input | Response |
|---|---|---|---|
| `POST /` | All roles (30/min) | Body: `{ clientId?, dealId?, type ("call"\|"email"\|"meeting"\|"note"), title (3–150), description? (max 1000), occurredAt? }` | `201`: `{ success: true, message, data: { activity } }` |
| `GET /` | All roles | Query: `{ search?, type?, cursor?, limit=10 }` | `200`: `{ success: true, message, data: { result: { data, pagination } } }` |
| `GET /:activityId` | All roles | Params: `{ organizationId, activityId }` | `200`: `{ success: true, message, data: { activity } }` |
| `GET /client/:clientId` | All roles | Params: `{ organizationId, clientId }` | `200`: `{ success: true, message, data: { activities } }` |
| `GET /deal/:dealId` | All roles | Params: `{ organizationId, dealId }` | `200`: `{ success: true, message, data: { activities } }` |
| `PATCH /:activityId` | `owner`, `admin`, `member` (30/min) | Body: `{ clientId? (nullable), dealId? (nullable), type?, title?, description? (nullable), occurredAt? (nullable) }` | `200`: `{ success: true, message, data: { activity } }` |
| `DELETE /:activityId` | `owner`, `admin` (30/min) | Params: `{ organizationId, activityId }` | `200`: `{ success: true, message }` |

---

### 7.12 Audit Logs — `/api/v1/:organizationId/audit-log`

All routes require `authenticate.user` and `authorize.role(["admin", "owner"])`.

| Method & Path | Input | Response |
|---|---|---|
| `GET /` | Query: `{ action? ("create"\|"update"\|"delete"\|"invite"\|"join"), entityType? ("organization_member"\|"organization_invite"\|"deal"\|"client"\|"task"\|"activity"), cursor?, limit=10 }` | `200`: `{ success: true, message, data: { result: { data, pagination } } }` |
| `GET /:auditLogId` | Params: `{ organizationId, auditLogId }` | `200`: `{ success: true, message, data: auditLog }` |

---

### 7.13 Conversations — `/api/v1/conversations`

All routes require `authenticate.user`.

| Method & Path | Input | Response |
|---|---|---|
| `GET /` | Query: `{ search?, cursor?, limit=10 }` | `200`: `{ success: true, message, data: { conversations: { data, pagination } } }` (includes `lastMessage` + `sender`) |
| `GET /:conversationId` | Params: `{ conversationId }`, Query: `{ members=10, messages=10 }` | `200`: `{ success: true, message, data: { conversation, latestMessages, latestMembers } }` |

---

### 7.14 Conversation Members *(Currently Disabled in Router)*

`Src/Modules/ConversationMember/conversationMember.router.ts` defines `GET /` (cursor-paginated members) and `PATCH /` (`{ action: "add" | "remove", participants: uuid[] }`) for group conversations, but line 40 of `Src/Router/router.ts` (`app.register(conversationMemberRouter, { prefix: "/:conversationId/conversation-members" })`) is currently commented out while group chat is in progress.

---

### 7.15 Messages — `/api/v1/:conversationId/messages`

All routes require `authenticate.user`.

| Method & Path | Input | Response |
|---|---|---|
| `GET /` | Params: `{ conversationId }`, Query: `{ cursor?, limit=100 }` | `200`: `{ success: true, message, data: { messages: { data, pagination } } }` (each message includes `sender: { id, name, profile, createdAt }`) |

---

### 7.16 Notifications — `/api/v1/notifications`

All routes require `authenticate.user`.

| Method & Path | Rate Limit | Input | Response |
|---|---|---|---|
| `GET /` | — | Query: `{ cursor?, limit=10 }` *(pass `limit` explicitly)* | `200`: `{ success: true, message, data: { data, pagination } }` |
| `GET /:notificationId` | — | Params: `{ notificationId }` | `200`: `{ success: true, message, data: notification }` |
| `PATCH /read` | 30 / min | Body: `{ notificationIds: uuid[] (min 1) }` | `200`: `{ success: true, message: "notifications read successfully" }` |
| `DELETE /delete` | 30 / min | Body: `{ notificationIds: uuid[] (min 1) }` | `200`: `{ success: true, message: "notification deleted successfully" }` |

---

## 8. Socket.IO Real-Time Protocol

Initialized via `SocketServer(server)` on the same HTTP server (`http://localhost:8080`) with CORS `origin: ["*"]`.

### Handshake Authentication (`Src/Socket/auth.socket.ts`)
Client must pass a valid JWT access token (`type === "access"`):
```ts
const socket = io("http://localhost:8080", {
  auth: { token: accessToken }
});
```
On connection, the server joins the socket to room `user.userId`.

### Client -> Server Events (`Src/Socket/events.socket.ts`)
| Event | Payload | Callback (`SocketResponse`) |
|---|---|---|
| `send_message` | `{ conversationId: string \| null, receiverId: string, content: any }` | `{ success, message, data: { user, message }, code, timestamp }` |
| `leave` | `conversationId: string` | — |

### Server -> Client Events
| Event | Payload | Trigger |
|---|---|---|
| `room_joined` | `{ success: true, message, user }` | Socket connection |
| `receive_message` | `message` record | Emitted to `conversationId` room (if receiver joined) or `receiverId` room |
| `new-notification` | Notification or task object | Role updated/removed, org invitation sent, or task assigned |

---

## 9. Pagination Formats

OrbitDrive uses two pagination strategies matching `IReply.queryReturn`:

1. **Offset Pagination** (`Organizations`, `OrganizationMembers`, `OrganizationInvitations`, `Clients`, `Deals`):
   - Query params: `page` (default `1`), `limit` (default `10`).
   - Response `pagination`: `{ limit, hasNextPage, totalCount }`.
2. **Cursor Pagination** (`Users`, `Tasks`, `Activities`, `AuditLogs`, `Conversations`, `ConversationMembers`, `Messages`, `Notifications`):
   - Query params: `cursor` (base64url-encoded `{ id, createdAt }`), `limit` (default `10`, `100` for Messages, `30` for ConversationMembers).
   - Response `pagination`: `{ limit, hasNextPage, nextCursor }`.

---

## 10. Queues, Workers, Caching & Media

- **Email Queue & Worker (`email.queue.ts`, `email.worker.ts`):** BullMQ queue `"email"` with `5` attempts, `1000ms` exponential backoff, `removeOnComplete: true`, and configurable `EMAIL_JOB_CONCURRENCY`. Processes `"verify-email"`, `"password-reset"`, and `"organization-invitation"`.
- **Redis Caching (`redis.caching.ts`):** Caches `GET /api/v1/users/me` under `userId` with a `300s` (5-minute) TTL; invalidated/updated on `PATCH /api/v1/users/update` and deleted on `GET /api/v1/users/logout`.
- **Cloudinary (`cloudinary.utils.ts` + `uploader.utils.ts`):** Accepts URL or base64 data URI for user `profile.avatar` and uploads 500x500 face-cropped images to `OrbitDrive/users/{id}/profile`.

---

## 11. Scripts & Migrations

```bash
# Development server (hot reload)
npm run dev

# Build TypeScript -> ./dist
npm run build

# Start production server
npm start

# Drizzle migrations (Src/Drizzle/0000_right_hulk.sql, 0001_slippery_wolfsbane.sql, 0002_sweet_human_robot.sql)
npx drizzle-kit generate
npx drizzle-kit migrate
npx drizzle-kit studio
```
