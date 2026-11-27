# Full-Stack Technical Architecture (`madu-petani`)

This document defines the technical implementation blueprint connecting the **React + TypeScript + Vite + Tailwind CSS** frontend (`frontend/`) with the **NestJS** REST API (`backend/`) to support both the public storefront and the **No-Code Admin CMS**.

---

## 1. System Topology & Data Flow

### Storefront Visual Tokens & Navigation
- Use Warm Cream (`#FAF8F5`) and Pure White (`#FFFFFF`) for main canvases.
- Use Forest Green (`#1E3A2F`, `bg-brand-forest`) for dark surfaces and `#162C23` for hover states. Reserve Ink (`#141414`) for text on light backgrounds; use Honey Gold (`#F5B800`) for accents.
- The public Navbar order is `Home`, `Products`, `About Us`, and `Order / Contact`, followed by live product search and the right-side Profile icon. The icon links to `/admin/login`, or `/admin` for an active session. Product Detail stays out of top-level navigation.

```text
┌──────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React + Vite)                      │
│  Public Storefront (/ , /products , /products/:slug , /about , /order)│
│  Protected Admin CMS (/admin/login , /admin)                         │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ REST JSON + Multipart FormData
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                        BACKEND (NestJS API)                          │
│  ├── AuthModule     (/auth/login, /auth/verify)                      │
│  ├── ProductsModule (/products, /products/upload)                    │
│  ├── CompanyModule  (/company-profile)                               │
│  └── ServeStatic    (/uploads/* -> local disk storage)               │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 2. Backend Module & Endpoint Contracts (NestJS)

### A. `AuthModule` (`/auth`)
Provides simple, secure credential verification for the UMKM owner.
- `GET /auth/registration-status` — Reports whether the one-time initial admin setup is still available.
- `POST /auth/register` — Creates the initial owner account only; the submitted password is hashed with bcrypt before it is stored.
- `POST /auth/login`
  - **Request Body:** `{ "username": "admin", "password": "..." }`
  - **Response (`200 OK`):** `{ "accessToken": "<token>", "admin": { "username": "admin", "role": "OWNER" } }`
  - **Error (`401 Unauthorized`):** Invalid username or password.
- `GET /auth/me` — Private endpoint for checking the current admin session.
- **Guard (`JwtAuthGuard`):** Validates `Authorization: Bearer <token>` and returns 401 for a missing, invalid, or expired token. It protects product mutations (`POST`, `PATCH`, `DELETE` on `/products`); public product reads stay unauthenticated.
- **Signing secret:** `JWT_SECRET` must be set in the local backend environment and contain at least 32 characters. Tokens expire after one hour.
- **Security headers:** Helmet is enabled in `backend/src/main.ts`.

### B. `ProductsModule` (`/products`)
Manages honey catalog items, search filtering, and direct photo uploads.
- `GET /products?search=<query>&category=<category>` — Public endpoint returning all products (optionally filtered by search string or category).
- `GET /products/:idOrSlug` — Public endpoint returning a single product's full details.
- `POST /products/upload` *(Protected)* — Accepts `multipart/form-data` (`file` field, max 5MB, `.jpg/.jpeg/.png/.webp`), saves file to `backend/uploads/products/`, and returns `{ "imageUrl": "/uploads/products/<filename>" }`.
- `POST /products` *(Protected)* — Creates a new honey product.
- `PATCH /products/:id` *(Protected)* — Updates an existing honey product.
- `DELETE /products/:id` *(Protected)* — Removes a honey product.

#### `Product` Entity Schema
```typescript
export class Product {
  id: number;
  slug: string;
  name: string;
  category: string | null;       // 'Madu Hutan' | 'Madu Ternak' | null
  nectarType: string | null;     // e.g., 'Kelapa', 'Kaliandra', 'Karet', 'Akasia'
  origin: string | null;         // e.g., 'Kolaka, Sulawesi Tenggara'
  sizeMl: number | null;         // Default/base bottle volume in ml
  priceRupiah: number | null;    // Default/base price in IDR (null = TBD)
  variants: { sizeMl: number; priceRupiah: number; isAvailable: boolean }[];
  shortDescription: string | null;
  description: string | null;
  benefitsAndUsage: string | null;
  harvestStory: string | null;
  imagePath: string | null;      // Primary packshot URL/path
  galleryImages: string[];       // Additional photos
  isFeatured: boolean;
  isAvailable: boolean;
}
```

### C. `CompanyModule` (`/company-profile`)
Singleton resource storing all editable brand, hero, storytelling, and contact settings so the non-technical owner can update website copy without touching code.
- `GET /company-profile` — Public endpoint consumed by `Navbar`, `HomeScreen`, `AboutScreen`, `ProductDetailScreen`, `OrderScreen`, and `SiteFooter`.
- `PATCH /company-profile` *(Protected)* — Updates company profile fields from the Admin Dashboard.

#### `CompanyProfile` Schema
```typescript
export class CompanyProfile {
  brandName: string;             // 'MADU PETANI'
  logoUrl: string;
  announcementText: string;      // Top announcement bar text
  whatsappNumber: string;        // e.g., '6281234567890'
  whatsappTemplate: string;      // e.g., 'Halo Madu Petani, saya ingin memesan {product} ({size})...'
  instagramUrl: string;          // 'https://www.instagram.com/madupetani_'
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  aboutTitle: string;
  brandOverview: string;
  brandStory: string;
  aboutImageUrl: string;
  aboutImageAlt: string;
  vision: string;
  values: string;
  addressText: string;
  operatingHours: string;
  trustPillars: { title: string; description: string }[];
  testimonials: { customerName: string; variantBought: string; quote: string }[];
}
```

---

## 3. Frontend Component & Routing Map (`frontend/src/`)

| Route | Component | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `HomeScreen.tsx` | Public | Hero, Featured Products, 4-Pillar Trust Grid, Provenance Story, Testimonials |
| `/products` | `ProductScreen.tsx` | Public | Full honey catalog with category pills & `?search=` query filtering |
| `/products/:slug` | `ProductDetailScreen.tsx` | Public | Packshot gallery, `ml` volume selector pills, collapsible details, WhatsApp CTA (**excluded from top Navbar**) |
| `/about` | `AboutScreen.tsx` | Public | Dynamic brand overview, Sulawesi provenance story, vision, values, trust pillars, and business details |
| `/order` | `OrderScreen.tsx` | Public | Accessible order/inquiry form, WhatsApp CTA, Instagram & store hours |
| `/admin/login` | `AdminLoginScreen.tsx` | Public | Clean login portal for the UMKM owner |
| `/admin` | `AdminDashboardScreen.tsx` | Protected | No-Code CMS with **Kelola Produk** (CRUD + image upload) and **Profil Perusahaan** tabs |

### Frontend TypeScript Conventions
- Use `.tsx` for React components and pages, including `App.tsx` and `main.tsx`.
- Use `.ts` for data helpers, localStorage services, and shared domain types under `src/types/`.
- Keep TypeScript strict, type UI props and DOM events, and narrow optional or nullable values without `any`.

### Key Shared Components
- `components/layout/Navbar.tsx`: Renders top announcement bar, `MADU PETANI` brand logo, navigation links (`Home`, `Products`, `About Us`, `Order / Contact` — strictly omitting `Product Detail`), `NavbarSearch.tsx`, and a right-side Profile icon linking to `/admin/login` (or `/admin` for an active session).
- `components/layout/NavbarSearch.tsx`: Debounced (`250ms`) live search input with instant dropdown preview (max 5 results) and `Enter` key routing to `/products?search=...`.
- Frontend data services and helpers use `.ts`, with shared domain types exported from `src/types/index.ts`.
