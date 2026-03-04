# NestJS Production Backend

A production-grade REST + WebSocket API built with **NestJS**, **MongoDB**, **RabbitMQ**, **Socket.io**, and **Docker**. Follows **SOLID principles** and **Clean Architecture**.

---

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Environment Variables](#environment-variables)
- [Running with Docker](#-running-with-docker)
- [Running without Docker (Local Dev)](#-running-without-docker-local-dev)
- [API Documentation](#api-documentation)
- [Running Tests](#running-tests)
- [Design Decisions](#design-decisions)

---

## Tech Stack

| Layer         | Technology              |
| ------------- | ----------------------- |
| Framework     | NestJS 10 (TypeScript)  |
| Database      | MongoDB 7 via Mongoose  |
| Message Queue | RabbitMQ 3.13 (AMQP)    |
| Real-time     | Socket.io               |
| Auth          | JWT + Passport          |
| Docs          | Swagger / OpenAPI       |
| Container     | Docker + Docker Compose |

---

## Architecture Overview

```
src/
├── auth/           # Registration, login, JWT strategy
├── profile/        # Profile CRUD, horoscope/zodiac (Strategy pattern)
├── chat/           # 1-to-1 messaging, RabbitMQ queue, Socket.io gateway
│   ├── consumers/  # RabbitMQ consumer (idempotent, with retry)
│   ├── producers/  # RabbitMQ publisher
│   ├── gateways/   # Socket.io WebSocket gateway
│   ├── services/   # MockQueueService / RabbitMQQueueService
│   └── repositories/
├── interest/       # Interest tag management
└── common/         # Filters, guards, interceptors, interfaces, decorators
```

**SOLID applied:**

- **S** — each class has one responsibility (repository, service, controller separated)
- **O** — `IMessageQueue` interface allows new queue backends without changing `ChatService`
- **L** — `MockQueueService` and `RabbitMQQueueService` are substitutable implementations
- **I** — `IMessageQueue`, `IHoroscopeStrategy`, `IZodiacStrategy` are small focused interfaces
- **D** — `ChatService` depends on `IMessageQueue` token, not on `ChatProducer` directly

---

## Environment Variables

Copy `.env.example` to `.env` and adjust as needed:

```bash
cp .env.example .env
```

| Variable         | Description                 | Default                                    |
| ---------------- | --------------------------- | ------------------------------------------ |
| `PORT`           | HTTP port                   | `3000`                                     |
| `MONGODB_URI`    | MongoDB connection string   | `mongodb://localhost:27017/nestjs-backend` |
| `RABBITMQ_URL`   | RabbitMQ AMQP URL           | `amqp://localhost:5672`                    |
| `USE_MOCK_QUEUE` | Skip RabbitMQ (local dev)   | `false`                                    |
| `JWT_SECRET`     | JWT signing secret          | _(change this!)_                           |
| `JWT_EXPIRES_IN` | JWT expiry                  | `7d`                                       |
| `THROTTLE_TTL`   | Rate limit window (seconds) | `60`                                       |
| `THROTTLE_LIMIT` | Max requests per window     | `100`                                      |

---

## 🐳 Running with Docker

> Requires: **Docker Desktop** installed and running.

```bash
# 1. Clone and enter the project
cd nestjs-backend

# 2. Copy environment file (Docker uses container hostnames)
cp .env.example .env
# Edit .env: set MONGODB_URI=mongodb://mongodb:27017/nestjs-backend
#            set RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672
#            set USE_MOCK_QUEUE=false

# 3. Build and start all services
docker-compose up --build

# Services started:
#  - app       → http://localhost:3000
#  - mongodb   → localhost:27017
#  - rabbitmq  → localhost:5672  (management UI: http://localhost:15672)

# 4. Stop everything
docker-compose down

# 5. Stop and remove volumes (clean slate)
docker-compose down -v
```

---

## 💻 Running without Docker (Local Dev)

> Requires: **Node.js 20+**, **MongoDB**, **npm**
> RabbitMQ is **optional** — set `USE_MOCK_QUEUE=true` to skip it.

### Option A — With RabbitMQ (full stack, locally)

#### Prerequisites

- MongoDB running on `localhost:27017`
- RabbitMQ running on `localhost:5672`

**Install MongoDB (Windows):**

```
Download from https://www.mongodb.com/try/download/community
Or use: winget install MongoDB.Server
```

**Install RabbitMQ (Windows):**

```
1. Install Erlang: https://erlang.org/download/
2. Install RabbitMQ: https://www.rabbitmq.com/install-windows.html
Or use: winget install RabbitMQ.RabbitMQ
```

```bash
# Clone and install
cd nestjs-backend
npm install

# Configure .env
cp .env.example .env
# Set USE_MOCK_QUEUE=false
# MONGODB_URI=mongodb://localhost:27017/nestjs-backend
# RABBITMQ_URL=amqp://localhost:5672

# Run in dev mode (hot reload)
npm run start:dev
```

### Option B — Without RabbitMQ (recommended for quick start)

Only MongoDB is required. Messages are processed directly in-process.

```bash
npm install

# .env (already set by default in the provided .env file)
# USE_MOCK_QUEUE=true
# MONGODB_URI=mongodb://localhost:27017/nestjs-backend

npm run start:dev
```

> **Note:** In mock mode, messages skip the broker entirely — the same save + socket emit
> logic runs synchronously in-process. The API behavior is identical.

---

## API Documentation

Swagger UI is available at:

```
http://localhost:3000/api/docs
```

### Key Endpoints

| Method   | Path                                   | Auth   | Description                            |
| -------- | -------------------------------------- | ------ | -------------------------------------- |
| `POST`   | `/api/register`                        | Public | Register new user                      |
| `POST`   | `/api/login`                           | Public | Login, get JWT                         |
| `GET`    | `/api/profile`                         | Bearer | Get own profile                        |
| `PUT`    | `/api/profile`                         | Bearer | Update profile (auto horoscope+zodiac) |
| `POST`   | `/api/chat/messages`                   | Bearer | Send message                           |
| `GET`    | `/api/chat/conversations`              | Bearer | List conversations                     |
| `GET`    | `/api/chat/conversations/:id/messages` | Bearer | Paginated messages                     |
| `POST`   | `/api/chat/messages/read`              | Bearer | Mark messages as read                  |
| `DELETE` | `/api/chat/messages/:id`               | Bearer | Soft-delete message                    |
| `GET`    | `/api/chat/online-users`               | Bearer | Online user list                       |
| `GET`    | `/api/interests`                       | Bearer | List interests                         |
| `POST`   | `/api/interests`                       | Bearer | Create interest                        |

### WebSocket (Socket.io)

Connect to: `ws://localhost:3000/chat`

```js
const socket = io('http://localhost:3000/chat', {
  auth: { token: '<JWT_ACCESS_TOKEN>' }
});

// Send typing indicator
socket.emit('typing', { receiverId, conversationId, isTyping: true });

// Mark messages as read
socket.emit('messages_read', { messageIds: ['...'], senderId: '...' });

// Listen for incoming events
socket.on('message_received', (msg) => { ... });
socket.on('message_delivered', ({ messageId, deliveredAt }) => { ... });
socket.on('message_sent_ack', ({ messageId, _id, conversationId }) => { ... });
socket.on('messages_read_ack', ({ messageIds, readAt }) => { ... });
socket.on('user_typing', ({ senderId, conversationId, isTyping }) => { ... });
```

---

## Running Tests

```bash
# Unit tests
npm run test

# Unit tests with coverage report
npm run test:cov

# Watch mode
npm run test:watch
```

**Test suites:**

| Suite                        | Coverage                                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `auth.service.spec.ts`       | Register (success, duplicate email, duplicate username, password hashing), Login (success, unknown user, wrong password) |
| `profile.service.spec.ts`    | Get profile (found, not found), Update (no birthday, with birthday, boundary date)                                       |
| `chat.service.spec.ts`       | sendMessage, self-send guard, UUID generation, getMessages pagination, softDelete, markAsRead, getOnlineUsers            |
| `horoscope.strategy.spec.ts` | All 12 signs, start+end boundary dates                                                                                   |
| `zodiac.strategy.spec.ts`    | All 12 animals, cycle repeat, modern years, pre-1900                                                                     |

---

## Design Decisions

### Message Ordering Strategy

Messages are published to a **single durable RabbitMQ queue** (`chat_queue`) with `prefetch=1`. This forces the consumer to process one message at a time, guaranteeing **FIFO ordering** per the queue. For per-conversation ordering at scale, use a separate queue per conversation keyed by `conversationId`.

### Idempotency Strategy

Every message carries a **UUID `messageId`** (required field, unique MongoDB index). Before inserting, the consumer checks `existsByMessageId()`. If the messageId already exists, the message is acknowledged and silently skipped. This prevents duplicate records even if RabbitMQ redelivers a message after a consumer crash.

```
Client generates UUID → publishes to queue → consumer checks DB → skip if duplicate → else insert
```

### Message Delivery Lifecycle

```
sent → delivered → read
```

- **sent**: Message persisted to MongoDB
- **delivered**: Receiver's socket is online at save time — `markAsDelivered()` called immediately
- **read**: Receiver emits `messages_read` socket event or calls `POST /api/chat/messages/read`

Each transition records `deliveredAt` / `readAt` timestamps.

### Scaling Considerations

**Current (single instance):**
The online user HashMap is an in-memory `Map<userId, socketId>` inside `ChatGateway`. This works perfectly for a single-node deployment.

**Horizontal scaling (multiple instances / containers):**
Replace the in-memory map with **Redis**:

1. Install `@socket.io/redis-adapter` and `ioredis`
2. In `main.ts`, attach the adapter:
   ```ts
   io.adapter(createAdapter(redisClient, redisClient.duplicate()));
   ```
3. Replace `onlineUsers` Map with Redis `HSET`/`HGET`/`HDEL` calls in `ChatGateway`

The gateway is structured around `getSocketId()`, `isOnline()`, `setOnline()`, `setOffline()` — swapping these four methods to Redis calls is the only change required.

### Future Improvements

- [ ] Redis online-presence store for horizontal scaling
- [ ] Message search with MongoDB Atlas Search or Elasticsearch
- [ ] File/media message support (S3 upload + URL in `content`)
- [ ] Group chat (extend `participants[]` beyond 2 users)
- [ ] Push notifications via FCM for offline users
- [ ] Rate limiting per user on WebSocket events
- [ ] End-to-end encryption for message content
