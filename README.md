# CivicConnect (CivicFix) — Community Issue Reporting & Resolution Platform

CivicConnect is a full-stack web application that empowers citizens to report public infrastructure problems with exact map locations and photos, while enabling Admins and municipal Authorities to review, assign, track, and resolve issues transparently.

## Live Links

- **Live :** https://civicconnect-project.vercel.app/


---

## Tech Stack

- **Frontend:** React, Vite, React Router, Leaflet (`react-leaflet`), Lucide Icons, Tailwind CSS
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB Atlas
- **Image Storage:** Cloudinary (with frontend image compression)
- **Authentication & Security:** JWT (JSON Web Tokens), `bcryptjs`, Helmet, CORS, Express Rate Limit, Express Validator
- **Deployment:** Vercel (Frontend) + Railway (Backend) + MongoDB Atlas (Database)

---

## Key Features

- **Citizen:** Register/login, pinpoint problems on an interactive map, upload up to 5 compressed images (JPG/JPEG/PNG/WEBP), track complaint status, and delete pending reports.
- **Admin:** View system-wide statistics and map markers, set complaint priority, assign complaints to specific Authority departments, approve/reject, or delete complaints.
- **Authority:** View department-assigned complaints on a map, update work progress (`Assigned` → `In Progress` → `Resolved`), upload Before & After photographs, and save investigation notes.

---

## Project Structure

```text
civicconnect/
├── src/                  # React + Vite frontend
├── backend/              # Node.js + Express + Mongoose REST API
│   ├── API_DOCS.md       # Full API endpoint documentation
│   └── src/
│       ├── config/       # MongoDB & Cloudinary configuration
│       ├── controllers/  # Route handlers
│       ├── middleware/   # Auth, validation, upload, error handling
│       ├── models/       # User & Complaint Mongoose schemas
│       ├── routes/       # Express routes
│       ├── services/     # Cloudinary upload/cleanup service
│       └── utils/        # Response helpers & staff seed script
└── package.json
```

---

## Local Development Setup

### 1. Backend
```bash
cd backend
npm install
```
Create `backend/.env` based on `backend/.env.example`, then seed initial Admin/Authority accounts and start the server:
```bash
npm run seed
npm run dev
```

### 2. Frontend
In the root `civicconnect` folder:
```bash
npm install
```
Create `.env` based on `.env.example` (`VITE_API_URL=http://localhost:5000/api`), then start Vite:
```bash
npm run dev
```

---

## API Documentation

See [backend/API_DOCS.md](./backend/API_DOCS.md) for the complete list of endpoints, request payloads, and role permissions.