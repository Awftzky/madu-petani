# Hilltop Honey (`lovehilltop.com`) UI/UX & Architecture Blueprint for `madu-petani`

**Target System:** `madu-petani` (React + Vite + Tailwind CSS + React Router | NestJS REST API)  
**Reference Benchmark:** Hilltop Honey (`https://lovehilltop.com`) — Shopify-based D2C natural honey storefront.

---

## 1. Navigation & Search UX Audit

### Hilltop Honey Observation (`lovehilltop.com`)
- **Top Announcement Bar:** Full-width `#000000` (deep charcoal `#181818`) utility strip (`height: ~36px`) pinned above the main header displaying a single high-contrast value proposition (`FREE SHIPPING ON ALL ORDERS OVER £30` in uppercase sans-serif `#FFFFFF`).
- **Main Header Layout (3-Zone Horizontal Flex/Grid):**
  - **Left Zone (Primary Navigation):** `SHOP` (mega-menu dropdown grouped by *All Honey*, *By Manuka Grade*, and *Other Favourites*), `ABOUT US` (dropdown with brand story & traceability links), and `ENERGY GEL RESEARCH`.
  - **Center Zone (Brand Anchor):** Centered monochrome vector crest logo (`HILLTOP` inside a beehive emblem) acting as the `Home` route (`/`).
  - **Right Zone (Conversion Pills & Utility Icons):** High-contrast pill buttons (`Save 10%` in `#FACC15` yellow with dark border, `Wholesale` in `#FACC15` pill) followed by minimalist stroke icons (`Search` magnifying glass, `Log in` user outline, `Cart` bag outline).
- **Mobile Drawer Behavior:** Collapses left navigation and pill CTAs into a slide-out hamburger drawer with nested accordion sub-menus, keeping the centered logo and right-side Search icons persistent in the sticky header.
- **Footer Architecture:** Organized into brand navigation columns, customer info/authenticity links, physical location (`FIND US`), and social channels.

### `madu-petani` Navbar & Instant Search Architecture
Per project requirements, `Product Detail` (`/products/:slug`) is excluded from top-level navigation and accessed strictly via Product Cards or Navbar Search results.

The implemented navigation order is `Home`, `Products`, `About Us`, and `Order / Contact`, followed by the live search field and a Profile icon on its right. The icon opens `/admin/login`, or `/admin` when an admin session is active. Product Detail remains excluded from the top-level navigation.

- **Header Layout (`Navbar.jsx`):**
  - **Top Announcement Bar:** Editable promo/trust message from CMS (e.g., `100% MADU HUTAN & TERNAK MURNI SULAWESI • PANEN LESTARI LANGSUNG DARI PETANI`).
  - **Main Bar:** Brand Logo (`MADU PETANI`) on the left, core links (`Home` `/`, `Products` `/products`, `About Us` `/about`, `Order / Contact` `/order`) in the center-left, and an **integrated live Search Input** with a right-side Profile icon on the right.
- **Navbar Search Component (`NavbarSearch.jsx`) Behavior:**
  1. **State & Debouncing:** Controlled input (`query`) debounced at `250ms` filtering cached products or querying `GET /products?search=<query>` (matching `name`, `nectarType`, `category`, and `origin`).
  2. **Instant Dropdown Popover:** Renders immediately below the input when `query.trim().length >= 2` and input is focused. Displays up to **5 matching product rows**, each containing:
     - `40x40px` rounded thumbnail (`imageUrl`)
     - Product Title + Category badge (`Madu Hutan` / `Madu Ternak`)
     - Volume (`ml`) & formatted IDR price (`Rp 95.000`)
  3. **Interaction & Keyboard Navigation:**
     - Clicking a row navigates directly to `/products/:slug` and closes/clears the dropdown.
     - Pressing `Enter` navigates to `/products?search=<query>` to show full filtered results.
     - Clicking outside or pressing `Escape` dismisses the popover.
  4. **Mobile Adaptation:** Below `md` (`768px`), renders an inline compact search bar or toggleable full-width search input directly beneath the navbar so mobile users can search without opening the hamburger drawer.

---

## 2. Visual Design System & Brand Tokens

### Hilltop Honey Visual Audit
- **Color Palette:**
  - **Canvas / Primary Surface:** Crisp Pure White (`#FFFFFF`) and Warm Off-White/Cream (`#FAF8F5`) for alternating content bands.
  - **Primary Typography & Borders:** Stark Ink Black (`#111111` / `#141414`) creating editorial, high-contrast legibility.
  - **Brand Accent (Honey Gold):** Vibrant Amber-Yellow (`#F5B800` / `#FACC15`) used on CTA pills, product card hover backdrops, and promotional badges.
  - **Secondary Earth/Botanical Tones:** Warm Amber (`#C87D14`) for liquid honey photography and Forest Dark Green (`#1E3A2F`) for wild forest (`Madu Hutan`) badges.
