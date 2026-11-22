# Project Overview

**MADU PETANI** is an Indonesian UMKM that promotes and sells authentic honey products sourced from Sulawesi. This project delivers a modern, editorial product branding and catalog storefront paired with a **No-Code Admin Content Management Panel**, empowering non-technical business owners (0 coding knowledge) to independently manage product listings, upload product photography, and update company information.

# Project Goals

- Establish a trustworthy, modern online brand presence for MADU PETANI inspired by clean D2C honey e-commerce standards.
- Provide seamless product discovery through an integrated **Navbar Product Search** and intuitive category/nectar filtering.
- Empower non-technical business owners (0 coding knowledge) to manage product catalogs, upload images, and edit business profiles via a secure **Admin Dashboard**.
- Provide frictionless customer ordering paths via pre-filled WhatsApp CTAs and an accessible Order/Contact inquiry form.

# Target Users

1. **Customers / Visitors:** People exploring MADU PETANI, searching for specific honey variants, inspecting product provenance/details, and initiating orders.
2. **Business Owner (Admin):** Non-technical UMKM owner (0 coding knowledge) who requires an intuitive visual interface in Bahasa Indonesia to sign in, upload honey photos, edit product details/prices, and update company contact information.

# Scope

## In Scope

- **Public Storefront:**
  - Top announcement strip, brand introduction, 4-pillar purity guarantees, provenance storytelling, and customer testimonials (dynamically editable by Admin).
  - Product catalog with category filtering (`All`, `Madu Hutan`, `Madu Ternak`).
  - **Navbar Live Search Bar** on the storefront for instant product lookup.
  - Public About Us page (`/about`) with dynamic brand overview, Sulawesi provenance and farmer partnership story, vision, values, quality pillars, and business details.
  - **Product Detail Page (`/products/:slug`)** accessed via product cards or search results (**excluded from the top-level navbar**).
  - Accessible Order/Contact form, 1-click pre-filled WhatsApp ordering CTA, and official Instagram integration (`@madupetani_`).
- **Admin No-Code CMS:**
  - Protected Admin Sign-In (`/admin/login`).
  - Visual Product Manager (Create, Read, Update, Delete products + direct image file upload with live preview).
  - Visual Company & Storefront Settings Editor (update WhatsApp number, message template, announcement text, brand story, and operating hours without code).
  - Company profile fields for the About Us page, including overview, story, vision, values, contact details, and operating hours.

## Out of Scope

- Public customer account registration and login.
- Multi-item shopping cart drawer and automated payment gateway integration.
- Recurring subscription billing, multi-currency conversion, and loyalty point widgets.

# Pages & Navigation Architecture

## Public Pages
1. **Home (`/`)** — Top announcement bar, editorial hero, featured products, 4-pillar trust grid, Sulawesi provenance story, customer reviews, and ordering entry points.
2. **Products (`/products`)** — Full honey catalog with visual category filter bar and search query support.
3. **Product Detail (`/products/:slug`)** — Dedicated view for a selected honey variant with gallery, volume selector pills, collapsible detail accordions, and direct WhatsApp CTA (**excluded from top-level Navbar**).
4. **Order / Contact (`/order`)** — Accessible order/inquiry form, WhatsApp CTA, Instagram link, and confirmed business contact details.
5. **About Us (`/about`)** — Dynamic company overview, Sulawesi provenance story, farmer partnership, vision, values, quality pillars, and business contact details.

## Admin Pages (Protected)
6. **Admin Sign In (`/admin/login`)** — Clean, simple authentication form for the business owner.
7. **Admin Dashboard (`/admin`)** — No-code control panel with tabs for **Kelola Produk** (CRUD honey items & upload photos) and **Profil Perusahaan** (edit brand copy, About Us story, vision, values, WhatsApp destination, and store details).

## Global Navbar Structure (Public)
- **Left:** Brand Logo (`MADU PETANI`)
- **Center:** Navigation Links (`Home`, `Products`, `About Us`, `Order / Contact`) — *Note: `Product Detail` is strictly omitted from the top navbar.*
- **Right:** Integrated **Product Search Input** (`NavbarSearch`) + Profile icon linking to `/admin/login` (or `/admin` when an admin session is active).

