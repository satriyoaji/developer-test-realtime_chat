# Real-Time Chat App

A real-time chat application built with **Vue 3 + TypeScript**, **Socket.IO WebSockets**, and **Node.js**. Supports multiple simultaneous users, typing indicators, and animated message transitions.

---

## Architecture

```
Browser Window A          Browser Window B
       │                         │
       └──────── WebSocket ───────┘
                     │
              nginx (port 80)
             ┌──────┴──────┐
             │             │
        Static SPA    /socket.io/ proxy
        (Vue 3 dist)        │
                     Node.js Server
                     (Socket.IO :3001)
```

- **Frontend** — Vue 3 + TypeScript, built by Vite, served by nginx
- **Backend** — Node.js + Socket.IO WebSocket server (no Express, pure HTTP)
- **Transport** — WebSocket with polling fallback via Socket.IO
- **Container** — Two Docker containers wired via Docker Compose

---

## Running Locally

### Option A — Docker Compose (recommended, mirrors production)

> **Requirements:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

```bash
# 1. Clone / enter the project
cd chat-app

# 2. Build images and start containers  (first run takes ~60 s)
docker compose up --build

# 3. Open two browser windows/tabs
open http://localhost:8080
```

To stop:
```bash
docker compose down
```

To rebuild after code changes:
```bash
docker compose up --build
```

---

### Option B — Without Docker (hot-reload dev mode)

> **Requirements:** [Node.js 20+](https://nodejs.org/) installed.

**Terminal 1 — backend:**
```bash
cd chat-app/server
npm install
npm run dev
# ✔ Chat server running on port 3001
```

**Terminal 2 — frontend:**
```bash
cd chat-app
npm install
npm run dev
# ✔ Local: http://localhost:3000
```

Or run both with a single command (uses `concurrently`):
```bash
cd chat-app
npm install && cd server && npm install && cd ..
npm start
```

Then open **http://localhost:3000** in two browser windows.

> In dev mode Vite proxies `/socket.io/*` → `http://localhost:3001` automatically, so no extra config is needed.

---

## Testing Real-Time Chat

1. Open **http://localhost:8080** (Docker) or **http://localhost:3000** (dev) in **Window A**
2. Enter a username and click **Join Chat**
3. Open the same URL in **Window B** (different username)
4. Send messages — they appear in both windows instantly
5. Watch the **Online Users** panel update as users join/leave
6. Type in the input — the other window shows a typing indicator (pulsing dot)
7. Click the **logout icon** (→) to return to the login screen

---

## Project Structure

```
chat-app/
├── src/
│   ├── App.vue                  # Root — login/chat router
│   ├── main.ts                  # Vue app entry point
│   ├── components/
│   │   ├── LoginScreen.vue      # Username entry screen
│   │   ├── ChatApp.vue          # Main chat shell + socket wiring
│   │   ├── ChatWindow.vue       # Scrolling message list
│   │   ├── ChatMessage.vue      # Single message bubble
│   │   ├── MessageInput.vue     # Text input + send button
│   │   ├── UserList.vue         # Online users sidebar
│   │   └── ConnectionStatus.vue # Connected / Disconnected badge
│   ├── composables/
│   │   ├── useSocket.ts         # Socket.IO connection + events
│   │   ├── useChat.ts           # Message & typing state
│   │   └── useAutoScroll.ts     # Auto-scroll to newest message
│   └── types/index.ts           # Shared Message / User interfaces
├── server/
│   └── src/server.ts            # Socket.IO server (join, message, typing, leave)
├── Dockerfile.frontend          # nginx + Vite build
├── server/Dockerfile            # Node.js server build
├── docker-compose.yml           # Wires frontend + backend
├── nginx.conf                   # Serves SPA + proxies /socket.io/
└── deploy/README.md             # AWS deployment guide
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm start` | Run frontend + backend together (dev mode, with hot reload) |
| `npm run dev` | Frontend only (Vite dev server on :3000) |
| `npm run dev:server` | Backend only (tsx watch on :3001) |
| `npm run build` | Production build → `dist/` |
| `npm run type-check` | TypeScript check (vue-tsc) |
| `docker compose up --build` | Full production stack in Docker |

---

## Environment

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | Backend WebSocket server port |
| `NODE_ENV` | `development` | Set to `production` in Docker |

No `.env` file required for local development.

---

## Deployment

See **[deploy/README.md](deploy/README.md)** for step-by-step AWS deployment instructions (EC2 + Docker Compose or ECS + ECR).
