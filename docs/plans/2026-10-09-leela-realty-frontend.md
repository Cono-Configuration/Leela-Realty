# Leela Realty React Conversion Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** Convert the existing single-file HTML/CSS/JS real-estate showcase into a complete, modular, and production-ready React frontend using Vite, while preserving the existing visual identity, data, and Vercel deployment.

**Architecture:** A Vite + React + TypeScript architecture with modular components. State is managed locally with React hooks. Static data (projects, site config) is decoupled from the UI. 

**Tech Stack:** React 18, Vite, TypeScript, Lucide React (for icons), Vanilla CSS / CSS Modules (to reuse existing CSS variables).

---

### Task 1: Project Initialization & Data Extraction

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`
- Create: `src/data/projects.ts`
- Create: `src/data/siteConfig.ts`

**Step 1: Write the initialization script (failing test equivalent)**
Run `npm create vite@latest . -- --template react-ts` (Note: we will need to force it or clear the directory carefully, but we'll manually set up `package.json` to be safe and preserve Git).

**Step 2: Run test to verify it fails**
Check for `package.json` missing React dependencies.

**Step 3: Write minimal implementation**
- Create the Vite `package.json` and install `react`, `react-dom`, `lucide-react`, and dev dependencies (`vite`, `@vitejs/plugin-react`, `typescript`).
- Extract the 6 project records from `index.html` into `src/data/projects.ts`.
- Extract contact details (email, phone, WhatsApp) into `src/data/siteConfig.ts`.

**Step 4: Run test to verify it passes**
Run `npm run build` to ensure the skeleton builds.

**Step 5: Commit**
```bash
git add package.json src/data
git commit -m "chore: initialize vite react-ts and extract static data"
```

### Task 2: Global Styling Setup

**Files:**
- Create: `src/styles/variables.css`
- Create: `src/styles/global.css`
- Create: `src/styles/responsive.css`

**Step 1: Write the failing test**
Attempt to import styles in `src/main.tsx` and observe missing files.

**Step 2: Run test to verify it fails**
Run `npm run build` -> Error missing CSS.

**Step 3: Write minimal implementation**
- Move the CSS variables, resets, and preloader styles from `index.html` to `variables.css` and `global.css`.
- Move media queries to `responsive.css`.

**Step 4: Run test to verify it passes**
Build succeeds.

**Step 5: Commit**
```bash
git add src/styles src/main.tsx
git commit -m "style: establish global css architecture"
```

### Task 3: Core Layout & Navigation

**Files:**
- Create: `src/components/Navbar/Navbar.tsx`, `Navbar.css`
- Create: `src/components/MobileMenu/MobileMenu.tsx`, `MobileMenu.css`
- Create: `src/components/Footer/Footer.tsx`, `Footer.css`

**Step 1: Write the failing test**
Mount `<Navbar />` in `App.tsx` (it doesn't exist).

**Step 2: Run test to verify it fails**
Build fails.

**Step 3: Write minimal implementation**
- Build Navbar with scroll behavior state (`isScrolled`).
- Build MobileMenu with open/close state.
- Build Footer using `siteConfig.ts` for contact links.

**Step 4: Run test to verify it passes**
Build succeeds and renders in dev.

**Step 5: Commit**
```bash
git add src/components src/App.tsx
git commit -m "feat: add navbar, mobile menu, and footer"
```

### Task 4: Content Sections (Hero, Intro, Experience, Statistics, Manifesto, About)

**Files:**
- Create: `src/components/Hero/Hero.tsx`
- Create: `src/components/Intro/Intro.tsx`
- Create: `src/components/Experience/Experience.tsx`
- Create: `src/components/Statistics/Statistics.tsx`
- Create: `src/components/Manifesto/Manifesto.tsx`
- Create: `src/components/About/About.tsx`

**Step 1: Write the failing test**
Add all sections to `App.tsx`.

**Step 2: Run test to verify it fails**
Build fails due to missing components.

**Step 3: Write minimal implementation**
- Implement each stateless/presentation component using the HTML structure from the original `index.html`.
- Maintain the exact copy, image URLs, and grid layouts.

**Step 4: Run test to verify it passes**
Build succeeds.

**Step 5: Commit**
```bash
git add src/components
git commit -m "feat: add static content sections"
```

### Task 5: Interactive Portfolio & Property Finder

**Files:**
- Create: `src/components/ProjectPortfolio/ProjectPortfolio.tsx`
- Create: `src/components/ProjectCard/ProjectCard.tsx`
- Create: `src/components/PropertyFinder/PropertyFinder.tsx`

**Step 1: Write the failing test**
Attempt to render `ProjectPortfolio` in `App.tsx`.

**Step 2: Run test to verify it fails**
Build fails.

**Step 3: Write minimal implementation**
- Implement state in `ProjectPortfolio` for `filter` (All, Residential, Commercial).
- Render `ProjectCard`s mapped from `projects.ts` data.
- Implement Property Finder selects and link it to local state (even if just UI level client-side filter logic).

**Step 4: Run test to verify it passes**
Build succeeds.

**Step 5: Commit**
```bash
git add src/components
git commit -m "feat: add portfolio filtering and property finder"
```

### Task 6: Overlays (Project Details, Lead Enquiry, Preloader, Toast)

**Files:**
- Create: `src/components/ProjectDetailsPanel/ProjectDetailsPanel.tsx`
- Create: `src/components/LeadEnquiryDialog/LeadEnquiryDialog.tsx`
- Create: `src/components/Preloader/Preloader.tsx`
- Create: `src/components/Toast/Toast.tsx`

**Step 1: Write the failing test**
Add overlays to `App.tsx` and try to pass state.

**Step 2: Run test to verify it fails**
Build fails.

**Step 3: Write minimal implementation**
- Build `ProjectDetailsPanel` that receives an `activeProject` and closes on Escape/click-outside.
- Build `LeadEnquiryDialog` with a controlled form that constructs a WhatsApp API URL `https://wa.me/...` and opens it. No backend storage.
- Build `Preloader` that fades out after mount.
- Add `Toast` with a context or simple state mechanism for feedback.

**Step 4: Run test to verify it passes**
Build succeeds.

**Step 5: Commit**
```bash
git add src/components
git commit -m "feat: add interactive overlays and whatsapp integration"
```

### Task 7: Assembly, Vercel Config, and Cleanup

**Files:**
- Modify: `index.html` (replace with Vite template `index.html`)
- Create: `src/main.tsx`
- Modify: `src/App.tsx`

**Step 1: Write the failing test**
Run `npm run build` expecting a perfect dist.

**Step 2: Run test to verify it fails**
Vite `index.html` is missing or conflicted.

**Step 3: Write minimal implementation**
- Replace the root `index.html` with Vite's root template pointing to `/src/main.tsx`.
- Move the original `index.html` to `original-index.html.backup` for safety.
- Assemble `App.tsx` to include all sections and states.
- Ensure Vercel deployment configuration works (static output, no rewrites needed).

**Step 4: Run test to verify it passes**
`npm run build` succeeds and preview works.

**Step 5: Commit**
```bash
git add .
git commit -m "chore: final assembly and remove old index.html"
```
