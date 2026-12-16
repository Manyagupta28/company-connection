# Company Connection — Deployment & Setup Guide

## 1. Local Setup

### Backend (`server/`)
1. Copy `server/.env.example` to `server/.env` and fill in:
   - `MONGO_URI`: Your MongoDB Atlas connection string (database name `company_connection` is selected automatically).
   - `GEMINI_API_KEY`: Your Google Gemini API key from Google AI Studio.
   - `JWT_SECRET` & `JWT_REFRESH_SECRET`: Long random strings.
   - `CLIENT_URL`: `http://localhost:5173` (or your production frontend URL).
   - Optional `SMTP_*` credentials for live email delivery (falls back to console logs in dev).
2. Seed sample data:
   ```bash
   cd server
   npm run seed
   ```
   Demo credentials seeded (password `Password@123`):
   - Admin: `admin@companyconnection.dev`
   - Mentor: `mentor@companyconnection.dev`
   - Recruiter: `recruiter@companyconnection.dev`
   - Student: `student@companyconnection.dev`
3. Start API:
   ```bash
   npm run dev
   ```

### Frontend (`client/`)
1. Copy `client/.env.example` to `client/.env` and set `VITE_API_URL=http://localhost:5000/api`.
2. Start dev server:
   ```bash
   cd client
   npm run dev
   ```

## 2. Production Deployment (Render / Vercel + MongoDB Atlas)
1. **MongoDB Atlas:** Create cluster, whitelist deployment IPs, copy SRV URI.
2. **Backend (Render Web Service):**
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Set all environment variables from `server/.env.example` (`NODE_ENV=production`, `CLIENT_URL=https://your-frontend.vercel.app`).
3. **Frontend (Vercel or Render Static Site):**
   - Root Directory: `client`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Environment Variable: `VITE_API_URL=https://your-backend.onrender.com/api`
4. **Security Checklist:**
   - Never expose `GEMINI_API_KEY` in `client/`.
   - Confirm `NODE_ENV=production` so secure cookies and production CORS are active.

