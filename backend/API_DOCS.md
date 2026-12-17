# CivicConnect / CivicFix REST API Documentation

**Base URL (Local):** `http://localhost:5000/api`  
**Authentication:** Bearer JWT Token in header: `Authorization: Bearer <token>`

---

## 1. Health Check

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Verify that the API server is running. |

---

## 2. Authentication & User Profile (`/api/auth`)

| Method | Endpoint | Auth | Purpose | Required Data |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new **Citizen** account (Admin/Authority blocked). | JSON: `{ name, email, password }` |
| `POST` | `/auth/login` | Public | Log in and receive a JWT token. | JSON: `{ email, password, role? }` |
| `POST` | `/auth/logout` | Protected (Any logged-in user) | Log out current session. | None |
| `GET` | `/auth/me` | Protected (Any logged-in user) | Get logged-in user's profile. | None |
| `PATCH` | `/auth/me` | Protected (Any logged-in user) | Update logged-in user's name, phone, or address. | JSON: `{ name?, phone?, address? }` |

---

## 3. Admin User Management (`/api/users`)

| Method | Endpoint | Auth | Purpose | Required Data |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/users` | Admin only | List all users (optional `?role=Citizen\|Admin\|Authority`). | None |
| `POST` | `/users/staff` | Admin only | Create an `Admin` or `Authority` account safely. | JSON: `{ name, email, password, role, department? }` |
| `PATCH` | `/users/:id/status` | Admin only | Activate or deactivate a user account. | JSON: `{ isActive: boolean }` |

---

## 4. Complaints (`/api/complaints`)

| Method | Endpoint | Auth | Purpose | Required Data |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/complaints/stats/public` | Public | Get total, pending, resolved complaints and citizen count. | None |
| `GET` | `/complaints` | Public | List all complaints (supports `?search=`, `?category=`, `?status=`, `?priority=`). | None |
| `GET` | `/complaints/:id` | Public | Get full details of one complaint. | URL param `:id` |
| `GET` | `/complaints/my/list` | Citizen only | Get complaints submitted by the logged-in Citizen. | None |
| `GET` | `/complaints/department/list` | Authority only | Get complaints assigned to the logged-in Authority's department. | None |
| `GET` | `/complaints/stats/admin` | Admin only | Get full complaint and user statistics for Admin dashboard. | None |
| `POST` | `/complaints` | Protected (Logged-in user) | Submit a new complaint with up to 5 images (JPG/JPEG/PNG/WEBP, max 10 MB each). | `multipart/form-data`: `title`, `category`, `location`, `description`, `priority?`, `latitude`, `longitude`, `images` (files) |
| `PATCH` | `/complaints/:id/admin` | Admin only | Update priority, assign department, approve, or reject a complaint. | JSON: `{ priority?, assignedAuthority?, status? }` |
| `PATCH` | `/complaints/:id/authority` | Authority only | Update progress (`Assigned`/`In Progress`/`Resolved`), `investigationNotes`, or upload `beforeImage`/`afterImage`. | `multipart/form-data` or JSON: `status?`, `investigationNotes?`, `imageType?` (`beforeImage` \| `afterImage`), `image?` (file) |
| `DELETE` | `/complaints/:id` | Citizen (own `Pending`) or Admin | Delete a complaint and remove all its images from Cloudinary. | URL param `:id` |