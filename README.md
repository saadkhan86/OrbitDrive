# OrbitDrive

**A Multi-Tenant Business Management, CRM & Real-Time Collaboration Backend**

OrbitDrive is a modular, multi-tenant SaaS backend built with Node.js, Fastify 5, TypeScript, PostgreSQL (Drizzle ORM), Redis (BullMQ + caching), and Socket.IO. It powers authentication (email/password + Google ID token verification), organization workspaces with role-based access control (RBAC), client & deal pipelines, task tracking, business activity logs, audit trails, real-time messaging, and live notifications.

---

## Features

### Authentication & Security
- User signup, login, token refresh, forgot password, and password reset.
- JWT access tokens (`1d` expiry) and 64-character refresh tokens stored on user records.
- Google OAuth ID token verification inside the authentication hook (`google-auth-library`).
- Email verification & password reset tokens hashed with SHA-256 and stored in Redis with TTL.
- Argon2 password hashing (`argon2`).
- Request validation and OpenAPI schema generation via `zod` + `fastify-type-provider-zod`.
- Global & per-route rate limiting (`@fastify/rate-limit`).
- Centralized `GlobalErrorHandler` covering Drizzle/PostgreSQL errors, `CustomError`, JWT errors, and Zod validation errors.

### Multi-Tenant Organizations & RBAC
- Create, list, inspect, update, and delete organizations (automatic slug generation).
- Four organization roles: `owner`, `admin`, `member`, `viewer`.
- Organization member listing, role updates, and member removal with strict self/owner/admin guards.
- Tokenized email invitations (`24h` expiration) with accept/cancel/query workflows.
- Organization-scoped data isolation across clients, deals, tasks, activities, and audit logs.

### CRM & Business Operations
- **Clients:** Full CRUD with status tracking (`active`, `inactive`, `prospect`, `customer`, `lead`, `vip`), search, and offset pagination.
- **Deals:** Sales pipeline CRUD with stages (`lead`, `qualified`, `proposal`, `negotiation`, `won`, `lost`), monetary value/currency, expected close dates, and client validation.
- **Tasks:** Assignable tasks linked to clients and deals, with priority (`low`, `medium`, `high`, `urgent`), status (`todo`, `in_progress`, `completed`, `cancelled`), cursor pagination, and real-time assignment notifications.
- **Activities:** Log calls, emails, meetings, and notes with optional client/deal associations and dedicated per-client and per-deal endpoints.

### Collaboration, Notifications & Audit Trails
- **Direct Messaging & Conversations:** Conversation listing with latest message preview, conversation detail lookup, cursor-paginated messages, and Socket.IO real-time messaging (`send_message`, `receive_message`, `leave`). *(Group chat member routes exist in `Src/Modules/ConversationMember` and are currently disabled in the root router; group chat & document sharing are planned/under active development.)*
- **Notifications:** Cursor-paginated user notifications, batch mark-as-read, batch delete, and real-time Socket.IO `new-notification` delivery.
- **Audit Logs:** Automatic transactional audit entries (`create`, `update`, `delete`, `invite`, `join`) across members, invitations, clients, deals, tasks, and activities with JSONB metadata.

### Background Processing, Caching & Media
- Redis caching for user profiles (`redis.caching.ts`, 5-minute TTL).
- BullMQ `email` queue & worker with 5 retry attempts and exponential backoff for email verification, password reset, and organization invitations via Nodemailer.
- Cloudinary integration for user avatar uploads (`uploader.utils.ts` + `cloudinary.utils.ts`).

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js & TypeScript | Runtime and static type safety |
| Fastify 5 | HTTP server, plugins, hooks, and routing |
| PostgreSQL + Drizzle ORM | Relational database & type-safe SQL queries |
| Zod (`fastify-type-provider-zod`) | Request validation & Swagger schema transform |
| Redis (`ioredis`) | Token TTL storage & profile caching |
| BullMQ | Asynchronous email job queue & worker |
| Socket.IO | Real-time messaging & live notifications |
| `@fastify/jwt` & `argon2` | JWT auth & password hashing |
| `google-auth-library` | Google ID token verification |
| Nodemailer | Transactional SMTP emails |
| Cloudinary | User avatar image upload & transformation |
| `@fastify/swagger` & `@fastify/swagger-ui` | OpenAPI 3 documentation (`/swagger`) |

---

## Project Structure

