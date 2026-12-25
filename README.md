# Live Chat

A full-stack real-time chat application with OTP and Google authentication, direct and group conversations, typing indicators, read receipts, message reactions and replies, attachments, web push notifications, voice/video calls, end-to-end encryption for direct and group messages, online/presence status, user preferences, and avatar/photo uploads via Cloudflare R2.

## Tech Stack

| Part      | Stack                                                              |
| --------- | ------------------------------------------------------------------- |
| `client/` | Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · React Query · Zustand |
| `mobile/` | Expo SDK 58 · React Native 0.88 · Expo Router · TypeScript · React Query · Zustand |
| `server/` | Express · Prisma (PostgreSQL) · Redis · Socket.IO · Cloudflare R2   |

## Features

- 📧 Email OTP login and Google OAuth (passwordless)
- 💬 Real-time messaging via Socket.IO
- 👥 Direct and group conversations
- ✍️ Typing indicators and read receipts
- 😀 Message reactions and inline replies
- 🖼️ Photo, audio, video & file sharing (Cloudflare R2, presigned URLs)
- 🔔 Web push notifications via VAPID
- 🟢 Online / presence status with last seen
- ⚙️ Per-user preferences (online status, read receipts, profile/phone visibility, typing indicators, push notifications)
- 🔒 End-to-end encryption for direct and group messages
- 📹 Voice and video calls (WebRTC + Socket.IO signalling)
- 🔐 JWT access + refresh token auth with automatic rotation
- 📱 Expo mobile app for iOS and Android
- ⚡ Virtualized message lists, bundle analyzer, and performance-optimized data fetching

## Prerequisites

- Node.js 26+
- A PostgreSQL database
- A Redis instance
- A Cloudflare R2 bucket (for avatars, conversation photos, and message attachments)
- A Resend account (for sending OTP emails)
- A VAPID key pair (for web push — generate via `npx web-push generate-vapid-keys`)

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/anirudhkille/live-chat.git
cd live-chat
```

### 2. Server setup

```bash
cd server
npm install
# create server/.env with the variables in the table below
npx prisma migrate deploy   # apply the migration history
npx prisma generate         # generate the Prisma client
npm run dev                 # http://localhost:8080
```

### 3. Client setup

```bash
cd client
npm install
# create client/.env.local with NEXT_PUBLIC_API_URL pointing at your server
npm run dev                  # http://localhost:3000
```

> **Note:** Make sure `http://localhost:3000` is included in `ALLOWED_ORIGNS` and that `CLIENT_URL=http://localhost:3000` is set in `server/.env` — otherwise CORS and the Google sign-in redirect will fail.

### 4. Mobile setup

```bash
cd mobile
npm install
# create mobile/.env with EXPO_PUBLIC_API_URL pointing at your server
npm start                    # Expo dev server (press i / a for a simulator)
```

> **Note:** Set `EXPO_PUBLIC_API_URL` to the machine-reachable API URL (for example `http://192.168.1.10:8080/api`), not `localhost`, when testing on a physical device.

## Environment Variables

### Server (`server/.env`)

| Variable                                                | Purpose                                             |
| -------------------------------------------------------- | ---------------------------------------------------- |
| `PORT`                                                   | API port (default `8080`)                           |
| `DATABASE_URL`                                           | PostgreSQL connection string                        |
| `ALLOWED_ORIGNS`                                        | Comma-separated CORS origins (e.g. the client URL)   |
| `REDIS_URL`                                             | Redis connection string, used for OTP caching        |
| `JWT_ACCESS_SECRET`                                       | Signs access tokens                                  |
| `JWT_REFRESH_SECRET`                                      | Signs refresh tokens                                 |
| `GOOGLE_CLIENT_ID`                                        | Google OAuth client ID                               |
| `GOOGLE_CLIENT_SECRET`                                    | Google OAuth client secret                           |
| `GOOGLE_CALLBACK_URL`                                     | Google OAuth redirect URL                            |
| `CLIENT_URL`                                              | Frontend origin, used for OAuth redirects            |
| `SERVER_URL`                                              | Public base URL of the API server (used for email assets like the logo) |
| `RESEND_API_KEY`                                           | Resend API key for sending OTP emails                |
| `EMAIL_FROM`                                               | Sender address for OTP emails (default `onboarding@resend.dev`) |
| `R2_ACCOUNT_ID`                                            | Cloudflare R2 account ID                             |
| `R2_ACCESS_KEY_ID`                                         | R2 API access key                                    |
| `R2_SECRET_ACCESS_KEY`                                     | R2 API secret key                                    |
| `R2_BUCKET`                                                | R2 bucket used for avatars, conversation photos, and message attachments |
| `R2_PUBLIC_URL`                                            | Public base URL of the bucket (e.g. `https://pub-<id>.r2.dev` or a custom domain) |
| `VAPID_SUBJECT`                                            | Email/URL for the web-push VAPID key                   |
| `VAPID_PUBLIC_KEY`                                         | VAPID public key (base64url) for web push              |
| `VAPID_PRIVATE_KEY`                                        | VAPID private key (base64url) for web push             |
| `SENTRY_DSN`                                               | Sentry DSN — omit to disable error reporting entirely  |
| `SENTRY_TRACES_SAMPLE_RATE`                                | Share of requests traced, `0`–`1` (default `0.1`)     |
| `SENTRY_RELEASE`                                           | Optional release tag, e.g. a git SHA (read from `process.env`) |

