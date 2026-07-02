# Blood Donation & Emergency Finder

A full-stack MERN application that connects blood donors, patients, hospitals, and blood banks during emergencies with AI-powered donor matching and real-time notifications.

## Features

- **5 User Roles**: Donor, Patient, Hospital, Blood Bank, Admin
- **JWT Authentication** with role-based access, email verification, forgot/reset password
- **Blood Search** with geolocation, Haversine distance, filters
- **Emergency Requests** with urgency levels and SOS button
- **Real-Time Notifications** via Socket.io + email
- **AI Donor Ranking** (distance, availability, donation gap, frequency)
- **Blood Bank Inventory** management
- **Admin Dashboard** with analytics charts and PDF reports
- **Dark Mode**, **PWA**, **Multi-language** (EN/HI), **QR Donor ID**, **Donation Certificates**

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Redux Toolkit, Tailwind CSS, Axios, Socket.io, Recharts, Leaflet |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Nodemailer |
| Real-time | Socket.io |

## Project Structure

```
blood_donation/
├── client/          # React frontend (Vite)
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── store/
│       ├── services/
│       └── utils/
└── server/          # Express API
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── services/
    ├── sockets/
    └── utils/
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone & Install

```bash
cd blood_donation

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Configuration

**Server** — copy `server/.env.example` to `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/blood_donation
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

**Client** — copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Seed Database (Optional)

```bash
cd server
npm run seed
```

### 4. Run Development Servers

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@bloodfinder.com | admin123 |
| Donor | donor@bloodfinder.com | donor123 |
| Patient | patient@bloodfinder.com | patient123 |
| Hospital | hospital@bloodfinder.com | hospital123 |
| Blood Bank | bloodbank@bloodfinder.com | bank123 |

## API Endpoints

| Module | Endpoints |
|--------|-----------|
| Auth | `POST /api/auth/register`, `/login`, `/forgot-password`, `/reset-password/:token`, `GET /profile` |
| Donors | `GET/POST /api/donors`, `PUT /availability`, `GET /nearby` |
| Search | `GET /api/search?bloodGroup=O+&city=Hyderabad` |
| Requests | `CRUD /api/requests`, `PUT /:id/accept` |
| Donations | `CRUD /api/donations`, `GET /:id/certificate` |
| Blood Bank | `GET/PUT /api/bloodbank`, `PUT /stock` |
| Notifications | `GET /api/notifications`, `PUT /read` |
| AI | `GET /api/ai/recommend-donors`, `/predict-demand` |
| Admin | `GET /api/admin/dashboard`, `/analytics`, `/users`, `/export-report` |
| Chat | `POST/GET /api/chat` |

## Production Build

```bash
cd client && npm run build
cd ../server && npm start
```

Serve the `client/dist` folder via nginx or configure Express static serving.

## License

MIT — Built for educational and portfolio purposes.
