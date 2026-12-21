# madu-petani

**MADU PETANI** is a full-stack web application for an Indonesian UMKM promoting and selling authentic Sulawesi honey. It combines a clean, editorial customer storefront—benchmarked against modern D2C honey brands like Hilltop Honey—with a **No-Code Admin CMS Panel** designed for business owners with zero coding knowledge to independently manage product photography, catalog variants, and company information.

## Key Features

### Public Customer Storefront
- **Editorial Brand Experience:** Showcases MADU PETANI's story, Sulawesi honey provenance, 4-pillar purity guarantees, and educational previews. The public About Us page (`/about`) displays brand overview, story, vision, values, trust pillars, and business details from the company profile.
- **Navbar Live Instant Search:** Integrated search input in the main navigation bar with debounced live dropdown previews (searching by honey name, nectar type, category, and Sulawesi origin).
- **Streamlined Navigation:** Top-level navbar includes `Home`, `Products`, `About Us`, and `Order / Contact`, plus live search and a right-side profile shortcut to `/admin/login` (or `/admin` for an active session). `Product Detail` (`/products/:slug`) remains excluded from the top navbar and is reached through product cards or search results.
- **1-Click Pre-Filled WhatsApp Ordering:** Dynamic volume selectors (`250ml`, `500ml`, `1000ml`) on Product Detail pages that pre-populate WhatsApp order messages alongside an accessible Order/Contact inquiry form.

### Admin No-Code CMS (`/admin`)
- **Protected Admin Sign-In (`/admin/login`):** Simple authentication portal for the UMKM owner.
- **Visual Product Manager:** Create, edit, and delete honey variants using plain Bahasa Indonesia labels, dynamic size/price repeaters, and direct drag-and-drop image uploads with live preview (zero code or manual file paths required).
- **Company & Storefront Content Manager:** Update brand overview and story, vision, values, four quality pillars, top announcement bar text, WhatsApp ordering number, and store contact details directly from the dashboard.

### Visual Design
- Warm cream (`#FAF8F5`) and white (`#FFFFFF`) are the main canvases. Forest green (`#1E3A2F`, `bg-brand-forest`) is the primary dark surface color with `#162C23` hover states. Ink (`#141414`) is reserved for text on light backgrounds, with honey gold (`#F5B800`) for accents.

### Two-Tier Bottom Bar & Footer
- A Forest Green trust marquee above the footer repeats MADU PETANI's purity, sustainable harvest, local farmer, and honey category guarantees.
- The Honey Gold footer uses four responsive columns for brand navigation, honey collections, company contact details, and WhatsApp/Instagram contact. Address, hours, and WhatsApp are read dynamically from `companyApi.ts` and update with the Admin Panel profile.
- A thin top border separates the sub-footer, with the 2026 brand line on the left and Admin Sign-In on the right. The footer has no newsletter form or payment logos.

## Monorepo Structure

```text
madu-petani/
├── frontend/                   # React + TypeScript + Vite + Tailwind CSS + React Router
│   ├── public/
│   ├── src/
│   │   ├── components/         # Layout (Navbar, NavbarSearch, Footer), Products, Admin UI
│   │   ├── page/               # Public Screens & Protected Admin Screens
│   │   ├── services/           # Typed client-side data services (products, company)
│   │   ├── types/              # Shared domain types
│   │   └── App.tsx
│   └── package.json
├── backend/                    # NestJS REST API (TypeScript)
│   ├── src/
│   │   ├── auth/               # Admin login & session/token guard
│   │   ├── company/            # Dynamic company profile & storefront settings
│   │   ├── products/           # Product CRUD, search filtering, & multipart image upload
│   │   └── main.ts
│   ├── uploads/                # Uploaded product & brand photography served statically
│   └── package.json
├── docs/                       # Architecture blueprints, UI benchmarks, & phase screenshots
│   ├── architecture.md         # Full-stack API contracts, file upload flow, & component map
│   └── hilltop-ui-analysis.md  # UI/UX benchmark & design token blueprint
├── REQUIREMENTS.md             # Functional & non-functional system specifications
└── README.md
```

## Tech Stack

- **Frontend:** React with TypeScript (`.tsx` UI and `.ts` data/services), Vite, React Router, Tailwind CSS (`Plus Jakarta Sans` & `Barlow Condensed`)
- **Backend:** NestJS, TypeScript, Class-Validator, Multer (image upload), ServeStaticModule
- **Architecture:** Full-stack Monorepo (`frontend/` + `backend/`) communicating via RESTful JSON API