- **Typography Pairings:**
  - **Display / Headings:** Condensed, heavy grotesque uppercase (`Barlow Condensed` / `Oswald`) for high-impact section headers (`KOLEKSI MADU KAMI`, `KENAPA MEMILIH MADU PETANI?`).
  - **Body & UI Controls:** Clean geometric sans-serif (`Plus Jakarta Sans` / `Inter`) for product descriptions, variant pills, and pricing.
- **Shape, Borders & Elevation:**
  - **Card Containers:** Soft rounded rectangles (`rounded-2xl` / `16px`) with subtle light-gray borders (`#E5E7EB`) or warm cream/gold studio card backgrounds.
  - **Buttons & Pills:** Full-pill (`rounded-full`) for promo badges and size chips; medium-rounded (`rounded-lg`) uppercase bold buttons for primary card actions.

### Tailwind CSS Theme Tokens (`frontend/src/index.css`)
```css
@theme {
  --color-brand-gold: #F5B800;
  --color-brand-gold-hover: #D9A300;
  --color-brand-amber: #C87D14;
  --color-brand-ink: #141414;
  --color-brand-cream: #FAF8F5;
  --color-brand-forest: #1E3A2F;
  --color-brand-forest-hover: #162C23;
  --color-brand-muted: #6B7280;
  --color-brand-border: #E5E7EB;

  --font-display: "Barlow Condensed", "Oswald", sans-serif;
  --font-sans: "Plus Jakarta Sans", "Inter", sans-serif;
}
```

For the MADU PETANI storefront, Forest Green (`#1E3A2F`, `bg-brand-forest`) is the primary dark surface color, including announcement, hero, and footer bands; use `#162C23` for forest hover states. Keep Ink (`#141414`) for text on cream or white backgrounds. The black announcement strip described in the reference audit is a Hilltop observation, not an adopted MADU PETANI surface token.

### Two-Tier Value Marquee & Footer
- Place a full-width Forest Green strip directly above the footer. It repeats four uppercase guarantees—`100% MURNI TANPA CAMPURAN`, `PANEN LESTARI SULAWESI`, `LANGSUNG DARI PETANI LOKAL`, and `MADU HUTAN & TERNAK`—with small inline SVG marks and white/gold type.
- Use Honey Gold (`#F5B800`) for the responsive four-column footer body, with Ink (`#141414`) text. The columns contain brand navigation, honey collection links, dynamic address/hours/WhatsApp details, and a WhatsApp CTA plus the official Instagram link.
- Read contact values from `companyApi.js` so Admin Panel profile edits appear in the footer. Finish with a subtle top border and a sub-footer containing the 2026 brand line and Admin Sign-In link. Do not add newsletter forms or payment logos.

---

## 3. Page-by-Page Feature & Section Breakdown

### About Us (`/about`)
- Editorial Forest Green header followed by Warm Cream and white content sections.
- Read the company overview, About Us title, brand story, vision, values, trust pillars, image, address, and operating hours from `companyApi.js`.
- Company copy and business details are editable in the no-code Admin Dashboard. CTAs lead to `/products` and `/order`.

### A. Homepage (`/`)
1. **Hero Banner:** Full-bleed macro honey visual with bold display headline, trust sub-headline, and primary CTA (`LIHAT KOLEKSI MADU`).
2. **Horizontal Category Strip:** Scrollable/clickable pill bar (`Semua`, `Madu Hutan`, `Madu Ternak`) for zero-friction filtering.
3. **Featured Products Grid:** 4-column showcase of Admin-featured honey variants with pricing and quick-detail routing.
4. **"Kenapa Memilih Madu Petani?" 4-Pillar Trust Grid:** 4 icon-backed blocks (*100% Murni Tanpa Campuran*, *Panen Lestari Petani Lokal*, *Kaya Enzim Alami*, *Asal Panen Jelas dari Sulawesi*) to overcome consumer skepticism regarding adulterated honey.
5. **Infinite Marquee Trust Ticker:** Bold repeating horizontal strip (`MURNI DARI SULAWESI • TANPA CAMPURAN • PANEN LESTARI • LANGSUNG DARI PETANI`).
6. **Provenance & Beekeeper Storytelling:** Split editorial block telling the story of Sulawesi honey farmers and ethical harvesting.
7. **Customer Testimonials Strip:** Clean cards displaying Admin-curated buyer reviews.

