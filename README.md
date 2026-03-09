# 🎓 EventHub — College Event Management Platform

A production-ready, full-stack **Event Creation & RSVP Management System** built for academic institutions. Supports multi-college events, real-time QR check-in, payment processing, and AI-assisted content generation.

---

## ✨ Features

- **3 User Roles** — Admin, Organizer, Participant (with JWT + Google OAuth2 auth)
- **Phone OTP Authentication** — Send & verify OTP via phone number
- **Multi-College Visibility** — Public, College-Only, or Invited-Colleges event access
- **Event Categories** — Hackathon, Workshop, Seminar, Competition, Meetup
- **Paid & Free Events** — Razorpay payment integration with refund support
- **QR Code Tickets** — Auto-generated on registration, scannable for check-in
- **Waitlist System** — Auto-promotes participants when a spot opens
- **Organizer Dashboard** — Analytics, live attendee list, CSV export
- **AI Event Descriptions** — OpenAI GPT-3.5 powered (optional)
- **Email Notifications** — Registration confirmation + reminders via Gmail SMTP
- **Admin Panel** — College management, user management, event moderation & analytics
- **Security** — Helmet, CORS, global + per-route rate limiting, input validation (Zod)
- **Logging** — Winston + Morgan request logging
- **Docker Ready** — Multi-container setup with Docker Compose

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14, TypeScript, Tailwind CSS, Radix UI, ShadCN, Framer Motion |
| **State / Data** | TanStack Query (React Query) v5, React Hook Form, Zod |
| **Charts / QR** | Recharts, qrcode.react, html5-qrcode (scanner) |
| **Backend** | Express.js 4, TypeScript, Passport.js |
| **Database** | MongoDB (local) via Mongoose ODM v8 |
| **Auth** | JWT (access + refresh tokens, httpOnly cookies) + Google OAuth2 |
| **Payments** | Razorpay (order creation, verification, refunds) |
| **Email** | Nodemailer (Gmail SMTP) |
| **AI** | OpenAI GPT-3.5 (optional) |
| **Validation** | Zod (backend) + React Hook Form + Zod (frontend) |
| **Deploy** | Docker + Docker Compose |

---

## 🚀 Quick Start (Local Development)

### Prerequisites

- **Node.js** 20+
- **MongoDB** running locally on port `27017`
- npm or yarn

### 1. Clone the Repository

```bash
git clone <repo-url>
cd event-registration
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env and fill in your values (DATABASE_URL is pre-set for local MongoDB)

npm install
npm run db:seed     # Seed sample colleges, users & events (optional)
npm run dev         # API server starts at http://localhost:4000
```

### 3. Frontend Setup (new terminal)

```bash
cd frontend
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:4000

npm install
npm run dev         # UI starts at http://localhost:3000
```

---

## 🐳 Docker (Production)

```bash
# Copy and fill environment file
cp backend/.env.example .env

# Build & start all containers (MongoDB included)
docker-compose up --build -d

# Seed the database
docker-compose exec backend npm run db:seed
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000 |
| MongoDB | localhost:27017 |

---

## 🔑 Environment Variables

### Backend — `backend/.env`

| Variable | Description |
|---|---|
| `DATABASE_URL` | MongoDB connection string — e.g. `mongodb://localhost:27017/eventhub` |
| `PORT` | API server port (default: `4000`) |
| `NODE_ENV` | `development` or `production` |
| `JWT_ACCESS_SECRET` | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens |
| `GOOGLE_CLIENT_ID` | Google OAuth2 client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth2 client secret |
| `GOOGLE_CALLBACK_URL` | OAuth2 redirect URI |
| `SMTP_USER` | Gmail address used for sending emails |
| `SMTP_PASS` | Gmail App Password |
| `RAZORPAY_KEY_ID` | Razorpay test/live key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay test/live key secret |
| `OPENAI_API_KEY` | OpenAI API key *(optional — for AI descriptions)* |
| `FRONTEND_URL` | Allowed CORS origin, e.g. `http://localhost:3000` |

### Frontend — `frontend/.env.local`

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL, e.g. `http://localhost:4000` |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay public key (shown on payment UI) |

---

## 👤 Demo Credentials (after `npm run db:seed`)

| Role | Email | Password |
|---|---|---|
| **Admin** | admin@eventhub.com | admin123 |
| **Organizer** | organizer@iit.ac.in | org123 |
| **Participant** | student@bits.ac.in | user123 |

---

## 📁 Folder Structure