### Frontend TypeScript Conventions
- React components and pages use `.tsx`; frontend data helpers, services, and shared types use `.ts`.
- Keep `frontend/tsconfig.json` strict, type props and DOM event handlers, and safely narrow nullable values without `any`.

## Getting Started

### 1. Start the Backend Server (NestJS)
```bash
cd backend
npm install
npm run prisma:generate
npm run db:migrate
npm run db:seed
npm run start:dev
# API & static uploads available at http://localhost:3001
```

Before the first migration, set `DATABASE_URL` in `backend/.env` to the PostgreSQL database for this project and set `JWT_SECRET` to a random value with at least 32 characters. Keep `.env` local and do not commit its connection string or signing secret. The seed command inserts the five confirmed catalog records and skips names already present.

On a fresh database, provision the owner once from a private terminal or release job after applying migrations. From `backend/`, use the project's build dependencies and generated Prisma client. Provide `DATABASE_URL`, `OWNER_USERNAME` and `OWNER_PASSWORD` to the one-off process through the deployment secret manager, then run `npm run admin:create`. For local setup, you can put the owner values temporarily in the ignored `backend/.env`. Remove the owner password from that environment after the command finishes. Use a unique, randomly generated password and keep it out of commands, logs, and Git.

Sign in at `/admin/login` with the provisioned account or an existing owner account. Admin login returns a JWT, and product create, update, and delete API requests require it in `Authorization: Bearer <token>`. Public product reads remain available without a token.

For the optional **Isi Draf dengan AI** button in the admin's new product form, set `GROQ_API_TOKEN` in `backend/.env` and restart the backend. The owner-only `POST /ai/product-draft` extracts category, size, and price from product notes. Review or edit the suggestions, then select **Simpan Produk** to save them. The manual form still works with the AI feature disabled. See [the assignment design](docs/tugas-13-rancangan.md).

### 2. Start the Frontend Application (React + Vite)
```bash
cd frontend
npm install
npm run dev
# Storefront & Admin CMS available at http://localhost:5173
```

During development the frontend uses `http://localhost:3001`. To use a different frontend origin for local development, set `FRONTEND_ORIGIN` on the API and include the exact scheme, host, and port.

### Production release

1. Include `backend/prisma/schema.prisma` and the full `backend/prisma/migrations/` directory in the reviewed release revision. Wait for **Release checks** to pass. Build both apps from that revision using Node.js `22.22.3` or a compatible newer runtime. Run `npm ci` in each app, then `npm run build`. On staging first, back up PostgreSQL and uploaded photos. Confirm that `DATABASE_URL` points to staging, then run `npm run db:deploy` followed by `npm run db:verify` from `backend/` before starting the new API. Use the tested revision and the same migration steps for production after staging passes.
2. Use HTTPS with [deploy/Caddyfile](deploy/Caddyfile) for a single server. Set `STOREFRONT_DOMAIN` and the absolute `STOREFRONT_DIST` path. The frontend build uses `/api` by default, and Caddy forwards it to `127.0.0.1:3001`. Caddy also serves `index.html` for direct page links. For separate hosts, set `VITE_API_URL` to the HTTPS API URL at frontend build time and set `FRONTEND_ORIGIN` to the exact HTTPS storefront origin on the API. Configure the equivalent SPA fallback on the static host.
3. Start the API with `NODE_ENV=production` and `npm run start:prod`. Provide `DATABASE_URL`, `JWT_SECRET`, and an absolute `MEDIA_DIRECTORY` on a persistent, writable volume. Back up and restore the volume alongside PostgreSQL. When using the supplied local Caddy proxy, enable `TRUST_LOCAL_PROXY=true` and keep the API bound to loopback. Login allows ten attempts per IP every 15 minutes on one API instance. Use a shared limiter at the proxy if adding replicas.
4. Create the first owner if required and save the store's official WhatsApp number in **Profil Perusahaan & Kontak**. If moving browser data, follow the [data migration runbook](docs/migrasi-data-production.md). For the supplied Caddy deployment, run `node scripts/check-release.mjs https://<storefront-domain>` from the repository root and resolve any failures before opening public traffic. Test the WhatsApp handoff and confirm an uploaded photo still loads after redeployment.