## Visual Design Tokens
- Main canvases: Warm Cream `#FAF8F5` and Pure White `#FFFFFF`.
- Dark surfaces: Forest Green `#1E3A2F` (`bg-brand-forest`), with `#162C23` hover states.
- Ink `#141414` is reserved for text on light backgrounds; Honey Gold `#F5B800` is the primary accent.

# Initial Seed Products

1. **Apis Dorsata Nektar Kelapa** — Category: `Madu Hutan` | Nectar: `Kelapa` | Size: `250 ml` | Price: `Rp95.000`
2. **Apis Mellifera Nektar Kaliandra** — Category: `Madu Ternak` | Nectar: `Kaliandra` | Size: `250 ml` | Price: `Rp90.000`
3. **Apis Mellifera Nektar Karet** — Category: `Madu Ternak` | Nectar: `Karet` | Size: `250 ml` | Price: `Rp80.000`
4. **Apis Mellifera Nektar Akasia** — Category: `Madu Ternak` | Nectar: `Akasia` | Size: `250 ml` | Price: `Rp70.000`
5. **Dorsata-Kolaka** — Category: `TBD` | Origin: `Kolaka, Sulawesi` | Size: `TBD` | Price: `TBD` | Image: `assets/images/products/dorsata-kolaka.jpg`

# Functional Requirements

## Public Storefront
- **FR-01:** The top-level Navbar must display `Home`, `Products`, `About Us`, and `Order / Contact` links alongside an integrated **Search Product** input and a right-side Profile icon linking to `/admin/login` (or `/admin` for an active admin session), and must **not** include `Product Detail` as a top-level link.
- **FR-02:** Typing at least 2 characters into the Navbar Search input must display an instant dropdown preview matching product name, nectar type, category, or origin, and pressing `Enter` must filter `/products?search=<query>`.
- **FR-03:** Clicking any product card or search dropdown row must navigate to `/products/:slug` (or `/products/:id`).
- **FR-04:** The `Product Detail` page must display product photography, name, category badge, origin, size/price options (or `TBD` if unconfirmed), collapsible details, and a pre-filled WhatsApp ordering CTA.
- **FR-05:** The `Order / Contact` page must provide an accessible form (`label` paired with matching `for` and `id` attributes), the official Instagram link (`https://www.instagram.com/madupetani_`), and dynamic business contact details.
- **FR-11:** The public About Us page (`/about`) must display company profile information dynamically, including brand overview, provenance story, vision, values, trust pillars, address, and operating hours.

## Admin No-Code CMS
- **FR-06:** Unauthenticated access to `/admin` must redirect to `/admin/login`. Valid credentials must grant access to the Admin Dashboard.
- **FR-07:** Authenticated admins must be able to add, edit, and delete honey products via visual forms without writing code.
- **FR-08:** Admins must be able to upload product and brand photos directly from their device via drag-and-drop or file picker with instant visual preview.
- **FR-09:** Authenticated admins must be able to update company profile data (announcement text, hero copy, About Us overview and title, brand story, vision, values, quality pillars, WhatsApp number, message template, address, and operating hours) and see changes reflected immediately on the public storefront.
- **FR-10:** All admin UI controls must use plain, non-technical Bahasa Indonesia labels with confirmation prompts before deleting any record.

# Non-Functional Requirements

- **NFR-01 (No-Code Usability):** The Admin Panel must never expose raw JSON, file paths, or developer terminology to the business owner.
- **NFR-02 (Responsive & Accessible):** Both storefront and admin views must adapt cleanly across mobile and desktop viewports using semantic HTML5 elements (`header`, `nav`, `main`, `article`, `footer`) and descriptive `alt` text.
- **NFR-03 (Maintainability):** Follow KISS and YAGNI principles within a clean monorepo structure (`frontend/` + `backend/`).
