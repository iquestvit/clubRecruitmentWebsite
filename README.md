# Innovators Quest - Recruitment Portal

A full-stack (MERN) recruitment website for the Innovators Quest college club.
Students register, apply to a domain, take a task-based test, and track their
result. Admins manage students, post tasks per domain, review submissions,
publish results, and export everything to Excel.

Built with **MongoDB · Express · React (Vite) · Node.js**, JWT auth in an
HTTP-only cookie, bcrypt-hashed passwords, rate limiting, and NoSQL-injection
sanitisation.

---

## What's inside

**Public**

- Welcome page with the Innovators Quest logo and four routes: Register,
  Student login, Admin, and How it works.
- Registration: VIT email (username), full name, personal email, phone,
  WhatsApp, Instagram, year, semester, branch, interests (multi-select),
  current CGPA (or Sem-1 GPA for first-years), password, and **two security
  questions** - with a **preview step** before submitting.
- Login with **forgot-password via the two security questions** (no email needed).

**Student dashboard** (name + VIT email shown at the top; left sidebar)

- **Notices** - announcements from the team.
- **Recruitment test** - the full flow: a short form (class 10 & 12 marks,
  skills, project links, and the domain you want to be core for), then pick up
  to **two domains** to attempt, then submit each task via a GitHub / public
  Drive link plus a "how to run it + description" note.
- **Result** - your outcome once published.
- **Message board** - read announcements and ask doubts.
- **Profile** - everything you registered with.

**Admin dashboard**

- **Overview** - counts at a glance.
- **Students** - add, edit credentials (email / password / details), delete, search.
- **Tasks & questions** - create/publish tasks per domain.
- **Submissions** - grouped by domain, score & give feedback, **export to .xlsx**
  (two sheets: candidates with full details, and submissions sorted by domain).
- **Results** - set and publish each candidate's outcome.
- **Notifications** - post notices to all students.
- **Message board** - post announcements and answer student doubts.

Domains: Technical · Management · Design · Research · Electrical & Electronics · Outreach.

---

## Run it locally

You need **Node.js 18+** and **MongoDB** (a local install, or a free
[MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

### 1. Backend

```bash
cd server
cp .env.example .env        # then edit .env (see below)
npm install
npm run seed:admin          # creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev                 # API on http://localhost:5000
```

Edit `.env`:

- `MONGO_URI` - your MongoDB connection string.
- `JWT_SECRET` - a long random string.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` - the admin login (min 8 chars). Log in at `/admin/login`.

### 2. Frontend

```bash
cd client
npm install
npm run dev                 # app on http://localhost:5173
```

In development, Vite proxies `/api` to the backend automatically - nothing else to configure.

Open **http://localhost:5173**, register a student, and log in as admin at **/admin/login**.

---

## Deploy (free-tier friendly)

- **Database:** MongoDB Atlas (free M0 cluster). Copy its connection string into `MONGO_URI`.
- **Backend:** Render / Railway / Fly.io as a Node web service.
  - Start command: `npm start` (in `/server`).
  - Set all `.env` variables in the host's dashboard.
  - Set `CLIENT_URL` to your deployed frontend URL (needed for CORS + the auth cookie).
- **Frontend:** Vercel / Netlify (static build).
  - Build command: `npm run build`, output dir: `dist` (in `/client`).
  - Set `VITE_API_URL` to your deployed backend origin (e.g. `https://iquest-api.onrender.com`).

> Cross-site cookies: in production the auth cookie must be `Secure` and
> `SameSite=None`. Serving the API and client on the **same domain** (e.g. API at
> `/api` behind the same host) avoids third-party-cookie issues entirely and is
> the smoothest setup.

---

## Notes

- Passwords and security-question answers are hashed with bcrypt; the JWT lives
  in an HTTP-only cookie, so it isn't readable by JavaScript.
- Submission links are validated server-side to be GitHub or public Google Drive URLs.
- The role is always assigned server-side - a user can never register themselves as admin.
- This build was verified by a full production build of the client and a boot +
  route smoke-test of the API. Run it against your own MongoDB once to exercise
  the end-to-end data flow before opening recruitment.
