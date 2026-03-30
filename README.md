# C30 — Food Coupon Tracker

**Live Demo:** [https://c30.vercel.app](https://c30.vercel.app)

A full-stack MERN application for tracking food coupons.

## Tech Stack

- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs
- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios

## Quick Start

### Prerequisites

- Node.js (v18+)
- MongoDB running locally (default: `mongodb://localhost:27017`)

### 1. Clone & Configure

```bash
cd C30/backend
cp .env.example .env
# Edit .env if needed (change JWT_SECRET, MONGO_URI, DEFAULT_COUPONS)
```

### 2. Start Backend

```bash
cd backend
npm install
npm run dev
```

Server starts on `http://localhost:5000`

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

App opens at `http://localhost:3000`

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/c30` |
| `JWT_SECRET` | Secret key for JWT signing | (must be set) |
| `PORT` | Backend server port | `5000` |
| `DEFAULT_COUPONS` | Initial coupons per user | `30` |

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/coupons/dashboard` | Yes | Get coupon stats |
| POST | `/api/coupons/use-coupon` | Yes | Use a coupon |
| GET | `/api/coupons/history` | Yes | Get usage history |

## Folder Structure

```
C30/
├── backend/
│   ├── controllers/     # Route handlers
│   ├── middleware/       # JWT auth
│   ├── models/           # Mongoose schemas
│   ├── routes/           # Express routes
│   ├── server.js         # Entry point
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/          # Axios instance
│   │   ├── components/   # Shared components
│   │   ├── context/      # Auth context
│   │   ├── pages/        # Page components
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── index.html
└── README.md
```
