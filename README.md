# Scalable REST API + React Frontend

## Features
- **Backend**: Node.js, Express, Prisma ORM, Neon PostgreSQL
- **Frontend**: React (Vite), React Router, Axios, Custom Dark Mode Glassmorphism UI
- **Auth**: JWT Authentication (Access + Refresh tokens), bcrypt hashing
- **Security**: Role-Based Access Control (RBAC), Helmet, rate-limiting, CORS, Zod Validation
- **Docs**: Swagger UI integration

---

## Prerequisites
- Node.js (v18+)
- Postgres Database (Neon DB recommended)
- `npx` installed globally

---

## 🚀 Quick Setup Guide

### 1. Database Configuration (Neon)
1. Go to [Neon.tech](https://neon.tech/) and create a free PostgreSQL database.
2. Copy the Connection String.
3. Open `backend/.env` and replace the placeholder `DATABASE_URL` with your connection string.
   *(Make sure `?sslmode=require` is at the end of the URL)*

### 2. Backend Setup
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```
*The backend API will run on `http://localhost:5000`.*
*Swagger UI Docs available at `http://localhost:5000/api-docs`.*

### 3. Frontend Setup (New Terminal)
```bash
cd frontend
npm install
npm run dev
```
### 4. Docker Setup (Optional)
If you have Docker and Docker Compose installed:
```bash
docker-compose up --build
```
*Wait for both services to build. Backend will be on port 5000, Frontend on port 5173.*

---

## 🔐 Role-Based Access Control (RBAC)

The system supports two roles: `USER` and `ADMIN`.

### How to test the ADMIN role:
1.  **Via Registration**: When registering a new account via the API (or Postman), you can optionally pass `"role": "ADMIN"` in the request body.
2.  **Via Database**: Alternatively, you can register normally as a `USER`, then go to your **Neon DB Console**, open the `users` table, and manually change the `role` value from `USER` to `ADMIN` for your user record.

### Admin vs User Privileges:
-   **USER**:
    -   Can only see, create, edit, and delete their **own** tasks.
    -   Dashboard shows "Your Tasks".
-   **ADMIN**:
    -   Can see **all tasks** created by every user in the system.
    -   Can edit or delete **any** task.
    -   Can access the `/api/v1/users` endpoint to list all users.
    -   Has a special "ADMIN" badge in the frontend navbar.

---

## 🎨 Frontend
The frontend features a custom-built, modern glassmorphic design system using pure CSS. It implements:
- Full authentication flow (Register / Login / Logout)
- Protected route guards based on JWT status
- Dynamic Dashboard (Admin view vs User view)
- CRUD modals and inline status badges

---

## 📚 API Documentation (Swagger)
All APIs are fully documented using OpenAPI/Swagger.
With the backend running, visit: **[http://localhost:5000/api-docs](http://localhost:5000/api-docs)**

---

## 📈 Scalability Note & System Design
In a production setting handling millions of requests, this architecture can be scaled as follows:

1. **Microservices Migration**: The modular monolithic structure (`routes -> controller -> services`) allows for an easy extraction of domains (Auth service, Task service) into containerized microservices managed via Kubernetes.
2. **Load Balancing**: Deploy multiple Node.js express instances behind an NGINX reverse proxy or AWS ALB to distribute incoming HTTP traffic evenly.
3. **Caching Strategy**: 
   - Integrate **Redis** (as left optional in the `.env`).
   - Cache user sessions/tokens validation to minimize DB hits on the Auth middleware.
   - Cache frequent queries like "Admin getting all tasks" with cache invalidation hooking into the create/update triggers.
4. **Database Scaling**: Neon DB natively provides autoscaling serverless compute and read replicas to separate write-heavy and read-heavy workloads.