```text
backend/
├── Src/
│   ├── Caching/
│   │   └── redis.caching.ts             # Generic Redis JSON cache wrapper
│   ├── Config/
│   │   ├── coudinary.config.ts          # Cloudinary SDK configuration
│   │   ├── google.config.ts             # Google OAuth2Client setup
│   │   ├── redis.config.ts              # ioredis & BullMQ connection options
│   │   ├── shutdownServer.config.ts     # Graceful shutdown (Worker + Fastify)
│   │   ├── startServer.config.ts        # DB health check & listen on port 8080
│   │   ├── swagger.config.ts            # OpenAPI & Swagger UI setup
│   │   └── transporter.config.ts        # Pooled Nodemailer Gmail transporter
│   ├── Constants/
│   │   └── constants.ts                 # Token TTL & HTML/text email templates
│   ├── Database/
│   │   ├── index.ts                     # pg Pool + Drizzle db instance
│   │   └── schemas/                     # 13 Drizzle schema files (+ commented sessions)
│   ├── Drizzle/                         # Generated SQL migrations & snapshots
│   ├── ErrorHandler/
│   │   ├── CustomError.ts               # CustomError class
│   │   └── GlobalErrorHandler.ts        # Fastify global error handler
│   ├── Hooks/
│   │   ├── authentication.hook.ts       # Bearer JWT & Google ID token verification
│   │   ├── authorization.hook.ts        # RBAC role, member & invitation guards
│   │   └── responseTime.hook.ts         # Adds X-Response-Time header
│   ├── Interfaces/                      # ICloudinary, ICursor, IEmail, IReply, IUser
│   ├── Modules/
│   │   ├── Activity/                    # router, controller, service, repo, validator, ref
│   │   ├── AuditLog/
│   │   ├── Auth/
│   │   ├── Client/
│   │   ├── Conversation/
│   │   ├── ConversationMember/
│   │   ├── Deal/
│   │   ├── Message/
│   │   ├── Notification/
│   │   ├── Organization/
│   │   ├── OrganizationInvitations/
│   │   ├── OrganizationMember/
│   │   ├── Task/
│   │   ├── User/
│   │   └── Verification/
│   ├── Plugin/
│   │   └── JWT.plugin.ts                # @fastify/jwt + jwtUtils decorator
│   ├── Queues/
│   │   └── email.queue.ts               # BullMQ "email" queue
│   ├── Router/
│   │   └── router.ts                    # Root /api/v1 router
│   ├── Services/
│   │   ├── Email.service.ts             # Email dispatchers
│   │   └── cloudinary.utils.ts          # Cloudinary avatar uploader
│   ├── Socket/
│   │   ├── server.socket.ts             # Socket.IO server initialization
│   │   ├── auth.socket.ts               # Socket JWT handshake auth
│   │   ├── events.socket.ts             # Connection, send_message, leave events
│   │   ├── response.socket.ts           # Standard SocketResponse builder
│   │   ├── Socket.Repo.ts               # Conversation/message persistence for sockets
│   │   └── types.socket.ts              # Socket TypeScript types
│   ├── Types/                           # emailJob, fastify.d.ts, organization roles
│   ├── Utils/                           # JWT, authToken, cleaner, cursor, redis, slug, uploader
│   ├── Workers/
│   │   └── email.worker.ts              # BullMQ email worker
│   └── server.ts                        # Application entry point
├── drizzle.config.ts
├── package.json
├── tsconfig.json
├── README.md
└── DOCUMENTATION.md
```

---

## API Overview

**Base Prefix:** `/api/v1`  
**Swagger UI:** `http://localhost:8080/swagger`

| Module | Endpoint Prefix | Auth / Scope |
|---|---|---|
| Health Check | `/api/v1/ping` | Public |
| Auth | `/api/v1/auth` | Public |
| Verification | `/api/v1/verification` | Public |
| Users | `/api/v1/users` | Authenticated user |
| Organizations | `/api/v1/organizations` | Authenticated user / owner |
| Organization Members | `/api/v1/organization-members` | Authenticated / org RBAC |
| Organization Invitations | `/api/v1/organization-invitations` | Authenticated / `owner`, `admin` (+ `/accept/:token`) |
| Clients | `/api/v1/:organizationId/clients` | Org RBAC (`owner`, `admin`, `member`, `viewer`) |
| Deals | `/api/v1/:organizationId/deals` | Org RBAC (`owner`, `admin`, `member`) |
| Tasks | `/api/v1/:organizationId/tasks` | Org RBAC |
| Activities | `/api/v1/:organizationId/activities` | Org RBAC |
| Audit Logs | `/api/v1/:organizationId/audit-log` | Org RBAC (`owner`, `admin`) |
| Conversations | `/api/v1/conversations` | Authenticated user |
| Conversation Members | `/api/v1/:conversationId/conversation-members` | *Currently commented out in `Src/Router/router.ts`* |
| Messages | `/api/v1/:conversationId/messages` | Authenticated user |
| Notifications | `/api/v1/notifications` | Authenticated user |

For complete route-by-route schemas, parameters, pagination formats, RBAC rules, Socket.IO events, and database schemas, see [DOCUMENTATION.md](./DOCUMENTATION.md).

---

## Getting Started

### Prerequisites
- Node.js (v20+ recommended)
- PostgreSQL
- Redis

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file (see `.env.example`):

```env
DATABASE_URI=postgresql://username:password@localhost:5432/orbitdrive
JWT_SECRET_KEY=your_jwt_secret
TOKEN_EXPIRE_TIME=15
VERIFICATION_URL=http://localhost:3000
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password
REDIS_HOST=localhost
REDIS_PORT=6379
EMAIL_JOB_CONCURRENCY=5
APP_URL=http://localhost:8080
PHASE=DEVELOPMENT
GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

### 3. Run Database Migrations
```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

### 4. Start Development Server
```bash
npm run dev
```

The HTTP API and Socket.IO server run on `http://localhost:8080`.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with `tsx watch ./Src/server.ts` |
| `npm run build` | Compile TypeScript to `./dist` |
| `npm start` | Start compiled production server (`node ./Dist/server.js`) |
| `npx drizzle-kit generate` | Generate SQL migrations from Drizzle schemas |
| `npx drizzle-kit migrate` | Apply database migrations |
| `npx drizzle-kit studio` | Open Drizzle Studio |

---

## Project Status

Core multi-tenant CRM, RBAC, audit logging, notifications, and 1-to-1 real-time messaging APIs are implemented. Group chat member management (`conversationMemberRouter`) and Document Sharing features are in the building/planned stage.

---

**Built by Saad Muhammad Bin Ramzan**  
[GitHub](https://github.com/saadkhan86) · [Portfolio](https://saadmuhammad.vercel.app/)