### B. Catalog / Products Page (`/products`)
- **Header & Category Bar:** Bold uppercase title, concise brand value statement, and clickable category/search filter bar.
- **Grid Layout:** Responsive 4-column desktop grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`).
- **Product Card Anatomy:**
  1. **Card Media Box:** Rounded container (`rounded-2xl`) with warm studio backdrop and centered bottle photograph (`group-hover:scale-105 transition-transform`).
  2. **Category & Nectar Metadata:** e.g., `Madu Hutan • Nektar Kelapa • 250 ml`.
  3. **Product Title:** Bold heading (`Apis Dorsata Nektar Kelapa`).
  4. **Price Display:** Prominent bold IDR price (`Rp95.000` or `Harga TBD`).
  5. **Primary Action Button:** Full-width bold button (`Lihat Detail`).

### C. Product Detail Page (`/products/:slug`)
- **2-Column Asymmetric Split (55% Media / 45% Buy Box on Desktop):**
  - **Left Column (Media Gallery):** Large primary packshot frame with thumbnail switcher.
  - **Right Column (Product Info & Conversion Box):**
    1. **Category / Origin Breadcrumb & Badge:** e.g., `Madu Hutan • Kolaka, Sulawesi`.
    2. **Product Title & Price:** Large display title (`H1`) + bold IDR price.
    3. **Interactive Volume Selector Pills:** Clickable size chips (`250 ml`, `500 ml`, `1000 ml`) that dynamically update displayed price and WhatsApp message payload.
    4. **Primary & Secondary CTAs:**
       - Primary: High-contrast `Pesan via WhatsApp` button opening `https://wa.me/<number>?text=...` pre-filled with product name, selected size, and price.
       - Secondary: Outline button `Pesan via Form` linking to `/order?product=<slug>`.
    5. **Inline Trust Micro-Badges:** 3-column mini-bar below CTA (*100% Murni*, *Panen Petani Sulawesi*, *Packing Aman*).
    6. **Collapsible Accordions:** Expandable sections for *Deskripsi & Profil Rasa*, *Manfaat & Cara Konsumsi*, and *Cerita Panen & Penyimpanan*.

---

## 4. Feature Gap & Suitability Matrix for `madu-petani`

| Feature / Pattern from Hilltop Honey | Category | Architectural Decision & Implementation for `madu-petani` |
| :--- | :--- | :--- |
| **Top Announcement Bar** | **[MUST ADOPT]** | Single high-contrast dark bar at top of viewport for active promos or purity guarantees; editable by Admin. |
| **Navbar Live Instant Search** | **[MUST ADOPT]** | Dropdown preview showing thumbnail, title, nectar/category, ml size, and IDR price on keystroke (`>= 2` chars). |
| **Visual Category Filter Strip** | **[MUST ADOPT]** | Horizontal clickable pill bar on `/products` to filter by `Semua`, `Madu Hutan`, and `Madu Ternak`. |
| **4-Pillar Trust & Purity Section** | **[MUST ADOPT]** | Dedicated homepage band highlighting raw purity and direct Sulawesi farmer partnerships. |
| **Clean Packshot Card + Variant Pills** | **[MUST ADOPT]** | High-contrast cream/gold card surfaces and clickable `ml` volume selector chips on Product Detail. |
| **Provenance Storytelling Block** | **[MUST ADOPT]** | Homepage & PDP narrative detailing Sulawesi forest/farm origins and harvesting ethics. |
| **Checkout & Cart Drawer** | **[ADAPT FOR UMKM]** | Replace multi-step cart, customer login, and payment gateway with 1-Click Pre-filled WhatsApp Order + lightweight Order/Contact Form (`/order`). |
| **Trace Your Honey QR Lookup** | **[ADAPT FOR UMKM]** | Replace complex batch QR app with a CMS-editable "Asal Panen & Nektar" provenance badge & accordion on every PDP. |
| **Customer Reviews Widget** | **[ADAPT FOR UMKM]** | Replace third-party review SaaS with 3–4 Admin-curated customer testimonials stored in `CompanyProfile`. |
| **Subscribe & Save Recurring Billing** | **[SKIP / OUT OF SCOPE]** | Requires payment gateway tokenization; violates KISS/YAGNI for an UMKM catalog. |
| **Multi-Currency & Loyalty Points** | **[SKIP / OUT OF SCOPE]** | `madu-petani` operates strictly in IDR (`Rp`) without public customer accounts. |
