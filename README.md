# SB (SchoolBridge) — Government School Programme Coordination Platform

SB (SchoolBridge) is a full-stack MERN civic-tech platform initially focused on **Coimbatore, Tamil Nadu**. It connects:
1. **Government School Management** — publish educational programme requirements, discover college offerings, negotiate dates, track external permissions, record attendance, and confirm completion.
2. **Colleges & Student Clubs** — register clubs/societies, publish outreach offerings, submit proposals to school requests, coordinate volunteers, and submit completion reports.
3. **Government Education Authorities (Oversight)** — monitor participating schools/colleges, permission records, delayed collaborations, and audit logs without assuming automatic approval authority.
4. **Platform Administrators** — verify organisations, manage user roles, and configure platform categories.

> **Ecosystem Acknowledgement:** SB complements established national and state initiatives such as **Vidyanjali** and **Namma School Namma Ooru Palli** by providing structured day-to-day coordination, scheduling, and session tracking at the district level.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, React Hook Form, Zod, i18next (English & Tamil), Recharts, Lucide React
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT (HTTP-only cookies + Bearer), bcryptjs, Multer, Helmet, CORS, Rate Limiting, Swagger/OpenAPI
- **Testing:** Vitest, Supertest, React Testing Library, Playwright

---

## Demo Accounts (Fictional Coimbatore Data)

All demo accounts share the password: `Demo@Password123`

| Role | Email | Fictional Organisation |
| :--- | :--- | :--- |
| School Management | `school1@schoolbridge.demo` | Kovai Model Govt Higher Secondary School (Fictional Demo) |
| School Management | `school2@schoolbridge.demo` | RS Puram Govt High School (Fictional Demo) |
| College Management | `college1@schoolbridge.demo` | Bharathi Institute of Technology, Coimbatore (Fictional Demo) |
| College Management | `college2@schoolbridge.demo` | Nilgiri Arts & Science College (Fictional Demo) |
| Government Oversight | `oversight@schoolbridge.demo` | District Programme Monitoring Officer (Fictional Demo) |
| Platform Admin | `admin@schoolbridge.demo` | Platform Administrator (Fictional Demo) |

---

## Local Setup

1. **Backend:**
   ```bash
   cd backend
   cp .env.example .env
   # Set MONGO_URI and JWT_SECRET in .env
   npm install
   npm run seed
   npm run dev
   ```
2. **Frontend:**
   ```bash
   cd frontend
   cp .env.example .env
   # Set VITE_API_URL=http://localhost:5000/api/v1
   npm install
   npm run dev
   ```

---

## Deployment Instructions

### 1. MongoDB Atlas
- Ensure your cluster `sb_database` has a restricted database user.
- Under **Network Access**, allow access from your Render outbound IPs (or `0.0.0.0/0` for cloud PaaS).

### 2. Backend (Render)
- Connect the GitHub repository (`https://github.com/Balakumaran28/SB`).
- Render detects `render.yaml` (`rootDir: backend`, `healthCheckPath: /health`).
- Set environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`.

### 3. Frontend (Vercel)
- Import the GitHub repository in Vercel with **Root Directory** set to `frontend`.
- Set `VITE_API_URL` to `https://<your-render-backend>.onrender.com/api/v1`.
- `frontend/vercel.json` handles SPA routing rewrites.
