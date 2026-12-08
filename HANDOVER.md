# DLCF E-Library — Fresh-Start Handover & Migration Guide

This guide walks through setting up the **DLCF E-Library** on a brand-new Supabase project (owned by the fellowship's account) paired with **Cloudflare R2** for all file storage.

---

## 1. Create the New Fellowship Supabase Project & Run Schema

1. Sign in to [Supabase](https://supabase.com/dashboard) using the **fellowship's official email account**.
2. Click **New Project**, choose an organization, set a project name (e.g., `dlcf-e-library`), a strong database password, and select the closest region.
3. Wait for the database to finish provisioning.
4. Open **SQL Editor** in the left sidebar, click **New query**, paste the entire contents of [`supabase/fresh-start-schema.sql`](./supabase/fresh-start-schema.sql), and click **Run**.
   - This script is idempotent and creates all required tables (`users`, `courses`, `course_materials`, `books`, `registration_links`, `quiz_questions`, `quiz_attempts`, `user_streaks`), indexes, the `weekly_leaderboard` view, and RLS policies.
   - No Supabase Storage buckets are created—all PDFs and cover images are stored in Cloudflare R2.

---

## 2. Restore Existing Accounts or Create the Initial Super Admin

### Option A: Import Exported CSV Backups (`users`, `courses`)
1. In the new Supabase Dashboard, go to **Table Editor**.
2. Select the `courses` table -> **Insert** -> **Import data from CSV** and upload your exported `courses.csv`.
3. Select the `users` table -> **Insert** -> **Import data from CSV** and upload your exported `users.csv`.
   - Note: Because `server.ts` authenticates against `public.users` (bcrypt hashes) as well as Supabase Auth, imported users can log in immediately with their existing passwords.

### Option B: Create an Initial Super Admin from Scratch
Run the following query in the **SQL Editor** (replace the email, name, and bcrypt password hash, or register via the UI first and then promote the user):

```sql
-- Option 1: Register normally via the app UI, then promote yourself to Super Admin:
UPDATE public.users
SET is_approved = true,
    is_admin = true,
    is_super_admin = true,
    role = 'super_admin'
WHERE email = 'admin@dlcf.org';
```

---

## 3. Configure Cloudflare R2 Storage

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) -> **R2 Object Storage**.
2. Create a bucket (e.g., `dlcf-e-library`).
3. Enable **Public Access** on the bucket (either via an `r2.dev` public URL or a custom domain like `https://cdn.dlcf-el.example.com`). Copy this base URL as `R2_PUBLIC_BASE_URL`.
4. Go to **Manage R2 API Tokens** -> **Create API Token** with **Object Read & Write** permissions for your bucket.
5. Record:
   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET_NAME`
   - `R2_PUBLIC_BASE_URL`

---

## 4. Update Environment Variables (`.env` & Vercel)

### Local Development (`.env`)
Copy `.env.example` to `.env` inside `E-library/` and fill in the new credentials:

- **Supabase** (found in Supabase Dashboard -> **Project Settings** -> **API**):
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `VITE_SUPABASE_URL` (same as `SUPABASE_URL`)
  - `VITE_SUPABASE_ANON_KEY` (same as `SUPABASE_ANON_KEY`)
- **Cloudflare R2**:
  - `R2_ACCOUNT_ID`
  - `R2_ACCESS_KEY_ID`
  - `R2_SECRET_ACCESS_KEY`
  - `R2_BUCKET_NAME`
  - `R2_PUBLIC_BASE_URL`

> **Security:** Never prefix `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, or `SUPABASE_SERVICE_ROLE_KEY` with `VITE_`. They must remain server-only.

### Vercel Production Environment Variables
1. Open your project in the [Vercel Dashboard](https://vercel.com/) -> **Settings** -> **Environment Variables**.
2. Replace the old Supabase variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) with the new fellowship Supabase project values.
3. Add the Cloudflare R2 variables (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_BASE_URL`).
4. Trigger a **Redeploy** so both the Vite frontend bundle and the serverless API (`/api/*`) pick up the updated environment variables.

---

## 5. Run Bulk Google Drive Ingestion into Cloudflare R2

Once `.env` is configured and `credentials.json` (Google Service Account key) is in place:

```bash
# Dry-run first to verify parsing and counts
node ingest-drive.js --dry-run

# Run full ingestion (downloads from Drive -> uploads to R2 -> inserts metadata into Supabase)
node ingest-drive.js
```

Duplicate files are automatically skipped using `drive_file_id` and MD5 `file_hash`.
