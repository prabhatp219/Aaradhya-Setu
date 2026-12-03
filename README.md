# Aaradhya Setu — Puja Booking Admin Dashboard (MERN Stack)

Full-stack Puja Booking Admin Dashboard built for **Aaradhya Setu** ([aaradhyasetu.com](https://www.aaradhyasetu.com/)) using the **MERN stack** (MongoDB + Express.js + React + Node.js) with Tailwind CSS.

---

## Features

- **Searchable Puja Bookings Table**: Displays `Booking ID`, `Devotee`, `Puja & Temple`, `Date & Muhurat`, `Amount (₹)`, and `Status` with live debounced search across IDs, devotee names, phone numbers, gotra, cities, pujas, and temples.
- **Filters & Sorting**:
  - Status tabs & KPI cards (`All`, `Pending`, `Confirmed`, `In Progress`, `Completed`) with live counts
  - Seva Type filter (`Online Puja`, `VIP Puja`, `Chadhava Seva`, `Havan & Anushthan`)
  - Date range filter (`From` – `To`)
  - Column header & dropdown sorting (`Date`, `Amount`, `Devotee Name`, `Booking ID`, `Status`)
- **Booking Details View**: Slide-over drawer with full Devotee & Sankalp details (Gotra, Family Members, Prayer Notes), Temple & Muhurat info, Payment & Prasad delivery details, Pandit assignment, Video proof / Prasad tracking controls, and chronological Status History timeline.
- **Status Management**: Update booking status (`Pending` → `Confirmed` → `In Progress` → `Completed`) both inline in the table and inside the details drawer, persisted to the database with audit logs.
- **Responsive Design**: Desktop data table + mobile-friendly card layout + collapsible navigation drawer.
- **Database Persistence**: Built with pure **Mongoose** (`backend/models/Booking.js`) connected directly to your live **MongoDB Atlas** cluster via `MONGO_URI`.

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express.js, Mongoose
- **Database**: MongoDB Atlas (`MONGO_URI`)

---

## Getting Started

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure MongoDB Atlas
Edit `backend/.env` and paste your live MongoDB Atlas connection string:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/aaradhya_setu?retryWrites=true&w=majority
CLIENT_ORIGIN=http://localhost:5173
```
*(In MongoDB Atlas -> Network Access, allow your current IP or `0.0.0.0/0` for development.)*

### 3. Run in Development (Backend + Frontend concurrently)
```bash
npm run dev
```
- Frontend UI: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

---

## Backend REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health & active database mode |
| `GET` | `/api/bookings/stats` | Aggregated counts by status & revenue totals |
| `GET` | `/api/bookings` | Search, filter (`status`, `serviceType`, `dateFrom`, `dateTo`), sort (`sortBy`, `sortOrder`), and paginate |
| `GET` | `/api/bookings/:id` | Fetch single booking by `_id` or `bookingId` |
| `POST` | `/api/bookings` | Create a new puja booking |
| `PATCH` | `/api/bookings/:id/status` | Update status (`Pending`, `Confirmed`, `In Progress`, `Completed`), pandit, prasad/video status & audit note |
| `DELETE` | `/api/bookings/:id` | Delete a booking |