### Client (`client/.env.local`)

| Variable              | Purpose                                          |
| ---------------------- | ------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`    | REST base URL, e.g. `http://localhost:8080/api`     |
| `NEXT_PUBLIC_SOCKET_URL` | Optional fallback Socket.IO URL; the `NEXT_PUBLIC_API_URL` origin is used when set |
| `NEXT_PUBLIC_SITE_URL`   | Public site origin used by metadata, sitemap, and robots (default `https://live-chat.anirudhkille.com`) |
| `NEXT_PUBLIC_TURN_URL`   | Optional TURN relay URL, e.g. `turn:turn.example.com:3478` |
| `NEXT_PUBLIC_TURN_USERNAME` | Optional TURN username                          |
| `NEXT_PUBLIC_TURN_CREDENTIAL` | Optional TURN credential                      |

### Mobile (`mobile/.env`)

| Variable                       | Purpose                                                    |
| ------------------------------ | ---------------------------------------------------------- |
| `EXPO_PUBLIC_API_URL`          | REST base URL, e.g. `http://192.168.1.10:8080/api`          |
| `EXPO_PUBLIC_SOCKET_URL`       | Socket.IO URL; defaults to `EXPO_PUBLIC_API_URL`            |
| `EXPO_PUBLIC_TURN_URL`         | Optional TURN relay URL                                     |
| `EXPO_PUBLIC_TURN_USERNAME`    | Optional TURN username                                      |
| `EXPO_PUBLIC_TURN_CREDENTIAL`  | Optional TURN credential                                    |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google OAuth web client ID used by Google Sign-In       |
| `EXPO_PUBLIC_PASSKEY_RP_ID`    | WebAuthn relying-party domain for passkey key recovery; defaults to `live-chat.anirudhkille.com` |

## API Overview

All responses use the envelope `{ success, message, data }`. Every route except the public auth endpoints requires a `Bearer` access token.

Interactive API documentation (Swagger UI) is served at `/api/docs`, with the raw OpenAPI 3 document at `/api/docs.json`. Prometheus metrics are exposed at `/metrics`, and a dependency-aware readiness probe at `/api/ready`.

### Auth — `/api/auth`

| Method | Path                | Description                                                                 |
| ------ | -------------------- | ----------------------------------------------------------------------------- |
| POST   | `/send-login-otp`    | Sends an OTP to the given email                                              |
| POST   | `/verify-login-otp`  | Verifies the OTP → returns `{ user, accessToken }`; mobile clients also receive a `refreshToken`, web receives it as an httpOnly cookie |
| GET    | `/refresh`           | Rotates the web refresh cookie → returns a new `accessToken`                 |
| POST   | `/refresh`           | Rotates a refresh token from the request body → returns `{ accessToken, refreshToken }` (mobile) |
| POST   | `/logout`            | Clears the refresh cookie and revokes the refresh token                      |
| PATCH  | `/profile`           | Updates the current user's name                                              |
| POST   | `/google/mobile`     | Google ID-token login for mobile clients                                     |
| POST   | `/google/exchange`   | Exchanges a short-lived OAuth code for tokens                                |
| GET    | `/google`            | Redirects to Google OAuth                                                    |
| GET    | `/google/callback`   | OAuth callback → redirects to the client with `accessToken` and `user`       |

### Users — `/api/user`

| Method | Path                 | Description                                                          |
| ------ | -------------------- | ------------------------------------------------------------------------ |
| GET    | `/search`            | Search users by name or email — requires at least 3 characters and returns `{ id, name, avatar }`; query params `search`, `page`, `limit` (30 req/min) |
| GET    | `/me/preferences`    | Get the current user's preference flags                                |
| PATCH  | `/me/preferences`    | Update preference flags — body `{ showOnline?, readReceipts?, … }`       |
| POST   | `/me/avatar-url`     | Returns a presigned R2 upload URL and `key` — body `{ contentType }`     |
| POST   | `/me/avatar`         | Confirms the upload and updates the avatar — body `{ key }`              |
| POST   | `/me/wallpaper-url`  | Returns a presigned R2 upload URL and `key` for the chat wallpaper — body `{ contentType }` |
| POST   | `/me/wallpaper`      | Confirms the wallpaper upload — body `{ key }`                           |