```
event-registration/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.ts              ← MongoDB connection (Mongoose)
│   │   │   └── passport.ts        ← Google OAuth2 strategy
│   │   ├── controllers/
│   │   │   ├── authController.ts  ← register, login, refresh, logout, OAuth callback
│   │   │   ├── otpController.ts   ← send & verify phone OTP
│   │   │   ├── eventController.ts ← CRUD, attendees, CSV export, AI description
│   │   │   ├── registrationController.ts ← register, cancel, waitlist
│   │   │   ├── paymentController.ts      ← Razorpay create order, verify, refund
│   │   │   ├── ticketController.ts       ← fetch ticket, QR scan, attendance
│   │   │   ├── scanController.ts         ← QR check-in scanner
│   │   │   └── miscControllers.ts        ← colleges, users/me, admin analytics
│   │   ├── middleware/
│   │   │   ├── authMiddleware.ts   ← authenticate, optionalAuth, requireRole
│   │   │   ├── errorHandler.ts    ← global error + 404 handler
│   │   │   └── rateLimiter.ts     ← global, auth & payment rate limiters
│   │   ├── models/                ← Mongoose schemas
│   │   │   ├── User.ts
│   │   │   ├── College.ts
│   │   │   ├── Event.ts
│   │   │   ├── Registration.ts
│   │   │   ├── Payment.ts
│   │   │   ├── Ticket.ts
│   │   │   ├── Attendance.ts
│   │   │   └── InvitedCollege.ts
│   │   ├── routes/
│   │   │   ├── auth.ts            ← /api/auth
│   │   │   ├── events.ts          ← /api/events
│   │   │   ├── registrations.ts   ← /api/registrations
│   │   │   ├── payments.ts        ← /api/payments
│   │   │   ├── tickets.ts         ← /api/tickets
│   │   │   ├── colleges.ts        ← /api/colleges
│   │   │   ├── users.ts           ← /api/users
│   │   │   └── admin.ts           ← /api/admin
│   │   ├── services/
│   │   │   ├── emailService.ts    ← Nodemailer (confirmation + reminders)
│   │   │   └── qrService.ts       ← QR code generation
│   │   └── utils/
│   │       ├── jwt.ts             ← sign/verify access & refresh tokens
│   │       ├── logger.ts          ← Winston logger
│   │       └── seed.ts            ← DB seed script
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   └── src/
│       ├── app/                   ← Next.js 14 App Router pages
│       │   ├── page.tsx           ← Home / event listing
│       │   ├── login/
│       │   ├── signup/
│       │   ├── phone-login/       ← OTP phone auth flow
│       │   ├── auth/              ← OAuth callback handling
│       │   ├── events/            ← Event detail & registration
│       │   ├── dashboard/         ← Organizer dashboard
│       │   ├── create/            ← Create event form
│       │   ├── my-registrations/  ← Participant ticket list
│       │   └── admin/             ← Admin panel
│       ├── components/            ← Shared UI components (Navbar, etc.)
│       ├── hooks/                 ← Custom React hooks
│       ├── lib/                   ← API client (axios), auth context, utils
│       └── types/                 ← Shared TypeScript types
│
├── docker-compose.yml
└── README.md
```

---

## 📡 API Reference

### Auth — `/api/auth`

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new account |
| `POST` | `/api/auth/login` | Public | Login (email + password) |
| `POST` | `/api/auth/refresh` | Public | Refresh access token |
| `POST` | `/api/auth/logout` | Public | Invalidate refresh token |
| `POST` | `/api/auth/send-otp` | Public | Send phone OTP |
| `POST` | `/api/auth/verify-otp` | Public | Verify phone OTP & login |
| `GET` | `/api/auth/google` | Public | Initiate Google OAuth2 |
| `GET` | `/api/auth/google/callback` | Public | Google OAuth2 callback |

### Events — `/api/events`

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/events` | Optional | List/filter events |
| `GET` | `/api/events/:slug` | Public | Get event details |
| `POST` | `/api/events` | Organizer/Admin | Create event |
| `PATCH` | `/api/events/:id` | Organizer/Admin | Update event |
| `DELETE` | `/api/events/:id` | Organizer/Admin | Delete event |
| `POST` | `/api/events/ai-description` | Organizer/Admin | Generate AI description |
| `POST` | `/api/events/:id/register` | Authenticated | Register for event |
| `DELETE` | `/api/events/:id/register/cleanup` | Authenticated | Cancel registration |
| `POST` | `/api/events/:id/scan` | Organizer/Admin | QR ticket check-in |
| `GET` | `/api/events/:id/attendees` | Organizer/Admin | List attendees |
| `GET` | `/api/events/:id/export` | Organizer/Admin | Export attendees (CSV) |

### Registrations — `/api/registrations`

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/registrations/my` | Authenticated | My registrations |
| `DELETE` | `/api/registrations/:id` | Authenticated | Cancel registration |

### Payments — `/api/payments`

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/payments/create-order` | Authenticated | Create Razorpay order |
| `POST` | `/api/payments/verify` | Authenticated | Verify payment signature |
| `POST` | `/api/payments/refund/:paymentId` | Organizer/Admin | Refund payment |

### Tickets — `/api/tickets`

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/tickets/:registrationId` | Authenticated | Get ticket + QR |
| `POST` | `/api/tickets/scan` | Organizer/Admin | Scan QR code |
| `GET` | `/api/tickets/event/:eventId` | Organizer/Admin | Event attendance list |

### Colleges — `/api/colleges`

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/colleges` | Public | List all colleges |
| `POST` | `/api/colleges` | Admin | Create college |
| `PATCH` | `/api/colleges/:id` | Admin | Update college |

### Users — `/api/users`

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/users/me` | Authenticated | Get current user profile |
| `PATCH` | `/api/users/me` | Authenticated | Update current user profile |

### Admin — `/api/admin`

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/admin/analytics` | Admin | Platform-wide analytics |
| `GET` | `/api/admin/events` | Admin | List all events |
| `DELETE` | `/api/admin/events/:id` | Admin | Moderate / delete event |
| `GET` | `/api/admin/users` | Admin | List all users |

### Health Check

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Server health + timestamp |

---

## 🛡️ Security Features

- **Helmet** — Sets secure HTTP headers
- **CORS** — Restricted to `FRONTEND_URL` with credentials support
- **Rate Limiting** — Global limiter + stricter limiters on `/auth` and `/payments` routes
- **JWT HttpOnly Cookies** — Access + refresh tokens stored securely
- **Password Hashing** — bcryptjs
- **Input Validation** — Zod schemas on all mutation endpoints

---

## 🧰 Useful Scripts

### Backend

```bash
npm run dev        # Start dev server with nodemon + ts-node
npm run build      # Compile TypeScript to dist/
npm run start      # Run compiled production build
npm run db:seed    # Seed database with colleges, users & events
npm run test       # Run Jest tests
```

### Frontend

```bash
npm run dev        # Start Next.js dev server (port 3000)
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # ESLint
```
