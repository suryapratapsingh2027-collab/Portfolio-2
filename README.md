# Surya Pratap Singh Solanki — Portfolio + Admin Panel

A full-stack developer portfolio (React + Vite + Tailwind + Framer Motion) with a secure admin dashboard (Express + MongoDB + JWT). Every piece of content on the public site comes from the database and can be changed from `/admin` without touching code.

The public site follows the layout, typography (Poppins), violet palette, pill-tab filters, round skill bubbles, timeline, floating social rail and animations of the reference design. All code, the hero background and the illustrations are original or yours. None of the reference author's content or images are used.

| Public site | Admin |
| --- | --- |
| ![Home](docs/screenshots/home-desktop.webp) | ![Dashboard](docs/screenshots/admin-dashboard.webp) |
| ![Dark](docs/screenshots/home-dark.webp) | ![Projects](docs/screenshots/admin-projects.webp) |

---

## Features

**Public portfolio** (`/`)
- Sticky blurred navbar with active-section indicator, smooth scrolling, light/dark toggle and a slide-in mobile menu
- Hero: waving greeting, typewriter titles, intro, *View Projects / Download Resume / Contact Me*, avatar with floating tech bubbles
- About (tilted photo card with grayscale-to-colour hover), Tech Stack (category tabs), Projects (category filter, hover overlay, details modal, featured badge, "View All")
- Experience / Education tabbed timeline (the Experience tab hides itself while you have no work entries)
- Contact form with validation, honeypot, timing check and rate limiting; messages stored in MongoDB, optional email notification
- Call-to-action banner, footer with quick links and socials, back-to-top button
- Scroll-reveal, staggered and layout animations; respects `prefers-reduced-motion`
- Dynamic SEO (title, description, keywords, Open Graph, favicon) from the admin panel

**Admin panel** (`/admin/login` → `/admin/dashboard`)
- JWT login (no public registration), bcrypt passwords, token expiry, password change that invalidates older tokens
- Dashboard: counts for projects, skills, experience, education, messages and unread messages; recent messages; quick actions
- Profile: name, titles, animated titles, hero intro, about, background, career objective, email, phone, location, social links, avatar, about photo, contact image, resume PDF
- Full CRUD + reorder + show/hide for Skills, Projects, Experience and Education (image uploads, tag-style technology input, featured and publish flags)
- Messages: search, read/unread filter, open, mark read/unread, delete, reply by email
- Website Settings: section visibility, order and headings, site title, meta description, keywords, favicon, share image, default theme, footer, contact and CTA text

## Tech stack

| Layer | Packages |
| --- | --- |
| Client | React 18, Vite 6, React Router 7, Tailwind CSS 3, Framer Motion 11, React Hook Form, Axios, React Hot Toast, React Icons |
| Server | Node 18+, Express 4, Mongoose 8, jsonwebtoken, bcryptjs, helmet, cors, express-rate-limit, express-mongo-sanitize, express-validator, multer 2, Cloudinary (optional), Nodemailer (optional) |
| DB | MongoDB (Atlas or local) |

`npm audit` reports **0 vulnerabilities** for both client and server.

## Project structure

