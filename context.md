# Project Context & Change Log — Leela Realty

> **Maintenance Rule:** Update this file after every change made to the repository (features, fixes, config/dependency updates, and documentation changes) with the date/time, summary of changes, modified/added files, and verification results.

## Project Overview

- **Repository:** `https://github.com/Cono-Configuration/Leela-Realty`
- **Stack:** Next.js (^16.5.3, App Router), React 19, TypeScript (~6.0.2), `lucide-react`, `oxlint`
- **Hosting Target:** Hostinger Node.js App (`npm run build` + `npm run start`, SSR enabled)
- **Scripts (`package.json`):**
  - `npm run dev` — Next.js development server (`next dev`)
  - `npm run build` — Next.js production build & TypeScript check (`next build`)
  - `npm run start` — Next.js Node.js production server (`next start`)
  - `npm run lint` — `oxlint`

### Key Structure

- `next.config.ts` — Next.js configuration (`poweredByHeader: false`, `images: { unoptimized: true }`)
- `public/` — Static assets (`images/hero.jpg`, `hero-villa-dusk.jpg`, `logo-full.png`, `logo-mark.png`, `favicon.svg`, `icons.svg`)
- `src/app/` — App Router entry points and SEO routes:
  - `layout.tsx` — Root layout, global CSS, Google Fonts, `metadataBase`, favicon, `EnquiryProvider`, `Navbar`, `SiteMain`, `Footer`
  - `page.tsx` (`/`) — Home page (`Hero`, `OurPartners`, `PropertyFinder`, `GetInTouchSection`)
  - `about/page.tsx` (`/about`) — About Us page
  - `projects/page.tsx` (`/projects`) — Server-rendered Projects portfolio with search param filtering, sort bar, and pagination
  - `projects/[slug]/page.tsx` (`/projects/[slug]`) — Project detail pages (`yashodhan`, `kiara`, `aum-residences`, `fia-aangan`, `jeevika-heights`, `shops-and-commercial`)
  - `contact/page.tsx` (`/contact`) — Contact details & WhatsApp enquiry form
  - `not-found.tsx` — Branded 404 page
  - `sitemap.ts` (`/sitemap.xml`) & `robots.ts` (`/robots.txt`) — Dynamic SEO metadata routes
- `src/components/home/` — `Hero`, `About`, `OurPartners`, `AboutPageBanner.css`
- `src/components/layout/` — `SiteMain`, `Navbar`, `Footer`, `GetInTouchSection`
- `src/components/portfolio/` — `Projects`, `ProjectsPageClient`, `ProjectCard`, `ProjectDetailClient`, `PropertyFinder`, and CSS files
- `src/components/contact/` — `ContactFormClient`, `ContactPage.css`
- `src/components/providers/` — `EnquiryProvider`
- `src/components/ui/` — `Button`, `EnquiryPanel`, `Reveal`
- `src/data/` — `projects.ts` (includes `slug` and `getProjectBySlug`), `partners.ts`, `siteConfig.ts`
- `src/lib/` — `siteUrl.ts`
- `src/styles/` — `variables.css`, `global.css`
- `docs/plans/` — Implementation plan and task tracker (`task.md`)

---

## Change Log

### 2026-12-28 02:15 IST — Convert Project from React + Vite to Next.js (App Router, TypeScript)
- **Framework & Package Migration (`package.json`, `next.config.ts`, `tsconfig.json`, `.oxlintrc.json`, `.gitignore`):**
  - Uninstalled `vite`, `@vitejs/plugin-react`, and `react-router-dom`; installed `next` (`^16.5.3`) with `dev`, `build`, `start`, and `lint` scripts configured for Hostinger Node.js hosting.
  - Added `next.config.ts` (`poweredByHeader: false`, `images: { unoptimized: true }`), configured Next.js TypeScript `tsconfig.json` (`@/*` alias -> `./src/*`), updated `.oxlintrc.json` for App Router exports (`src/app/**`) and `.next`/`.agents` ignores, and updated `.gitignore` + `.agent/AGENTS.md` (port `3000`).
  - Removed obsolete Vite/SPA files: `index.html`, `vite.config.ts`, `tsconfig.app.json`, `tsconfig.node.json`, `vercel.json`, `public/_redirects`, `src/main.tsx`, `src/App.tsx`, `src/components/layout/Layout.tsx`, and `src/pages/`.
