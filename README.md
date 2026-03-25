# Military Asset Management System (MAMS)

A full-stack React + Node.js application for managing military assets across multiple bases with role-based access control.

---

## Tech Stack

- **Frontend**: React 18, React Router v6, Recharts, Axios
- **Backend**: Node.js, Express, Mongoose
- **Database**: MongoDB
- **Auth**: JWT (jsonwebtoken) + bcryptjs

---

## Roles & Permissions

| Feature | Admin | Commander | Logistics |
|---|---|---|---|
| Dashboard | ✅ All bases | ✅ Own base | ✅ Own base |
| View Assets | ✅ All bases | ✅ Own base | ✅ Own base |
| Create/Edit Assets | ✅ | ✗ | ✅ |
| Delete Assets | ✅ | ✗ | ✗ |
| Request Transfer | ✅ | ✅ | ✅ |
| Approve/Reject Transfer | ✅ | ✅ | ✗ |
| Assignments | ✅ | View only | ✅ Full |
| Purchases | ✅ | ✗ | ✅ |
| Audit Log | ✅ | ✅ Own base | ✗ |
| User Management | ✅ | ✗ | ✗ |

---

## Project Structure

```
military-asset-mgmt/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Base.js
│   │   ├── Asset.js
│   │   ├── Transfer.js
│   │   ├── Assignment.js
│   │   ├── Purchase.js
│   │   └── AuditLog.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── bases.js
│   │   ├── assets.js
│   │   ├── transfers.js
│   │   ├── assignments.js
│   │   ├── purchases.js
│   │   └── audit.js
│   ├── middleware/
│   │   ├── auth.js         (JWT protect + authorize)
│   │   └── auditLogger.js  (action logging helper)
│   ├── server.js
│   ├── seed.js
│   └── .env.example
└── frontend/
    └── src/
        ├── pages/
        │   ├── LoginPage.js
        │   ├── Dashboard.js
        │   ├── AssetsPage.js
        │   ├── TransfersPage.js
        │   ├── AssignmentsPage.js
        │   ├── PurchasesPage.js
        │   └── AuditPage.js
        ├── components/
        │   └── Layout.js
        ├── context/
        │   └── AuthContext.js
        ├── api.js
        ├── App.js
        └── index.css
```

---

## Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB running locally (default: `mongodb://localhost:27017`)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # edit JWT_SECRET if needed
node seed.js             # seeds demo data (3 bases, 5 users, 13 assets)
npm run dev              # runs on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm start                # runs on http://localhost:3000
```

The frontend proxies `/api` requests to `localhost:5000` automatically (configured in `package.json`).

---

## Demo Credentials (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | admin@military.gov | admin123 |
| Commander (Alpha) | commander@military.gov | cmd123 |
| Logistics (Alpha) | logistics@military.gov | log123 |
| Commander (Bravo) | commander2@military.gov | cmd123 |
| Logistics (Bravo) | logistics2@military.gov | log123 |

---

## API Endpoints

### Auth
- `POST /api/auth/login` — Login
- `GET  /api/auth/me` — Current user
- `POST /api/auth/register` — Create user (admin only)
- `GET  /api/auth/users` — List users (admin only)

### Bases
- `GET  /api/bases` — List all bases
- `POST /api/bases` — Create base (admin only)
- `PUT  /api/bases/:id` — Update base (admin only)

### Assets
- `GET  /api/assets` — List assets (filter: type, base, status)
- `GET  /api/assets/summary` — Dashboard stats
- `POST /api/assets` — Create asset (admin, logistics)
- `PUT  /api/assets/:id` — Update asset (admin, logistics)
- `DELETE /api/assets/:id` — Delete asset (admin only)

### Transfers
- `GET  /api/transfers` — List transfers (filter: status)
- `POST /api/transfers` — Request transfer
- `PUT  /api/transfers/:id/approve` — Approve (admin, commander)
- `PUT  /api/transfers/:id/reject` — Reject (admin, commander)

### Assignments
- `GET  /api/assignments` — List assignments (filter: status, asset)
- `POST /api/assignments` — Create assignment (admin, logistics)
- `PUT  /api/assignments/:id/return` — Mark returned
- `PUT  /api/assignments/:id/expend` — Record expenditure

### Purchases
- `GET  /api/purchases` — List purchases
- `POST /api/purchases` — Record purchase (admin, logistics)

### Audit
- `GET  /api/audit` — Paginated audit log (admin, commander)