```
portfolio/
├── client/                      React app (public site + lazily loaded admin)
│   ├── src/
│   │   ├── sections/            Header, Hero, About, Skills, Projects, Journey, Contact, CallToAction, Footer
│   │   ├── components/          Img, Modal, Typewriter, SectionWrapper, SocialIcon, Loader
│   │   ├── admin/               AdminApp, pages/*, components/* (ResourceManager, FileUpload, ui kit)
│   │   ├── context/             Theme, Portfolio data, Auth
│   │   ├── hooks/               active section, scroll, document head (SEO), average colour
│   │   ├── services/api.js      Axios instance, token store, asset URL helper, uploads
│   │   └── styles/index.css
│   └── vercel.json              SPA rewrites + caching headers
├── server/
│   ├── config/                  env loading/validation, Mongo connection
│   ├── models/                  Admin, Profile, Skill, Project, Experience, Education, ContactMessage, WebsiteSettings
│   ├── controllers/             generic CRUD factory + auth, profile/settings, contact, uploads, portfolio/stats
│   ├── middleware/              auth (JWT), validation, rate limits, upload filters, error handler
│   ├── routes/                  REST routes (/api/…)
│   ├── services/                storage (local or Cloudinary), mail, singletons
│   ├── scripts/                 seed.js, createAdmin.js, seedData.js (your real content)
│   ├── tests/                   unit.test.js (no DB), integration.test.js (real DB)
│   ├── uploads/seed/            your optimised images + resume (committed)
│   ├── app.js, server.js
├── render.yaml                  Render blueprint for the API
└── package.json                 root helper scripts
```

## Local setup

Prerequisites: Node.js 18.18+ and a MongoDB database, either local (`mongodb://127.0.0.1:27017/portfolio`) or a free MongoDB Atlas cluster.

```bash
# 1. install everything
npm install            # root (concurrently)
npm run install:all    # server + client

# 2. configure the API
cp server/.env.example server/.env
#    then edit server/.env: MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD

# 3. seed your content and create the admin account
npm run seed

# 4. run API (http://localhost:5000) and client (http://localhost:5173) together
npm run dev
```

Open http://localhost:5173 for the site and http://localhost:5173/admin/login for the admin panel, and sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`. In development Vite proxies `/api` and `/uploads` to port 5000, so the client needs no `.env`.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | API (auto-restart) + Vite dev server |
| `npm run seed` | Fills **empty** collections with your portfolio content and creates the admin if missing. Safe to re-run. |
| `npm run seed --prefix server -- --force` | Wipes profile/settings/skills/projects/experience/education and re-seeds. Admin and messages are kept. |
| `npm run create-admin` | Creates the admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD` |
| `npm run create-admin --prefix server -- --reset` | Resets that admin's password to `ADMIN_PASSWORD` (account recovery) |
| `npm test` | Server tests (see Testing) |
| `npm run build` | Production build of the client into `client/dist` |
| `npm start` | Start the API in production mode |

### Admin account

There is intentionally no sign-up route. The single admin is created by `npm run seed` or `npm run create-admin` from environment variables, and the password is stored as a bcrypt hash. After the first login, change the password under **Admin → Account**. You can then remove `ADMIN_PASSWORD` from the server environment.

## Environment variables

### `server/.env`

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | Random string of at least 32 characters (enforced in production). Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | no | Token lifetime, default `1d` |
| `CLIENT_URL` | yes in prod | Comma-separated allowed origins for CORS, e.g. `https://surya.vercel.app,http://localhost:5173` |
| `PORT` | no | Default `5000` |
| `NODE_ENV` | no | `production` on the server |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | for seeding | Initial admin (password at least 10 characters) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER` | recommended in prod | When set, uploads go to Cloudinary instead of `server/uploads` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `CONTACT_NOTIFY_TO` | optional | Email notification for each contact message. With Gmail, use an App Password. |

### `client/.env` (production only)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Public URL of the API without a trailing slash, e.g. `https://portfolio-api.onrender.com` |

No secret ever goes into the client: only the API URL.

## Deployment

### 1. MongoDB Atlas
1. Create a free M0 cluster at https://cloud.mongodb.com.
2. **Database Access** → add a user with a strong password.
3. **Network Access** → allow `0.0.0.0/0` (Render uses changing IPs), or Render's static outbound IPs on paid plans.
4. **Connect → Drivers** → copy the `mongodb+srv://…` string and add `/portfolio` before the `?`.

### 2. Cloudinary (images)
Render's free disk is wiped on every deploy and restart, so uploaded files in `server/uploads` would disappear. Create a free Cloudinary account and copy the cloud name, API key and secret into the API environment. The seed images in `server/uploads/seed` are committed to git, so they always survive.