- **App Router Pages, SEO & Project Detail Routes (`src/app/`, `src/lib/siteUrl.ts`, `src/data/projects.ts`):**
  - Migrated `/`, `/about`, `/projects`, and `/contact` to App Router Server Components with per-page `title`, `description`, `openGraph`, and `alternates.canonical` metadata (`metadataBase` in `src/app/layout.tsx`).
  - Added `slug` and `getProjectBySlug` to `src/data/projects.ts` (`yashodhan`, `kiara`, `aum-residences`, `fia-aangan`, `jeevika-heights`, `shops-and-commercial`) and created `/projects/[slug]` (`src/app/projects/[slug]/page.tsx`, `ProjectDetailClient.tsx`, `ProjectDetail.css`) with `generateStaticParams`, dynamic `generateMetadata`, project overview, MahaRERA details + QR image fallback, direct call/WhatsApp/Enquiry drawer actions, `"Explore More Projects"`, and `not-found.tsx`.
  - Added dynamic `src/app/sitemap.ts` (`/sitemap.xml`) and `src/app/robots.ts` (`/robots.txt`) resolving `NEXT_PUBLIC_SITE_URL` or incoming request host headers.
- **Client Components & SSR Asset Fallbacks (`src/components/`):**
  - Added `EnquiryProvider` (`useEnquiry()`) and `SiteMain`, migrated `Navbar`, `Footer`, `Hero`, `OurPartners`, `PropertyFinder`, `GetInTouchSection`, `ProjectCard` (now linking image, title, and `"View Details"` to `/projects/[slug]`), `ProjectsPageClient`, `ContactFormClient`, and `Reveal` (fixing SSR hydration state and `requestAnimationFrame` reduced-motion fallback), and replaced all `import.meta.env.BASE_URL` references with root paths (`/...`).
  - Fixed pre-hydration missing-asset detection (`img.complete && img.naturalWidth === 0` in `useEffect`) in `ProjectCard.tsx`, `ProjectDetailClient.tsx`, and `OurPartners.tsx` so missing QR and partner logo files hide cleanly / display `"Partner logo"` placeholders under SSR.
- **Missing Image Assets (unchanged):** `public/images/qr-kiara.png`, `public/images/qr-aum.png`, `public/images/qr-aangan.png`, `public/images/qr-jeevika.png`, and `public/images/partners/partner-1.png`..`partner-4.png` are not yet added in `public/`.
- **Verification:** `npm run lint` (`oxlint`: 0 errors, 2 warnings on `EnquiryProvider.tsx` `useEnquiry` export & pre-existing `Footer.tsx` `Date`), `npm run build` (`next build` + `tsc`: exit 0), SSR `Invoke-WebRequest` checks on `/`, `/about`, `/projects`, `/projects/kiara`, `/projects/yashodhan`, `/contact`, `/sitemap.xml`, `/robots.txt` (all HTTP 200 with page-specific titles/descriptions), and headless browser verification (`1366x900` desktop & `375x812` mobile: 0 console errors, 0 horizontal overflow, Hero search -> `/projects`, `/projects/kiara` detail & Enquiry drawer, and clean missing-QR / partner-placeholder rendering).

### 2026-12-27 23:33 IST — Auto-Start Vite Dev Server Rule & Active Dev Server
- **Workspace Rules (`.agent/AGENTS.md`):** Added a `Dev Server Startup` rule instructing every new chat in this workspace to check port `5173` and start `npm run dev` immediately as a background daemon if not already running.
- **Dev Server:** Started `npm run dev` (`vite`) in the background (`http://localhost:5173/`).

