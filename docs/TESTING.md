# Testing report

Date: 1 Dec 2026 · Node 22 · Chrome (headless, via Playwright)

## Summary

| Area | Result |
| --- | --- |
| Server unit/API tests (no database) | **33 / 33 pass** |
| Server integration tests (real MongoDB) | **9 written, not run in the build sandbox** (see Limitations) |
| Browser end-to-end flow (public + admin) | **34 / 34 functional checks pass** |
| Production build (`vite build`) | Pass; admin is a separate lazy chunk |
| Layout at 1440 px, 1440 px dark, 390 px mobile | No horizontal overflow, no console errors |
| `npm audit` client + server | 0 vulnerabilities |

## 1. Server tests (`npm test`)

`server/tests/unit.test.js` needs no database:

- Health endpoint, JSON 404s, malformed JSON → 400
- Helmet headers present, `x-powered-by` hidden; CORS allows the configured origin and ignores others
- No `/api/auth/register` route exists
- **17 write/admin routes return 401 without a token** (skills, projects, experience, education, profile, settings, contact list/update/delete, stats, me, uploads)
- Malformed, forged-signature, expired and `alg:none` JWTs are rejected
- Login input validation; NoSQL operator injection (`{"$gt": ""}`) rejected
- Contact form validation, honeypot accepts silently without storing, rate limit returns 429 on the 6th request
- Upload sniffing recognises PNG/JPG/WEBP/PDF and rejects SVG/PHP disguised as images
- Model rules: experience end date before start date rejected, `current` clears the end date; skill category/level enums (no percentages); project title required

`server/tests/integration.test.js` runs when `TEST_MONGODB_URI` is set. It seeds, then checks:
public payload matches seeded content · login wrong/right · project CRUD, slug, draft hidden from public and from direct GET, `javascript:` URL rejected · skills reorder and disable · experience/education CRUD with date validation · profile and settings changes appear in `/api/portfolio` · contact lifecycle (search, mark read, stats, delete, IP not exposed) · real image upload stored, fake image rejected · password change invalidates the old token.

## 2. Browser end-to-end (Playwright + Chrome)

Run against the real React app. Every request passed through the server's **real express-validator rules**; only storage was an in-memory stand-in (see Limitations).

Public site: navbar smooth-scroll and active indicator · project category filter (All / MERN Stack) · details modal opens and closes with Esc · skill category tabs · contact form client-side validation · contact submit stored · theme toggle · back-to-top · mobile slide-in menu navigation.

Admin: unauthenticated `/admin/dashboard` redirects to login · wrong password shows an error · login → dashboard with counts · add project with tags, image upload and URL validation (a `javascript:` URL is blocked) · publish toggle · reorder · edit skill level · add experience (current job, bullet responsibilities) · edit education · edit profile title · hide a section · message search, open marks it read, delete · logout.

Admin → public: after the admin changes, the public site hid the Tech Stack section, showed the new title, hid the unpublished project, showed the new Experience tab, and renamed the navbar item to "Experience".

The only console entry was the browser logging the expected 401 from the deliberate wrong-password attempt.

## 3. Bugs found and fixed during testing

1. **Admin navigation loop:** relative sidebar links resolved against the splat route and produced URLs like `/admin/dashboard/projects/dashboard/…`. Fixed by using absolute `/admin/...` paths.
2. **Toggle switch knob** rendered outside its track and covered its label. Fixed positioning.
3. **"React.Js" filter label** caused by CSS `capitalize`. Removed.
4. **Framer Motion ref warning** on project cards during animated filtering. Fixed with `forwardRef`.
5. **Large empty gaps** under Skills/Projects with few items (full-viewport min-heights). Reduced.
6. **Dependency advisories** (esbuild dev server, react-router 6). Upgraded to Vite 6 and React Router 7; 0 advisories.

## Limitations: please run these yourself

- **MongoDB could not run in the build sandbox** (downloading the server binary was blocked), so the 9 integration tests were skipped and the browser tests used an in-memory store. Before deploying, run:
  ```bash
  TEST_MONGODB_URI=mongodb://127.0.0.1:27017/portfolio_test npm test
  ```
  against a local MongoDB or a throwaway Atlas database. Expect 42 passing.
- Cloudinary and SMTP were not exercised (no credentials). Both are optional; without them uploads go to `server/uploads` and no email is sent.
- Tested in Chromium only. Safari/Firefox were not tested here, but only standard CSS/JS features are used.
