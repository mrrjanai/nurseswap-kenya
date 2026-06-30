# NurseSwap Kenya

A full-stack web app that helps nurses in Kenyan public hospitals find a verified match to swap
postings with. Built entirely on free tiers: React + Vite + Tailwind on the frontend, Supabase
(Auth, Postgres, Storage) on the backend, hosted free on Vercel or Netlify.

## Folder structure

```
nurseswap-kenya/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── vercel.json              # SPA rewrite rule for Vercel
├── .env.example             # copy to .env and fill in your Supabase keys
├── public/
│   └── _redirects           # SPA rewrite rule for Netlify
├── supabase/
│   └── schema.sql           # tables, RLS policies, triggers, storage bucket
└── src/
    ├── main.jsx
    ├── App.jsx               # route definitions
    ├── index.css             # Tailwind layers + shared component classes
    ├── lib/
    │   └── supabaseClient.js
    ├── data/
    │   └── hospitals.js      # editable list of Kenyan public hospitals
    ├── context/
    │   └── AuthContext.jsx   # session, profile, isAdmin, isVerified
    ├── components/
    │   ├── Navbar.jsx
    │   ├── Footer.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── AdminRoute.jsx
    │   ├── HospitalMultiSelect.jsx
    │   └── StatusBadge.jsx
    └── pages/
        ├── Landing.jsx        # /
        ├── Register.jsx       # /register
        ├── Payment.jsx        # /payment
        ├── Login.jsx          # /login
        ├── Dashboard.jsx      # /dashboard  (verified only)
        ├── Browse.jsx         # /browse     (verified only)
        ├── Profile.jsx        # /profile
        └── Admin.jsx          # /admin      (admin email only)
```

## 1. Create your Supabase project (free)

1. Go to [supabase.com](https://supabase.com) → New Project. The free tier covers this app
   comfortably.
2. In **Project Settings → API**, copy the **Project URL** and **anon public key**.
3. In **SQL Editor**, paste the entire contents of `supabase/schema.sql` and run it.
4. **Before running it**, find the two `is_admin()` and `protect_verified_column` sections and
   replace `'admin@example.com'` with the real email you will use to log in as admin. (You can
   also just edit it after running, then re-run only the `create or replace function
   public.is_admin()` block.)
5. In **Authentication → Providers**, confirm **Email** is enabled. While testing, you can turn
   off "Confirm email" so you can log in immediately after registering; turn it back on before
   going live.

This single SQL file creates:

- `public.users` — the profile table (full_name, phone, national_id, current_hospital,
  desired_hospitals[], verified, receipt_url, created_at), with a check constraint capping
  `desired_hospitals` at 5 entries.
- Row Level Security policies so that:
  - Everyone can read **only their own row**.
  - **Verified users can read other verified users'** rows (powers the Browse page).
  - **Only the admin email** can read every row (powers the Admin queue) and update the
    `verified` column — enforced both by policy and by a trigger so a regular user can never
    flip their own `verified` flag, even by calling the API directly.
- A private `receipts` storage bucket where each user can only upload into their own folder
  (`<user_id>/...`), and only the owner or the admin can generate a signed (time-limited) URL to
  view a file.

## 2. Configure the frontend

```bash
cp .env.example .env
```

Fill in:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
VITE_ADMIN_EMAIL=admin@example.com      # must match the email in schema.sql
VITE_MPESA_NUMBER=0712345678
VITE_MPESA_NAME=NurseSwap Kenya
VITE_REGISTRATION_FEE=200
```

## 3. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173.

**To become admin:** register a normal account first, then in Supabase **Table Editor → users**,
manually tick `verified = true` for your own row once. After that you can log in, open `/admin`,
and approve everyone else from the UI — you never need to touch the Table Editor again.

## 4. Deploy for free

### Option A — Vercel

1. Push this folder to a GitHub repo.
2. On [vercel.com](https://vercel.com), **New Project** → import the repo.
3. Framework preset: **Vite**. Build command `npm run build`, output directory `dist`.
4. Add the same environment variables from your `.env` in **Project Settings → Environment
   Variables**.
5. Deploy. `vercel.json` is already included so client-side routes (e.g. `/dashboard`) work on
   refresh.

### Option B — Netlify

1. Push to GitHub, then **Add new site → Import an existing project** on
   [netlify.com](https://netlify.com).
2. Build command `npm run build`, publish directory `dist`.
3. Add the same environment variables under **Site configuration → Environment variables**.
4. Deploy. `public/_redirects` is already included for SPA routing.

Both platforms' free tiers are sufficient for this app — no credit card required.

## How verification works (manual, by design)

1. User registers → row created in `public.users` with `verified = false`.
2. User is sent to `/payment`, sees hardcoded M-Pesa instructions, and optionally uploads a
   receipt to the private `receipts` bucket.
3. You (the admin) open `/admin`, review the pending list and receipts, and click **Approve**.
4. That flips `verified = true`, which immediately unlocks `/dashboard` and `/browse` for that
   user via the `ProtectedRoute requireVerified` guard and the RLS policies.

## Notes & things you may want to extend

- **Duplicate accounts**: prevented at the database level with `unique` constraints on `phone`
  and `national_id`. The Register page shows a friendly message if either is already taken.
- **Editing the hospital list**: just edit the array in `src/data/hospitals.js`.
- **Swahili labels**: "Hospitali Yangu" (My Hospital / current) and "Hospitali Tarajiwa" (Desired
  Hospital) are used on Dashboard, Profile, and Browse alongside English labels.
- **Mutual interest**: computed client-side on the Browse page — a match is "mutual" when your
  current hospital is in their desired list *and* their current hospital is in your desired list.
- This project does not collect or store M-Pesa transaction codes automatically — verification is
  intentionally manual, since there's no free, official M-Pesa API integration that doesn't
  require a Safaricom Daraja business account.
