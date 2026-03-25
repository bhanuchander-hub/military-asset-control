# Military Asset Management System

Welcome! This is a web application built to help military installations manage their assets across multiple bases. Think of it as a central hub where admins, commanders, and logistics personnel can track equipment, request transfers, assign items to personnel, and keep a complete audit trail of everything that happens.

## What You'll Need

- **Node.js** (version 18 or newer)
- **MongoDB** running on your machine (by default it looks for `mongodb://localhost:27017`)

## What's Inside

We built this with popular, reliable tech:
- **React 18** for a fast, responsive frontend
- **Node.js & Express** powering the backend
- **MongoDB** for data storage
- **JWT tokens** for secure authentication with password hashing

## Who Can Do What?

The system has three main user roles, each with different abilities:

| Feature | Admin | Commander | Logistics |
|---|---|---|---|
| Dashboard | ✅ See all bases | ✅ See own base | ✅ See own base |
| View Assets | ✅ All bases | ✅ Own base only | ✅ Own base only |
| Create/Edit Assets | ✅ | ✗ | ✅ |
| Delete Assets | ✅ | ✗ | ✗ |
| Request Transfers | ✅ | ✅ | ✅ |
| Approve/Reject Transfers | ✅ | ✅ | ✗ |
| Manage Assignments | ✅ | View only | ✅ Full access |
| Record Purchases | ✅ | ✗ | ✅ |
| View Audit History | ✅ | ✅ Own base | ✗ |
| Manage Users | ✅ | ✗ | ✗ |

## Folder Layout

```
military-asset-mgmt/
├── backend/                    # The server/API
│   ├── models/                 # Database schemas
│   ├── routes/                 # API endpoints
│   ├── middleware/             # JWT auth & logging
│   ├── server.js               # Main server file
│   ├── seed.js                 # Demo data generator
│   └── package.json
│
└── client/                     # The web interface
    └── src/
        ├── pages/              # Login, Dashboard, Assets, etc.
        ├── components/         # Reusable UI components
        ├── context/            # User auth state
        ├── api.js              # Calls to backend
        └── package.json
```

## Getting Started

### First Time Setup

**Step 1: Backend**
```bash
cd backend
npm install
cp .env.example .env           # Use default settings or customize
node seed.js                   # Loads demo bases, users, and assets
npm run dev                    # Starts server at http://localhost:5000
```

**Step 2: Frontend**
```bash
cd client
npm install
npm start                      # Opens http://localhost:3000 in your browser
```

Done! The frontend automatically talks to your backend server.

## Test Drive with Demo Accounts

After seeding the database, use these credentials to log in:

| Role | Email | Password |
|---|---|---|
| Admin | admin@military.gov | admin123 |
| Commander (Base Alpha) | commander@military.gov | cmd123 |
| Logistics (Base Alpha) | logistics@military.gov | log123 |
| Commander (Base Bravo) | commander2@military.gov | cmd123 |
| Logistics (Base Bravo) | logistics2@military.gov | log123 |

Just click the demo buttons on the login page for instant access!

## API Overview

### Authentication
- `POST /api/auth/login` — User login
- `GET  /api/auth/me` — Get your profile
- `POST /api/auth/register` — Create new account (admin only)
- `GET  /api/auth/users` — List all users (admin only)

### Bases
- `GET  /api/bases` — Get all military bases
- `POST /api/bases` — Add a new base (admin only)
- `PUT  /api/bases/:id` — Update base info (admin only)

### Assets
- `GET  /api/assets` — View assets with filters
- `GET  /api/assets/summary` — Quick stats for dashboard
- `POST /api/assets` — Register new asset
- `PUT  /api/assets/:id` — Update asset details
- `DELETE /api/assets/:id` — Remove asset (admin only)

### Asset Transfers
- `GET  /api/transfers` — See all transfer requests
- `POST /api/transfers` — Request to move an asset
- `PUT  /api/transfers/:id/approve` — Approve a request
- `PUT  /api/transfers/:id/reject` — Deny a request

### Personnel Assignments
- `GET  /api/assignments` — View who has what
- `POST /api/assignments` — Assign asset to personnel
- `PUT  /api/assignments/:id/return` — Confirm return of asset
- `PUT  /api/assignments/:id/expend` — Record asset as used up

### Purchases
- `GET  /api/purchases` — Purchase history
- `POST /api/purchases` — Log a new purchase

### Audit Trail
- `GET  /api/audit` — Complete activity log (searchable, paginated)