### 3. API on Render
1. Push this repo to GitHub.
2. Render → **New → Blueprint** → select the repo (uses `render.yaml`), or **New → Web Service** with root directory `server`, build `npm ci`, start `npm start`, health check `/api/health`.
3. Set the environment variables: `MONGODB_URI`, `CLIENT_URL` (your Vercel URL, added after step 4), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, Cloudinary keys, optionally SMTP. `JWT_SECRET` is generated by the blueprint.
4. After the first deploy, open the service **Shell** and run `npm run seed` once.
5. Check `https://<your-api>.onrender.com/api/health` returns `{"status":"ok"}`.

> The free Render plan sleeps after inactivity; the first visit can take around 30 seconds. The site shows a loader meanwhile.

### 4. Client on Vercel
1. Vercel → **Add New Project** → import the repo.
2. **Root Directory:** `client`. Framework preset: Vite (build `npm run build`, output `dist`).
3. Environment variable: `VITE_API_URL=https://<your-api>.onrender.com`.
4. Deploy. `vercel.json` already rewrites all routes (including `/admin/*`) to the SPA.
5. Add the Vercel URL (and any custom domain) to `CLIENT_URL` on Render and redeploy the API.
6. In **Admin → Website Settings**, set *Site URL* to your domain for correct Open Graph links.

### Post-deploy checklist
- [ ] Site loads with your content; images and resume download work
- [ ] `/admin/login` works and the password has been changed
- [ ] Submitting the contact form shows up in Admin → Messages (and email arrives if SMTP is set)
- [ ] Uploading an image in the admin returns a `res.cloudinary.com` URL

## Security

- bcrypt (cost 12) password hashing; generic "invalid email or password" response (no user enumeration)
- HS256 JWT pinned algorithm, expiry, server-side check that the admin still exists, tokens issued before a password change are rejected
- Every write route requires auth; public GETs return only published/enabled/visible content; admins see everything with `?all=true`
- Input validation and sanitising with express-validator on every write; field whitelisting in controllers (no mass assignment)
- NoSQL-injection protection: `express-mongo-sanitize` plus Mongoose `sanitizeFilter`; regex search input is escaped
- Only `http(s)` links can be stored for project/social URLs (blocks `javascript:` XSS); React escapes all text
- Rate limits: API 600 per 15 min, login 10 failed attempts per 15 min, contact 5 per hour per IP
- Contact spam protection: honeypot field, minimum fill time, link-count limit
- Uploads: MIME allow-list, size limits (5 MB images / 10 MB PDF), **magic-byte sniffing** (SVG and disguised files rejected), random filenames, `nosniff`
- Helmet security headers, strict CORS allow-list, 200 KB JSON body limit, no stack traces in production responses
- Secrets only in server environment variables; `.env` is git-ignored

## Testing

See [docs/TESTING.md](docs/TESTING.md) for the full report.

```bash
npm test                                                                   # 33 unit/API tests, no DB needed
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/portfolio_test npm test         # + 9 integration tests against a real DB
```

⚠️ The integration suite **drops** the database at `TEST_MONGODB_URI`. Use a throwaway database, never production.

## Content notes

Content was taken from your existing portfolio (`suryapratapsingh2027-collab/Portfolio`). Nothing was invented, so a few fields are intentionally empty for you to fill in the admin panel:

- **Experience:** none listed on the old site, so none seeded. The Experience tab and nav label appear automatically when you add one.
- **Education:** the old site says "Computer Science Engineering" without a degree name, so *Degree* is set to that. Edit it to e.g. "B.Tech", with the field of study, if you prefer.
- **Project detailed descriptions**, **professional background** and **career objective** are empty; the UI hides them until filled.
- **GitHub:** the old site linked to `https://github.com/`; it is now set to your profile `github.com/suryapratapsingh2027-collab` (taken from your repo URLs).
- **Instagram:** an icon existed on the old site but had no link, so it was left out.
