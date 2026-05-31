# ⚡ EventFlow — Smart Event Registration Portal

A modern, full-stack **Smart Event Registration Portal** built with the **MERN Stack** (MongoDB, Express, React, Node.js). Designed as part of a technical assignment for the **HSR Round 2 Challenge**, this application automates the complete event registration workflow with a premium, glassmorphism dark-mode UI.

---

## 📸 Features

### 👤 User Features
- **Secure Authentication** — Register & login with JWT-based auth
- **Event Discovery** — Browse upcoming events with rich cards (images, dates, locations, capacity)
- **One-Click Registration** — Register for events instantly; duplicate registrations are prevented
- **My Dashboard** — View all registered events with live stats (Upcoming / Past)
- **QR Code Tickets** — Each registration generates a unique scannable QR code ticket
- **Dark Mode** — Premium glassmorphism dark UI throughout

### 🛡️ Admin Features
- **Admin Portal** — Protected dashboard (role-based access)
- **Overview Tab** — Live stats: Total Events, Total Registrations, Upcoming Events
- **Manage Events** — Create, view, and delete events with image previews
- **View Registrations** — Side panel showing all participants per event
- **Remove Participants** — Delete individual registrations
- **CSV Export** — Download participant list as `.csv` for any event
- **Event Creation** — Rich form with image URL preview

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, TypeScript, Vite |
| **Backend** | Node.js, Express.js, TypeScript |
| **Database** | MongoDB (Mongoose ODM) |
| **Auth** | JWT (JSON Web Tokens), bcryptjs |
| **Styling** | Vanilla CSS (Glassmorphism Dark Theme) |
| **UI Icons** | Lucide React |
| **QR Codes** | react-qr-code |
| **HTTP Client** | Axios |
| **Routing** | React Router DOM v6 |
| **CSV Export** | csv-writer |

---

## 📁 Project Structure

```
mern/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   ├── User.ts          # User schema (name, email, password, role)
│   │   │   ├── Event.ts         # Event schema (title, date, location, capacity, imageUrl)
│   │   │   └── Registration.ts  # Registration schema (user ↔ event)
│   │   ├── index.ts             # Express server + all API routes
│   │   └── seed.ts              # Dummy data seeder
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Navbar.tsx        # Sticky navigation bar
    │   ├── hooks/
    │   │   └── useToast.tsx      # Toast notification hook
    │   ├── lib/
    │   │   └── api.ts            # Axios instance with auth interceptor
    │   ├── pages/
    │   │   ├── Home.tsx          # Event listing page
    │   │   ├── Login.tsx         # Login page
    │   │   ├── Register.tsx      # Sign up page
    │   │   ├── Dashboard.tsx     # User dashboard + QR tickets
    │   │   └── Admin.tsx         # Admin portal (tabbed)
    │   ├── App.tsx               # Routes
    │   ├── main.tsx              # Entry point
    │   └── index.css             # Global styles (dark glassmorphism)
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally on port `27017`

### 1. Clone & Install

```bash
# Install backend dependencies
cd mern/backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Seed Dummy Data

```bash
cd mern/backend
npx ts-node src/seed.ts
```

This creates:
- **Admin account**: `admin@admin.com` / `admin123`
- **3 sample events** with images, dates, and locations

### 3. Start Backend

```bash
cd mern/backend
npx ts-node src/index.ts
```

Server runs at → `http://localhost:5000`

### 4. Start Frontend

```bash
cd mern/frontend
npm run dev
```

App runs at → `http://localhost:5173`

---

## 🔗 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login and get JWT token |

### Events
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/events` | Public | List all events |
| `GET` | `/api/events/:id` | Public | Get single event |
| `POST` | `/api/events` | Admin | Create new event |
| `DELETE` | `/api/events/:id` | Admin | Delete event + registrations |

### Registrations
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/register` | User | Register for an event |
| `GET` | `/api/my-registrations` | User | Get own registrations |
| `GET` | `/api/admin/events/:id/registrations` | Admin | Get event participants |
| `GET` | `/api/admin/events/:id/csv` | Admin | Export participants as CSV |
| `DELETE` | `/api/admin/registrations/:id` | Admin | Remove a registration |

---

## 🎨 Design Highlights

- **Glassmorphism** dark UI with `backdrop-filter: blur()`
- **Gradient text** headings using CSS linear-gradient + `-webkit-background-clip`
- **Smooth hover transitions** on all cards and buttons
- **Responsive grid layouts** (3-col → 2-col → 1-col)
- **Toast notifications** replacing browser `alert()` popups
- **Modal overlays** for QR ticket display
- **Tabbed admin interface** for clean navigation
- **Progress-aware** stat cards with gradient values
- **Custom scrollbar** styling

---

## 🧪 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@admin.com` | `admin123` |
| User | Register on `/register` | — |

---

## 📦 Environment

No `.env` file needed — the backend connects to MongoDB at `mongodb://127.0.0.1:27017/event_portal` by default.

---

## 🏗️ Built For

> **HSR Round 2 Assignment** — Smart Event Registration Portal  
> Domain: **Website Development**  
> Deadline: 31 May 2026

---

## 👤 Author

**Bandla Sangeeth**  
Full Stack Developer | MERN Stack Enthusiast
