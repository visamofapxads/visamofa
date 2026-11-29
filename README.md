# VeriPass Global — Visa Verification Platform

Production-ready, full-stack Visa Verification Web Application built with **React + Vite + Tailwind CSS**, **Node.js + Express**, and **Supabase (PostgreSQL, Auth, Storage, RLS)**, ready for **Vercel** deployment.

## Key Capabilities

- **Public Website (8 Independent Pages)**: Home, Verify Visa, How It Works, Statistics, Reviews, Contact Us, Privacy Policy, Terms & Conditions.
- **Dual-Credential Verification**: Requires **both** Passport Number and Reference Number (`POST /api/verify`). Never allows single-field lookups or record enumeration.
- **Original PDF Preservation**: Uploaded government/official visa PDFs are stored byte-for-byte in a **private** Supabase Storage bucket (`original-visa-documents`) with SHA-256 verification and short-lived signed download URLs (`Visa_[ApplicantName]_[ReferenceNumber].pdf`).
- **Admin Dashboard (`/admin/login`, `/admin/dashboard`)**:
  - Supabase Auth with role-based access control (`super_admin`, `admin`, `operator`).
  - Recharts analytics (14-day verification activity & record status breakdown).
  - Full Visa Record CRUD + PDF.js in-browser original PDF preview.
  - Bulk CSV / Excel (`.xlsx`) import with duplicate detection, error report download, and bulk PDF-to-Reference mapping.
  - Full CMS for Announcement Bar, Hero Slides, How It Works, Statistics, Customer Reviews, Footer, Social Links, Contact Messages, and SEO settings.

## Project Structure

```text
├── api/index.js                  # Vercel serverless Express entry point
├── client/                       # React + Vite + Tailwind CSS frontend
├── server/                       # Express REST API, Zod validation, Multer, security middleware
├── supabase/
│   ├── migrations/001_initial_schema.sql
│   └── seed.sql
├── vercel.json
└── .env.example
```

## Database Setup (Supabase)

1. Create a new Supabase project.
2. Open the **SQL Editor** and run `supabase/migrations/001_initial_schema.sql` to create all 14 tables, indexes, triggers, RLS policies, and 4 storage buckets (`company-assets`, `homepage-slides`, `applicant-photos`, `original-visa-documents`).
3. Run `supabase/seed.sql` to populate default CMS settings, slides, steps, statistics, and SEO entries.
4. Create an admin user in **Authentication -> Users**; the database trigger automatically creates their `profiles` row with `role = 'admin'`.

## Local Development

```bash
# 1. Install all dependencies
npm run install:all

# 2. Configure environment variables
# Copy .env.example to server/.env and client/.env and fill in your Supabase keys

# 3. Start backend API (http://localhost:5000)
npm run dev:server

# 4. Start frontend dev server (http://localhost:5173)
npm run dev:client
```

## API Documentation

### Public Endpoints
- `GET /api/health` — Service & Supabase configuration health check
- `GET /api/site` — Public CMS settings, active slides, visible steps, enabled statistics, published reviews, social links, and SEO metadata
- `POST /api/verify` — Rate-limited dual-credential verification (`{ passportNumber, referenceNumber }`), returns short-lived signed PDF download URL
- `POST /api/contact` — Rate-limited contact form submission with honeypot spam protection
- `GET /api/seo/sitemap.xml` & `GET /api/seo/robots.txt`

### Admin Endpoints (Requires `Authorization: Bearer <supabase_jwt>`)
- `GET /api/admin/me` — Current admin profile
- `GET /api/admin/dashboard` — Overview KPIs & Recharts series
- `GET / POST /api/admin/visas`, `GET / PUT / DELETE /api/admin/visas/:id`, `PATCH /api/admin/visas/:id/status`
- `POST / GET / DELETE /api/admin/visas/:recordId/pdf` — Untouched original PDF upload, signed preview/download URL, delete
- `POST /api/admin/bulk-import/preview`, `POST /api/admin/bulk-import/confirm`, `POST /api/admin/bulk-import/pdfs`
- `PUT /api/admin/settings`, `POST /api/admin/assets/upload`
- CRUD endpoints for `/api/admin/slides`, `/steps`, `/statistics`, `/testimonials`, `/social-links`, `/contact-messages`, `/seo`
- `GET /api/admin/logs/verifications`, `/api/admin/logs/audit`, `/api/admin/import-jobs`, `/api/admin/users`

## Vercel Deployment

1. Push this repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Add all environment variables from `.env.example` in Vercel Project Settings (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL=/api`, `CORS_ORIGIN`, `VITE_SITE_URL`).
3. Deploy — `vercel.json` builds `client/dist` and routes `/api/*` to `api/index.js`.