### Conversations — `/api/conversation`

| Method | Path                           | Description                                                          |
| ------ | ------------------------------ | ----------------------------------------------------------------------- |
| POST   | `/`                            | Create/get a direct conversation — body `{ userId }`                    |
| GET    | `/`                            | List the current user's conversations (includes peer presence)          |
| POST   | `/group`                       | Create a group — body `{ name, participantIds }`                        |
| POST   | `/group/photo-url`             | Returns a presigned R2 upload URL for a group photo — body `{ contentType }` |
| GET    | `/:id`                         | Get a single conversation                                               |
| GET    | `/:id/with-messages`           | Get a conversation plus the first page of messages in one call            |
| PATCH  | `/:id`                         | Update a group's name or photo                                          |
| DELETE | `/:id`                         | Delete a group (admin only)                                             |
| GET    | `/:id/participants`            | List a group's participants                                             |
| POST   | `/:id/participants`            | Add participants to a group                                             |
| DELETE | `/:id/participants/:userId`    | Remove a participant from a group (admin only)                          |
| DELETE | `/:id/leave`                   | Leave a group (deletes it when the last member leaves)                  |

### Messages — `/api/message`

| Method | Path                       | Description                                    |
| ------ | -------------------------- | ------------------------------------------------- |
| GET    | `/:conversationId`         | List messages for a conversation                 |
| POST   | `/:conversationId`         | Send a message — body `{ content, cipherMeta, attachmentIds, replyToId }` (120 req/min) |
| PATCH  | `/:messageId`              | Edit a message                                   |
| DELETE | `/:messageId`              | Delete a message                                 |
| POST   | `/read/:conversationId`    | Mark messages as read                            |
| POST   | `/:messageId/reactions`    | Toggle an emoji reaction — body `{ emoji }`      |

### Attachments — `/api/attachment`

| Method | Path           | Description                                                        |
| ------ | -------------- | -------------------------------------------------------------------- |
| POST   | `/upload-url`  | Returns a presigned R2 upload URL — body `{ contentType, fileName, fileSize }` |
| POST   | `/`            | Confirms an upload and creates the attachment — body `{ key, … }`    |

### Calls — `/api/call`

| Method | Path | Description                                 |
| ------ | ---- | ------------------------------------------- |
| GET    | `/`  | List the current user's call history        |

### User keys — `/api/user-key`

| Method | Path              | Description                                                     |
| ------ | ----------------- | --------------------------------------------------------------- |
| GET    | `/me`             | Get the current user's public key and encrypted recovery blob   |
| POST   | `/`               | Save or replace the current user's key bundle                   |
| GET    | `/peer/:peerId`   | Get a peer's public key bundle                                  |

### Push — `/api/push`

| Method | Path           | Description                                                |
| ------ | -------------- | ------------------------------------------------------------ |
| GET    | `/vapid-key`   | Returns the VAPID public key                                |
| POST   | `/subscribe`   | Saves a push subscription — body `{ endpoint, keys }`        |
| POST   | `/unsubscribe` | Removes a push subscription — body `{ endpoint }`            |
| POST   | `/expo-token`  | Registers an Expo push token — body `{ token }`              |
| DELETE | `/expo-token`  | Removes an Expo push token — body `{ token }`                |

## Client Structure

```
client/src/
├── app/                    # App Router: (auth), (app), search, chat, group
├── components/
│   ├── ui/                 # Primitives: button, dialog, avatar, spinner, …
│   └── theme-toggle.tsx
├── layout/                 # Sidebar, BottomNav, ProtectedRoute (auth gate)
├── features/
│   ├── auth/                # schemas/, api/, hooks/, components/ for login/OTP flow
│   ├── conversations/       # api/, hooks/, components/ (list, thread, input, typing, bubble)
│   ├── attachments/         # api/, hooks/ (message photo/file upload)
│   ├── calls/               # WebRTC session, socket signalling, call UI
│   ├── e2e/                 # key management, message encryption/decryption
│   ├── push-notifications/  # api/, hooks/ (web-push subscribe/unsubscribe)
│   ├── users/               # api/, hooks/ (search, avatar upload)
│   └── settings/            # api/, hooks/, components/ (profile update, avatar crop dialog)
├── hooks/                   # use-auth, use-logout, use-media-query
├── lib/                      # env, api (axios + refresh queue), socket, crypto, csp, crop-image, utils
├── store/                    # zustand: auth (persisted), chat (drafts, typing, active chat)
└── types/                    # shared API types + normalizers
```

