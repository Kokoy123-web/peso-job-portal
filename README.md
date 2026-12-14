# PESO Local Job & Skills Matching Portal

A web application for Philippine LGU Public Employment Service Offices. It matches local job
seekers to PESO-verified employers using a skills score.

**Stack:** React 18 + Vite + TypeScript, Tailwind CSS v4, React Router, Lucide icons, Convex.

---

## 1. Run the app

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # typecheck + production build
```

### Demo logins (no backend needed)

The UI ships with a local demo store (browser `localStorage`) that mirrors the Convex schema.
On `/signin` pick any demo account:

| Role | Account |
| --- | --- |
| Job seeker | maria@seeker.ph (full profile) |
| Job seeker | jose@seeker.ph (TESDA welder) |
| Employer | employer@buildright.ph (verified) |
| Employer | owner@harvesttable.ph (pending verification) |
| PESO admin | admin@peso.gov.ph |

Demo data resets from the browser console: `localStorage.clear()`.

### Connect the real backend

1. Create a Convex project and link it:
   ```bash
   npx convex dev
   ```
   Save the deploy key as `CONVEX_DEPLOY_KEY` in Freebuff under Settings → Project settings →
   Secrets for deploys (`npx convex deploy --yes`). Never put keys in a file.
2. Add the auth vars that `npx @convex-dev/auth` prints (`JWT_PRIVATE_KEY`, `JWKS`, `SITE_URL`).
   Put environment values Convex functions read in the Convex dashboard → Settings → Environment
   Variables.
3. Seed the first PESO admin:
   ```bash
   npx convex run users:seedAdmin '{"name":"PESO Admin","email":"admin@bunawan.gov.ph","phone":"0919...","municipality":"Municipality of Bunawan","barangay":"Poblacion"}'
   ```
4. Replace the demo store calls in `src/lib/store.tsx` with the generated Convex hooks
   (`useQuery(api.jobs.listOpen)` etc.). The page components take plain objects, so only the
   provider changes.

---

## 2. Folder structure

```
convex/
  schema.ts          # users, seekerProfiles, employerProfiles, jobs, applications, savedJobs, announcements
  auth.ts, http.ts   # Convex Auth (email + password)
  users.ts           # sign-up/upsert, profile mutations, admin seed
  jobs.ts            # public feed, seeker feed with match %, employer CRUD, saved jobs
  applications.ts    # one-click apply, applicant ranking, status + interview updates
  admin.ts           # verification queue, analytics, announcement board
  storage.ts         # upload URL generator for permits and PDF resumes
  matching.ts        # shared skills-match / rank algorithm (60/25/15)
```

## 3. Seeker features

- **Saved jobs:** bookmark any verified vacancy from the job feed; the list lives at `/seeker/saved`.
- **Application tracking:** five-step progress per application, interview schedule, and withdraw.
- **Account settings** (`/seeker/settings`, `/employer/settings`, `/admin/settings`): edit name, email,
  mobile and barangay, set or change the password, choose notification options, and reset the demo data.
- **Notifications bell:** derived alerts for interviews, shortlists, saved jobs, new applicants, and
  pending employer verifications.
- A password you set is required at the next login. Accounts without a password still accept any
  password so the preview stays easy to explore.

## 4. Matching rules

- **Skills match % (job seeker badge):** matched required skills ÷ required skills × 100.
- **Rank score (employer list):** 60% skills + 25% education fit + 15% barangay proximity.
- Only employers with `verificationStatus === "verified"` have public job posts.

## 5. Print-ready resume

`/seeker/resume` renders an A4 sheet with `@media print` rules in `src/index.css`:
navigation, buttons, and shadows are removed, so "Download / Print Resume" → "Save as PDF"
gives a clean formal resume.