### 2026-12-27 23:28 IST — Remove All Google Drive Links
- **Project Data (`src/data/projects.ts`):** Removed `drive` from the `Project` interface and all 6 `drive.google.com` URLs; updated Yashodhan and Kiara descriptions to remove `"project media"` phrasing.
- **Project Cards (`src/components/portfolio/ProjectCard.tsx`, `ProjectCard.css`):** Removed the `"Project Media"` Drive link button and updated `.project-actions` so the `"Enquire"` button spans full width cleanly.
- **Verification:** `Select-String` across `src`, `index.html`, and `public` confirmed 0 remaining `drive.google` or `Project Media` references; `npm run lint` (0 errors, 2 pre-existing warnings) and `npm run build` passed.

### 2026-12-27 18:00 IST — Our Partners Section on Home & Hero Search -> `/projects`
- **Partner Data & Section (`src/data/partners.ts`, `src/components/home/OurPartners.tsx`, `OurPartners.css`):**
  - Created `src/data/partners.ts` referencing `public/images/partners/partner-1.png`..`partner-4.png` with neutral `Partner 1`..`Partner 4` / `Partner Association` entries (no invented names, logos, or numbers).
  - Created `OurPartners` with deep navy (`#0F1B3D`) background, soft top gradient feather from Hero (`.partners-section::before` + `#071024 -> #0F1B3D`), gold `"TRUSTED ASSOCIATIONS"` label, `Libre Caslon Display` `"Our Partners"` heading, an endless CSS marquee logo slider that pauses on hover/focus and collapses to a static row under `prefers-reduced-motion: reduce`, and a full-width grid of partner cards with gold border glow and `-6px` lift on hover plus clearly marked `"Partner logo"` fallback placeholders when image files are missing.
- **Home & Projects Routing (`src/App.tsx`, `src/components/home/Hero.tsx`, `Hero.css`, `src/pages/ProjectsPage.tsx`, `ProjectsPage.css`, `PropertyFinder.tsx`, `PropertyFinder.css`):**
  - Replaced `Projects` on `/` with `OurPartners`, switched `PropertyFinder` on `/` to `variant="ivory"` so `/` alternates Deep Navy (`OurPartners`) -> Ivory (`PropertyFinder`) -> Deep Navy (`GetInTouchSection`) -> Midnight Navy (`Footer`).
  - Updated Hero search (`handleSearchProjects` in `src/App.tsx`) to navigate directly to `/projects` with chosen query params (`bhk`, `location`, `type`), and updated `ProjectsPage` to read and sync `useSearchParams` filters (`Clear filters` button when Hero constraints are active); `"View Projects"` continues linking directly to `/projects`.
- **Missing Partner Logo Files:** `public/images/partners/` does not yet exist (`partner-1.png` through `partner-4.png` missing; `"Partner logo"` placeholders displayed).
- **Verification:** `npm run lint` (0 errors, 2 warnings: pre-existing `Footer.tsx` `Date` warning + `.agents/skills/design-system/scripts/generate-tokens.cjs` unused variable) and `npm run build` passed after final edit; browser verified `OurPartners` slider/hover/placeholders, `"View Projects"` -> `/projects`, `"2 BHK" + "Palghar West"` Hero search -> `/projects?bhk=2&location=Palghar+West`, and `375px` mobile layout prior to the final seam-feather CSS polish (`OurPartners.css::before` and `Hero.css` `.hero-rep-label` `z-index: 2`), after which `npm run lint` and `npm run build` re-ran and passed.