**Feature pattern:** each feature owns its API functions (`features/<x>/api/`), React Query hooks (`features/<x>/hooks/`), and components (`features/<x>/components/`), keeping UI and network concerns separated.

### Client auth flow

1. `POST /auth/send-login-otp` — sends an email OTP
2. `POST /auth/verify-login-otp` — returns `{ user, accessToken }`; the server sets an httpOnly `refreshToken` cookie (requests use `withCredentials: true`)
3. The access token lives in a persisted Zustand store and is attached as a `Bearer` header by the axios request interceptor (`lib/api.ts`)
4. On a `401`, the response interceptor queues in-flight requests, calls `GET /auth/refresh`, stores the rotated access token, and replays the queued requests
5. **Google sign-in:** `GET /auth/google` → Google OAuth → callback → redirects to `/auth/callback?accessToken=…&user=…`

### Avatar upload flow

1. The profile page opens a crop dialog (`react-easy-crop`); applying the crop produces a square JPEG blob via `getCroppedAvatarBlob`
2. `POST /user/me/avatar-url` returns a presigned R2 `uploadUrl` and `key`
3. The blob is `PUT` directly to `uploadUrl` (plain `fetch`, no auth headers needed — R2 validates via the presigned signature)
4. `POST /user/me/avatar` confirms the `key`, and the updated `avatar` URL is persisted and returned

## Server Structure

```
server/src/
├── app.js                  # Express app wiring (cors, cookie-parser, routes)
├── server.js                # HTTP + Socket.IO bootstrap + graceful shutdown
├── instrument.js            # Sentry init, loaded via `--import` before everything else
├── generated/prisma/        # Generated Prisma client (run `npx prisma generate`)
├── config/                   # env validation, prisma, redis, socket, r2, mail, push, logger
├── middleware/                # auth (JWT), validate (zod), rate limit, error handler
├── modules/
│   ├── auth/                 # OTP + Google login, tokens, profile
│   ├── user/                  # search, preferences, avatar/wallpaper upload flows
│   ├── conversation/          # direct conversations and groups
│   ├── message/               # messages, reactions, read receipts
│   ├── attachment/            # message photo/file uploads
│   ├── call/                  # call history + Socket.IO signalling
│   ├── user-key/              # E2EE public key bundles
│   ├── push/                  # web-push subscriptions + Expo push tokens
│   └── storage/               # R2 presigned URL helpers
├── templates/                 # OTP email template
└── utils/                      # jwt, otp, email, response envelope, errors, sentry
```

## Error Tracking (Sentry)

Optional — with no `SENTRY_DSN` the SDK stays inert and nothing is sent.

`src/instrument.js` runs `Sentry.init()` and is loaded via `--import` (see the `start`/`dev` scripts) so `http`, Express, `pg`, `ioredis` and the AWS SDK are instrumented before the app loads. 5xx request errors are reported by the built-in Express integration; socket connection, join and disconnect failures go through `utils/sentry.js`. `authenticate` tags each request's scope with the user id, and `SIGTERM`/`SIGINT` flush buffered events so a container swap does not drop them.

`dataCollection` in `instrument.js` disables cookies, request/response bodies, database query data, stack frame variables and inferred user info. This service holds message content and refresh token cookies, so those are never sent to a third party — loosen it only if you have accepted that.

## Scripts

### Server (`server/`)

| Command          | Description                       |
| ------------------ | ------------------------------------ |
| `npm run dev`     | Start with nodemon (`server.js`)   |
| `npm run build`   | Run `prisma generate`               |
| `npm run lint`     | Run oxlint                          |
| `npm test`         | Run the Node.js test suite          |
| `npm run format`   | Run Prettier                        |

### Client (`client/`)

| Command           | Description                                              |
| ------------------- | --------------------------------------------------------- |
| `npm run dev`      | Start the development server                             |
| `npm run build`    | Production build (includes type-checking)                |
| `npm run lint`     | Run oxlint                                               |
| `npm test`         | Run the Vitest suite                                     |
| `npm run analyze`  | Build and open the bundle analyzer                       |

### Mobile (`mobile/`)

| Command              | Description                                  |
| -------------------- | -------------------------------------------- |
| `npm start`          | Start the Expo dev server                    |
| `npm run android`    | Start on an Android device or emulator       |
| `npm run ios`        | Start on an iOS simulator                    |
| `npm run web`        | Start the web build                          |
| `npm run lint`       | Run oxlint                                   |
| `npm run typecheck`  | Run `tsc --noEmit`                           |
| `npm run format`     | Run Prettier                                 |

## License

ISC © [Anirudh Kille](https://github.com/anirudhkille)