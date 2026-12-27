# 🌿 Xeuj: Smart Waste and Road Complaint System

Xeuj is a civic complaint platform for Assam. Citizens report road damage, waste, and drainage problems with a photo and a pinned location, then track each complaint through its stages. Administrators review reports on a dashboard with charts and a map, assign departments, update statuses, and close complaints.

---

## ✨ Features

**Citizens**
- Sign up and sign in with Clerk.
- Report an issue with a title, category, description, photo (up to 5 MB), and location.
- Pick the location on a map, search by place name, or use the current location.
- Track your complaints with search and filters, and view a progress timeline for each one.

**Administrators**
- Sign in with the same Clerk login. Accounts whose verified email is listed in `ADMIN_EMAILS` go straight to the admin dashboard.
- Dashboard with summary cards, status and category charts, and a complaint heatmap.
- Table of all complaints with inline status and department controls.
- Review page for each complaint, with a read-only map and timestamps.
- Delete complaints.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router |
| Animation | GSAP |
| Charts and maps | Recharts, Leaflet, OpenStreetMap, Nominatim |
| Icons | lucide-react |
| Authentication | Clerk (`@clerk/clerk-react`, `@clerk/backend`) |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Image storage | Cloudinary |

---

## 🏗️ Architecture

```
┌──────────────────────────┐        HTTPS / JSON         ┌──────────────────────────┐
│  React + Vite frontend   │ ──────────────────────────▶ │  Express API (port 5000) │
│  (port 5173)             │ ◀────────────────────────── │                          │
│                          │                             │  - Complaint routes      │
│  - Clerk sign-in/up      │                             │  - Admin session route   │
│  - Admin token (local)   │                             │  - Admin token middleware│
└──────────────────────────┘                             └────────────┬─────────────┘
                                                                      │
                                                 ┌────────────────────┼────────────────────┐
                                                 ▼                    ▼                    ▼
                                    ┌──────────────────┐  ┌────────────────────┐  ┌──────────────────┐
                                    │ Clerk (identity) │  │ MongoDB (Mongoose) │  │ Cloudinary       │
                                    │ verifies sessions│  │ complaint records  │  │ complaint photos │
                                    └──────────────────┘  └────────────────────┘  └──────────────────┘
```

**Citizen report flow**
1. The citizen signs in with Clerk on the frontend.
2. The report form sends the complaint fields and photo as multipart form data.
3. The backend uploads the photo to Cloudinary, saves the complaint to MongoDB, and returns the record.

**Admin access flow**
1. The admin signs in with Clerk on the same login page.
2. The frontend sends the Clerk session to `POST /api/admin/session`.
3. The backend verifies the session, checks that the primary email is verified and listed in `ADMIN_EMAILS`, and returns an admin token valid for 8 hours.
4. The frontend stores the token and sends it as `Authorization: Bearer <token>` on every admin request. The `requireAdmin` middleware checks it.

---

## 📁 Project Structure

```
xeuj/
├── backend/
│   ├── server.js                    # App entry point and route mounting
│   ├── controllers/
│   │   └── complaintController.js   # Complaint logic
│   ├── routes/
│   │   ├── complaintRoutes.js       # /api/complaints
│   │   └── adminAuthRoutes.js       # /api/admin/session
│   ├── middleware/
│   │   └── adminAuth.js             # Admin token creation and checks
│   └── models/
│       └── Complaint.js             # Mongoose schema
│
└── frontend/
    ├── public/images/               # Logos and background images
    └── src/
        ├── main.jsx                 # Clerk provider and bootstrap
        ├── index.css                # Tailwind import and global styles
        ├── routes/AppRouter.jsx     # Client-side routes
        ├── pages/                   # Full pages (Access, Report, Track, Admin, etc.)
        ├── sections/                # Home page sections
        ├── components/              # AdminRoute, LocationMap, Reveal, and others
        ├── services/
        │   └── complaintService.js  # API calls
        └── utils/
            └── adminAuth.js         # Admin token storage
```

---

## ⚙️ Setup

**Prerequisites:** Node.js 20+, MongoDB, a Clerk application, and a Cloudinary account.

```bash
git clone <repository-url> xeuj
cd backend && npm install
cd ../frontend && npm install
```

### Environment variables

**`backend/.env`**

```
PORT=5000
MONGO_URI=your-mongodb-connection-string
CLERK_SECRET_KEY=your-clerk-secret-key
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
ADMIN_EMAILS=admin@example.com
ADMIN_TOKEN_SECRET=long-random-string
```

Generate `ADMIN_TOKEN_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**`frontend/.env`**

```
VITE_CLERK_PUBLISHABLE_KEY=your-clerk-publishable-key
```

Keep both `.env` files out of version control. 🔒

---

## ▶️ Running

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Open `http://localhost:5173`. The API runs on `http://localhost:5000`.

---

## 🧭 Routes

| Path | Page | Access |
|---|---|---|
| `/` | Home | Public |
| `/login`, `/register`, `/access` | Sign in and sign up | Public |
| `/report` | Report an issue | Signed-in citizens |
| `/track` | Track complaints | Signed-in citizens |
| `/complaints/:id` | Complaint details | Signed-in citizens |
| `/admin/dashboard` | Admin dashboard | Admin only |
| `/admin/complaint/:id` | Admin review | Admin only |
| `/about`, `/contact` | Information pages | Public |

---

## 🔌 API

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/complaints` | Citizen | Create a complaint (multipart form with photo) |
| `GET` | `/complaints/recent` | Public | Latest reports for the home page |
| `GET` | `/complaints/user/:clerkId` | Citizen | A citizen's complaints |
| `GET` | `/complaints/:id` | Public | One complaint |
| `GET` | `/complaints` | Admin | All complaints |
| `GET` | `/complaints/analytics` | Admin | Dashboard data |
| `PATCH` | `/complaints/:id/status` | Admin | Update status |
| `PATCH` | `/complaints/:id/department` | Admin | Assign department |
| `DELETE` | `/complaints/:id` | Admin | Delete complaint |
| `POST` | `/admin/session` | Clerk session | Verify an admin account and issue an admin token |

Admin requests send `Authorization: Bearer <admin token>`.

---

## 🔐 Authentication

Citizens sign in with Clerk. When an account signs in, the frontend sends its Clerk session to `/api/admin/session`. The server verifies the session, checks that the primary email is verified and listed in `ADMIN_EMAILS`, and returns an admin token valid for 8 hours. Accounts not on the list receive a 403 and go to the citizen tracking page.

To add an admin, put the email in `ADMIN_EMAILS`, restart the backend, and make sure that account has a verified primary email.

---

## 📋 Complaint Lifecycle

`Pending` → `Under Review` → `Assigned` → `In Progress` → `Resolved`

Admins update the status from the dashboard or the review page. Citizens see the same stage in their timeline.

---

## 🚀 Roadmap

- Email or SMS notifications when a complaint status changes.
- Priority levels and target resolution dates.
- Duplicate detection for nearby reports.
- Proof-of-resolution photos before a complaint can be closed.
- Production deployment with CI/CD.