### 2026-12-27 17:32 IST — UI/UX Pro Max Audit & Premium Brand Polish
- Installed `ui-ux-pro-max-cli` and initialized `.agents/skills/ui-ux-pro-max`, unified `#0F1B3D` / `#E0AD55` / `Libre Caslon Display` + `Inter` tokens, added `Reveal` scroll fade-in with `prefers-reduced-motion`, fixed `PropertyFinder` padding, upgraded `ProjectCard` images/hover/alignment, added `GetInTouchSection`, and enforced `>= 44px` mobile touch targets.

### 2026-12-27 16:22 IST — Separate Home (`/`) and About (`/about`) Pages
- Added `/about` (`AboutPage` with `#0F1B3D` banner + `<About />`), removed `<About />` from `/`, updated Navbar link order (`Home`, `About Us`, `Projects`, `Contact`) with current-page-only underline, and updated Footer Quick Links.

### 2026-12-27 16:12 IST — Multi-Page Routing (`/`, `/projects`, `/contact`)
- Installed `react-router-dom`, added `/projects` (`ProjectsPage` with Sort Bar, filter buttons, count, empty state, and `"Load more"` after 9) and `/contact` (`ContactPage` with `siteConfig` details and WhatsApp enquiry form), plus `vercel.json` and `public/_redirects`.

### 2026-12-27 15:52 IST — Remove Services Link from Navbar
- Removed `{ label: 'Services', href: '#projects' }` from `NAV_LINKS` in `src/components/layout/Navbar.tsx`.

### 2026-12-27 15:47 IST — Custom Uploaded Hero Background Image
- Replaced `public/images/hero.jpg` verbatim with the user-uploaded background image (`200,929` bytes) and removed the CSS `brightness(1.12)` filter from `src/components/home/Hero.css`.

### 2026-12-27 15:45 IST — Libre Caslon Display Hero & Transparent Navbar Redesign
- Added `Libre Caslon Display` to `index.html`, built transparent navbar (`#0F1B3D`, `#E0AD55`, `#FFFFFF`), two-line headline (`Spaces that build` / `your future.`), and frosted 3-dropdown search bar.

### 2026-12-24 03:30 IST — Target Design Match (Transparent Navbar, 96px Inter 700 Headline & White Dusk Villa)
- Superseded by the Libre Caslon Display & 3-dropdown search bar redesign above.

### 2026-12-24 03:20 IST — Twilight Villa Hero, Navbar & Working Homes Search Bar
- Wired `Get in Touch` to `EnquiryPanel` and lifted `ProjectFilter` state to `App.tsx`.

### 2026-12-24 02:38 IST — Lightened Navy & Gold Theme (Ivory, Pale Blue & White Surfaces)
- Added ivory (`#faf8f2`), pale blue (`#eef2fb`), white (`#ffffff`), `#041644`, `#4a5578`, `#8a6a14`, and `#e3e0d4` tokens; lightened About, Projects, Property Finder, and Enquiry Panel.

### 2026-12-24 02:36 IST — Navy & Gold Restyle, Brand Logos, Fonts & Footer Anchor
- Saved `public/logo-full.png` and `public/logo-mark.png` verbatim; updated `index.html` favicon and Google Fonts; added `id="contact"` to `<footer>`.

### 2026-12-24 02:28 IST — Project Listings, BHK/Shops Filters & MahaRERA Details
- Updated `src/data/projects.ts` with `id`, `area`, `homes`, `bhk`, and `rera`; replaced filters with `All`, `1 BHK`, `2 BHK`, `3 BHK`, `Shops`; added MahaRERA links/QR hooks and disclaimer in `Projects.tsx`/`ProjectCard.tsx`.
- **Missing QR Assets:** `public/images/qr-kiara.png`, `public/images/qr-aum.png`, `public/images/qr-aangan.png`, `public/images/qr-jeevika.png`.

### 2026-12-24 02:27 IST — Initial Workspace Setup
- Cloned `https://github.com/Cono-Configuration/Leela-Realty` into `e:\leela realestate`, installed npm dependencies, and created `context.md`.
