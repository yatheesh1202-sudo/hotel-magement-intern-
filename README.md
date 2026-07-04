# Grand Plaza Hotel Management System

A production-ready, highly polished **Full-Stack Hotel Management System** built with React, Node.js, and Express. Designed with a clean, responsive **Swiss Slate Theme** and role-based access controllers (Admin, Receptionist, and Customers).

This system features live statistics, check-in/out automation, walk-in reservations, billing, and comprehensive printable invoices.

---

## 🛠️ Tech Stack & Architecture

* **Frontend**: React 19, React Router, Tailwind CSS, Lucide Icons, Framer Motion
* **Backend**: Node.js, Express.js
* **Persistence**: Local Secure JSON Ledger with Repository Pattern and Auto-Seeding (Simulates MongoDB/Mongoose ORM beautifully)
* **Authentication**: JSON Web Tokens (JWT) & bcrypt.js Password Encryption

### System Architecture Flow

```
                      +-----------------------------+
                      |      Vite React Client      |
                      |  (HashRouter, Swiss Slate)  |
                      +--------------+--------------+
                                     |
                                     | HTTP Requests (Axios + JWT)
                                     v
                      +--------------+--------------+
                      |     Express.js REST APIs    |
                      |    (Port 3000, CJS Bundle)  |
                      +--------------+--------------+
                                     |
                                     | Local File System I/O
                                     v
                      +--------------+--------------+
                      |    Secure JSON database     |
                      |      (src/db/jsonStore)     |
                      +-----------------------------+
```

---

## 📁 Project Folder Structure

```
├── data/                    # Database file persistence directory
│   ├── users.json           # User profiles & credential hashes
│   ├── rooms.json           # Room descriptions, pricing, & states
│   ├── bookings.json        # Booking dates & status trackers
│   └── payments.json        # Payment receipts & methods
├── src/
│   ├── components/
│   │   ├── Layout.tsx       # Standard header, footer, & role indicators
│   │   └── InvoiceModal.tsx # Itemized printable receipts
│   ├── context/
│   │   └── AuthContext.tsx  # JWT login/register states
│   ├── pages/
│   │   ├── Home.tsx         # Highlights & query bookings
│   │   ├── About.tsx        # Hotel history & inquiries
│   │   ├── Login.tsx        # Sign-in with Demo Preset buttons
│   │   ├── Register.tsx     # Customer registrations
│   │   ├── Profile.tsx      # Account credentials setup
│   │   ├── RoomListing.tsx  # Double/Single suite search filters
│   │   ├── RoomDetails.tsx  # In-depth item details & amenities
│   │   ├── BookingPage.tsx  # Walk-In & Guest checkout calendars
│   │   ├── BookingHistory.tsx# Live bills & cancellation triggers
│   │   ├── Payments.tsx     # Mock credit card checking
│   │   ├── CustomerDashboard.tsx # Upcoming stay stats & support
│   │   ├── ReceptionDashboard.tsx# Arrivals checklist, Check-in/out
│   │   └── AdminDashboard.tsx# Staff management & revenue metrics
│   ├── App.tsx              # Router paths configurations
│   ├── index.css            # Typography & tailwind classes
│   └── main.tsx             # Entry hook
├── server.ts                # Express backend REST controllers
├── package.json             # Dev scripts & production builds
└── README.md                # System documentation
```

---

## 🔑 Demo Quick-Login Accounts

For testing, use the **Quick Login Presets** panel on the Login screen, or enter the credentials manually:

* **Administrator**: `admin@hotel.com` / `admin123`
* **Receptionist Staff**: `staff@hotel.com` / `staff123`
* **Customer Guest**: `customer@hotel.com` / `customer123`

---

## 🔌 API Endpoint Reference

### 🔐 Authentication
* `POST /api/auth/register` - Create customer profiles
* `POST /api/auth/login` - Verify password hashes & generate JWT tokens
* `GET /api/auth/profile` - Retrieve current profile metadata (Protected)
* `PUT /api/auth/profile` - Update profile particulars or passwords (Protected)

### 🛏️ Room Management
* `GET /api/rooms` - Filter suites by dates, types, & price limits
* `GET /api/rooms/:id` - Fetch single room description
* `POST /api/rooms` - Create a room (Admin Only)
* `PUT /api/rooms/:id` - Update room parameters & occupancy statuses (Admin/Staff)
* `DELETE /api/rooms/:id` - Delete a room (Admin Only)

### 📅 Bookings
* `POST /api/bookings` - Create reservations. Automatically handles Walk-Ins for staff
* `GET /api/bookings` - List reservations (Customer: theirs only; Admin/Staff: all)
* `GET /api/bookings/:id` - Fetch specific reservation invoice metadata
* `PUT /api/bookings/:id` - Perform guest Check-In / Check-Out or cancel (Protected)

### 📊 Admin Operations
* `GET /api/admin/dashboard` - Retrieve occupancy counts, recent logs, & monthly charts
* `GET /api/admin/users` - List registered user accounts (Admin Only)
* `DELETE /api/admin/users/:id` - Delete accounts (Admin Only)
* `GET /api/admin/staff` - View salaries, shifts, and roles (Admin Only)
* `POST /api/admin/staff` - Add staff and register login accounts (Admin Only)
* `PUT /api/admin/staff/:id` - Update salary figures and work shifts (Admin Only)
* `DELETE /api/admin/staff/:id` - Remove staff accounts (Admin Only)

---

## 📦 Local Development & Launching

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Boot Development Environment**:
   ```bash
   npm run dev
   ```
   Both the Express APIs and Vite React frontend are mounted on the same port: `http://localhost:3000`.

3. **Production Compilation**:
   ```bash
   npm run build
   ```

4. **Production Start**:
   ```bash
   npm start
   ```

---

## 🚀 Cloud Deployment Manual

### 1. Frontend Placement (Vercel)
* Simply link your GitHub repository to Vercel.
* Select **Vite** as the framework template.
* Set Output Directory to `dist`.
* Hit deploy.

### 2. Backend Deployment (Render)
* Select **Web Service** on Render.
* Hook to your GitHub repository.
* Build command: `npm install && npm run build`
* Start command: `npm start`
* Add your environment variable parameters (`JWT_SECRET` etc.) under settings.

### 3. Database Migration (MongoDB Atlas)
This project is configured with a durable local database for out-of-the-box operation. To migrate to MongoDB Atlas:
1. Replace `src/db/jsonStore.ts` imports with standard Mongoose schemas:
   ```ts
   import mongoose from 'mongoose';
   // Define Mongoose Models (User, Room, Booking, Payment, Staff)
   ```
2. Connect using:
   ```ts
   mongoose.connect(process.env.MONGODB_URI);
   ```
